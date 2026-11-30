import type { PlanNeed } from "@/lib/site";

// The December sale. Every piece of the offer on the site reads from here and switches
// itself on and off by date, so nothing needs changing on 1 December or 1 January.
// Pages re-render at least every 15 minutes (`revalidate` in app/layout.tsx), so the
// switch happens within 15 minutes of each date.
//
// To run it again next year, change the dates (and the copy, if the offer changes).
// The UK is on GMT in December, so these UTC times are UK times.
export const offer = {
  name: "New Year Head Start",
  starts: new Date("2026-12-01T00:00:00Z"),
  /** The first moment the offer is over: midnight at the end of 31 December. */
  ends: new Date("2027-01-01T00:00:00Z"),
  /** Book before this to be live by New Year (the end of Friday 18 December). */
  liveBy: new Date("2026-12-19T00:00:00Z"),
  endsLabel: "31 December",
  liveByLabel: "Friday 18 December",
};

/** What each plan gets during the offer, keyed by the plan's `need`. */
export const offerPlans: Partial<
  Record<PlanNeed, { tag: string; monthlyWas?: string; monthlyDetail?: string; onceWas?: string; onceHeadline?: string; note?: string }>
> = {
  "New website": {
    tag: "£0 deposit",
    monthlyWas: "£99 deposit",
    monthlyDetail: "£0 deposit in December, then monthly. 12-month minimum.",
    onceWas: "£595",
    onceHeadline: "£495",
  },
  "Website + bookings": {
    tag: "£0 deposit",
    monthlyWas: "£149 deposit",
    monthlyDetail: "£0 deposit in December, then monthly. 12-month minimum.",
    onceWas: "£995",
    onceHeadline: "£845",
  },
  "Custom build": {
    tag: "3 months' support free",
    note: "Book in December and your first 3 months of support are free.",
  },
};

/** Shown under "Read the small print" in the offer section. */
export const offerTerms = [
  "For new customers who approve their quote and sign their agreement by 11:59pm on 31 December 2026. The build itself can start in January.",
  "Monthly plans: no deposit. The 12-month minimum still applies.",
  "Pay once: £100 off a Starter website (£495) and £150 off Website + bookings (£845).",
  "Custom builds: the first 3 months of support are free.",
  "Switching an existing website to a care plan: the first month is free.",
  "To be live before New Year, book by Friday 18 December. Most websites are live within a week of us getting your details and photos.",
  "The £50 referral discount doesn't combine with the deposit waiver, but the person who referred you still gets their reward.",
];

export function offerActive(now = new Date()) {
  // Set OFFER_PREVIEW=1 when running the dev server to see the offer before it starts.
  if (process.env.OFFER_PREVIEW === "1") return true;
  return now >= offer.starts && now < offer.ends;
}

/** True on the last day of the offer. */
export function offerLastDay(now = new Date()) {
  return offerActive(now) && offer.ends.getTime() - now.getTime() <= 24 * 60 * 60 * 1000;
}

/** The deadline sticker changes as the month goes on. */
export function offerSticker(now = new Date()) {
  if (offerLastDay(now)) return "Last day: ends at midnight";
  if (now < offer.liveBy) return "Book by 18 Dec, live by New Year";
  return "Ends 31 Dec";
}
