import "server-only";
import Stripe from "stripe";

// Stripe is the only store for customers and invoices: nothing is kept in a
// database of our own, so the Stripe dashboard and this site always agree.
let client: Stripe | null = null;

export function stripe() {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
    client = new Stripe(key);
  }
  return client;
}

export type Invoice = Stripe.Invoice;
export type Customer = Stripe.Customer;

export const CURRENCY = "gbp";

/** Stripe wants exact decimals for unit amounts (in pence). */
export const toDecimal = (pence: number) => Stripe.Decimal.from(pence);

/** Stripe stores amounts in pence. */
export function formatMoney(pence: number, currency: string = CURRENCY) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(pence / 100);
}

export function formatDate(seconds: number | null | undefined) {
  if (!seconds) return "—";
  return new Date(seconds * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function isOverdue(invoice: Invoice) {
  return (
    invoice.status === "open" &&
    !!invoice.due_date &&
    invoice.due_date * 1000 < Date.now()
  );
}

/** Plain-English status for customers and the admin list. */
export function statusLabel(invoice: Invoice) {
  if (isOverdue(invoice)) return "Overdue";
  switch (invoice.status) {
    case "draft":
      return "Draft";
    case "open":
      return "Due";
    case "paid":
      return "Paid";
    case "void":
      return "Cancelled";
    case "uncollectible":
      return "Written off";
    default:
      return invoice.status ?? "Unknown";
  }
}

export function customerOf(invoice: Invoice) {
  const c = invoice.customer;
  return c && typeof c === "object" && !("deleted" in c && c.deleted) ? (c as Customer) : null;
}

export function normaliseEmail(value: string) {
  return value.trim().toLowerCase();
}

/**
 * Stripe's email filter is case-sensitive, so look up both the lowercase form
 * (how this site saves them) and the form as typed (how the Stripe dashboard
 * may have saved them).
 */
export async function findCustomersByEmail(email: string) {
  const forms = Array.from(new Set([normaliseEmail(email), email.trim()]));
  const found = new Map<string, Customer>();
  for (const form of forms) {
    const { data } = await stripe().customers.list({ email: form, limit: 10 });
    for (const c of data) found.set(c.id, c);
  }
  return Array.from(found.values()).sort((a, b) => a.created - b.created);
}
