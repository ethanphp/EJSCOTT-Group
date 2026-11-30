import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowSquareOut, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { updateInvoice } from "@/app/admin/actions";
import AdminShell from "@/components/portal/AdminShell";
import SubmitButton from "@/components/portal/SubmitButton";
import { Card, Notice, StatusPill, buttonBlue, buttonInk, buttonWhite } from "@/components/portal/ui";
import { requireAdmin } from "@/lib/auth";
import { customerOf, formatDate, formatMoney, statusLabel, stripe } from "@/lib/stripe";

const doneMessages: Record<string, string> = {
  sent: "Sent. The customer has been emailed a link to pay.",
  paid: "Marked as paid.",
  voided: "Invoice cancelled.",
};

const errorMessages: Record<string, string> = {
  send: "Stripe couldn't send that invoice. Check the customer has an email address.",
  resend: "Stripe couldn't resend that invoice.",
  paid: "Stripe couldn't mark that invoice as paid.",
  void: "Stripe couldn't cancel that invoice.",
  delete: "Stripe couldn't delete that draft.",
};

export default async function AdminInvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ done?: string; error?: string; sent?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  if (!id.startsWith("in_")) notFound();

  let invoice;
  try {
    invoice = await stripe().invoices.retrieve(id, { expand: ["customer"] });
  } catch {
    notFound();
  }

  const customer = customerOf(invoice);
  const label = statusLabel(invoice);
  const done = query.sent ? doneMessages.sent : query.done ? doneMessages[query.done] : undefined;
  const error = query.error ? errorMessages[query.error] : undefined;

  return (
    <AdminShell>
      <Link href="/admin" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/70 hover:text-ink">
        <ArrowLeft weight="bold" /> All invoices
      </Link>

      <div className="mb-8 flex flex-wrap items-center gap-4">
        <h1 className="font-display text-4xl font-semibold tracking-tighter md:text-5xl">
          {invoice.number ?? "Draft invoice"}
        </h1>
        <StatusPill label={label} />
      </div>

      <div className="mb-8 flex flex-col gap-3">
        {done && <Notice tone="ok">{done}</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <Card>
          <div className="grid gap-6 sm:grid-cols-3">
            <Detail label="Customer" value={customer?.name ?? invoice.customer_name ?? "—"} note={customer?.email ?? invoice.customer_email ?? undefined} />
            <Detail label="Created" value={formatDate(invoice.created)} />
            <Detail
              label={invoice.status === "paid" ? "Paid on" : "Due"}
              value={formatDate(invoice.status === "paid" ? invoice.status_transitions.paid_at : invoice.due_date)}
            />
          </div>
          {invoice.description && <p className="mt-6 text-ink/70">{invoice.description}</p>}

          <table className="mt-8 w-full text-left">
            <thead className="border-b-2 border-ink font-display text-sm">
              <tr>
                <th className="py-3 font-semibold">Description</th>
                <th className="py-3 text-right font-semibold">Qty</th>
                <th className="py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.data.map((line) => (
                <tr key={line.id} className="border-b border-ink/10">
                  <td className="py-3 pr-4">{line.description}</td>
                  <td className="py-3 text-right text-ink/70">{line.quantity ?? 1}</td>
                  <td className="py-3 text-right">{formatMoney(line.amount, invoice.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 flex flex-col items-end gap-1">
            <p className="font-display text-2xl font-semibold tracking-tight">Total {formatMoney(invoice.total, invoice.currency)}</p>
            {invoice.amount_paid > 0 && <p className="text-sm text-ink/60">Paid {formatMoney(invoice.amount_paid, invoice.currency)}</p>}
            {invoice.status === "open" && <p className="text-sm text-ink/60">Still to pay {formatMoney(invoice.amount_remaining, invoice.currency)}</p>}
          </div>
        </Card>

        <div className="flex flex-col gap-6 self-start">
          <Card>
            <h2 className="font-display text-xl font-semibold tracking-tight">What next?</h2>
            <form action={updateInvoice} className="mt-5 flex flex-col gap-3">
              <input type="hidden" name="id" value={invoice.id} />
              {invoice.status === "draft" && (
                <>
                  <SubmitButton name="action" value="send" pendingText="Sending..." className={`${buttonBlue} py-3`}>
                    Send to customer
                  </SubmitButton>
                  <a href={`https://dashboard.stripe.com/${invoice.livemode ? "" : "test/"}invoices/${invoice.id}`} target="_blank" rel="noreferrer" className={`${buttonWhite} py-3`}>
                    Edit in Stripe <ArrowSquareOut weight="bold" />
                  </a>
                  <SubmitButton
                    name="action"
                    value="delete"
                    pendingText="Deleting..."
                    confirm="Delete this draft? This can't be undone."
                    className={`${buttonWhite} py-3`}
                  >
                    Delete draft
                  </SubmitButton>
                </>
              )}
              {invoice.status === "open" && (
                <>
                  <SubmitButton name="action" value="resend" pendingText="Sending..." className={`${buttonBlue} py-3`}>
                    Email it again
                  </SubmitButton>
                  <SubmitButton
                    name="action"
                    value="paid"
                    pendingText="Saving..."
                    confirm="Mark as paid? Use this when they've paid another way, like bank transfer or cash."
                    className={`${buttonInk} py-3`}
                  >
                    Mark as paid (paid another way)
                  </SubmitButton>
                  <SubmitButton
                    name="action"
                    value="void"
                    pendingText="Cancelling..."
                    confirm="Cancel this invoice? The customer won't be able to pay it, and it can't be undone."
                    className={`${buttonWhite} py-3`}
                  >
                    Cancel invoice
                  </SubmitButton>
                </>
              )}
              {(invoice.status === "paid" || invoice.status === "void" || invoice.status === "uncollectible") && (
                <p className="text-sm text-ink/70">Nothing left to do on this one.</p>
              )}
            </form>
          </Card>

          {(invoice.hosted_invoice_url || invoice.invoice_pdf) && (
            <Card>
              <h2 className="font-display text-xl font-semibold tracking-tight">Links</h2>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                {invoice.hosted_invoice_url && (
                  <>
                    <a href={invoice.hosted_invoice_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">
                      <ArrowSquareOut weight="bold" /> Customer&apos;s payment page
                    </a>
                    <p className="break-all text-ink/60">{invoice.hosted_invoice_url}</p>
                  </>
                )}
                {invoice.invoice_pdf && (
                  <a href={invoice.invoice_pdf} className="inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">
                    <DownloadSimple weight="bold" /> Download PDF
                  </a>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

function Detail({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-1 font-display font-semibold">{value}</p>
      {note && <p className="text-sm text-ink/60">{note}</p>}
    </div>
  );
}
