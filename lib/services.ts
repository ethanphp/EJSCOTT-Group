import { plans, type Faq, type PlanNeed } from "@/lib/site";

// One page per service at /services/[slug], and the service cards on the homepage.
// Everything speaks as "we", as BRANDING.md asks.
export type Service = {
  slug: string;
  /** Short name for menus and footer links. */
  name: string;
  /** Homepage card title. */
  title: string;
  /** Homepage card copy. */
  card: string;
  /** Plan whose price the card shows and whose pricing card is highlighted. */
  plan: PlanNeed;
  /** What the contact form is preset to. */
  need: string;
  /** Page <title> and meta description hook. */
  metaTitle: string;
  hook: string;
  /** Page headline (plain text: stickers are for the homepage hero only). */
  headline: string;
  lead: string;
  features: { title: string; copy: string }[];
  faqs: Faq[];
  /** Industry slugs from lib/industries.ts to link to. */
  industries: string[];
  cta: string;
};

/** "From £39/month" or "From £2,500", straight from the plan's monthly price. */
export function fromPrice(need: PlanNeed) {
  const plan = plans.find((p) => p.need === need);
  if (!plan) return "";
  const { headline, unit } = plan.price.monthly;
  return headline.startsWith("From") ? headline : `From ${headline}${unit}`;
}

export const services: Service[] = [
  {
    slug: "websites",
    name: "Websites",
    title: "Websites",
    card: "Designed around your customers, and updated whenever you send us a text.",
    plan: "New website",
    need: "New website",
    metaTitle: "Small Business Websites, Built & Managed",
    hook: "Websites for small businesses, designed and built for you and kept up to date for as long as you need them.",
    headline: "A website that keeps working long after launch day.",
    lead: "We design it, build it and keep it up to date for years. Most websites are live within a week.",
    features: [
      { title: "Made for your business", copy: "We start with your services, your area and the customers you want more of, rather than a template with your logo dropped in." },
      { title: "Built for phones first", copy: "Most people will meet your business on their phone, often while they're out and about, so that's the screen we design for first." },
      { title: "Easy to get in touch", copy: "Click-to-call, a short contact form and a map sit exactly where people look for them, so an interested visitor becomes an enquiry." },
      { title: "Set up to be found", copy: "We set the site up for the searches your customers actually make, like the service you offer and the town you offer it in." },
      { title: "Hosting looked after", copy: "Keeping the site online, secure and backed up is part of the plan, and it's something you'll never need to think about." },
      { title: "Changes by text", copy: "When your prices, photos or opening hours change, send us a message and we'll update the site for you." },
    ],
    faqs: [
      { q: "Do I need to write the words myself?", a: "Not at all. Tell us about your business on a call and we'll write the copy for you, then you read it through and tell us what to change." },
      { q: "What if I already have photos and a logo?", a: "We'll put them to good use. If you don't have a logo yet, we'll set your business name in a clean style that suits you." },
      { q: "Can I add pages later?", a: "Of course. The Starter plan covers up to five pages, and if you need more down the line we'll give you the price before we add them." },
    ],
    industries: ["tradespeople", "cafes-and-restaurants", "cleaners", "photographers"],
    cta: "Get a quote",
  },
  {
    slug: "booking-systems",
    name: "Online booking",
    title: "Online booking",
    card: "Customers book themselves in at 11pm on a Sunday, and you stop missing calls mid-appointment.",
    plan: "Website + bookings",
    need: "Website + bookings",
    metaTitle: "Online Booking Systems for Small Businesses",
    hook: "A website with online booking built in, so customers can book themselves in whenever suits them.",
    headline: "Bookings that come in while you're busy with a client.",
    lead: "Your website and your diary in one place, so you stop playing phone tag between appointments.",
    features: [
      { title: "Open all hours", copy: "Plenty of people decide to book late in the evening or at the weekend, which is exactly when you're not answering the phone." },
      { title: "On your terms", copy: "You decide which services can be booked, how long each one takes, what it costs and which hours you're available." },
      { title: "Instant confirmations", copy: "Customers get a confirmation the moment they book, so they know they're in the diary without having to ring and check." },
      { title: "Part of your own website", copy: "Booking sits on your site, in your style and under your name, rather than sending customers off to someone else's page." },
      { title: "Everything in Starter", copy: "You also get up to eight pages, built for phones and set up for Google, with hosting and security looked after." },
      { title: "Your changes come first", copy: "Appointment-based businesses change things often, so your updates go to the front of the queue." },
    ],
    faqs: [
      { q: "Can I block out holidays?", a: "Yes. You can change your hours whenever you need to, including the weeks you're away." },
      { q: "I already use a booking app. Can you work with it?", a: "Often we can. Tell us which one you use and we'll give you an honest view on whether it's worth keeping or moving." },
      { q: "Is it easy for older customers?", a: "It's as simple as picking a service and a time. Anyone who'd still rather ring you can do that with a single tap." },
    ],
    industries: ["hair-and-beauty-salons", "barbers", "tutors", "therapists-and-wellbeing", "personal-trainers-and-gyms", "dog-groomers-and-pet-services"],
    cta: "Get a quote",
  },
  {
    slug: "online-shops",
    name: "Online shops",
    title: "Online shops",
    card: "Take card payments with a shop built around your products.",
    plan: "Custom build",
    need: "Online shop",
    metaTitle: "Online Shops for Small Businesses",
    hook: "Online shops that take card payments, built around your products at a fixed price.",
    headline: "Keep selling after you've turned the shop sign round.",
    lead: "An online shop that shows your products the way you would across the counter, at a fixed price.",
    features: [
      { title: "Card payments", copy: "Customers pay online with a card, and the money goes straight to you." },
      { title: "Orders in one place", copy: "You can see what's sold and what needs packing at a glance, without digging through emails." },
      { title: "Products shown properly", copy: "Photos, prices, sizes and options are laid out the way your customers want to browse them." },
      { title: "Built for phones", copy: "Most online shopping happens on a phone, so checkout is designed to be quick with a thumb." },
      { title: "A fixed price", copy: "You get the full price before any work begins, paid in two or three stages as the shop comes together." },
      { title: "Kept running", copy: "Support from £49 a month keeps the shop online, secure and up to date once it's live." },
    ],
    faqs: [
      { q: "How is the price worked out?", a: "We talk through what you sell and how you'd like to sell it, then send you a fixed price and a plain-English plan. If you're happy with it, that's what you pay." },
      { q: "How long does a shop take?", a: "That depends on the size of the shop, and you'll have a date from us before we start." },
    ],
    industries: ["shops-and-retail"],
    cta: "Get a quote",
  },
  {
    slug: "custom-built",
    name: "Custom built",
    title: "Custom built",
    card: "Apps, portals and tools that take the admin off your desk.",
    plan: "Custom build",
    need: "Custom build",
    metaTitle: "Custom-Built Apps & Software",
    hook: "Apps and software built around the way your business works, at a fixed price agreed up front.",
    headline: "Software built around the way your business already works.",
    lead: "Apps, portals and tools that replace the spreadsheet you've been meaning to sort out, at a fixed price.",
    features: [
      { title: "iPhone and Android apps", copy: "Apps your customers can download from the App Store and Google Play." },
      { title: "Web apps", copy: "Software that runs in the browser with nothing to install, which is often the quickest and most affordable place to start." },
      { title: "Customer portals", copy: "A login where your customers can check orders, invoices or documents without having to ring you." },
      { title: "Tools that save time", copy: "If someone in your business does the same job by hand every week, there's a good chance it can be automated." },
      { title: "A fixed price", copy: "The price is agreed before we start and paid in two or three stages, so you're never guessing at the final bill." },
      { title: "Kept running", copy: "Support from £49 a month keeps it secure and up to date long after launch." },
    ],
    faqs: [
      { q: "I only have an idea. Is that enough?", a: "It's the perfect place to start. Tell us what it should do and who it's for, and we'll help you work out what to build first and what can wait." },
      { q: "Do I need a phone app or a web app?", a: "A web app is often enough to begin with and costs less to build. We'll tell you honestly which one suits your idea." },
      { q: "How long does it take?", a: "That depends on what it needs to do, and you'll have a date from us before we start." },
    ],
    industries: ["startups-and-app-ideas", "shops-and-retail"],
    cta: "Get a quote",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
