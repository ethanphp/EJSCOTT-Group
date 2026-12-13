import "server-only";
import { createHash } from "node:crypto";

// The free website check: Google's PageSpeed Insights tests the page on a phone, and
// we turn the result into a few plain-English findings. Google does the fetching, so
// this server never requests the visitor's address itself.
//
// PAGESPEED_API_KEY is optional but recommended (free, Google Cloud console → APIs →
// PageSpeed Insights API → Credentials). Without one, Google allows only a handful of
// checks a day.

export type Finding = { level: "bad" | "warn" | "good"; title: string; detail: string };

export type CheckResult = {
  id: string;
  url: string;
  checkedAt: number;
  /** 0–100, Google's own four scores. */
  scores: { speed: number; google: number; accessibility: number; bestPractice: number };
  /** Seconds until the main content shows on a phone. */
  loadSeconds: number | null;
  secure: boolean;
  findings: Finding[];
};

const ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

/** A web address made safe to check, or null if it doesn't look like a public website. */
export function normaliseUrl(input: string): string | null {
  let value = input.trim();
  if (!value || value.length > 300) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (url.username || url.password || url.port) return null;
  if (!/^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/.test(host)) return null; // no IPs, no localhost
  if (/(^|\.)ejscott\.co\.uk$/.test(host)) return null;
  url.hash = "";
  url.search = "";
  return url.toString();
}

export const checkId = (url: string) => createHash("sha256").update(url).digest("hex").slice(0, 16);

type Audit = { score: number | null; numericValue?: number; displayValue?: string; details?: { overallSavingsBytes?: number } };
type Psi = {
  lighthouseResult?: {
    finalDisplayedUrl?: string;
    finalUrl?: string;
    categories: Record<string, { score: number | null }>;
    audits: Record<string, Audit | undefined>;
    runtimeError?: { code: string };
  };
  error?: { message?: string };
};

async function pagespeed(url: string) {
  const params = new URLSearchParams({ url, strategy: "mobile" });
  for (const c of ["performance", "seo", "accessibility", "best-practices"]) params.append("category", c);
  if (process.env.PAGESPEED_API_KEY) params.set("key", process.env.PAGESPEED_API_KEY);
  const res = await fetch(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(70_000), cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as Psi;
  if (!res.ok || !data.lighthouseResult || data.lighthouseResult.runtimeError) {
    throw new Error(data.error?.message ?? data.lighthouseResult?.runtimeError?.code ?? `PageSpeed ${res.status}`);
  }
  return data.lighthouseResult;
}

const pct = (s: number | null | undefined) => Math.round((s ?? 0) * 100);
const failed = (a: Audit | undefined) => a !== undefined && a.score !== null && a.score < 0.9;
const kb = (bytes: number) => `${Math.round(bytes / 1024).toLocaleString("en-GB")} KB`;

/** Runs the check. Tries https first, then http, since plenty of old sites have no padlock. */
export async function runWebsiteCheck(url: string): Promise<CheckResult> {
  let lh: Awaited<ReturnType<typeof pagespeed>>;
  let tested = url;
  try {
    lh = await pagespeed(url);
  } catch (first) {
    if (!url.startsWith("https://")) throw first;
    tested = url.replace(/^https:/, "http:");
    lh = await pagespeed(tested);
  }

  const finalUrl = lh.finalDisplayedUrl ?? lh.finalUrl ?? tested;
  const secure = finalUrl.startsWith("https://");
  const a = lh.audits;
  const scores = {
    speed: pct(lh.categories.performance?.score),
    google: pct(lh.categories.seo?.score),
    accessibility: pct(lh.categories.accessibility?.score),
    bestPractice: pct(lh.categories["best-practices"]?.score),
  };
  const lcp = a["largest-contentful-paint"]?.numericValue;
  const loadSeconds = typeof lcp === "number" ? Math.round(lcp / 100) / 10 : null;

  const findings: Finding[] = [];
  if (!secure) {
    findings.push({
      level: "bad",
      title: "No padlock",
      detail: "The site isn't secure (no https), so Chrome shows visitors a \"Not secure\" warning and Google ranks it lower.",
    });
  }
  if (failed(a["viewport"])) {
    findings.push({
      level: "bad",
      title: "Not set up for phones",
      detail: "The page isn't told to fit a phone screen, so visitors have to pinch and zoom. Most local searches happen on a phone.",
    });
  }
  if (loadSeconds !== null) {
    findings.push(
      loadSeconds > 4
        ? { level: "bad", title: `Takes ${loadSeconds}s to load on a phone`, detail: "Over 4 seconds and a lot of visitors give up and go back to Google. Under 2.5 seconds is the aim." }
        : loadSeconds > 2.5
          ? { level: "warn", title: `Takes ${loadSeconds}s to load on a phone`, detail: "A bit slow. Under 2.5 seconds is the aim, and it would help with Google too." }
          : { level: "good", title: `Loads in ${loadSeconds}s on a phone`, detail: "Quick. That's good for visitors and for Google." }
    );
  }
  if (failed(a["is-crawlable"])) {
    findings.push({ level: "bad", title: "Hidden from Google", detail: "The page tells search engines not to list it, so it won't come up in searches." });
  }
  if (failed(a["document-title"])) {
    findings.push({ level: "bad", title: "No page title", detail: "Google uses the title as the blue link in search results, and this page doesn't have one." });
  }
  if (failed(a["meta-description"])) {
    findings.push({ level: "warn", title: "No description for Google", detail: "Without one, Google picks some text from the page to show under your link, and it's rarely the best bit." });
  }
  const imageBytes = Math.max(
    a["image-delivery-insight"]?.details?.overallSavingsBytes ?? 0,
    (a["uses-optimized-images"]?.details?.overallSavingsBytes ?? 0) + (a["modern-image-formats"]?.details?.overallSavingsBytes ?? 0),
    a["uses-responsive-images"]?.details?.overallSavingsBytes ?? 0
  );
  if (imageBytes > 300 * 1024) {
    findings.push({ level: "warn", title: "Photos are heavier than they need to be", detail: `About ${kb(imageBytes)} could be saved, which is a big part of why pages feel slow on mobile data.` });
  }
  if (failed(a["font-size"])) {
    findings.push({ level: "warn", title: "Text is small on phones", detail: "Some of the text is too small to read comfortably without zooming in." });
  }
  if (scores.accessibility < 80) {
    findings.push({ level: "warn", title: "Hard for some visitors to use", detail: "Things like low-contrast text or unlabelled buttons make the site harder to read and use, especially for older customers." });
  }
  if (failed(a["errors-in-console"])) {
    findings.push({ level: "warn", title: "Errors behind the scenes", detail: "The page reports errors as it loads. Visitors may not notice, but something on it is broken." });
  }
  if (scores.google >= 90 && !findings.some((f) => f.level === "bad")) {
    findings.push({ level: "good", title: "Google can read it properly", detail: "The basics Google looks for are in place." });
  }

  const order = { bad: 0, warn: 1, good: 2 };
  findings.sort((x, y) => order[x.level] - order[y.level]);

  return { id: checkId(url), url: finalUrl, checkedAt: Date.now(), scores, loadSeconds, secure, findings };
}

/** One overall mark out of 100, weighted towards what costs customers. */
export function overallScore(r: CheckResult) {
  const s = r.scores;
  let score = s.speed * 0.4 + s.google * 0.3 + s.accessibility * 0.15 + s.bestPractice * 0.15;
  if (!r.secure) score -= 15;
  return Math.max(0, Math.min(100, Math.round(score)));
}

/** The result as label/value rows, for the lead email and admin. */
export function checkRows(r: CheckResult): [string, string][] {
  return [
    ["Website", r.url],
    ["Overall", `${overallScore(r)}/100`],
    ["Scores", `Speed ${r.scores.speed}, Google ${r.scores.google}, Accessibility ${r.scores.accessibility}, Best practice ${r.scores.bestPractice}`],
    ["Problems", r.findings.filter((f) => f.level !== "good").map((f) => f.title).join("; ") || "None found"],
  ];
}
