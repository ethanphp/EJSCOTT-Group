import "server-only";
import { canEmailCustomers, sendMail } from "@/lib/mailer";
import { escapeHtml } from "@/lib/leads";
import { BOOK_CALL_URL, CARE_FROM, PHONE_DISPLAY, WHATSAPP, company } from "@/lib/site";
import { overallScore, type CheckResult } from "@/lib/website-check";

const mark = { bad: "✗", warn: "!", good: "✓" } as const;
const tint = { bad: "#ffe1dc", warn: "#f2efe4", good: "#5ee392" } as const;

/** Emails the visitor their full report. Returns false if it wasn't sent. */
export async function sendCheckReport({ to, name, result }: { to: string; name: string; result: CheckResult }) {
  if (!canEmailCustomers()) return false;
  const first = name.split(" ")[0];
  const overall = overallScore(result);
  const problems = result.findings.filter((f) => f.level !== "good");
  const s = result.scores;

  const text = [
    `Hi ${first},`,
    "",
    `Here's the check on ${result.url}. Overall it scored ${overall} out of 100.`,
    "",
    `Speed on a phone: ${s.speed}/100`,
    `How Google sees it: ${s.google}/100`,
    `Easy for everyone to use: ${s.accessibility}/100`,
    `Built properly: ${s.bestPractice}/100`,
    "",
    ...result.findings.flatMap((f) => [`${mark[f.level]} ${f.title}`, `  ${f.detail}`, ""]),
    problems.length
      ? "If you'd like, reply to this email and I'll tell you what I'd fix first and what it would cost. Often it's cheaper to fix than you'd expect, and sometimes a fresh site is quicker."
      : "It's in good shape. If you ever want someone to look after it for you, care plans start at " + CARE_FROM + ".",
    ...(BOOK_CALL_URL ? ["", `Or book a free 15-minute call: ${BOOK_CALL_URL}`] : []),
    "",
    `Call or text me on ${PHONE_DISPLAY}, or WhatsApp: ${WHATSAPP}`,
    "",
    "Ethan",
    "EJSCOTT Group",
    "",
    "--",
    `The scores come from Google's PageSpeed Insights, tested as a phone on ${new Date(result.checkedAt).toLocaleDateString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "long", year: "numeric" })}. You're getting this email because you asked for it on ${company.legalName}'s website.`,
  ].join("\n");

  const scoreCell = (label: string, value: number) =>
    `<td style="padding:10px;border:2px solid #0e1210;border-radius:12px;text-align:center;background:${
      value >= 90 ? "#5ee392" : value >= 50 ? "#ffffff" : "#ffe1dc"
    }"><div style="font-size:24px;font-weight:700">${value}</div><div style="font-size:12px">${escapeHtml(label)}</div></td>`;

  const html = `
    <div style="font-family:system-ui,sans-serif;color:#0e1210;max-width:560px;line-height:1.6">
      <p>Hi ${escapeHtml(first)},</p>
      <p>Here's the check on <strong>${escapeHtml(result.url)}</strong>. Overall it scored <strong>${overall} out of 100</strong>.</p>
      <table role="presentation" style="border-collapse:separate;border-spacing:6px;width:100%;margin:16px 0"><tr>
        ${scoreCell("Speed on a phone", s.speed)}${scoreCell("How Google sees it", s.google)}
      </tr><tr>
        ${scoreCell("Easy for everyone", s.accessibility)}${scoreCell("Built properly", s.bestPractice)}
      </tr></table>
      ${result.findings
        .map(
          (f) => `<div style="margin:10px 0;padding:12px 14px;border:2px solid #0e1210;border-radius:12px;background:${tint[f.level]}">
            <strong>${mark[f.level]} ${escapeHtml(f.title)}</strong><br><span>${escapeHtml(f.detail)}</span></div>`
        )
        .join("")}
      <p style="margin-top:24px">${
        problems.length
          ? "If you'd like, reply to this email and I'll tell you what I'd fix first and what it would cost. Often it's cheaper to fix than you'd expect, and sometimes a fresh site is quicker."
          : `It's in good shape. If you ever want someone to look after it for you, care plans start at ${escapeHtml(CARE_FROM)}.`
      }</p>
      ${
        BOOK_CALL_URL
          ? `<p style="margin:24px 0"><a href="${BOOK_CALL_URL}" style="background:#3d63ff;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px;border:2px solid #0e1210;display:inline-block">Book a free 15-minute call</a></p>`
          : ""
      }
      <p>Call or text me on ${escapeHtml(PHONE_DISPLAY)}, or <a href="${WHATSAPP}" style="color:#3d63ff">message me on WhatsApp</a>.</p>
      <p>Ethan<br>EJSCOTT Group</p>
      <p style="margin-top:32px;font-size:13px;color:#555">The scores come from Google's PageSpeed Insights, tested as a phone. You're getting this email because you asked for it on ${escapeHtml(company.legalName)}'s website.</p>
    </div>`;

  return sendMail({
    kind: "website check report",
    fromName: "Ethan at EJSCOTT Group",
    to,
    replyTo: company.email,
    subject: `Your website check: ${overall}/100`,
    html,
    text,
  });
}
