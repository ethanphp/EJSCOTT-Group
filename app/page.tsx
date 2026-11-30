import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import StickerBadge from "@/components/StickerBadge";
import HeroShowcase from "@/components/HeroShowcase";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileContactBar from "@/components/MobileContactBar";
import WorkGrid from "@/components/WorkGrid";
import PriceTeaser from "@/components/PriceTeaser";
import FaqList, { faqJsonLd } from "@/components/FaqList";
import ContactSection from "@/components/ContactSection";
import ReferralBanner from "@/components/ReferralBanner";
import JsonLd from "@/components/JsonLd";
import { LinkChips } from "@/components/PageHero";
import AdviceBand from "@/components/AdviceBand";
import ServiceIcon from "@/components/ServiceIcon";
import OfferSection from "@/components/OfferSection";
import { offer, offerActive, offerSticker } from "@/lib/offer";
import Link from "next/link";
import {
  CalendarCheck,
  ArrowRight,
  Sparkle,
  Handshake,
  ShieldCheck,
  Check,
  Phone,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";
import { PHONE_DISPLAY, PHONE_TEL, SITE_URL, WHATSAPP, businessJsonLd, faqs, featuredWork } from "@/lib/site";
import { shortName, towns } from "@/lib/towns";
import { industries } from "@/lib/industries";
import { fromPrice, services } from "@/lib/services";

// The homepage title leads with what people search for ("web design Stevenage").
export const metadata: Metadata = {
  title: { absolute: "Web Design in Stevenage & Hertfordshire | EJSCOTT Group" },
  alternates: { canonical: "/" },
};

const included = [
  { icon: Sparkle, title: "Design, build and hosting", copy: "From first sketch to keeping it online." },
  { icon: Handshake, title: "Changes whenever you need them", copy: "Send a text and we'll update the site." },
  { icon: CalendarCheck, title: "Online booking", copy: "For businesses that run on appointments." },
  { icon: ShieldCheck, title: "Plain English", copy: "We'll never ask you what a DNS record is." },
];

// Custom builds are for people who go looking for them, so the homepage leaves them out.
const homeServices = services.filter((s) => s.slug !== "custom-built");

export default function EJScottLanding() {
  // The December offer (lib/offer.ts). The page re-renders every 15 minutes, so it
  // switches on and off by itself.
  const festive = offerActive();

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              ...businessJsonLd,
              areaServed: towns.map((t) => ({ "@type": "City", name: t.name })),
            },
            { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "EJSCOTT Group" },
            faqJsonLd(faqs),
          ],
        }}
      />

      <SiteHeader />

      <main id="top" className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden border-b-[2.5px] border-ink">
          <div className="noise-bg pointer-events-none absolute inset-0 opacity-[0.35]" />
          <div className="mx-auto max-w-[1400px] px-5 pt-20 pb-24 md:px-10 md:pt-28 md:pb-32">
            <div className="grid gap-14 md:grid-cols-2 md:items-center">
              <div>
                <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tighter md:text-7xl">
                  {/* The eyebrow is part of the H1 so Google reads the location and service. */}
                  <span className="mb-7 block text-sm font-semibold uppercase tracking-widest text-ink/70">
                    Web design in Stevenage &amp; Hertfordshire
                  </span>
                  Get your business{" "}
                  <StickerBadge color="green" rotate={-2}>
                    online
                  </StickerBadge>{" "}
                  and{" "}
                  <StickerBadge color="blue" rotate={2} className="mt-2">
                    looking the part
                  </StickerBadge>
                </h1>

                <div>
                  <p className="mt-8 max-w-[46ch] text-lg leading-relaxed text-ink/70 md:text-xl">
                    {festive
                      ? `Start the new year with a website that works for you. Book before ${offer.endsLabel} and there's no deposit to pay.`
                      : "We build websites for small businesses, then stick around to keep them running."}
                  </p>
                </div>

                <div>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <a
                      href="#contact"
                      className="sticker group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-base font-semibold text-cream transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
                    >
                      Get a quote
                      <ArrowRight className="transition-transform group-hover:translate-x-1" weight="bold" />
                    </a>
                    <a
                      href="/pricing"
                      className="text-base font-semibold underline decoration-2 underline-offset-4 hover:text-blue"
                    >
                      See pricing
                    </a>
                  </div>
                  <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink/70">
                    <li className="flex items-center gap-1.5">
                      <Check weight="bold" className="text-green-deep" /> {festive ? "£0 deposit in December" : "From £39/month"}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check weight="bold" className="text-green-deep" /> Fixed prices
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check weight="bold" className="text-green-deep" /> Hertfordshire-based, UK-wide
                    </li>
                  </ul>
                </div>
              </div>

              <Reveal delay={0.2} y={0} className="relative hidden md:block">
                <HeroShowcase festive={festive ? { sticker: offerSticker(), tag: "£0 deposit until 31 Dec" } : undefined} />
              </Reveal>
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[1400px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                Services
              </p>
              <h2 className="mt-4 max-w-[26ch] font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                We handle the tech, you run the business.
              </h2>
            </Reveal>

            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {homeServices.map((s, i) => (
                <Reveal key={s.slug} delay={i * 0.12}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="sticker group flex h-full flex-col rounded-3xl bg-white p-8 transition-transform hover:-translate-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-ink bg-green">
                        <ServiceIcon slug={s.slug} />
                      </div>
                      <span className="font-display text-sm font-semibold text-ink/30">0{i + 1}</span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-semibold tracking-tight">{s.title}</h3>
                    <p className="mt-3 flex-1 leading-relaxed text-ink/65">{s.card}</p>
                    <p className="mt-6 font-display text-lg font-semibold tracking-tight">
                      {s.plan === "Custom build" ? "Fixed price, agreed up front" : fromPrice(s.plan)}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4 group-hover:text-blue">
                      Find out more
                      <ArrowRight weight="bold" className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {festive && <OfferSection />}

        <WorkGrid items={featuredWork} />

        <PriceTeaser websitesOnly />

        <AdviceBand formHref="#contact" />

        {/* ABOUT */}
        <section id="about" className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[1400px]">
            <div className="grid gap-14 md:grid-cols-2 md:items-center">
              <Reveal>
                <p className="font-display text-sm font-semibold uppercase tracking-widest text-blue">
                  About
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                  A web studio that still picks up the phone.
                </h2>
                <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink/70">
                  <p>
                    You&apos;ll deal with Ethan, our founder, from the first call
                    to the hundredth small change.
                  </p>
                  <p>
                    You don&apos;t need to know how websites work. We keep yours
                    running, and changes are a text away.
                  </p>
                  <p>
                    <Link
                      href="/how-we-work"
                      className="font-semibold text-ink underline decoration-2 underline-offset-4 hover:text-blue"
                    >
                      How we work
                    </Link>
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap gap-4">
                  <a
                    href={PHONE_TEL}
                    className="sticker-sm inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
                  >
                    <Phone weight="bold" /> {PHONE_DISPLAY}
                  </a>
                  <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noreferrer"
                    className="sticker-sm inline-flex items-center gap-2 rounded-full bg-green px-5 py-2.5 font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
                  >
                    <WhatsappLogo weight="bold" /> WhatsApp us
                  </a>
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="sticker rounded-3xl bg-white p-8 md:p-10">
                  <h3 className="font-display text-xl font-semibold">
                    What we take care of
                  </h3>
                  <div className="mt-6 grid gap-4">
                    {included.map((f) => (
                      <div key={f.title} className="flex items-start gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-green">
                          <f.icon size={18} weight="bold" />
                        </span>
                        <div>
                          <p className="font-semibold">{f.title}</p>
                          <p className="mt-0.5 text-sm text-ink/60">{f.copy}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* AREAS & INDUSTRIES */}
        <section className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-2">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                Areas
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tighter md:text-4xl">
                Web design across Hertfordshire.
              </h2>
              <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-ink/70">
                Based in Stevenage, building for businesses right across the
                county.
              </p>
              <div className="mt-8">
                <LinkChips
                  links={towns.map((t) => ({ href: `/web-design/${t.slug}`, label: shortName(t) }))}
                />
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-blue">
                Industries
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tighter md:text-4xl">
                Built around the way you work.
              </h2>
              <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-ink/70">
                A salon needs a booking page and a plumber needs the phone to
                ring. Every site starts with what your customers want.
              </p>
              <div className="mt-8">
                <LinkChips
                  links={industries.map((i) => ({ href: `/websites-for/${i.slug}`, label: i.name }))}
                />
              </div>
            </Reveal>
          </div>
        </section>

        {!festive && <ReferralBanner />}

        {/* FAQ */}
        <section id="faq" className="border-b-[2.5px] border-ink bg-paper px-5 py-24 md:px-10 md:py-32">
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

        <ContactSection source="/" />
      </main>

      <SiteFooter />
      <MobileContactBar />
    </>
  );
}
