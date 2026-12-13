import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";

// Every email the site sends goes through here.
//
// Main route: the ejscott.co.uk mailbox on Krystal, over SMTP. It's free, and
// the domain's SPF record already allows Krystal's servers to send for it.
// Set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS in Vercel to turn it on.
//
// Fallback, when SMTP isn't set: Resend's test sender. That can only email the
// Resend account owner, so mail to anyone else (customers) is skipped.

const smtpConfigured = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/** The mailbox the site sends as. SMTP servers reject other From addresses. */
const SENDER = process.env.SMTP_USER ?? "onboarding@resend.dev";

let transporter: Transporter | null = null;

function smtp() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 is SSL from the start; 587 upgrades with STARTTLS
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

/** True when emails to people other than the owner can be sent. */
export function canEmailCustomers() {
  return smtpConfigured;
}

export type Mail = {
  /** Display name shown in the inbox, e.g. "Ethan at EJSCOTT Group". */
  fromName: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  /** Label for error logs. */
  kind: string;
  /** Extra headers, e.g. List-Unsubscribe on automatic emails. */
  headers?: Record<string, string>;
};

/** Sends an email. Returns false if it couldn't be sent. Never throws. */
export async function sendMail({ fromName, to, replyTo, subject, html, text, kind, headers }: Mail) {
  const from = `${fromName.replace(/["<>]/g, "")} <${SENDER}>`;
  try {
    if (smtpConfigured) {
      await smtp().sendMail({ from, to, replyTo, subject, html, text, headers });
      return true;
    }
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from,
      to: [to],
      replyTo,
      subject,
      html,
      text,
      headers,
    });
    if (error) {
      console.error(`Resend error (${kind})`, error);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`Email error (${kind})`, error);
    return false;
  }
}
