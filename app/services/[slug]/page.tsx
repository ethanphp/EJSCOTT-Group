import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileContactBar from "@/components/MobileContactBar";
import PageHero, { LinkChips } from "@/components/PageHero";
import PriceTeaser from "@/components/PriceTeaser";
import AdviceBand from "@/components/AdviceBand";
import FaqList, { faqJsonLd } from "@/components/FaqList";
import ContactSection from "@/components/ContactSection";
import JsonLd, { breadcrumbJsonLd } from "@/components/JsonLd";
import { Check } from "@phosphor-icons/react/dist/ssr";
import { PHONE_DISPLAY, SITE_URL, businessJsonLd, faqs as generalFaqs, ogImage } from "@/lib/site";
import { fromPrice, getService, services } from "@/lib/services";
import { getIndustry } from "@/lib/industries";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) return {};

  const title = service.metaTitle;
  const description = `${service.hook} ${fromPrice(service.plan)}, for businesses in Hertfordshire and across the UK. Call ${PHONE_DISPLAY}.`;
  const url = `/services/${service.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "EJSCOTT Group", type: "website", images: [ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();

  const url = `${SITE_URL}/services/${service.slug}`;
  const isCustom = service.plan === "Custom build";
  // General FAQs: price, seeing a design first (website plans only) and timings.
  const pageFaqs = [...service.faqs, generalFaqs[0], ...(isCustom ? [] : [generalFaqs[2]]), generalFaqs[3]];
  const related = service.industries.map(getIndustry).filter((i) => i !== undefined);
  const others = services.filter((s) => s.slug !== service.slug);

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            businessJsonLd,
            {
              "@type": "Service",
              "@id": `${url}#service`,
              name: service.metaTitle,
              description: service.lead,
              provider: { "@id": `${SITE_URL}/#business` },
              areaServed: { "@type": "Country", name: "United Kingdom" },
              url,
            },
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Services", url: `${SITE_URL}/services` },
              { name: service.name, url },
            ]),
            faqJsonLd(pageFaqs),
          ],
        }}
      />

      <SiteHeader />

      <main className="flex-1">
        <PageHero
          breadcrumbs={[
            { name: "Home", href: "/" },
            { name: "Services", href: "/services" },
            { name: service.name, href: `/services/${service.slug}` },
          ]}
          title={service.headline}
          lead={service.lead}
          cta={{ href: "#contact", label: service.cta }}
          checks={
            isCustom
              ? [fromPrice(service.plan), "One fixed price, agreed up front", "Paid in 2–3 stages"]
              : undefined
          }
        />

        <section className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[1400px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                What you get
              </p>
              <h2 className="mt-4 max-w-[26ch] font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                Everything that comes with it.
              </h2>
            </Reveal>

            <div className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {service.features.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 0.1}>
                  <div className="sticker h-full rounded-3xl bg-white p-8">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-ink bg-green">
                      <Check size={18} weight="bold" />
                    </span>
                    <h3 className="mt-5 font-display text-xl font-semibold tracking-tight">{f.title}</h3>
                    <p className="mt-3 leading-relaxed text-ink/65">{f.copy}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <PriceTeaser highlight={service.plan} />

        <AdviceBand />

        <section className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-2">
            {related.length > 0 && (
              <Reveal>
                <p className="font-display text-sm font-semibold uppercase tracking-widest text-blue">
                  Who it&apos;s for
                </p>
                <h2 className="mt-4 font-display text-3xl font-semibold tracking-tighter md:text-4xl">
                  Built around your business.
                </h2>
                <div className="mt-8">
                  <LinkChips links={related.map((i) => ({ href: `/websites-for/${i.slug}`, label: i.name }))} />
                </div>
              </Reveal>
            )}
            <Reveal delay={0.1}>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                Also from us
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tighter md:text-4xl">
                Need something else?
              </h2>
              <div className="mt-8">
                <LinkChips
                  links={[
                    ...others.map((s) => ({ href: `/services/${s.slug}`, label: s.name })),
                    { href: "/switch", label: "Switch your existing site" },
                  ]}
                />
              </div>
            </Reveal>
          </div>
        </section>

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
            <FaqList items={pageFaqs} />
          </div>
        </section>

        <ContactSection defaultNeed={service.need} source={`/services/${service.slug}`} />
      </main>

      <SiteFooter />
      <MobileContactBar />
    </>
  );
}
