import { after } from "next/server";
import {
  cleanFields,
  clean,
  contactProblem,
  isEmail,
  readAttribution,
  readJson,
  sendConfirmation,
  sendLead,
  splitContact,
} from "@/lib/leads";
import { alertLead } from "@/lib/notify";
import { cleanPage, markLeadEmailed, saveLead, track } from "@/lib/store";
import { offer, offerActive } from "@/lib/offer";

const LIMITS = {
  name: 100,
  business: 150,
  contact: 150,
  need: 60,
  message: 2000,
  referredBy: 150,
  source: 200,
};

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) {
    return Response.json({ success: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field.
  if (clean(body.website, 200)) {
    return Response.json({ success: true });
  }

  const fields = cleanFields(body, LIMITS);

  if (!fields.name || !fields.business || !fields.contact) {
    return Response.json(
      { success: false, error: "Please fill in your name, business and contact details." },
      { status: 400 }
    );
  }

  const problem = contactProblem(fields.contact);
  if (problem) {
    return Response.json({ success: false, error: problem }, { status: 400 });
  }

  const page = cleanPage(fields.source);
  const { channel, landing } = readAttribution(body.attribution);
  // Enquiries made while the December offer runs are tagged, so we can count them later.
  const duringOffer = offerActive();
  const rows: [string, string][] = [
    ["Name", fields.name],
    ["Business", fields.business],
    ["Contact", fields.contact],
    ["Looking for", fields.need || "Not specified"],
    ["Message", fields.message || "—"],
    ["Referred by", fields.referredBy || "—"],
    ["Sent from", page],
    ["Came from", channel],
    ...(landing && landing !== page ? ([["First page", landing]] as [string, string][]) : []),
    ...(duringOffer ? ([["Offer", offer.name]] as [string, string][]) : []),
  ];

  // Save first, so the lead is kept even if the email doesn't go.
  const leadId = await saveLead({
    kind: "contact",
    rows,
    source: page,
    name: fields.name,
    business: fields.business,
    ...splitContact(fields.contact),
    need: fields.need || undefined,
    offer: duringOffer ? offer.name : undefined,
    channel,
    landing: landing || page,
  });

  const sent = await sendLead({
    heading: "New lead",
    subject: `${duringOffer ? "[December offer] " : ""}New lead: ${fields.business}${fields.need ? ` (${fields.need})` : ""}${
      fields.referredBy ? ` · referred by ${fields.referredBy}` : ""
    }`,
    rows,
    replyTo: isEmail(fields.contact) ? fields.contact : undefined,
  });

  const kept = sent || leadId !== null;

  after(async () => {
    await Promise.all([
      leadId ? markLeadEmailed(leadId, sent) : null,
      track(kept ? "form_sent" : "form_failed", page),
      alertLead({
        heading: `${duringOffer ? "[December offer] " : ""}New lead: ${fields.business}`,
        id: leadId,
        rows,
        contact: fields.contact,
      }),
      kept && isEmail(fields.contact)
        ? sendConfirmation({
            to: fields.contact,
            name: fields.name,
            business: fields.business,
            offerNote: duringOffer
              ? `You got in touch during our ${offer.name}, so if you book a new website by ${offer.endsLabel}, there's no deposit to pay.`
              : undefined,
          })
        : null,
    ]);
  });

  return kept
    ? Response.json({ success: true })
    : Response.json({ success: false, error: "Could not send." }, { status: 502 });
}
