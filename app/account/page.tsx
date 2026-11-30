import { ArrowRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { logout } from "@/app/account/actions";
import SubmitButton from "@/components/portal/SubmitButton";
import { Card, PageTitle, PortalShell, StatusPill, buttonBlue, buttonWhite } from "@/components/portal/ui";
import { requireCustomer } from "@/lib/auth";
import { PHONE_DISPLAY } from "@/lib/site";
import { type Invoice, formatDate, formatMoney, isOverdue, statusLabel, stripe } from "@/lib/stripe";

async function loadInvoices(customerIds: string[]) {
  const lists = await Promise.all(
    customerIds.map((customer) => stripe().invoices.list({ customer, limit: 100 }))
  );
  return lists
    .flatMap((l) => l.data)
    // Drafts aren't ready for the customer yet, and cancelled ones would only confuse.
    .filter((i) => i.status === "open" || i.status === "paid")
    .sort((a, b) => b.created - a.created);
}

export default async function AccountPage() {
  const session = await requireCustomer();
  const [customer, invoices] = await Promise.all([
    stripe().customers.retrieve(session.cids[0]),
    loadInvoices(session.cids),
  ]);
  const name = !customer.deleted && customer.name ? customer.name.split(" ")[0] : null;

  const due = invoices.filter((i) => i.status === "open");
  const paid = invoices.filter((i) => i.status === "paid");
  const owed = due.reduce((sum, i) => sum + i.amount_remaining, 0);

  return (
    <PortalShell
      label="Your invoices"
      actions={
        <form action={logout}>
          <SubmitButton pendingText="Logging out..." className={buttonWhite}>Log out</SubmitButton>
        </form>
      }
    >
      <PageTitle
        eyebrow="Your invoices"
        title={name ? `Hi ${name}.` : "Hi there."}
        lead={
          due.length > 0
            ? `You have ${due.length} invoice${due.length === 1 ? "" : "s"} to pay, ${formatMoney(owed, due[0].currency)} in total.`
            : "You're all paid up. Thank you!"
        }
      />

      {due.length > 0 && (
        <section className="mb-14">
          <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">To pay</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {due.map((invoice) => (
              <DueCard key={invoice.id} invoice={invoice} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">Paid</h2>
        {paid.length === 0 ? (
          <p className="text-ink/70">Paid invoices will show here, with a receipt for each.</p>
        ) : (
          <div className="sticker-sm overflow-x-auto rounded-3xl bg-white">
            <table className="w-full min-w-[560px] text-left">
              <thead className="border-b-2 border-ink font-display text-sm">
                <tr>
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-5 py-3 font-semibold">Paid on</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold"><span className="sr-only">Download</span></th>
                </tr>
              </thead>
              <tbody>
                {paid.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-ink/10 last:border-0">
                    <td className="px-5 py-4 font-medium">{invoice.number ?? "—"}</td>
                    <td className="px-5 py-4 text-ink/70">{formatDate(invoice.status_transitions.paid_at)}</td>
                    <td className="px-5 py-4 font-display font-semibold">{formatMoney(invoice.amount_paid, invoice.currency)}</td>
                    <td className="px-5 py-4 text-right">
                      {invoice.invoice_pdf && (
                        <a href={invoice.invoice_pdf} className="inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-2 underline-offset-4">
                          <DownloadSimple weight="bold" /> PDF
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-14 text-sm text-ink/60">
        Payments are handled securely by Stripe. Something not look right? Call or text us on {PHONE_DISPLAY}.
      </p>
    </PortalShell>
  );
}

function DueCard({ invoice }: { invoice: Invoice }) {
  const label = statusLabel(invoice);
  const lines = invoice.lines.data;
  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-ink/60">Invoice {invoice.number}</p>
          <p className="mt-1 font-display text-3xl font-semibold tracking-tight">
            {formatMoney(invoice.amount_remaining, invoice.currency)}
          </p>
        </div>
        <StatusPill label={label} />
      </div>
      <p className={`mt-2 text-sm ${isOverdue(invoice) ? "font-semibold text-ink" : "text-ink/60"}`}>
        Due {formatDate(invoice.due_date)}
      </p>
      {(invoice.description || lines.length > 0) && (
        <ul className="mt-5 space-y-1.5 border-t-2 border-ink/10 pt-4 text-sm text-ink/70">
          {invoice.description && <li className="text-ink">{invoice.description}</li>}
          {lines.slice(0, 4).map((line) => (
            <li key={line.id} className="flex justify-between gap-4">
              <span>{line.description}</span>
              <span className="shrink-0">{formatMoney(line.amount, invoice.currency)}</span>
            </li>
          ))}
          {lines.length > 4 && <li>and {lines.length - 4} more</li>}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
        {invoice.hosted_invoice_url && (
          <a href={invoice.hosted_invoice_url} className={`${buttonBlue} px-6 py-3 text-base`}>
            Pay now <ArrowRight weight="bold" />
          </a>
        )}
        {invoice.invoice_pdf && (
          <a href={invoice.invoice_pdf} className="inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-2 underline-offset-4">
            <DownloadSimple weight="bold" /> PDF
          </a>
        )}
      </div>
    </Card>
  );
}
