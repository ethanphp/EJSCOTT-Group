import Link from "next/link";
import AdminShell from "@/components/portal/AdminShell";
import SubmitButton from "@/components/portal/SubmitButton";
import {
  Card,
  Notice,
  PageTitle,
  StatusPill,
  buttonBlue,
  buttonWhite,
  formatDay,
  formatWhen,
  inputClass,
  labelClass,
} from "@/components/portal/ui";
import { addManualLead, markReplied } from "@/app/admin/leads/actions";
import { requireAdmin } from "@/lib/auth";
import { alertsConfigured } from "@/lib/notify";
import { needs, paused } from "@/lib/site";
import {
  daysAgo,
  leadBusiness,
  leadName,
  leadRow,
  leadStatus,
  leadStatuses,
  listLeads,
  statsForDays,
  storeConfigured,
  trackedEvents,
  ukDate,
  type LeadStatus,
  type StoredLead,
  type TrackedEvent,
} from "@/lib/store";

export const metadata = { title: "Leads" };

const ranges = [7, 30, 90] as const;

const views = {
  open: { label: "Open", statuses: ["new", "replied", "quoted"] },
  won: { label: "Won", statuses: ["won"] },
  lost: { label: "Lost", statuses: ["lost"] },
  all: { label: "All", statuses: ["new", "replied", "quoted", "won", "lost"] },
} satisfies Record<string, { label: string; statuses: LeadStatus[] }>;

type View = keyof typeof views;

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
  "book_tap",
  "check_run",
  "check_sent",
];

// Ways a lead can arrive that the website can't see.
const manualChannels = ["Phone call", "WhatsApp", "Email", "In person", "Facebook", "Instagram", "Referral", "Other"];

const errors: Record<string, string> = {
  manual: "Give the lead at least a name or a business.",
  contact: "That email or phone number doesn't look right.",
  save: "The lead couldn't be saved. Try again.",
};

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; view?: string; error?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const days = ranges.find((r) => r === Number(params.days)) ?? 30;
  const view: View = params.view && Object.hasOwn(views, params.view) ? (params.view as View) : "open";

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
  const today = ukDate();
  const since = daysAgo(days);

  const waiting = leads.filter((l) => leadStatus(l) === "new");
  const due = leads.filter((l) => l.followUpOn && l.followUpOn <= today && leadStatus(l) !== "new");
  const shown = leads.filter((l) => (views[view].statuses as LeadStatus[]).includes(leadStatus(l)));
  const counts = Object.fromEntries(
    Object.entries(views).map(([k, v]) => [k, leads.filter((l) => (v.statuses as LeadStatus[]).includes(leadStatus(l))).length])
  ) as Record<View, number>;

  // Where the last `days` days of leads came from, and how many of each were won.
  const recent = leads.filter((l) => l.createdAt >= since);
  const channels = new Map<string, { leads: number; won: number }>();
  for (const l of recent) {
    const name = channelName(l);
    const c = channels.get(name) ?? { leads: 0, won: 0 };
    c.leads += 1;
    if (leadStatus(l) === "won") c.won += 1;
    channels.set(name, c);
  }
  const channelRows = [...channels].sort((a, b) => b[1].leads - a[1].leads);
  const wonRecent = recent.filter((l) => leadStatus(l) === "won").length;

  const totals = Object.fromEntries(
    columns.map((c) => [c, stats.reduce((sum, p) => sum + p.counts[c], 0)])
  ) as Record<TrackedEvent, number>;

  return (
    <AdminShell>
      <PageTitle
        eyebrow="Admin"
        title="Leads."
        lead="Every enquiry, referral and website check is saved here. Move each one along as you go, and the daily email will remind you what needs chasing."
      >
        <a href="#add" className={buttonBlue}>Add a lead by hand</a>
      </PageTitle>

      {params.error && errors[params.error] && (
        <div className="mb-8">
          <Notice tone="error">{errors[params.error]}</Notice>
        </div>
      )}
      {(paused.phoneAlerts || paused.dailyJobs || paused.clientEmails) && (
        <div className="mb-8">
          <Notice>
            Paused for now: {[
              paused.phoneAlerts && "phone alerts",
              paused.dailyJobs && "the daily summary, 3pm nudge and offer reminders",
              paused.clientEmails && "review and referral emails",
            ]
              .filter(Boolean)
              .join(", ")}
            . Turn them back on in lib/site.ts.
          </Notice>
        </div>
      )}
      {!paused.phoneAlerts && !alertsConfigured() && (
        <div className="mb-8">
          <Notice>
            Phone alerts are off. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel to get a
            message the moment a lead arrives (see LEADS.md).
          </Notice>
        </div>
      )}

      {(waiting.length > 0 || due.length > 0) && (
        <section aria-labelledby="attention" className="mb-14">
          <h2 id="attention" className="mb-4 font-display text-2xl font-semibold tracking-tight">
            Needs you now
          </h2>
          <div className="sticker-sm overflow-hidden rounded-3xl bg-white">
            <ul>
              {waiting.map((l) => (
                <AttentionRow key={l.id} lead={l} note={`Waiting for a reply since ${formatWhen(l.createdAt)}`} canMark />
              ))}
              {due.map((l) => (
                <AttentionRow key={l.id} lead={l} note={`Follow up ${l.followUpOn === today ? "today" : `since ${formatDay(l.followUpOn!)}`}`} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="pipeline">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <h2 id="pipeline" className="font-display text-2xl font-semibold tracking-tight">
            Pipeline
          </h2>
          <nav className="flex flex-wrap gap-2" aria-label="Which leads">
            {(Object.keys(views) as View[]).map((v) => (
              <Link
                key={v}
                href={`/admin/leads?view=${v}&days=${days}`}
                aria-current={v === view ? "page" : undefined}
                className={`sticker-sm rounded-full px-4 py-1.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${
                  v === view ? "bg-ink text-cream" : "bg-white text-ink"
                }`}
              >
                {views[v].label} ({counts[v]})
              </Link>
            ))}
          </nav>
        </div>
        {shown.length === 0 ? (
          <Card>
            <p className="text-ink/70">No leads here yet.</p>
          </Card>
        ) : (
          <div className="sticker-sm overflow-x-auto rounded-3xl bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b-2 border-ink font-display">
                <tr>
                  <th className="px-4 py-3 font-semibold">Lead</th>
                  <th className="px-3 py-3 font-semibold">Looking for</th>
                  <th className="px-3 py-3 font-semibold">Came from</th>
                  <th className="px-3 py-3 font-semibold">Arrived</th>
                  <th className="px-3 py-3 font-semibold">Follow up</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((l) => (
                  <tr key={l.id} className="border-b border-ink/10 hover:bg-cream">
                    <td className="px-4 py-3">
                      <Link href={`/admin/leads/${l.id}`} className="font-semibold underline decoration-2 underline-offset-4">
                        {leadBusiness(l) || leadName(l) || "Unnamed lead"}
                      </Link>
                      <span className="block text-ink/60">
                        {[kindLabel(l), leadName(l)].filter(Boolean).join(" · ")}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-ink/70">{l.need ?? leadRow(l, "Looking for") ?? "—"}</td>
                    <td className="px-3 py-3 text-ink/70">{channelName(l)}</td>
                    <td className="px-3 py-3 tabular-nums text-ink/70">{formatWhen(l.createdAt)}</td>
                    <td className="px-3 py-3 tabular-nums text-ink/70">{l.followUpOn ? formatDay(l.followUpOn) : "·"}</td>
                    <td className="px-4 py-3">
                      <StatusPill label={leadStatuses[leadStatus(l)]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="channels" className="mt-14">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <h2 id="channels" className="font-display text-2xl font-semibold tracking-tight">
            Where leads come from
          </h2>
          <RangeNav days={days} view={view} />
        </div>
        {channelRows.length === 0 ? (
          <Card>
            <p className="text-ink/70">No leads in the last {days} days.</p>
          </Card>
        ) : (
          <div className="sticker-sm overflow-x-auto rounded-3xl bg-white">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b-2 border-ink font-display">
                <tr>
                  <th className="px-4 py-3 font-semibold">Came from</th>
                  <th className="px-3 py-3 text-right font-semibold">Leads</th>
                  <th className="px-4 py-3 text-right font-semibold">Won</th>
                </tr>
              </thead>
              <tbody>
                {channelRows.map(([name, c]) => (
                  <tr key={name} className="border-b border-ink/10 hover:bg-cream">
                    <td className="px-4 py-3 font-medium">{name}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-ink/70">{c.leads}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink/70">{c.won || "·"}</td>
                  </tr>
                ))}
                <tr className="bg-paper font-semibold">
                  <td className="px-4 py-3">All</td>
                  <td className="px-3 py-3 text-right tabular-nums">{recent.length}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{wonRecent}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-sm text-ink/60">
          Add <code>?utm_source=instagram&amp;utm_campaign=festive-sale</code> to links you post, and
          leads from them show up here by name.
        </p>
      </section>

      <section aria-labelledby="funnel" className="mt-14">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <h2 id="funnel" className="font-display text-2xl font-semibold tracking-tight">
            How people get in touch
          </h2>
          <RangeNav days={days} view={view} />
        </div>

        {stats.length === 0 ? (
          <Card>
            <p className="text-ink/70">Nothing recorded in the last {days} days yet.</p>
          </Card>
        ) : (
          <div className="sticker-sm overflow-x-auto rounded-3xl bg-white">
            <table className="w-full min-w-[1100px] text-left text-sm">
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

      <section aria-labelledby="add-heading" id="add" className="mt-14 scroll-mt-8">
        <Card className="max-w-[760px]">
          <h2 id="add-heading" className="font-display text-xl font-semibold tracking-tight">
            Add a lead by hand
          </h2>
          <p className="mt-2 text-ink/70">
            For enquiries by phone, WhatsApp or in person, and for clients from before the site
            saved leads, so they get review and referral emails too.
          </p>
          <form action={addManualLead} className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className={labelClass}>Name</span>
              <input name="name" maxLength={100} className={inputClass} />
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClass}>Business</span>
              <input name="business" maxLength={150} className={inputClass} />
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClass}>Email or phone</span>
              <input name="contact" maxLength={150} className={inputClass} />
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClass}>Looking for</span>
              <select name="need" defaultValue="" className={inputClass}>
                <option value="">Not sure</option>
                {needs.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClass}>Came from</span>
              <select name="channel" defaultValue="Phone call" className={inputClass}>
                {manualChannels.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClass}>Status</span>
              <select name="status" defaultValue="new" className={inputClass}>
                {(Object.keys(leadStatuses) as LeadStatus[]).map((s) => (
                  <option key={s} value={s}>{leadStatuses[s]}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelClass}>Site went live (clients only)</span>
              <input type="date" name="liveOn" className={inputClass} />
            </label>
            <label className="flex flex-col gap-2 md:col-span-2">
              <span className={labelClass}>Notes</span>
              <textarea name="notes" rows={3} maxLength={4000} className={inputClass} />
            </label>
            <div className="md:col-span-2">
              <SubmitButton pendingText="Saving..." className={`${buttonBlue} px-6 py-3`}>
                Save lead
              </SubmitButton>
            </div>
          </form>
        </Card>
      </section>
    </AdminShell>
  );
}

function kindLabel(lead: StoredLead) {
  return { contact: "Enquiry", referral: "Referral", "website-check": "Website check", manual: "Added by hand" }[lead.kind];
}

function channelName(lead: StoredLead) {
  return lead.channel ?? (lead.kind === "referral" ? "Referral" : "Unknown (before tracking)");
}

function RangeNav({ days, view }: { days: number; view: View }) {
  return (
    <nav className="flex gap-2" aria-label="Date range">
      {ranges.map((r) => (
        <Link
          key={r}
          href={`/admin/leads?days=${r}&view=${view}`}
          aria-current={r === days ? "page" : undefined}
          className={`sticker-sm rounded-full px-4 py-1.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${
            r === days ? "bg-ink text-cream" : "bg-white text-ink"
          }`}
        >
          {r} days
        </Link>
      ))}
    </nav>
  );
}

function AttentionRow({ lead, note, canMark }: { lead: StoredLead; note: string; canMark?: boolean }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 px-5 py-4 last:border-b-0">
      <div>
        <Link href={`/admin/leads/${lead.id}`} className="font-semibold underline decoration-2 underline-offset-4">
          {leadBusiness(lead) || leadName(lead) || "Unnamed lead"}
        </Link>
        <p className="text-sm text-ink/60">{note}</p>
      </div>
      {canMark && (
        <form action={markReplied}>
          <input type="hidden" name="id" value={lead.id} />
          <input type="hidden" name="back" value="list" />
          <SubmitButton pendingText="Saving..." className={buttonWhite}>I&apos;ve replied</SubmitButton>
        </form>
      )}
    </li>
  );
}
