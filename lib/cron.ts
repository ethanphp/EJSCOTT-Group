import "server-only";
import { LEADS_TO, escapeHtml } from "@/lib/leads";
import {
  leadEmailLabels,
  sendOfferEndsReminder,
  sendOfferLiveByReminder,
  sendReferralAsk,
  sendReviewRequest,
  type SendResult,
} from "@/lib/lead-emails";
import { sendMail } from "@/lib/mailer";
import { adminLeadUrl, alertsConfigured, escapeTelegram, sendAlert } from "@/lib/notify";
import { offer, offerActive } from "@/lib/offer";
import { SITE_URL } from "@/lib/site";
import {
  daysBetween,
  leadBusiness,
  leadName,
  leadRow,
  leadStatus,
  listLeads,
  ukDate,
  type LeadEmail,
  type StoredLead,
} from "@/lib/store";

// The jobs Vercel Cron runs (see vercel.json). Vercel calls them with
// "Authorization: Bearer <CRON_SECRET>", so they refuse anything else.

export function cronAllowed(req: Request) {
  const secret = process.env.CRON_SECRET;
  return !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
}

export const REVIEW_AFTER_DAYS = 14;
export const REFERRAL_AFTER_DAYS = 60;
/** The referral ask waits at least this long after the review request. */
const REFERRAL_GAP_DAYS = 30;

// Offer reminders only suit the website plans; custom builds get a quote instead.
const OFFER_NEEDS = new Set([undefined, "", "New website", "Website + bookings", "Not sure yet"]);

const DAY = 86_400_000;
const lastDay = (end: Date) => ukDate(new Date(end.getTime() - 1));
const label = (l: StoredLead) => leadBusiness(l) || leadName(l) || "Unnamed lead";

type Plan = { lead: StoredLead; email: LeadEmail; send: (l: StoredLead) => Promise<SendResult> };

/** Which automatic emails are due today. Each lead's `sent` record stops repeats. */
export function dueEmails(leads: StoredLead[], now = new Date()): Plan[] {
  const today = ukDate(now);
  const plans: Plan[] = [];

  for (const lead of leads) {
    if (!lead.email || lead.optedOut) continue;
    const status = leadStatus(lead);

    // Offer reminders: people who asked during the offer and haven't decided yet,
    // the day before each deadline (or on it, if a run was missed).
    const open = status === "new" || status === "replied" || status === "quoted";
    const oldEnough = now.getTime() - lead.createdAt > DAY;
    if (offerActive(now) && open && oldEnough && (lead.offer ?? leadRow(lead, "Offer")) === offer.name && OFFER_NEEDS.has(lead.need)) {
      const toLiveBy = daysBetween(today, lastDay(offer.liveBy));
      const toEnd = daysBetween(today, lastDay(offer.ends));
      if (toLiveBy >= 0 && toLiveBy <= 1 && !lead.sent?.["offer-liveby"]) {
        plans.push({ lead, email: "offer-liveby", send: sendOfferLiveByReminder });
      } else if (toEnd >= 0 && toEnd <= 1 && !lead.sent?.["offer-ends"]) {
        plans.push({ lead, email: "offer-ends", send: sendOfferEndsReminder });
      }
    }

    // Clients: a review request two weeks after launch, a referral ask after two months.
    if (status === "won" && lead.liveOn) {
      const live = daysBetween(lead.liveOn, today);
      const reviewSent = lead.sent?.review;
      if (live >= REVIEW_AFTER_DAYS && !reviewSent) {
        plans.push({ lead, email: "review", send: sendReviewRequest });
      } else if (
        live >= REFERRAL_AFTER_DAYS &&
        !lead.sent?.referral &&
        reviewSent &&
        now.getTime() - reviewSent >= REFERRAL_GAP_DAYS * DAY
      ) {
        plans.push({ lead, email: "referral", send: sendReferralAsk });
      }
    }
  }
  return plans;
}

/** The morning run: sends what's due, then a summary to Ethan if there's anything to say. */
export async function runDaily(now = new Date()) {
  const leads = await listLeads();
  const today = ukDate(now);

  const sent: { lead: StoredLead; email: LeadEmail; result: SendResult }[] = [];
  for (const plan of dueEmails(leads, now)) {
    sent.push({ lead: plan.lead, email: plan.email, result: await plan.send(plan.lead) });
  }

  const waiting = leads.filter((l) => leadStatus(l) === "new");
  const due = leads.filter((l) => l.followUpOn && l.followUpOn <= today && leadStatus(l) !== "new");
  const yesterday = leads.filter((l) => now.getTime() - l.createdAt <= DAY);

  const sections: { title: string; items: { text: string; id: string }[] }[] = [
    {
      title: "Waiting for a reply",
      items: waiting.map((l) => ({ text: `${label(l)}${l.need ? ` (${l.need})` : ""}`, id: l.id })),
    },
    {
      title: "Follow up today",
      items: due.map((l) => ({ text: `${label(l)}${l.followUpOn! < today ? `, due since ${l.followUpOn}` : ""}`, id: l.id })),
    },
    {
      title: "Automatic emails sent this morning",
      items: sent.map((s) => ({
        text: `${leadEmailLabels[s.email]} to ${label(s.lead)}${s.result === "sent" ? "" : " (didn't go, will retry tomorrow)"}`,
        id: s.lead.id,
      })),
    },
  ].filter((s) => s.items.length > 0);

  if (sections.length > 0 || yesterday.length > 0) {
    const intro = `${yesterday.length} new lead${yesterday.length === 1 ? "" : "s"} in the last 24 hours.${
      offerActive(now) ? ` The ${offer.name} ends ${offer.endsLabel}.` : ""
    }`;
    await Promise.all([
      sendMail({
        kind: "daily summary",
        fromName: "EJSCOTT Leads",
        to: LEADS_TO,
        subject: `Leads today: ${waiting.length} waiting, ${due.length} to follow up`,
        text: [
          intro,
          ...sections.flatMap((s) => ["", s.title, ...s.items.map((i) => `- ${i.text}: ${adminLeadUrl(i.id)}`)]),
          "",
          `All leads: ${SITE_URL}/admin/leads`,
        ].join("\n"),
        html: `<div style="font-family:system-ui,sans-serif;color:#0e1210;max-width:560px;line-height:1.6">
          <p>${escapeHtml(intro)}</p>
          ${sections
            .map(
              (s) =>
                `<h3 style="margin:24px 0 8px">${escapeHtml(s.title)}</h3><ul>${s.items
                  .map((i) => `<li><a href="${adminLeadUrl(i.id)}" style="color:#3d63ff">${escapeHtml(i.text)}</a></li>`)
                  .join("")}</ul>`
            )
            .join("")}
          <p style="margin-top:24px"><a href="${SITE_URL}/admin/leads" style="color:#3d63ff">Open all leads</a></p>
        </div>`,
      }),
      sendAlert(
        [
          `<b>Good morning.</b> ${escapeTelegram(intro)}`,
          ...sections.map((s) => `\n<b>${escapeTelegram(s.title)}</b>\n${s.items.map((i) => `• ${escapeTelegram(i.text)}`).join("\n")}`),
        ].join("\n"),
        [{ text: "Open leads", url: `${SITE_URL}/admin/leads` }]
      ),
    ]);
  }

  return { sent: sent.map((s) => ({ id: s.lead.id, email: s.email, result: s.result })), waiting: waiting.length, due: due.length };
}

/** The afternoon run on working days: a nudge about anything still waiting for a reply. */
export async function runReplyCheck(now = new Date()) {
  const leads = await listLeads();
  const waiting = leads.filter((l) => leadStatus(l) === "new" && now.getTime() - l.createdAt > 60 * 60 * 1000);
  if (waiting.length > 0 && !alertsConfigured()) {
    await sendMail({
      kind: "reply check",
      fromName: "EJSCOTT Leads",
      to: LEADS_TO,
      subject: `${waiting.length} lead${waiting.length === 1 ? " is" : "s are"} still waiting for a reply`,
      text: waiting.map((l) => `- ${label(l)}: ${adminLeadUrl(l.id)}`).join("\n"),
      html: `<ul>${waiting.map((l) => `<li><a href="${adminLeadUrl(l.id)}">${escapeHtml(label(l))}</a></li>`).join("")}</ul>`,
    });
  } else if (waiting.length > 0) {
    await sendAlert(
      `<b>${waiting.length} lead${waiting.length === 1 ? " is" : "s are"} still waiting for a reply today.</b>\n${waiting
        .map((l) => `• ${escapeTelegram(label(l))}`)
        .join("\n")}\n\nMark them replied in admin once you have.`,
      [{ text: "Open leads", url: `${SITE_URL}/admin/leads` }]
    );
  }
  return { waiting: waiting.length };
}
