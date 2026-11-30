import "server-only";
import { sendMail } from "@/lib/mailer";
import { LOGIN_LINK_MINUTES } from "@/lib/auth";
import { PHONE_DISPLAY, SITE_URL } from "@/lib/site";

// Links in emails must never be built from the request's Host header, or a forged
// header could send a customer a working login link to someone else's site.
export const APP_URL = (process.env.APP_URL ?? SITE_URL).replace(/\/$/, "");

/** Emails a one-time login link. Returns false if it couldn't be sent. */
export async function sendLoginLink(to: string, name: string | null, link: string) {
  const hello = name ? `Hi ${name.split(" ")[0]},` : "Hi,";
  const text = [
    hello,
    "",
    "Here's your link to see and pay your EJSCOTT Group invoices:",
    link,
    "",
    `It works once and runs out in ${LOGIN_LINK_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`,
    "",
    `Any questions, just call or text me on ${PHONE_DISPLAY}.`,
    "Ethan",
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,sans-serif;color:#0e1210;max-width:520px;line-height:1.6">
      <p>${escapeHtml(hello)}</p>
      <p>Here's your link to see and pay your EJSCOTT Group invoices.</p>
      <p style="margin:28px 0">
        <a href="${link}" style="background:#3d63ff;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px;border:2px solid #0e1210;display:inline-block">Open my invoices</a>
      </p>
      <p style="color:#555">It works once and runs out in ${LOGIN_LINK_MINUTES} minutes. If you didn't ask for it, you can ignore this email.</p>
      <p>Any questions, just call or text me on ${PHONE_DISPLAY}.<br>Ethan</p>
    </div>`;

  return sendMail({
    kind: "login link",
    fromName: "EJSCOTT Group",
    to,
    subject: "Your EJSCOTT Group invoices",
    html,
    text,
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
