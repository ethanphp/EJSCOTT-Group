import Link from "next/link";
import AdminShell from "@/components/portal/AdminShell";
import { Card, PageTitle, textLink } from "@/components/portal/ui";
import { requireAdmin } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import InvoiceForm from "./InvoiceForm";

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ customer?: string; line?: string; amount?: string }>;
}) {
  await requireAdmin();
  // A lead made into a customer arrives with its deposit line filled in.
  const { customer, line, amount } = await searchParams;
  const { data } = await stripe().customers.list({ limit: 100 });
  const customers = data
    .map((c) => ({ id: c.id, label: [c.name, c.email].filter(Boolean).join(" · ") || c.id }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <AdminShell>
      <PageTitle
        eyebrow="Admin"
        title="New invoice."
        lead="Save it as a draft to check it over, or send it straight away. Stripe emails the customer a link to pay, and it also shows on their /account page."
      />
      {customers.length === 0 ? (
        <Card>
          <p className="text-ink/70">
            You need a customer first. <Link href="/admin/customers" className={textLink}>Add one</Link>.
          </p>
        </Card>
      ) : (
        <InvoiceForm
          customers={customers}
          defaultCustomer={customer}
          defaultLine={line ? { description: line.slice(0, 250), amount: (amount ?? "").slice(0, 12) } : undefined}
        />
      )}
    </AdminShell>
  );
}
