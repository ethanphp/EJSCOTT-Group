import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileContactBar from "@/components/MobileContactBar";
import SimpleHero from "@/components/SimpleHero";
import Pricing from "@/components/Pricing";
import { offerActive } from "@/lib/offer";
import AdviceBand from "@/components/AdviceBand";
import FaqList, { faqJsonLd } from "@/components/FaqList";
import ContactSection from "@/components/ContactSection";
import JsonLd, { breadcrumbJsonLd } from "@/components/JsonLd";
import { PHONE_DISPLAY, SITE_URL, businessJsonLd, faqs, ogImage } from "@/lib/site";

const title = "Pricing";
const description = `Websites from £39/month, booking sites from £59/month, custom builds from £2,500. Fixed prices, no hidden costs. Call ${PHONE_DISPLAY}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pricing" },
  openGraph: { title, description, url: "/pricing", siteName: "EJSCOTT Group", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

// Money questions: cost, monthly vs once, what's included, ownership, the design.
const pricingFaqs = [faqs[0], faqs[1], faqs[4], faqs[5], faqs[2]];

export default function PricingPage() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            businessJsonLd,
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Pricing", url: `${SITE_URL}/pricing` },
            ]),
            faqJsonLd(pricingFaqs),
          ],
        }}
      />

      <SiteHeader />

      <main className="flex-1">
        <SimpleHero
          title="Simple, fixed prices."
          lead="Pay monthly or pay once. Either way, the price you see is the price you pay."
        />

        <Pricing offerOn={offerActive()} />

        <AdviceBand />

        <section className="border-b-[2.5px] border-ink bg-paper px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[900px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                FAQ
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                The money questions.
              </h2>
            </Reveal>
            <FaqList items={pricingFaqs} />
          </div>
        </section>

        <ContactSection source="/pricing" />
      </main>

      <SiteFooter />
      <MobileContactBar />
    </>
  );
}
