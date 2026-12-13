import "server-only";
import { isEmail } from "@/lib/contact-check";
import { SITE_URL, paused } from "@/lib/site";

// Instant phone alerts through a Telegram bot, so a new lead is seen in minutes, not
// whenever the inbox is next opened. Free, and the message has buttons to open the
// lead or start a WhatsApp chat.
//
// Setup (once): in Telegram, message @BotFather, send /newbot and copy the token into
// TELEGRAM_BOT_TOKEN. Then send your new bot any message, open
// https://api.telegram.org/bot<token>/getUpdates and copy "chat":{"id":...} into
// TELEGRAM_CHAT_ID. Without both, alerts are skipped and everything else still works.

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_ID;

export function alertsConfigured() {
  return !paused.phoneAlerts && !!(TOKEN && CHAT);
}

export function escapeTelegram(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type Button = { text: string; url: string };

/** Sends a Telegram message (Telegram's small HTML subset). Returns false if it didn't go. Never throws. */
export async function sendAlert(html: string, buttons: Button[] = []) {
  if (!alertsConfigured()) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT,
        text: html.slice(0, 4000),
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        // Telegram only allows http(s) links on buttons, so no tel: or mailto: here.
        reply_markup: buttons.length ? { inline_keyboard: [buttons.filter((b) => /^https:\/\//.test(b.url))] } : undefined,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Telegram alert failed", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (error) {
    console.error("Telegram alert error", error);
    return false;
  }
}

/** A wa.me link for a UK or international phone number, or null if it isn't one. */
export function whatsappLink(contact: string) {
  if (isEmail(contact)) return null;
  let digits = contact.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `44${digits.slice(1)}`;
  return /^\d{8,15}$/.test(digits) ? `https://wa.me/${digits}` : null;
}

export const adminLeadUrl = (id: string) => `${SITE_URL}/admin/leads/${id}`;

/** The alert for a new lead: a heading, then label/value lines. */
export async function alertLead({
  heading,
  id,
  rows,
  contact,
}: {
  heading: string;
  id: string | null;
  rows: [string, string][];
  contact?: string;
}) {
  const lines = rows
    .filter(([, v]) => v && v !== "—" && v !== "Not specified" && v !== "Not given")
    .map(([label, value]) => `<b>${escapeTelegram(label)}:</b> ${escapeTelegram(value.slice(0, 600))}`);
  const buttons: Button[] = [];
  if (id) buttons.push({ text: "Open lead", url: adminLeadUrl(id) });
  const wa = contact ? whatsappLink(contact) : null;
  if (wa) buttons.push({ text: "WhatsApp them", url: wa });
  return sendAlert(`<b>${escapeTelegram(heading)}</b>\n\n${lines.join("\n")}`, buttons);
}
