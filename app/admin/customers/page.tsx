import Link from "next/link";
import AdminShell from "@/components/portal/AdminShell";
import { Card, PageTitle } from "@/components/portal/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDate, stripe } from "@/lib/stripe";
import NewCustomerForm from "./NewCustomerForm";

export default async function AdminCustomersPage() {
  await requireAdmin();
  const { data: customers, has_more } = await stripe().customers.list({ limit: 100 });

  return (
    <AdminShell>
      <PageTitle
        eyebrow="Admin"
        title="Customers."
        lead="Customers log in at /account with the email saved here, so make sure it's the one they use."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="sticker-sm self-start overflow-x-auto rounded-3xl bg-white">
          {customers.length === 0 ? (
            <p className="p-6 text-ink/70">No customers yet. Add your first one.</p>
          ) : (
            <table className="w-full min-w-[560px] text-left">
              <thead className="border-b-2 border-ink font-display text-sm">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Added</th>
                  <th className="px-5 py-3 font-semibold"><span className="sr-only">Invoice</span></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="border-b border-ink/10 last:border-0">
                    <td className="px-5 py-4">
                      <p className="font-medium">{c.name ?? "—"}</p>
                      {c.metadata?.business && <p className="text-sm text-ink/60">{c.metadata.business}</p>}
                    </td>
                    <td className="px-5 py-4 text-ink/70">{c.email ?? "—"}</td>
                    <td className="px-5 py-4 text-ink/70">{formatDate(c.created)}</td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/invoices/new?customer=${c.id}`}
                        className="text-sm font-semibold underline decoration-2 underline-offset-4"
                      >
                        New invoice
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {has_more && <p className="p-5 text-sm text-ink/60">Showing the latest 100.</p>}
        </div>

        <Card className="self-start">
          <h2 className="font-display text-xl font-semibold tracking-tight">Add a customer</h2>
          <NewCustomerForm />
        </Card>
      </div>
    </AdminShell>
  );
}
