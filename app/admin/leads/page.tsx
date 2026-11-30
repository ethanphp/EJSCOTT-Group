import AdminShell from "@/components/portal/AdminShell";
import { Card, Notice, PageTitle, StatusPill } from "@/components/portal/ui";
import { requireAdmin } from "@/lib/auth";
import { isEmail } from "@/lib/contact-check";
import { listLeads, statsForDays, storeConfigured, trackedEvents, type StoredLead, type TrackedEvent } from "@/lib/store";

export const metadata = { title: "Leads" };

const ranges = [7, 30, 90] as const;

// Funnel columns, in order, then contact taps.
const columns: TrackedEvent[] = [
  "form_seen",
  "form_step_2",
  "form_step_3",
  "form_sent",
  "form_failed",
  "call_tap",
  "whatsapp_tap",
  "email_tap",
];

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  await requireAdmin();
  const asked = Number((await searchParams).days);
  const days = ranges.find((r) => r === asked) ?? 30;

  if (!storeConfigured()) {
    return (
      <AdminShell>
        <PageTitle eyebrow="Admin" title="Leads." />
        <Notice tone="error">
          Lead storage isn&apos;t set up yet. In Vercel, open the project&apos;s Storage tab, add
          Upstash for Redis and connect it to this project, then redeploy. Until then, leads are
          only emailed.
        </Notice>
      </AdminShell>
    );
  }

  const [leads, stats] = await Promise.all([listLeads(), statsForDays(days)]);
  const totals = Object.fromEntries(
    columns.map((c) => [c, stats.reduce((sum, p) => sum + p.counts[c], 0)])
  ) as Record<TrackedEvent, number>;

  return (
    <AdminShell>
      <PageTitle
        eyebrow="Admin"
        title="Leads."
        lead="Every enquiry and referral is saved here before it's emailed, so none can go missing."
      />

      <section aria-labelledby="funnel">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <h2 id="funnel" className="font-display text-2xl font-semibold tracking-tight">
            How people get in touch
          </h2>
          <nav className="flex gap-2" aria-label="Date range">
            {ranges.map((r) => (
              <a
                key={r}
                href={`/admin/leads?days=${r}`}
                aria-current={r === days ? "page" : undefined}
                className={`sticker-sm rounded-full px-4 py-1.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${
                  r === days ? "bg-ink text-cream" : "bg-white text-ink"
                }`}
              >
                {r} days
              </a>
            ))}
          </nav>
        </div>

        {stats.length === 0 ? (
          <Card>
            <p className="text-ink/70">Nothing recorded in the last {days} days yet.</p>
          </Card>
        ) : (
          <div className="sticker-sm overflow-x-auto rounded-3xl bg-white">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b-2 border-ink font-display">
                <tr>
                  <th className="px-4 py-3 font-semibold">Page</th>
                  {columns.map((c) => (
                    <th key={c} className="px-3 py-3 text-right font-semibold">{trackedEvents[c]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map((p) => (
                  <tr key={p.page} className="border-b border-ink/10 hover:bg-cream">
                    <td className="px-4 py-3 font-medium">{p.page}</td>
                    {columns.map((c) => (
                      <td key={c} className="px-3 py-3 text-right tabular-nums text-ink/70">
                        {p.counts[c] || "·"}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-paper font-semibold">
                  <td className="px-4 py-3">All pages</td>
                  {columns.map((c) => (
                    <td key={c} className="px-3 py-3 text-right tabular-nums">{totals[c]}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-sm text-ink/60">
          &ldquo;Saw the form&rdquo; counts visits where the form came on screen. Compare each
          step with the one before it to see where people give up.
        </p>
      </section>

      <section aria-labelledby="all-leads" className="mt-14">
        <h2 id="all-leads" className="mb-4 font-display text-2xl font-semibold tracking-tight">
          All leads <span className="text-ink/60">({leads.length})</span>
        </h2>
        {leads.length === 0 ? (
          <Card>
            <p className="text-ink/70">No leads saved yet.</p>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {leads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} />
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}

function LeadCard({ lead }: { lead: StoredLead }) {
  const date = new Date(lead.createdAt).toLocaleString("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-sm font-semibold uppercase tracking-widest text-ink/70">
          {lead.kind === "referral" ? "Referral" : "Enquiry"} · {date}
        </p>
        <StatusPill label={lead.emailed === true ? "Emailed" : lead.emailed === false ? "Email failed" : "Saved"} />
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
        {lead.rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="break-words text-ink/70">
              <ContactValue value={value} linkable={/contact/i.test(label)} />
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function ContactValue({ value, linkable }: { value: string; linkable: boolean }) {
  if (!linkable || value === "Not given") return <span className="whitespace-pre-line">{value}</span>;
  const href = isEmail(value) ? `mailto:${value}` : `tel:${value.replace(/[^\d+]/g, "")}`;
  return (
    <a href={href} className="font-semibold text-ink underline decoration-2 underline-offset-4">
      {value}
    </a>
  );
}
