import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileContactBar from "@/components/MobileContactBar";
import PageHero from "@/components/PageHero";
import AdviceBand from "@/components/AdviceBand";
import FaqList, { faqJsonLd } from "@/components/FaqList";
import ContactSection from "@/components/ContactSection";
import WebsiteCheck from "@/components/WebsiteCheck";
import JsonLd, { breadcrumbJsonLd } from "@/components/JsonLd";
import { ArrowsClockwise, Check, Hammer, Wrench } from "@phosphor-icons/react/dist/ssr";
import { CARE_FROM, PHONE_DISPLAY, SITE_URL, businessJsonLd, ogImage, plans, type Faq } from "@/lib/site";

const title = "Switch Your Website to Us";
const description = `Stuck with a website you can't change, or a developer who's gone quiet? We'll take it over and look after it. Care plans from ${CARE_FROM}. Call ${PHONE_DISPLAY}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/switch" },
  openGraph: { title, description, url: "/switch", siteName: "EJSCOTT Group", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

const signs = [
  "You built it yourself one weekend and haven't touched it since",
  "Your old developer has stopped replying to emails",
  "It looks dated, or falls apart on a phone",
  "Nobody's quite sure who has the logins",
  "You pay a monthly bill for it and couldn't say what for",
];

const starter = plans[0];

const options = [
  {
    icon: Wrench,
    title: "Keep it",
    price: `From ${CARE_FROM}`,
    copy: "If the site is in decent shape, we take over the hosting, keep it secure and make your changes whenever you text us.",
  },
  {
    icon: Hammer,
    title: "Fix it",
    price: "Price agreed first",
    copy: "Broken pages, slow loading or a layout that falls apart on phones. We'll tell you what needs doing and what it costs before we touch anything.",
  },
  {
    icon: ArrowsClockwise,
    title: "Start fresh",
    price: `From ${starter.price.monthly.headline}${starter.price.monthly.unit}`,
    copy: "Sometimes a new site is quicker and cheaper than patching an old one. You keep your web address, and most new sites are live within a week.",
  },
];

const steps = [
  { title: "Send us your web address", copy: "If you don't know who has the logins, don't worry. It's one of the most common things we hear." },
  { title: "Get an honest answer", copy: "We'll tell you whether to keep it, fix it or start again, with a price for each, and the decision is yours." },
  { title: "We move it over", copy: "The switch is planned around your business, so customers aren't left looking at a broken page." },
  { title: "Text us your changes", copy: "From then on, hosting, security and updates are looked after, and changes are a message away." },
];

const faqs: Faq[] = [
  {
    q: "Will I lose my web address?",
    a: "No. Your web address stays yours, and if it isn't registered in your name yet, we'll help you put that right.",
  },
  {
    q: "What if I don't have the logins?",
    a: "That's more common than you'd think. We'll help you track them down, whether that means a polite email to your old developer or a call to the company your web address is registered with.",
  },
  {
    q: "Can you move a Wix or Squarespace site?",
    a: "Wix and Squarespace don't let you take the site itself with you, so we rebuild it properly and move your web address across.",
  },
  {
    q: "What does a care plan include?",
    a: "Hosting, security and backups, plus small changes whenever you need them, like new prices, photos or opening hours. Send us a text or an email and we'll take care of it.",
  },
];

export default function SwitchPage() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            businessJsonLd,
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Switch to us", url: `${SITE_URL}/switch` },
            ]),
            faqJsonLd(faqs),
          ],
        }}
      />

      <SiteHeader />

      <main className="flex-1">
        <PageHero
          breadcrumbs={[
            { name: "Home", href: "/" },
            { name: "Switch to us", href: "/switch" },
          ]}
          title="Stuck with a website you can't change?"
          lead="Plenty of business owners end up with a website nobody looks after. We'll take yours over, sort out what's broken and keep it running from here on."
          cta={{ href: "#contact", label: "Tell us about your site" }}
          secondary={{ href: "#check", label: "Check my website free" }}
          checks={[`Care plans from ${CARE_FROM}`, "Honest advice", "Same-day replies"]}
        />

        <section id="check" className="border-b-[2.5px] border-ink bg-paper px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[900px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                Free website check
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                See how yours is doing first.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-ink/70">
                Put in your web address and Google tests it on a phone, the way your customers see it.
              </p>
            </Reveal>
            <div className="mt-10">
              <WebsiteCheck source="/switch" />
            </div>
          </div>
        </section>

        <section className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                Sound familiar?
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                Sorting it out isn&apos;t your job.
              </h2>
              <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink/70">
                You&apos;ve got a business to run. Looking after the website
                is ours, and it&apos;s the part of the job we actually enjoy.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="sticker space-y-4 rounded-3xl bg-white p-8 md:p-10">
                {signs.map((s) => (
                  <li key={s} className="flex items-start gap-3">
                    <Check weight="bold" className="mt-1 shrink-0 text-green-deep" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section id="options" className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[1400px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-blue">
                Your options
              </p>
              <h2 className="mt-4 max-w-[26ch] font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                Three ways forward, all priced up front.
              </h2>
            </Reveal>
            <div className="mt-16 grid gap-6 lg:grid-cols-3">
              {options.map((o, i) => (
                <Reveal key={o.title} delay={i * 0.12}>
                  <div className="sticker h-full rounded-3xl bg-white p-8">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-ink bg-green">
                      <o.icon size={24} weight="bold" />
                    </span>
                    <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight">{o.title}</h3>
                    <p className="mt-2 font-display text-lg font-semibold">{o.price}</p>
                    <p className="mt-3 leading-relaxed text-ink/65">{o.copy}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[1400px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                How it works
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                How the switch works.
              </h2>
            </Reveal>
            <ol className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title}>
                  <Reveal delay={i * 0.1} className="h-full">
                    <div className="sticker h-full rounded-3xl bg-white p-8">
                      <span className="font-display text-sm font-semibold text-ink/30">0{i + 1}</span>
                      <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">{s.title}</h3>
                      <p className="mt-3 leading-relaxed text-ink/65">{s.copy}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <AdviceBand />

        <section className="border-b-[2.5px] border-ink bg-paper px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[900px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                FAQ
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                Questions people usually ask.
              </h2>
            </Reveal>
            <FaqList items={faqs} />
          </div>
        </section>

        <ContactSection
          heading="Tell us about your site."
          intro="Send us your web address and we'll reply the same working day."
          defaultNeed="Changes to my current website"
          source="/switch"
        />
      </main>

      <SiteFooter />
      <MobileContactBar />
    </>
  );
}
