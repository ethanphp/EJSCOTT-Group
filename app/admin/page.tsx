import Link from "next/link";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import AdminShell from "@/components/portal/AdminShell";
import { Card, Notice, PageTitle, StatusPill, buttonBlue } from "@/components/portal/ui";
import { requireAdmin } from "@/lib/auth";
import { APP_URL } from "@/lib/portal-email";
import { customerOf, formatDate, formatMoney, isOverdue, statusLabel, stripe } from "@/lib/stripe";

const filters = [
  { key: "", label: "All" },
  { key: "open", label: "Due" },
  { key: "draft", label: "Drafts" },
  { key: "paid", label: "Paid" },
  { key: "void", label: "Cancelled" },
] as const;

type Filter = (typeof filters)[number]["key"];

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const status = (filters.some((f) => f.key === params.status) ? params.status : "") as Filter;

  const [list, open] = await Promise.all([
    stripe().invoices.list({ limit: 100, status: status || undefined, expand: ["data.customer"] }),
    stripe().invoices.list({ limit: 100, status: "open" }),
  ]);

  const outstanding = open.data.reduce((sum, i) => sum + i.amount_remaining, 0);
  const overdue = open.data.filter(isOverdue);
  const overdueTotal = overdue.reduce((sum, i) => sum + i.amount_remaining, 0);

  return (
    <AdminShell>
      <PageTitle eyebrow="Admin" title="Invoices.">
        <Link href="/admin/invoices/new" className={`${buttonBlue} px-6 py-3 text-base`}>
          <Plus weight="bold" /> New invoice
        </Link>
      </PageTitle>

      {params.deleted && <div className="mb-8"><Notice tone="ok">Draft deleted.</Notice></div>}

      <div className="mb-10 grid gap-6 sm:grid-cols-3">
        <Stat label="Waiting to be paid" value={formatMoney(outstanding)} note={`${open.data.length} invoice${open.data.length === 1 ? "" : "s"}`} />
        <Stat label="Overdue" value={formatMoney(overdueTotal)} note={`${overdue.length} invoice${overdue.length === 1 ? "" : "s"}`} />
        <Stat label="Where customers pay" value="/account" note={`${APP_URL.replace(/^https?:\/\//, "")}/account`} />
      </div>

      <nav className="mb-6 flex flex-wrap gap-3" aria-label="Filter invoices">
        {filters.map((f) => (
          <Link
            key={f.key}
            href={f.key ? `/admin?status=${f.key}` : "/admin"}
            aria-current={status === f.key ? "page" : undefined}
            className={`sticker-sm rounded-full px-4 py-1.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${
              status === f.key ? "bg-ink text-cream" : "bg-white text-ink"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {list.data.length === 0 ? (
        <Card>
          <p className="text-ink/70">
            No invoices here yet.{" "}
            <Link href="/admin/invoices/new" className="font-semibold underline decoration-2 underline-offset-4">
              Create one
            </Link>
            .
          </p>
        </Card>
      ) : (
        <div className="sticker-sm overflow-x-auto rounded-3xl bg-white">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b-2 border-ink font-display text-sm">
              <tr>
                <th className="px-5 py-3 font-semibold">Invoice</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Due</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.data.map((invoice) => {
                const customer = customerOf(invoice);
                return (
                  <tr key={invoice.id} className="border-b border-ink/10 last:border-0 hover:bg-cream">
                    <td className="px-5 py-4">
                      <Link href={`/admin/invoices/${invoice.id}`} className="font-semibold underline decoration-2 underline-offset-4">
                        {invoice.number ?? "Draft"}
                      </Link>
                      <p className="text-xs text-ink/60">Created {formatDate(invoice.created)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium">{customer?.name ?? invoice.customer_name ?? "—"}</p>
                      <p className="text-sm text-ink/60">{customer?.email ?? invoice.customer_email}</p>
                    </td>
                    <td className="px-5 py-4 font-display font-semibold">{formatMoney(invoice.total, invoice.currency)}</td>
                    <td className="px-5 py-4 text-ink/70">{formatDate(invoice.due_date)}</td>
                    <td className="px-5 py-4"><StatusPill label={statusLabel(invoice)} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {list.has_more && (
        <p className="mt-4 text-sm text-ink/60">Showing the latest 100. Older invoices are in the Stripe dashboard.</p>
      )}
    </AdminShell>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="sticker-sm rounded-3xl bg-white p-6">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-ink/60">{note}</p>
    </div>
  );
}
