import { canEmailCustomers, sendMail } from "@/lib/mailer";
import { BOOK_CALL_URL, PHONE_DISPLAY, WHATSAPP } from "@/lib/site";
import { channelOf, type Attribution } from "@/lib/attribution";
import { isEmail } from "@/lib/contact-check";

export { contactProblem, isEmail } from "@/lib/contact-check";

// Where lead emails go. Set CONTACT_TO_EMAIL in the hosting environment to change it.
export const LEADS_TO = process.env.CONTACT_TO_EMAIL ?? "ethan@ejscott.co.uk";
const TO = LEADS_TO;

export function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Trims and length-limits every field in `limits`, ignoring anything else. */
export function cleanFields<K extends string>(body: Record<string, unknown>, limits: Record<K, number>) {
  return Object.fromEntries(
    (Object.keys(limits) as K[]).map((key) => [key, clean(body[key], limits[key])])
  ) as Record<K, string>;
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** The visit's first touch sent with a form, cleaned, as a channel name and landing page. */
export function readAttribution(value: unknown): { channel: string; landing: string } {
  const a = value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  if (!a) return { channel: "Unknown", landing: "" };
  const attribution: Attribution = {
    landing: clean(a.landing, 100),
    referrer: clean(a.referrer, 200),
    utmSource: clean(a.utmSource, 60),
    utmMedium: clean(a.utmMedium, 60),
    utmCampaign: clean(a.utmCampaign, 60),
  };
  const landing = /^\/[\w\-/]*$/.test(attribution.landing) ? attribution.landing : "";
  return { channel: channelOf(attribution), landing };
}

/** Splits an "email or phone" answer into the matching field. */
export function splitContact(contact: string) {
  return isEmail(contact) ? { email: contact } : { phone: contact };
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

/** Emails a lead to the owner. Returns false if it couldn't be sent. */
export async function sendLead({
  heading,
  subject,
  rows,
  replyTo,
}: {
  heading: string;
  subject: string;
  rows: [string, string][];
  replyTo?: string;
}) {
  return sendMail({
    kind: "lead",
    fromName: "EJSCOTT Leads",
    to: TO,
    replyTo,
    subject,
    html: `<h2>${escapeHtml(heading)}</h2>${rows
      .map(
        ([label, value]) =>
          `<p><strong>${label}:</strong> ${escapeHtml(value).replace(/\n/g, "<br>")}</p>`
      )
      .join("")}`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
  });
}

/** Thanks the visitor by email. Returns false if it wasn't sent (or couldn't be). */
export async function sendConfirmation({
  to,
  name,
  business,
  offerNote,
}: {
  to: string;
  name: string;
  business: string;
  /** A line about a running offer (lib/offer.ts), if the enquiry came in during one. */
  offerNote?: string;
}) {
  // Without SMTP set up, mail to customers can't be sent (see lib/mailer.ts).
  if (!canEmailCustomers()) return false;
  const first = name.split(" ")[0];
  const text = [
    `Hi ${first},`,
    "",
    `Thanks for getting in touch about ${business}. Your message has come straight to me.`,
    "",
    "I reply to every enquiry the same working day. I'll be in touch to talk through what you need and give you a clear price.",
    ...(offerNote ? ["", offerNote] : []),
    ...(BOOK_CALL_URL ? ["", `Want to talk it through? Pick a time for a free 15-minute call: ${BOOK_CALL_URL}`] : []),
    "",
    `If you'd rather chat sooner, call me on ${PHONE_DISPLAY} or message me on WhatsApp: ${WHATSAPP}`,
    "",
    "Ethan",
    "EJSCOTT Group",
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,sans-serif;color:#0e1210;max-width:520px;line-height:1.6">
      <p>Hi ${escapeHtml(first)},</p>
      <p>Thanks for getting in touch about ${escapeHtml(business)}. Your message has come straight to me.</p>
      <p>I reply to every enquiry the same working day. I'll be in touch to talk through what you need and give you a clear price.</p>
      ${offerNote ? `<p>${escapeHtml(offerNote)}</p>` : ""}
      ${
        BOOK_CALL_URL
          ? `<p style="margin:28px 0 12px">Want to talk it through? Pick a time that suits you for a free 15-minute call.</p>
      <p style="margin:0 0 20px">
        <a href="${BOOK_CALL_URL}" style="background:#3d63ff;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px;border:2px solid #0e1210;display:inline-block">Book a call</a>
      </p>`
          : ""
      }
      <p style="margin:28px 0">
        <a href="${WHATSAPP}" style="background:#5ee392;color:#0e1210;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px;border:2px solid #0e1210;display:inline-block">Message me on WhatsApp</a>
      </p>
      <p>Or call me on ${escapeHtml(PHONE_DISPLAY)}.</p>
      <p>Ethan<br>EJSCOTT Group</p>
    </div>`;

  return sendMail({
    kind: "confirmation",
    fromName: "Ethan at EJSCOTT Group",
    to,
    replyTo: TO,
    subject: "Thanks, I've got your message",
    html,
    text,
  });
}
