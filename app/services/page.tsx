import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileContactBar from "@/components/MobileContactBar";
import SimpleHero from "@/components/SimpleHero";
import PriceTeaser from "@/components/PriceTeaser";
import AdviceBand from "@/components/AdviceBand";
import ContactSection from "@/components/ContactSection";
import ServiceIcon from "@/components/ServiceIcon";
import JsonLd, { breadcrumbJsonLd } from "@/components/JsonLd";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { CARE_FROM, PHONE_DISPLAY, SITE_URL, businessJsonLd, ogImage } from "@/lib/site";
import { fromPrice, services } from "@/lib/services";

const title = "Websites, Booking, Online Shops & Custom Builds";
const description = `Websites from £39/month, online booking, online shops and custom-built apps and software. Designed, built and looked after for you. Call ${PHONE_DISPLAY}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/services" },
  openGraph: { title, description, url: "/services", siteName: "EJSCOTT Group", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

export default function ServicesHub() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            businessJsonLd,
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Services", url: `${SITE_URL}/services` },
            ]),
          ],
        }}
      />

      <SiteHeader />

      <main className="flex-1">
        <SimpleHero
          title="What we build."
          lead="Everything we make, we design, build and look after."
        />

        <section className="border-b-[2.5px] border-ink px-5 pt-12 pb-24 md:px-10 md:pb-32">
          <div className="mx-auto max-w-[1400px]">
            <div className="grid gap-6 md:grid-cols-2">
              {services.map((s, i) => (
                <Reveal key={s.slug} delay={(i % 2) * 0.1}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="sticker group flex h-full flex-col rounded-3xl bg-white p-8 transition-transform hover:-translate-y-1"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-ink bg-green">
                      <ServiceIcon slug={s.slug} />
                    </span>
                    <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight">{s.title}</h2>
                    <p className="mt-3 flex-1 leading-relaxed text-ink/65">{s.card}</p>
                    <p className="mt-6 font-display text-lg font-semibold tracking-tight">{fromPrice(s.plan)}</p>
                    <span className="mt-2 inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4 group-hover:text-blue">
                      Find out more
                      <ArrowRight weight="bold" className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>

            <p className="mt-12 max-w-[60ch] text-lg leading-relaxed text-ink/70">
              Already have a website? Care plans start at {CARE_FROM}.{" "}
              <Link href="/switch" className="font-semibold text-ink underline decoration-2 underline-offset-4 hover:text-blue">
                Switch to us
              </Link>
            </p>
          </div>
        </section>

        <PriceTeaser />

        <AdviceBand />

        <ContactSection source="/services" />
      </main>

      <SiteFooter />
      <MobileContactBar />
    </>
  );
}
