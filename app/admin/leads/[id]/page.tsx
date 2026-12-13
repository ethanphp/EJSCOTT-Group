import Link from "next/link";
import { notFound } from "next/navigation";
import AdminShell from "@/components/portal/AdminShell";
import SubmitButton from "@/components/portal/SubmitButton";
import {
  Card,
  Notice,
  PageTitle,
  StatusPill,
  buttonBlue,
  buttonInk,
  buttonWhite,
  formatDay,
  formatWhen,
  inputClass,
  labelClass,
  textLink,
} from "@/components/portal/ui";
import { makeCustomer, markReplied, saveLeadDetails, sendLeadEmailNow } from "@/app/admin/leads/actions";
import { requireAdmin } from "@/lib/auth";
import { isEmail } from "@/lib/contact-check";
import { cannotSend, leadEmailLabels } from "@/lib/lead-emails";
import { whatsappLink } from "@/lib/notify";
import {
  getLead,
  leadBusiness,
  leadName,
  leadStatus,
  leadStatuses,
  type LeadEmail,
  type LeadStatus,
} from "@/lib/store";

export const metadata = { title: "Lead" };

const done: Record<string, string> = {
  saved: "Saved.",
  email: "Email sent.",
  customer: "They're now a customer in Stripe. Make their first invoice from Invoices when you're ready.",
  "customer-no-deposit": "They're now a customer in Stripe. They booked during the offer, so there's no deposit to invoice.",
};

const errors: Record<string, string> = {
  status: "Choose a status.",
  email: "That email address doesn't look right.",
  "customer-email": "Stripe needs an email address for the customer. Add one below.",
  stripe: "Stripe didn't accept that. Check the details and try again.",
  "cant-send": "That email can't be sent to this lead.",
  "email-failed": "The email didn't go. Try again in a minute.",
};

export default async function LeadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const lead = await getLead(id);
  if (!lead) notFound();

  const status = leadStatus(lead);
  const contactRow = lead.rows.find(([label]) => /contact/i.test(label))?.[1];
  const phone = lead.phone ?? (contactRow && !isEmail(contactRow) ? contactRow : undefined);
  const wa = phone ? whatsappLink(phone) : null;
  const emails = Object.keys(leadEmailLabels) as LeadEmail[];

  return (
    <AdminShell>
      <p className="mb-6 text-sm">
        <Link href="/admin/leads" className={textLink}>All leads</Link>
      </p>
      <PageTitle
        eyebrow={`${{ contact: "Enquiry", referral: "Referral", "website-check": "Website check", manual: "Added by hand" }[lead.kind]} · ${formatWhen(lead.createdAt)}`}
        title={leadBusiness(lead) || leadName(lead) || "Unnamed lead"}
        lead={[leadName(lead), lead.need, lead.channel].filter(Boolean).join(" · ")}
      >
        <StatusPill label={leadStatuses[status]} />
      </PageTitle>

      {query.done && done[query.done] && (
        <div className="mb-8">
          <Notice tone="ok">{done[query.done]}</Notice>
        </div>
      )}
      {query.error && errors[query.error] && (
        <div className="mb-8">
          <Notice tone="error">{errors[query.error]}</Notice>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {lead.email && <a href={`mailto:${lead.email}`} className={buttonInk}>Email {lead.email}</a>}
        {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={buttonInk}>Call {phone}</a>}
        {wa && <a href={wa} target="_blank" rel="noreferrer" className={buttonWhite}>WhatsApp</a>}
        {status === "new" && (
          <form action={markReplied}>
            <input type="hidden" name="id" value={lead.id} />
            <SubmitButton pendingText="Saving..." className={buttonWhite}>I&apos;ve replied</SubmitButton>
          </form>
        )}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="grid content-start gap-8">
          <Card>
            <h2 className="font-display text-xl font-semibold tracking-tight">Progress</h2>
            <form action={saveLeadDetails} className="mt-5 grid gap-4 md:grid-cols-2">
              <input type="hidden" name="id" value={lead.id} />
              <label className="flex flex-col gap-2">
                <span className={labelClass}>Status</span>
                <select name="status" defaultValue={status} className={inputClass}>
                  {(Object.keys(leadStatuses) as LeadStatus[]).map((s) => (
                    <option key={s} value={s}>{leadStatuses[s]}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2">
                <span className={labelClass}>Follow up on</span>
                <input type="date" name="followUpOn" defaultValue={lead.followUpOn ?? ""} className={inputClass} />
              </label>
              <label className="flex flex-col gap-2">
                <span className={labelClass}>Email address</span>
                <input type="email" name="email" defaultValue={lead.email ?? ""} className={inputClass} />
              </label>
              <label className="flex flex-col gap-2">
                <span className={labelClass}>Site went live on</span>
                <input type="date" name="liveOn" defaultValue={lead.liveOn ?? ""} className={inputClass} />
              </label>
              <label className="flex flex-col gap-2 md:col-span-2">
                <span className={labelClass}>Notes</span>
                <textarea name="notes" rows={5} maxLength={4000} defaultValue={lead.notes ?? ""} className={inputClass} />
              </label>
              <div className="md:col-span-2">
                <SubmitButton pendingText="Saving..." className={`${buttonBlue} px-6 py-3`}>Save</SubmitButton>
              </div>
            </form>
            <p className="mt-4 text-sm text-ink/60">
              Set the live date once their site is up: the review request goes 14 days later and
              the referral ask 60 days later, as long as there&apos;s an email address.
            </p>
          </Card>

          <Card>
            <h2 className="font-display text-xl font-semibold tracking-tight">What they sent</h2>
            <dl className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
              {lead.rows.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-sm font-semibold">{label}</dt>
                  <dd className="whitespace-pre-line break-words text-ink/70">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <div className="grid content-start gap-8">
          <Card>
            <h2 className="font-display text-xl font-semibold tracking-tight">Won it?</h2>
            {lead.customerId ? (
              <p className="mt-3 text-ink/70">
                They&apos;re a customer in Stripe.{" "}
                <Link href={`/admin/invoices/new?customer=${lead.customerId}`} className={textLink}>
                  Make an invoice
                </Link>
                .
              </p>
            ) : (
              <form action={makeCustomer} className="mt-4 flex flex-col gap-4">
                <input type="hidden" name="id" value={lead.id} />
                <p className="text-ink/70">
                  Adds them to Stripe, marks the lead as won and opens a deposit invoice for the
                  plan they asked about.
                </p>
                {!lead.email && (
                  <label className="flex flex-col gap-2">
                    <span className={labelClass}>Their email (Stripe needs one)</span>
                    <input type="email" name="email" required className={inputClass} />
                  </label>
                )}
                <SubmitButton pendingText="Adding..." className={`${buttonBlue} py-3`}>
                  Make them a customer
                </SubmitButton>
              </form>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-xl font-semibold tracking-tight">Automatic emails</h2>
            {lead.optedOut && (
              <p className="mt-3 text-sm font-semibold">They&apos;ve asked not to get these.</p>
            )}
            <ul className="mt-4 flex flex-col gap-3">
              {emails.map((e) => {
                const sentAt = lead.sent?.[e];
                const blocked = cannotSend(lead, e);
                return (
                  <li key={e} className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm">
                      <span className="font-semibold">{leadEmailLabels[e]}</span>
                      <span className="block text-ink/60">
                        {sentAt ? `Sent ${formatWhen(sentAt)}` : blocked ?? "Not sent yet"}
                      </span>
                    </span>
                    {!blocked && (
                      <form action={sendLeadEmailNow}>
                        <input type="hidden" name="id" value={lead.id} />
                        <input type="hidden" name="email" value={e} />
                        <SubmitButton pendingText="Sending..." className={buttonWhite} confirm={`Send the ${leadEmailLabels[e].toLowerCase()} now?`}>
                          Send now
                        </SubmitButton>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
            {lead.liveOn && (
              <p className="mt-4 text-sm text-ink/60">Live since {formatDay(lead.liveOn)}.</p>
            )}
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
