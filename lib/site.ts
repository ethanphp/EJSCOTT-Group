// The live host. ejscott.co.uk redirects here, so canonicals and the sitemap must use it.
export const SITE_URL = "https://www.ejscott.co.uk";
// Link-preview image for WhatsApp, iMessage, Facebook and LinkedIn. Pages that set
// their own openGraph replace the layout's, so each one includes this explicitly.
export const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "EJSCOTT Group: websites, online booking and apps for local businesses",
};
// UK format: what local customers expect to see and type. The tel: link stays international.
export const PHONE_DISPLAY = "07942 672887";
export const PHONE_TEL = "tel:+447942672887";
export const PHONE_E164 = "+447942672887";
export const WHATSAPP = "https://wa.me/message/PSC3D7DUXKF6N1";
export const REPLY_PROMISE = "We reply to every enquiry the same working day.";

// Legal details, shown in the footer and privacy policy (required for a limited company).
// Must match Companies House exactly. If the registered office moves, change it here.
export const company = {
  legalName: "EJSCOTT Group Limited",
  number: "17589616",
  registeredIn: "England and Wales",
  registeredOffice: "58 Austen Paths, Stevenage, England, SG2 0NR",
  email: "ethan@ejscott.co.uk",
};

export type Billing = "monthly" | "once";

// All prices live here. Edit these and the pricing section and FAQs follow.
export const plans = [
  {
    name: "Starter website",
    need: "New website",
    audience: "Sole traders and small local businesses.",
    price: {
      monthly: { headline: "£39", unit: "/month", detail: "£99 deposit, then monthly. 12-month minimum." },
      once: { headline: "£595", unit: "one-off", detail: "Then £15/month for hosting and changes." },
    },
    features: [
      "Up to 5 pages, designed around your business",
      "Looks great on phones",
      "Contact form, click-to-call and map",
      "Set up so local customers can find you on Google",
      "Hosting, security and small changes, all handled",
    ],
    featured: false,
  },
  {
    name: "Website + bookings",
    need: "Website + bookings",
    audience: "Salons, barbers, tutors and anyone who takes appointments.",
    price: {
      monthly: { headline: "£59", unit: "/month", detail: "£149 deposit, then monthly. 12-month minimum." },
      once: { headline: "£995", unit: "one-off", detail: "Then £25/month for hosting and changes." },
    },
    features: [
      "Everything in Starter, up to 8 pages",
      "Online booking, open 24/7",
      "Customers get instant confirmations",
      "You set your services, prices and hours",
      "Changes done first, ahead of the queue",
    ],
    featured: true,
  },
  {
    name: "Custom built",
    need: "Custom build",
    audience: "Online shops, apps and software, built to fit.",
    price: {
      monthly: { headline: "From £2,500", unit: "", detail: "Fixed quote, paid in 2–3 stages. Support from £49/month." },
      once: { headline: "From £2,500", unit: "", detail: "Fixed quote, paid in 2–3 stages. Support from £49/month." },
    },
    features: [
      "Online shops that take payments",
      "iPhone, Android and web apps",
      "Customer portals and internal tools",
      "One fixed price, agreed up front",
      "Support from £49/month to keep it running",
    ],
    featured: false,
  },
];

export type PlanNeed = (typeof plans)[number]["need"];

// Referral rewards. Change them here and the referral page, banner and FAQ follow.
export const referral = {
  clientReward: "a month free",
  otherReward: "£50",
  friendDiscount: "£50 off",
};

// The short list under the pricing cards. List items, so short is fine.
export const promises = [
  "No hidden costs, ever",
  "Most websites live within a week",
  "Changes whenever you need them",
  "Hosting and security included",
];

// The named guarantee, shown beside pricing and the contact form. Built only from
// promises the site already makes, so it never claims more than is true.
export const guarantee = {
  name: "Our fixed-price promise",
  line: "The price we quote is the price you pay, with nothing added at the end."
};

// Shown under the plan cards: what every plan gets, whichever one you pick.
export const planIncludes =
  "Hosting, security and plain-English support come with every plan.";

// Care plans for sites that already exist (see /switch and the pricing section).
export const CARE_FROM = "£15/month";

// The side-by-side table under the plan cards. One value per plan, in `plans` order.
// true = included, false = not included, a string = included with a note.
export const comparison: { feature: string; values: (boolean | string)[] }[] = [
  { feature: "Pages", values: ["Up to 5", "Up to 8", "As many as it needs"] },
  { feature: "Designed around your business", values: [true, true, true] },
  { feature: "Looks great on phones", values: [true, true, true] },
  { feature: "Contact form, click-to-call and map", values: [true, true, true] },
  { feature: "Set up to be found on Google", values: [true, true, true] },
  { feature: "Online booking, open 24/7", values: [false, true, "If you need it"] },
  { feature: "Take payments online", values: [false, false, true] },
  { feature: "iPhone, Android and web apps", values: [false, false, true] },
  { feature: "Hosting, security and backups", values: [true, true, "With a support plan"] },
  { feature: "Small changes by text or email", values: [true, true, "With a support plan"] },
  { feature: "Your changes done first", values: [false, true, false] },
  { feature: "Full price agreed before we start", values: [true, true, true] },
  { feature: "Time to go live", values: ["Most within a week", "Date agreed up front", "Date agreed up front"] },
];

// The Google Business Profile reviews link. Leave empty until there are reviews to show.
export const GOOGLE_REVIEWS_URL = "";

// The "Ask for reviews" link from the Google Business Profile (Get more reviews → Share
// review form), e.g. https://g.page/r/XXXX/review. Review request emails use it.
// While it's empty they ask for a one-line quote by reply instead.
export const GOOGLE_REVIEW_LINK = "";

// A free Cal.com (or Calendly) link for a 15-minute call. Shown after the contact form
// is sent and in the confirmation email. Hidden while it's empty.
export const BOOK_CALL_URL = "";

// Automations that are switched off for now. true = paused; set to false to turn it back on
// (then redeploy). Pausing keeps all the code and data, it just stops it running.
export const paused = {
  // Telegram message to your phone for each new lead, and the 3pm "still waiting" nudge.
  phoneAlerts: true,
  // The Vercel Cron jobs (8am summary and offer reminders, 3pm nudge). Also blocks sending
  // offer reminders by hand, since the privacy policy says we don't send follow-ups.
  dailyJobs: true,
  // Review request 14 days after a client's site goes live, referral ask after 60.
  clientEmails: true,
};

// The /how-we-work page.
export const howWeWork = [
  { title: "You'll always deal with Ethan", copy: "From the first call to the hundredth small change, you talk to the person doing the work." },
  { title: "Plain English, always", copy: "We'll never ask you what a DNS record is." },
  { title: "The price we quote is the price you pay", copy: "You'll see the full cost before we start, and it won't creep up." },
  { title: "A reply the same day", copy: "Every enquiry gets an answer on the same working day." },
  { title: "Changes by text", copy: "When your prices or hours change, send us a message and we'll update the site." },
  { title: "Honest advice", copy: "If the cheaper plan does the job, we'll tell you." },
  { title: "We stick around", copy: "Hosting, security and updates are looked after for as long as you're with us." },
  { title: "Real work only", copy: "Every project on this site is a real business." },
];

export const needs = [
  "New website",
  "Website + bookings",
  "Online shop",
  "Custom build",
  "Changes to my current website",
  "Not sure yet",
];

export const work = [
  {
    image: "/djstevedee.png",
    tag: "Events DJ · Letchworth",
    title: "Modern DJ Website",
    copy: "A website that sells DJ Steve Dee before he's played a note, with his mixes, past events and a straightforward way to get a date in the diary.",
    href: "https://www.djstevedee.co.uk",
    caseStudy: "/work/djstevedee",
  },
  {
    image: "/hempteach.png",
    tag: "Tutor · Hertfordshire",
    title: "Tutoring Business",
    copy: "A calm, reassuring website for a Hertfordshire tutor, with clear subjects, real testimonials and an easy way to book a first lesson.",
    href: "https://www.hempteach.co.uk",
    caseStudy: "/work/hempteach",
  },
];

// The homepage's featured builds. Town and industry pages keep using `work`, which stays
// Hertfordshire-only and is indexed by `workIndex` in lib/industries.ts.
export const featuredWork: typeof work = [
  work[1],
  {
    image: "/work/stacc/card.webp",
    tag: "Live music nights · Dundee",
    title: "Live Music & Ticketing Website",
    copy: "A loud, poster-style website for STACC's live music nights in Dundee, with tickets on sale right on the homepage and the last few nights there to show what you missed.",
    href: "https://staccsessions.com",
    caseStudy: "/work/stacc",
  },
];

// Real client quotes only. Testimonial sections stay hidden until there's at least one.
// `caseStudy` is the slug of the matching /work page, if there is one.
export const testimonials: { quote: string; name: string; business: string; caseStudy?: string }[] = [];

export type Faq = { q: string; a: string };

// Order matters: service, town and industry pages pick entries 0, 2 and 3.
export const faqs: Faq[] = [
  {
    q: "How much does a website cost?",
    a: "A Starter website is £99 up front and then £39 a month, or £595 if you'd rather pay once. Booking websites start at £59 a month. Online shops and custom builds are quoted at a fixed price before any work begins.",
  },
  {
    q: "Should I pay monthly or all at once?",
    a: "Paying monthly keeps the upfront cost low and covers hosting, security and changes along the way. Paying once costs more on the day but less over the years, with a small monthly fee for hosting and changes. You get exactly the same website either way.",
  },
  {
    q: "Can I see a design before I pay?",
    a: "Yes. On our website plans we design your homepage first, so you can see what you're getting. If you like it, you pay the deposit and we build the rest, and if you don't, you owe us nothing.",
  },
  {
    q: "How long does it take?",
    a: "Most websites are live within a week of us getting your details and photos. Booking websites and custom builds take longer, and you'll have a date from us before we start.",
  },
  {
    q: "What's included in the monthly fee?",
    a: "Hosting, security and backups, plus the small changes every business needs now and then, like new prices, fresh photos or different opening hours. Send us a text or an email and we'll take care of it.",
  },
  {
    q: "Do I own my website?",
    a: "Your web address, your words and your photos are always yours. If you pay once, the whole website is yours too. On a monthly plan, you're free to take the site with you once the first 12 months are up.",
  },
  {
    q: "Do I need to sort anything technical?",
    a: "Nothing at all. We set up your web address, email and hosting for you, all registered in your name.",
  },
  {
    q: "Can you build an app or custom software?",
    a: "We can. That might be an iPhone or Android app, a web app, an online shop, a customer portal or a tool that saves you hours of admin. Tell us what it needs to do and we'll come back with a fixed price and a plan you can actually read.",
  },
  {
    q: "Do you have a referral scheme?",
    a: `We do. Introduce a business and, once they go ahead, you'll get ${referral.clientReward} if you're a client or ${referral.otherReward} if you're not, and they'll get ${referral.friendDiscount} their deposit. There's no limit on how many businesses you can refer.`,
  },
  {
    q: "I'm not in Hertfordshire. Can you still help?",
    a: "Of course. We're based in Stevenage, but plenty of our work happens over the phone, on video calls and on WhatsApp, so it doesn't matter where in the UK you are.",
  },
];

// Shared structured data for the business, reused on every page.
export const businessJsonLd = {
  "@type": "ProfessionalService",
  "@id": `${SITE_URL}/#business`,
  name: "EJSCOTT Group",
  legalName: company.legalName,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/logo.png`,
  telephone: PHONE_E164,
  priceRange: "££",
  description:
    "Websites, booking systems and apps for small businesses, designed, hosted and looked after for you.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Stevenage",
    addressRegion: "Hertfordshire",
    addressCountry: "GB",
  },
  founder: { "@type": "Person", name: "Ethan Scott" },
  areaServed: { "@type": "AdministrativeArea", name: "Hertfordshire" },
};
