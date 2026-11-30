"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminPasswordMatches, endAdminSession, requireAdmin, startAdminSession } from "@/lib/auth";
import { clean, isEmail } from "@/lib/leads";
import { CURRENCY, findCustomersByEmail, normaliseEmail, stripe, toDecimal } from "@/lib/stripe";

export type FormState = { error?: string; ok?: string };

/* ---------- Login ---------- */

export async function adminLogin(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  // A short pause on every attempt makes guessing the password by brute force impractical.
  await new Promise((r) => setTimeout(r, 600));
  if (!adminPasswordMatches(password)) return { error: "That password isn't right." };
  await startAdminSession();
  redirect("/admin");
}

export async function adminLogout() {
  await endAdminSession();
  redirect("/admin/login");
}

/* ---------- Customers ---------- */

export async function createCustomer(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const name = clean(formData.get("name"), 150);
  const email = normaliseEmail(clean(formData.get("email"), 200));
  const phone = clean(formData.get("phone"), 40);
  const business = clean(formData.get("business"), 150);

  if (!name || !isEmail(email)) return { error: "A name and a valid email are needed." };

  try {
    const existing = await findCustomersByEmail(email);
    if (existing.length > 0) return { error: `${email} is already a customer.` };
    await stripe().customers.create({
      name,
      email,
      phone: phone || undefined,
      description: business || undefined,
      metadata: business ? { business } : undefined,
      preferred_locales: ["en-GB"],
    });
  } catch (error) {
    console.error("Create customer failed", error);
    return { error: "Stripe didn't accept that. Check the details and try again." };
  }
  revalidatePath("/admin/customers");
  return { ok: `${name} added.` };
}

/* ---------- Invoices ---------- */

export async function createInvoice(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const customer = clean(formData.get("customer"), 100);
  const description = clean(formData.get("description"), 500);
  const days = Math.round(Number(formData.get("days") ?? 14));
  const send = formData.get("intent") === "send";

  const descriptions = formData.getAll("line_description").map((v) => clean(v, 250));
  const amounts = formData.getAll("line_amount").map((v) => String(v).trim());
  const quantities = formData.getAll("line_quantity").map((v) => String(v).trim());

  const lines = descriptions
    .map((desc, i) => ({ desc, amount: amounts[i] ?? "", quantity: quantities[i] ?? "" }))
    // Skip rows left completely blank.
    .filter((row) => row.desc || row.amount)
    .map((row) => ({
      description: row.desc,
      pence: Math.round(Number(row.amount.replace(/[£,\s]/g, "")) * 100),
      quantity: Math.round(Number(row.quantity || 1)),
    }));

  if (!customer.startsWith("cus_")) return { error: "Choose who the invoice is for." };
  if (!Number.isFinite(days) || days < 0 || days > 365) return { error: "Days to pay must be between 0 and 365." };
  if (lines.length === 0) return { error: "Add at least one line." };
  for (const l of lines) {
    if (!l.description) return { error: "Every line needs a description." };
    if (!Number.isFinite(l.pence) || l.pence <= 0) return { error: `"${l.description}" needs a price above £0.` };
    if (!Number.isFinite(l.quantity) || l.quantity < 1) return { error: `"${l.description}" needs a quantity of 1 or more.` };
  }

  let invoiceId: string;
  try {
    const invoice = await stripe().invoices.create({
      customer,
      currency: CURRENCY,
      collection_method: "send_invoice",
      days_until_due: days,
      description: description || undefined,
      auto_advance: false,
      // Only the lines entered here, never stray items left on the customer.
      pending_invoice_items_behavior: "exclude",
    });
    invoiceId = invoice.id;

    for (const l of lines) {
      await stripe().invoiceItems.create({
        customer,
        invoice: invoice.id,
        currency: CURRENCY,
        description: l.description,
        quantity: l.quantity,
        unit_amount_decimal: toDecimal(l.pence),
      });
    }

    if (send) {
      await stripe().invoices.finalizeInvoice(invoice.id, { auto_advance: false });
      await stripe().invoices.sendInvoice(invoice.id);
    }
  } catch (error) {
    console.error("Create invoice failed", error);
    return { error: "Stripe didn't accept that invoice. Check the details and try again." };
  }

  revalidatePath("/admin");
  redirect(`/admin/invoices/${invoiceId}${send ? "?sent=1" : ""}`);
}

const invoiceActions = ["send", "resend", "paid", "void", "delete"] as const;
type InvoiceAction = (typeof invoiceActions)[number];

export async function updateInvoice(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 100);
  const action = String(formData.get("action")) as InvoiceAction;
  if (!id.startsWith("in_") || !invoiceActions.includes(action)) redirect("/admin");

  const path = `/admin/invoices/${id}`;
  let done = "";
  try {
    switch (action) {
      case "send": // Draft -> finalised and emailed to the customer
        await stripe().invoices.finalizeInvoice(id, { auto_advance: false });
        await stripe().invoices.sendInvoice(id);
        done = "sent";
        break;
      case "resend":
        await stripe().invoices.sendInvoice(id);
        done = "sent";
        break;
      case "paid": // Paid by bank transfer, cash etc., outside Stripe
        await stripe().invoices.pay(id, { paid_out_of_band: true });
        done = "paid";
        break;
      case "void":
        await stripe().invoices.voidInvoice(id);
        done = "voided";
        break;
      case "delete": // Drafts only
        await stripe().invoices.del(id);
        done = "deleted";
        break;
    }
  } catch (error) {
    console.error(`Invoice ${action} failed`, error);
    redirect(`${path}?error=${action}`);
  }

  revalidatePath("/admin");
  if (done === "deleted") redirect("/admin?deleted=1");
  revalidatePath(path);
  redirect(`${path}?done=${done}`);
}
