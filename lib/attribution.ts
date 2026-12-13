// Where an enquiry came from: the first page of the visit, the site that sent the
// visitor and any utm_ tags on the link. Shared by the browser (which records it)
// and the server (which turns it into a channel name), so keep it free of server code.
//
// Recorded in sessionStorage, so it's gone when the tab closes, holds no identifier
// and only ever leaves the browser inside a form the visitor chooses to send.

export type Attribution = {
  landing: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
};

export const ATTRIBUTION_KEY = "ejs_first_touch";

const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|search\.brave)\./;
const SOCIAL: [RegExp, string][] = [
  [/(^|\.)(facebook|fb)\.(com|me)$|(^|\.)m\.facebook\.com$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)linkedin\.com$|(^|\.)lnkd\.in$/, "LinkedIn"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "X"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)nextdoor\.(com|co\.uk)$/, "Nextdoor"],
  [/(^|\.)whatsapp\.com$|(^|\.)wa\.me$/, "WhatsApp"],
];

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/** A short, human name for where the lead came from, e.g. "Google search" or "Instagram (festive-sale)". */
export function channelOf(a: Partial<Attribution> | null | undefined): string {
  if (!a) return "Unknown";
  const campaign = a.utmCampaign ? ` (${a.utmCampaign})` : "";
  if (a.utmSource) {
    const source = a.utmSource.toLowerCase();
    const named = SOCIAL.find(([, name]) => name.toLowerCase() === source)?.[1];
    if (source === "gbp" || source === "google-business" || source === "googlebusiness") {
      return `Google Business Profile${campaign}`;
    }
    return `${named ?? a.utmSource}${a.utmMedium ? ` ${a.utmMedium}` : ""}${campaign}`;
  }
  const h = host(a.referrer ?? "");
  if (!h) return "Direct or app";
  if (h.endsWith("ejscott.co.uk")) return "Direct or app";
  if (SEARCH.test(h)) {
    const engine = h.match(/(google|bing|duckduckgo|yahoo|ecosia|brave)/)?.[1] ?? "Search";
    return `${engine[0].toUpperCase()}${engine.slice(1)} search`;
  }
  const social = SOCIAL.find(([re]) => re.test(h));
  if (social) return social[1];
  return `Link from ${h}`;
}

/** Browser only. The visit's first touch, or null if none was recorded. */
export function readAttribution(): Attribution | null {
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}
