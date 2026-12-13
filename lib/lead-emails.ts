import "server-only";
import { signToken, verifyToken } from "@/lib/auth";
import { canEmailCustomers, sendMail } from "@/lib/mailer";
import { escapeHtml } from "@/lib/leads";
import { APP_URL } from "@/lib/portal-email";
import { offer } from "@/lib/offer";
import { GOOGLE_REVIEW_LINK, PHONE_DISPLAY, WHATSAPP, company, paused, referral } from "@/lib/site";
import { markLeadSent, type LeadEmail, type StoredLead } from "@/lib/store";

// The automatic emails that follow a lead up: offer reminders for people who asked
// for a quote, and review and referral requests for clients once their site is live.
// Each goes at most once per lead, only to an email address the person gave us, and
// every one has a one-click way to stop them (/optout).

const OPTOUT_YEARS = 3;

export function optoutToken(leadId: string) {
  return signToken({ kind: "optout", id: leadId, exp: Date.now() + OPTOUT_YEARS * 365 * 24 * 60 * 60 * 1000 });
}

/** The lead id in an opt-out token, or null if the token isn't valid. */
export function optoutLeadId(token: string | undefined) {
  const payload = verifyToken<{ kind: "optout"; exp: number; id: string }>(token, "optout");
  return payload && typeof payload.id === "string" ? payload.id : null;
}

export type SendResult = "sent" | "failed" | "skipped";

/** Why this email can't go to this lead, or null if it can. */
export function cannotSend(lead: StoredLead, email: LeadEmail) {
  if (paused.dailyJobs && (email === "offer-liveby" || email === "offer-ends")) return "Paused for now (lib/site.ts).";
  if (paused.clientEmails && (email === "review" || email === "referral")) return "Paused for now (lib/site.ts).";
  if (!canEmailCustomers()) return "Customer email isn't set up (SMTP).";
  if (!lead.email) return "There's no email address for this lead.";
  if (lead.optedOut) return "They've asked not to get these emails.";
  if (lead.sent?.[email]) return "Already sent.";
  return null;
}

function firstName(lead: StoredLead) {
  return lead.name?.split(" ")[0] || "there";
}

const button = (href: string, label: string, colour: "blue" | "green" = "blue") =>
  `<p style="margin:28px 0"><a href="${href}" style="background:${colour === "blue" ? "#3d63ff" : "#5ee392"};color:${
    colour === "blue" ? "#ffffff" : "#0e1210"
  };text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px;border:2px solid #0e1210;display:inline-block">${escapeHtml(label)}</a></p>`;

/** Sends one automatic email and records it. Paragraphs are plain text; `cta` is an optional button. */
async function send(
  lead: StoredLead,
  email: LeadEmail,
  { subject, paragraphs, cta }: { subject: string; paragraphs: string[]; cta?: { href: string; label: string } }
): Promise<SendResult> {
  if (cannotSend(lead, email)) return "skipped";
  const token = optoutToken(lead.id);
  const optoutPage = `${APP_URL}/optout?t=${encodeURIComponent(token)}`;
  const optoutPost = `${APP_URL}/api/optout?t=${encodeURIComponent(token)}`;
  const footer = `You're getting this because you got in touch with ${company.legalName}. Don't want emails like this? Stop them here: ${optoutPage}`;

  const text = [
    `Hi ${firstName(lead)},`,
    "",
    ...paragraphs.flatMap((p) => [p, ""]),
    ...(cta ? [`${cta.label}: ${cta.href}`, ""] : []),
    `Any questions, call or text me on ${PHONE_DISPLAY}, or WhatsApp: ${WHATSAPP}`,
    "",
    "Ethan",
    "EJSCOTT Group",
    "",
    "--",
    footer,
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,sans-serif;color:#0e1210;max-width:520px;line-height:1.6">
      <p>Hi ${escapeHtml(firstName(lead))},</p>
      ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      ${cta ? button(cta.href, cta.label) : ""}
      <p>Any questions, call or text me on ${escapeHtml(PHONE_DISPLAY)}, or <a href="${WHATSAPP}" style="color:#3d63ff">message me on WhatsApp</a>.</p>
      <p>Ethan<br>EJSCOTT Group</p>
      <p style="margin-top:36px;font-size:13px;color:#555">You're getting this because you got in touch with ${escapeHtml(
        company.legalName
      )}. <a href="${optoutPage}" style="color:#555">Stop emails like this</a>.</p>
    </div>`;

  const ok = await sendMail({
    kind: `follow-up ${email}`,
    fromName: "Ethan at EJSCOTT Group",
    to: lead.email!,
    replyTo: company.email,
    subject,
    html,
    text,
    headers: {
      "List-Unsubscribe": `<${optoutPost}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
  if (ok) await markLeadSent(lead.id, email);
  return ok ? "sent" : "failed";
}

/** The day before the "live by New Year" booking date. */
export function sendOfferLiveByReminder(lead: StoredLead) {
  return send(lead, "offer-liveby", {
    subject: `Want your website live before New Year?`,
    paragraphs: [
      `You asked me about a website for ${lead.business || "your business"} earlier this month, so a quick reminder: if you'd like it live before New Year, book by ${offer.liveByLabel}.`,
      `The ${offer.name} runs until ${offer.endsLabel}, so there's no deposit to pay on a monthly plan either way. Just reply to this email and we'll pick it up from where we left off.`,
    ],
  });
}

/** The day before the offer ends. */
export function sendOfferEndsReminder(lead: StoredLead) {
  return send(lead, "offer-ends", {
    subject: `The £0 deposit offer ends tomorrow`,
    paragraphs: [
      `A last reminder about the website for ${lead.business || "your business"}: the ${offer.name} ends at midnight on ${offer.endsLabel}.`,
      `Book by then and there's no deposit on a monthly plan, or money off if you'd rather pay once. The build can start in January. Reply to this email and I'll send everything over.`,
    ],
  });
}

/** About two weeks after a client's site goes live. */
export function sendReviewRequest(lead: StoredLead) {
  return send(lead, "review", {
    subject: `How's the new website going?`,
    paragraphs: GOOGLE_REVIEW_LINK
      ? [
          `Your website has been live for a couple of weeks now, and I hope it's already pulling its weight.`,
          `Could I ask a small favour? A short Google review makes a real difference to a one-person business like mine. A sentence about what it was like working together is plenty, and it takes about a minute.`,
          `And if anything on the site needs changing, just reply and tell me.`,
        ]
      : [
          `Your website has been live for a couple of weeks now, and I hope it's already pulling its weight.`,
          `Could I ask a small favour? Would you reply with a sentence or two about what it was like working together? With your permission I'd put it on my website, with your name and business.`,
          `And if anything on the site needs changing, just reply and tell me.`,
        ],
    cta: GOOGLE_REVIEW_LINK ? { href: GOOGLE_REVIEW_LINK, label: "Leave a Google review" } : undefined,
  });
}

/** About two months after a client's site goes live. */
export function sendReferralAsk(lead: StoredLead) {
  return send(lead, "referral", {
    subject: `Know a business that needs a website?`,
    paragraphs: [
      `Your site has been up for a couple of months now. If you know another business owner who's fed up with their website, or still hasn't got one, I'd be grateful for an introduction.`,
      `If they go ahead, you'll get ${referral.clientReward} on your plan and they'll get ${referral.friendDiscount} their deposit. Fill in the short form below, or just reply with their name and number.`,
    ],
    cta: { href: `${APP_URL}/refer`, label: "Refer a business" },
  });
}

export const leadEmailLabels: Record<LeadEmail, string> = {
  "offer-liveby": "Offer reminder (live by New Year)",
  "offer-ends": "Offer reminder (last day)",
  review: "Review request",
  referral: "Referral ask",
};

export const leadEmailSenders: Record<LeadEmail, (lead: StoredLead) => Promise<SendResult>> = {
  "offer-liveby": sendOfferLiveByReminder,
  "offer-ends": sendOfferEndsReminder,
  review: sendReviewRequest,
  referral: sendReferralAsk,
};
