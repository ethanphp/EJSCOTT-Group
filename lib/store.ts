import "server-only";
import { randomBytes } from "node:crypto";
import { Redis } from "@upstash/redis";

// Upstash Redis keeps a copy of every lead (so one is never lost if an email
// fails) and daily counts of form steps and contact taps. Add it in Vercel →
// Storage → Upstash for Redis; that sets the KV_REST_API_* variables.
// Without them the site still works: leads are emailed, nothing is stored.
//
// The database can be shared with other projects: every key this site writes
// starts with PREFIX, so it never touches anyone else's data.

let client: Redis | null | undefined;

function redis() {
  if (client === undefined) {
    const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
    client = url && token ? new Redis({ url, token }) : null;
  }
  return client;
}

export function storeConfigured() {
  return redis() !== null;
}

const PREFIX = "ejscott:";

/* ---------- Leads ---------- */

const LEADS = `${PREFIX}leads`; // sorted set of lead ids, scored by time
const leadKey = (id: string) => `${PREFIX}lead:${id}`;

export type LeadKind = "contact" | "referral" | "website-check" | "manual";

export const leadStatuses = {
  new: "New",
  replied: "Replied",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
} as const;

export type LeadStatus = keyof typeof leadStatuses;

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && Object.hasOwn(leadStatuses, value);
}

/** Automatic emails a lead can be sent. Each goes at most once, recorded in `sent`. */
export type LeadEmail = "offer-liveby" | "offer-ends" | "review" | "referral";

export type StoredLead = {
  id: string;
  kind: LeadKind;
  createdAt: number;
  /** Label/value pairs, the same ones that go in the email. */
  rows: [string, string][];
  /** Where the form was sent from. */
  source: string;
  /** null until the email has been tried. */
  emailed: boolean | null;

  // Added in December 2026. Older leads don't have these; read them with the helpers below.
  name?: string;
  business?: string;
  email?: string;
  phone?: string;
  need?: string;
  /** The offer's name, if the enquiry came in while one was running (lib/offer.ts). */
  offer?: string;
  /** Where the visitor came from, e.g. "Google search" (lib/attribution.ts). */
  channel?: string;
  /** The first page of their visit. */
  landing?: string;

  status?: LeadStatus;
  statusAt?: number;
  notes?: string;
  /** YYYY-MM-DD. The daily email lists leads whose follow-up day has come. */
  followUpOn?: string;
  /** YYYY-MM-DD the client's site went live. Review and referral emails count from here. */
  liveOn?: string;
  /** Stripe customer id, once they've been made a customer. */
  customerId?: string;
  /** When each automatic email went, by type. */
  sent?: Partial<Record<LeadEmail, number>>;
  /** They asked not to get any more automatic emails. */
  optedOut?: boolean;
};

export const leadStatus = (lead: StoredLead): LeadStatus => lead.status ?? "new";

/** A row's value by its label, for leads saved before the named fields existed. */
export function leadRow(lead: StoredLead, label: string) {
  return lead.rows.find(([l]) => l === label)?.[1];
}

export function leadName(lead: StoredLead) {
  return lead.name ?? leadRow(lead, "Name") ?? "";
}

export function leadBusiness(lead: StoredLead) {
  return lead.business ?? leadRow(lead, "Business") ?? leadRow(lead, "Business referred") ?? "";
}

/** Saves a lead. Returns its id, or null if it couldn't be saved. */
export async function saveLead(lead: Omit<StoredLead, "id" | "createdAt" | "emailed">) {
  const db = redis();
  if (!db) return null;
  const createdAt = Date.now();
  const id = `${createdAt.toString(36)}-${randomBytes(4).toString("hex")}`;
  const record: StoredLead = { ...lead, id, createdAt, emailed: null, status: lead.status ?? "new", statusAt: createdAt };
  try {
    await db.multi().set(leadKey(id), record).zadd(LEADS, { score: createdAt, member: id }).exec();
    return id;
  } catch (error) {
    console.error("Lead save error", error);
    return null;
  }
}

export async function getLead(id: string) {
  const db = redis();
  if (!db || !/^[a-z0-9]+-[a-f0-9]{8}$/.test(id)) return null;
  return db.get<StoredLead>(leadKey(id));
}

/** Changes some of a lead's fields. Returns the updated lead, or null if it isn't there. */
export async function updateLead(id: string, change: Partial<Omit<StoredLead, "id" | "createdAt">>) {
  const db = redis();
  if (!db) return null;
  const record = await db.get<StoredLead>(leadKey(id));
  if (!record) return null;
  const updated: StoredLead = { ...record, ...change };
  if (change.status && change.status !== record.status) updated.statusAt = Date.now();
  await db.set(leadKey(id), updated);
  return updated;
}

/** Notes that an automatic email went, so it's never sent twice. */
export async function markLeadSent(id: string, email: LeadEmail) {
  const record = await getLead(id);
  if (record) await updateLead(id, { sent: { ...record.sent, [email]: Date.now() } });
}

export async function markLeadEmailed(id: string, emailed: boolean) {
  try {
    await updateLead(id, { emailed });
  } catch (error) {
    console.error("Lead update error", error);
  }
}

/** Newest first. */
export async function listLeads(limit = 500) {
  const db = redis();
  if (!db) return [];
  const ids = await db.zrange<string[]>(LEADS, 0, limit - 1, { rev: true });
  if (ids.length === 0) return [];
  const records = await db.mget<(StoredLead | null)[]>(...ids.map(leadKey));
  return records.filter((r): r is StoredLead => r !== null);
}

/* ---------- Limits and short-lived cache ---------- */

/** Counts a hit against `key`. True if it's over `max` within `seconds`. Never throws. */
export async function overLimit(key: string, max: number, seconds: number) {
  const db = redis();
  if (!db) return false;
  try {
    const k = `${PREFIX}limit:${key}`;
    const [count] = (await db.multi().incr(k).expire(k, seconds, "NX").exec()) as [number, unknown];
    return count > max;
  } catch {
    return false;
  }
}

export async function cacheGet<T>(key: string) {
  const db = redis();
  if (!db) return null;
  try {
    return await db.get<T>(`${PREFIX}cache:${key}`);
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, seconds: number) {
  const db = redis();
  if (!db) return;
  try {
    await db.set(`${PREFIX}cache:${key}`, value, { ex: seconds });
  } catch {
    // A cache miss next time is fine.
  }
}

/* ---------- Tracking ---------- */

// Every event the site may record. Anything else sent to /api/track is ignored.
export const trackedEvents = {
  form_seen: "Saw the form",
  form_step_2: "Reached step 2",
  form_step_3: "Reached step 3",
  form_sent: "Sent the form",
  form_failed: "Form failed",
  call_tap: "Tapped Call",
  whatsapp_tap: "Tapped WhatsApp",
  email_tap: "Tapped email",
  book_tap: "Tapped Book a call",
  check_run: "Ran a website check",
  check_sent: "Asked for the report",
} as const;

export type TrackedEvent = keyof typeof trackedEvents;

export function isTrackedEvent(value: unknown): value is TrackedEvent {
  return typeof value === "string" && Object.hasOwn(trackedEvents, value);
}

const STATS_DAYS_KEPT = 400;

function dayKey(date: Date) {
  // UK date, so a lead at 11pm counts on the right day.
  return `${PREFIX}stats:${date.toLocaleDateString("en-CA", { timeZone: "Europe/London" })}`;
}

/** Adds one to today's count for this event on this page. Never throws. */
export async function track(event: TrackedEvent, page: string) {
  const db = redis();
  if (!db) return;
  const key = dayKey(new Date());
  try {
    await db
      .multi()
      .hincrby(key, `${event}|${page}`, 1)
      .expire(key, STATS_DAYS_KEPT * 24 * 60 * 60)
      .exec();
  } catch (error) {
    console.error("Track error", error);
  }
}

export type PageStats = { page: string; counts: Record<TrackedEvent, number> };

/** Totals per page for the last `days` days, busiest page first. */
export async function statsForDays(days: number) {
  const db = redis();
  if (!db) return [];
  const pipe = db.pipeline();
  for (let i = 0; i < days; i++) {
    pipe.hgetall<Record<string, number>>(dayKey(new Date(Date.now() - i * 24 * 60 * 60 * 1000)));
  }
  const results = (await pipe.exec()) as (Record<string, number> | null)[];

  const byPage = new Map<string, Record<TrackedEvent, number>>();
  for (const day of results) {
    if (!day) continue;
    for (const [field, value] of Object.entries(day)) {
      const [event, page] = field.split("|");
      if (!isTrackedEvent(event) || !page) continue;
      let counts = byPage.get(page);
      if (!counts) {
        counts = Object.fromEntries(Object.keys(trackedEvents).map((k) => [k, 0])) as Record<TrackedEvent, number>;
        byPage.set(page, counts);
      }
      counts[event] += Number(value) || 0;
    }
  }

  const total = (c: Record<TrackedEvent, number>) => Object.values(c).reduce((a, b) => a + b, 0);
  return Array.from(byPage, ([page, counts]) => ({ page, counts }) as PageStats).sort(
    (a, b) => total(b.counts) - total(a.counts)
  );
}

/** Keeps stored page paths short and free of query strings. */
export function cleanPage(value: unknown) {
  if (typeof value !== "string") return "/";
  const path = value.split(/[?#]/)[0].slice(0, 100);
  return /^\/[\w\-/]*$/.test(path) ? path : "/";
}

/** Today's date in the UK as YYYY-MM-DD, the format date inputs use. */
export function ukDate(date = new Date()) {
  return date.toLocaleDateString("en-CA", { timeZone: "Europe/London" });
}

/** Whole days from one YYYY-MM-DD date to another. */
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** The time `days` days ago, in milliseconds. */
export function daysAgo(days: number) {
  return Date.now() - days * 86_400_000;
}
