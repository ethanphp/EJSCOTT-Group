"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { clean, contactProblem, isEmail, splitContact } from "@/lib/leads";
import { cannotSend, leadEmailSenders } from "@/lib/lead-emails";
import { offer } from "@/lib/offer";
import { plans } from "@/lib/site";
import {
  getLead,
  isLeadStatus,
  leadBusiness,
  leadName,
  leadRow,
  saveLead,
  updateLead,
  type LeadEmail,
  type StoredLead,
} from "@/lib/store";
import { findCustomersByEmail, normaliseEmail, stripe } from "@/lib/stripe";

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const leadPath = (id: string) => `/admin/leads/${id}`;

/* ---------- Status, notes and dates ---------- */

export async function saveLeadDetails(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 40);
  const status = String(formData.get("status"));
  const notes = clean(formData.get("notes"), 4000);
  const followUpOn = clean(formData.get("followUpOn"), 10);
  const liveOn = clean(formData.get("liveOn"), 10);
  const email = clean(formData.get("email"), 200);
  if (!isLeadStatus(status)) redirect(`${leadPath(id)}?error=status`);
  if (email && !isEmail(email)) redirect(`${leadPath(id)}?error=email`);

  const updated = await updateLead(id, {
    status,
    notes,
    // A lead that's won or lost has nothing left to chase.
    followUpOn: isDate(followUpOn) && status !== "won" && status !== "lost" ? followUpOn : undefined,
    liveOn: isDate(liveOn) ? liveOn : undefined,
    ...(email ? { email } : {}),
  });
  if (!updated) redirect("/admin/leads");
  revalidatePath("/admin/leads");
  redirect(`${leadPath(id)}?done=saved`);
}

/** One tap from the list or the daily email: "I've replied". */
export async function markReplied(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 40);
  const lead = await getLead(id);
  if (lead && (lead.status ?? "new") === "new") await updateLead(id, { status: "replied" });
  revalidatePath("/admin/leads");
  redirect(String(formData.get("back")) === "list" ? "/admin/leads" : `${leadPath(id)}?done=saved`);
}

/* ---------- Leads that came in by phone, WhatsApp or in person ---------- */

export async function addManualLead(formData: FormData) {
  await requireAdmin();
  const name = clean(formData.get("name"), 100);
  const business = clean(formData.get("business"), 150);
  const contact = clean(formData.get("contact"), 150);
  const need = clean(formData.get("need"), 60);
  const channel = clean(formData.get("channel"), 60) || "Other";
  const notes = clean(formData.get("notes"), 4000);
  const status = String(formData.get("status"));
  const liveOn = clean(formData.get("liveOn"), 10);

  if (!business && !name) redirect("/admin/leads?error=manual");
  if (contact && contactProblem(contact)) redirect("/admin/leads?error=contact");

  const rows: [string, string][] = [
    ["Name", name || "—"],
    ["Business", business || "—"],
    ["Contact", contact || "—"],
    ["Looking for", need || "Not specified"],
    ["Came from", channel],
  ];
  const id = await saveLead({
    kind: "manual",
    rows,
    source: "Added by hand",
    name: name || undefined,
    business: business || undefined,
    ...(contact ? splitContact(contact) : {}),
    need: need || undefined,
    channel,
    status: isLeadStatus(status) ? status : "new",
    notes: notes || undefined,
    liveOn: isDate(liveOn) ? liveOn : undefined,
  });
  if (!id) redirect("/admin/leads?error=save");
  revalidatePath("/admin/leads");
  redirect(leadPath(id));
}

/* ---------- Automatic emails, sent now ---------- */

export async function sendLeadEmailNow(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 40);
  const which = String(formData.get("email")) as LeadEmail;
  const lead = await getLead(id);
  if (!lead || !Object.hasOwn(leadEmailSenders, which)) redirect("/admin/leads");
  if (cannotSend(lead, which)) redirect(`${leadPath(id)}?error=cant-send`);
  const result = await leadEmailSenders[which](lead);
  redirect(`${leadPath(id)}?${result === "sent" ? "done=email" : "error=email-failed"}`);
}

/* ---------- Won: make them a Stripe customer ---------- */

/** The deposit line for the plan they asked about, or null if there's no fixed deposit. */
function depositFor(lead: StoredLead) {
  const plan = plans.find((p) => p.need === lead.need);
  const amount = plan?.price.monthly.detail.match(/£(\d+) deposit/)?.[1];
  if (!plan || !amount) return null;
  const duringOffer = (lead.offer ?? leadRow(lead, "Offer")) === offer.name;
  return { description: `${plan.name} deposit`, amount: duringOffer ? "0" : amount };
}

export async function makeCustomer(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 40);
  const lead = await getLead(id);
  if (!lead) redirect("/admin/leads");

  const email = normaliseEmail(clean(formData.get("email"), 200) || lead.email || "");
  if (!isEmail(email)) redirect(`${leadPath(id)}?error=customer-email`);

  let customerId = lead.customerId;
  try {
    if (!customerId) {
      const existing = await findCustomersByEmail(email);
      customerId =
        existing[0]?.id ??
        (
          await stripe().customers.create({
            name: leadName(lead) || leadBusiness(lead) || email,
            email,
            phone: lead.phone || undefined,
            description: leadBusiness(lead) || undefined,
            metadata: { ...(leadBusiness(lead) ? { business: leadBusiness(lead) } : {}), lead: lead.id },
            preferred_locales: ["en-GB"],
          })
        ).id;
    }
  } catch (error) {
    console.error("Make customer failed", error);
    redirect(`${leadPath(id)}?error=stripe`);
  }

  await updateLead(id, { customerId, email, status: "won", followUpOn: undefined });
  revalidatePath("/admin/leads");
  revalidatePath("/admin/customers");

  const deposit = depositFor(lead);
  if (!deposit || deposit.amount === "0") redirect(`${leadPath(id)}?done=customer${deposit ? "-no-deposit" : ""}`);
  const params = new URLSearchParams({
    customer: customerId!,
    line: deposit.description,
    amount: deposit.amount,
  });
  redirect(`/admin/invoices/new?${params}`);
}
