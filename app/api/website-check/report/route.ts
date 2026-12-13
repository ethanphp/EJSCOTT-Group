import { after } from "next/server";
import { clean, cleanFields, isEmail, readAttribution, readJson, sendLead } from "@/lib/leads";
import { alertLead } from "@/lib/notify";
import { sendCheckReport } from "@/lib/website-check-email";
import { cacheGet, cleanPage, markLeadEmailed, saveLead, track } from "@/lib/store";
import { checkRows, overallScore, type CheckResult } from "@/lib/website-check";

const LIMITS = { id: 20, name: 100, business: 150, email: 200, source: 100 };

// "Email me the full report": saves the visitor as a lead and sends them the report.
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return Response.json({ success: false, error: "Invalid request." }, { status: 400 });

  // Honeypot: real visitors never see or fill this field.
  if (clean(body.website, 200)) return Response.json({ success: true });

  const fields = cleanFields(body, LIMITS);
  if (!fields.name || !isEmail(fields.email)) {
    return Response.json({ success: false, error: "Please add your name and an email address to send it to." }, { status: 400 });
  }

  // The result comes from our cache, never from the browser, so it can't be made up.
  const result = /^[a-f0-9]{16}$/.test(fields.id) ? await cacheGet<CheckResult>(`check:${fields.id}`) : null;
  if (!result) {
    return Response.json({ success: false, error: "That check has expired. Run it again and we'll send it straight over." }, { status: 410 });
  }

  const page = cleanPage(fields.source);
  const { channel, landing } = readAttribution(body.attribution);
  const rows: [string, string][] = [
    ["Name", fields.name],
    ["Business", fields.business || "—"],
    ["Contact", fields.email],
    ...checkRows(result),
    ["Sent from", page],
    ["Came from", channel],
  ];

  const leadId = await saveLead({
    kind: "website-check",
    rows,
    source: page,
    name: fields.name,
    business: fields.business || result.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0],
    email: fields.email,
    need: "Changes to my current website",
    channel,
    landing: landing || page,
  });

  const sent = await sendCheckReport({ to: fields.email, name: fields.name, result });
  if (!sent && !leadId) {
    return Response.json({ success: false, error: "The report couldn't be sent. Try again in a minute." }, { status: 502 });
  }

  after(async () => {
    const emailed = await sendLead({
      heading: "New website check",
      subject: `Website check: ${result.url} scored ${overallScore(result)}/100`,
      rows,
      replyTo: fields.email,
    });
    await Promise.all([
      leadId ? markLeadEmailed(leadId, emailed) : null,
      track("check_sent", page),
      alertLead({ heading: `Website check: ${fields.business || result.url}`, id: leadId, rows }),
    ]);
  });

  return Response.json({ success: true, emailed: sent });
}
