#!/usr/bin/env node
// Finds Hertfordshire businesses that need a website, or a better one, and keeps
// them in a spreadsheet you can work through: reports/prospects/prospects.csv.
//
// It searches Google Maps (Places API) for each kind of business in each town on
// the site, then flags the ones with no website, only a Facebook or Instagram page,
// a DIY builder site, or no padlock. With --check it also runs Google's speed test
// on their sites. Run it again any time: new businesses are added, and anything you
// typed in the Status and Notes columns is kept.
//
// Needs Node 22.6 or later (it reads lib/towns.ts and lib/industries.ts directly),
// and GOOGLE_PLACES_API_KEY in .env.local or the environment: Google Cloud console →
// enable "Places API (New)" → Credentials → API key. Google charges per search after
// a free monthly allowance, so set a budget alert. --check also uses PAGESPEED_API_KEY.
//
//   node scripts/find-prospects.mjs --dry-run                 # list the searches, spend nothing
//   node scripts/find-prospects.mjs --town hitchin,stevenage --trade barber,electrician
//   node scripts/find-prospects.mjs --check --check-max 30
//
// Contacting them (UK rules, PECR): you can phone, visit or write to any business,
// as long as the number isn't on the TPS/CTPS register for calls. Cold marketing
// EMAILS are only allowed to limited companies and LLPs, and must say who you are
// and offer an opt-out. Sole traders and partnerships count as individuals: don't
// email them unless they've agreed to it. The "Company type" column is a guess from
// the name, so check Companies House before emailing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { towns } = await import(new URL("../lib/towns.ts", import.meta.url));
const { industries } = await import(new URL("../lib/industries.ts", import.meta.url));

try {
  process.loadEnvFile(join(root, ".env.local"));
} catch {
  // No .env.local: use the environment as it is.
}

/* ---------- Options ---------- */

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const list = (value) => (value ? value.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean) : null);

if (flag("help")) {
  console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 26).join("\n").replace(/^\/\/ ?/gm, ""));
  process.exit(0);
}

const dryRun = flag("dry-run");
const pages = Math.min(3, Math.max(1, Number(option("pages", "1")) || 1));
const maxSearches = Number(option("max-searches", "60")) || 60;
const check = flag("check");
const checkMax = Number(option("check-max", "25")) || 25;
const townFilter = list(option("town"));
const tradeFilter = list(option("trade"));

// Real search terms for each industry page. Start-ups aren't something you find on a map.
const tradesByIndustry = {
  "hair-and-beauty-salons": ["hair salon", "beauty salon", "nail salon"],
  barbers: ["barber"],
  tradespeople: ["electrician", "plumber", "builder", "roofer", "painter and decorator"],
  "cafes-and-restaurants": ["cafe", "restaurant"],
  "djs-and-entertainers": ["mobile DJ"],
  tutors: ["tutor"],
  "personal-trainers-and-gyms": ["personal trainer", "gym"],
  cleaners: ["cleaning service"],
  "dog-groomers-and-pet-services": ["dog groomer"],
  photographers: ["photographer"],
  "therapists-and-wellbeing": ["massage therapist", "counsellor"],
  "shops-and-retail": ["gift shop", "boutique"],
};

const trades = industries.flatMap((i) => (tradesByIndustry[i.slug] ?? []).map((t) => ({ trade: t, industry: i.name })));
const chosenTowns = towns.filter((t) => !townFilter || townFilter.includes(t.slug) || townFilter.includes(t.name.toLowerCase()));
const chosenTrades = trades.filter((t) => !tradeFilter || tradeFilter.includes(t.trade.toLowerCase()));
const searches = chosenTowns.flatMap((town) => chosenTrades.map((t) => ({ town, ...t })));

if (searches.length === 0) {
  console.error("Nothing to search. Check --town and --trade against lib/towns.ts and the list in this script.");
  process.exit(1);
}
if (dryRun) {
  for (const s of searches) console.log(`${s.trade} in ${s.town.name}`);
  console.log(`\n${searches.length} searches, up to ${pages} page(s) each. Nothing was sent.`);
  process.exit(0);
}
if (searches.length > maxSearches) {
  console.error(
    `That's ${searches.length} searches, more than --max-searches ${maxSearches}. Narrow it with --town or --trade, or raise the limit.`
  );
  process.exit(1);
}

const KEY = process.env.GOOGLE_PLACES_API_KEY;
if (!KEY) {
  console.error("Set GOOGLE_PLACES_API_KEY in .env.local first (see the top of this file).");
  process.exit(1);
}

/* ---------- Google Places ---------- */

const FIELDS = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.nationalPhoneNumber",
  "places.websiteUri",
  "places.rating",
  "places.userRatingCount",
  "places.googleMapsUri",
  "places.businessStatus",
  "nextPageToken",
].join(",");

async function searchPlaces(query) {
  const found = [];
  let pageToken;
  for (let page = 0; page < pages; page++) {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY, "X-Goog-FieldMask": FIELDS },
      body: JSON.stringify({ textQuery: query, regionCode: "GB", languageCode: "en-GB", pageSize: 20, pageToken }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? `Places API ${res.status}`);
    found.push(...(data.places ?? []));
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }
  return found;
}

/* ---------- Judging the website ---------- */

const SOCIAL = /(^|\.)(facebook\.com|fb\.me|instagram\.com|linktr\.ee|tiktok\.com|x\.com|twitter\.com)$/;
const BUILDERS = [
  [/(^|\.)(wixsite\.com|wix\.com)$/, "Wix"],
  [/(^|\.)squarespace\.com$/, "Squarespace"],
  [/(^|\.)(godaddysites\.com|business\.site)$/, "GoDaddy/Google site"],
  [/(^|\.)weebly\.com$/, "Weebly"],
  [/(^|\.)(jimdosite\.com|jimdo\.com)$/, "Jimdo"],
  [/(^|\.)(yolasite\.com|webs\.com|site123\.me|mystrikingly\.com|wordpress\.com)$/, "Free builder"],
];

function judge(website) {
  if (!website) return { priority: 1, reason: "No website" };
  let url;
  try {
    url = new URL(website);
  } catch {
    return { priority: 2, reason: "Website link is broken" };
  }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (SOCIAL.test(host)) return { priority: 1, reason: `Only a ${host.split(".")[0]} page` };
  const builder = BUILDERS.find(([re]) => re.test(host));
  if (builder) return { priority: 2, reason: `DIY site on ${builder[1]} address` };
  if (url.protocol === "http:") return { priority: 2, reason: "No padlock (http)" };
  return { priority: 3, reason: "Has a website" };
}

async function speedTest(website) {
  const params = new URLSearchParams({ url: website, strategy: "mobile", category: "performance" });
  if (process.env.PAGESPEED_API_KEY) params.set("key", process.env.PAGESPEED_API_KEY);
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, {
      signal: AbortSignal.timeout(70_000),
    });
    const data = await res.json();
    const lh = data.lighthouseResult;
    if (!lh) return { score: "", load: "" };
    const lcp = lh.audits?.["largest-contentful-paint"]?.numericValue;
    return {
      score: String(Math.round((lh.categories?.performance?.score ?? 0) * 100)),
      load: typeof lcp === "number" ? `${(lcp / 1000).toFixed(1)}s` : "",
    };
  } catch {
    return { score: "", load: "" };
  }
}

const companyType = (name) => (/\b(ltd|limited|llp|plc)\b\.?/i.test(name) ? "Limited (from name)" : "Unknown: check before emailing");

/* ---------- CSV ---------- */

const COLUMNS = [
  "Priority",
  "Reason",
  "Business",
  "Trade",
  "Town",
  "Phone",
  "Website",
  "Speed score",
  "Load time",
  "Rating",
  "Reviews",
  "Company type",
  "Address",
  "Google Maps",
  "Place ID",
  "First found",
  "Status",
  "Notes",
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.some((v) => v !== ""));
  return (body ?? []).map((r) => Object.fromEntries((header ?? []).map((h, i) => [h, r[i] ?? ""])));
}

// Spreadsheet apps run cells starting with = + - @ as formulas, so those get a leading quote.
const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/* ---------- Run ---------- */

const outDir = join(root, "reports", "prospects");
const outFile = join(outDir, "prospects.csv");
mkdirSync(outDir, { recursive: true });

const existing = existsSync(outFile) ? parseCsv(readFileSync(outFile, "utf8").replace(/^﻿/, "")) : [];
const byId = new Map(existing.map((r) => [r["Place ID"], r]));
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
let added = 0;

for (const [n, s] of searches.entries()) {
  const query = `${s.trade} in ${s.town.name}, Hertfordshire`;
  process.stdout.write(`[${n + 1}/${searches.length}] ${query}... `);
  let places;
  try {
    places = await searchPlaces(query);
  } catch (error) {
    console.log(`failed: ${error.message}`);
    continue;
  }
  let kept = 0;
  for (const p of places) {
    if (p.businessStatus && p.businessStatus !== "OPERATIONAL") continue;
    // Google returns nearby towns too. Keep the ones in this town; other runs pick up the rest.
    if (!p.formattedAddress?.toLowerCase().includes(s.town.name.toLowerCase())) continue;
    const name = p.displayName?.text ?? "";
    const { priority, reason } = judge(p.websiteUri);
    const previous = byId.get(p.id);
    byId.set(p.id, {
      ...previous,
      Priority: String(priority),
      Reason: reason,
      Business: name,
      Trade: previous?.Trade || s.trade,
      Town: s.town.name,
      Phone: p.nationalPhoneNumber ?? "",
      Website: p.websiteUri ?? "",
      Rating: p.rating != null ? String(p.rating) : "",
      Reviews: p.userRatingCount != null ? String(p.userRatingCount) : "",
      "Company type": companyType(name),
      Address: p.formattedAddress ?? "",
      "Google Maps": p.googleMapsUri ?? "",
      "Place ID": p.id,
      "First found": previous?.["First found"] || today,
      Status: previous?.Status ?? "",
      Notes: previous?.Notes ?? "",
    });
    if (!previous) added++;
    kept++;
  }
  console.log(`${kept} in ${s.town.name}`);
}

if (check) {
  const toTest = [...byId.values()].filter((r) => r.Website && r.Priority !== "1" && !r["Speed score"]).slice(0, checkMax);
  for (const [n, r] of toTest.entries()) {
    process.stdout.write(`Speed test ${n + 1}/${toTest.length}: ${r.Website}... `);
    const { score, load } = await speedTest(r.Website);
    r["Speed score"] = score;
    r["Load time"] = load;
    if (score && Number(score) < 50 && r.Priority === "3") {
      r.Priority = "2";
      r.Reason = `Slow website (${score}/100)`;
    }
    console.log(score ? `${score}/100` : "couldn't test");
  }
}

// Best first: no website, then the busiest (most reviews) within each priority.
const rows = [...byId.values()].sort(
  (a, b) => Number(a.Priority) - Number(b.Priority) || Number(b.Reviews || 0) - Number(a.Reviews || 0)
);
writeFileSync(outFile, `﻿${[COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => cell(r[c])).join(","))].join("\r\n")}\r\n`);

const count = (p) => rows.filter((r) => r.Priority === p).length;
console.log(
  `\n${added} new, ${rows.length} in total: ${count("1")} with no website or only a social page, ${count("2")} with a weak site.`
);
console.log(`Saved to ${outFile}`);
console.log("Phone, visit or write first. Only email limited companies (see the top of this script).");
