import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileContactBar from "@/components/MobileContactBar";
import SimpleHero from "@/components/SimpleHero";
import Reveal from "@/components/Reveal";
import WebsiteCheck from "@/components/WebsiteCheck";
import FaqList, { faqJsonLd } from "@/components/FaqList";
import ContactSection from "@/components/ContactSection";
import JsonLd, { breadcrumbJsonLd } from "@/components/JsonLd";
import { CARE_FROM, SITE_URL, businessJsonLd, ogImage, type Faq } from "@/lib/site";

const title = "Free Website Check";
const description =
  "See how your website does on a phone, how Google sees it and what's broken, in about 30 seconds. Free, with plain-English results from EJSCOTT Group.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/website-check" },
  openGraph: { title, description, url: "/website-check", siteName: "EJSCOTT Group", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

const checks = [
  { title: "Speed on a phone", copy: "How long the page takes to appear on mobile data. Past 4 seconds, plenty of people give up." },
  { title: "How Google sees it", copy: "Whether Google can list the page, and whether it has a title and description to show in search results." },
  { title: "Easy for everyone", copy: "Text that's big enough and clear enough to read, and buttons that say what they do." },
  { title: "Built properly", copy: "A secure padlock, no errors as it loads, and nothing out of date that browsers warn about." },
];

const faqs: Faq[] = [
  {
    q: "Is it really free?",
    a: "Yes. You see the results straight away without giving us anything. If you'd like the full report by email, we'll ask for your name and email address to send it to.",
  },
  {
    q: "Where do the scores come from?",
    a: "Google's own PageSpeed Insights tool, which tests your page the way a phone on a mobile connection would. We turn its results into plain English.",
  },
  {
    q: "My score is low. What now?",
    a: `Reply to the report email and we'll tell you what to fix first and what it costs, before anything is done. Sometimes a few fixes are enough, and sometimes a new site is quicker. If it just needs looking after, care plans start at ${CARE_FROM}.`,
  },
  {
    q: "Why does my score change each time?",
    a: "Speed scores move a little between tests, depending on the server and the network at that moment. Look at the overall picture rather than a few points either way.",
  },
];

export default function WebsiteCheckPage() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            businessJsonLd,
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Free website check", url: `${SITE_URL}/website-check` },
            ]),
            faqJsonLd(faqs),
          ],
        }}
      />

      <SiteHeader />

      <main className="flex-1">
        <SimpleHero
          title="How's your website doing?"
          lead="Put in your web address and we'll test it on a phone, the way your customers see it."
        />

        <section className="px-5 pt-10 pb-24 md:px-10 md:pb-32">
          <div className="mx-auto max-w-[900px]">
            <WebsiteCheck source="/website-check" />
          </div>
        </section>

        <section className="border-y-[2.5px] border-ink bg-paper px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[1400px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">
                What we check
              </p>
              <h2 className="mt-4 max-w-[24ch] font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                The things that cost you customers.
              </h2>
            </Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {checks.map((c) => (
                <div key={c.title} className="sticker rounded-3xl bg-white p-7">
                  <h3 className="font-display text-xl font-semibold tracking-tight">{c.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink/70">{c.copy}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-lg text-ink/70">
              Stuck with a site you can&apos;t change?{" "}
              <Link href="/switch" className="font-semibold text-blue hover:underline">
                See how switching works
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="border-b-[2.5px] border-ink px-5 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[900px]">
            <Reveal>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-green-deep">FAQ</p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
                Questions people usually ask.
              </h2>
            </Reveal>
            <FaqList items={faqs} />
          </div>
        </section>

        <ContactSection
          heading="Rather just ask us?"
          intro="Send us your web address and we'll give you an honest answer the same working day."
          defaultNeed="Changes to my current website"
          source="/website-check"
        />
      </main>

      <SiteFooter />
      <MobileContactBar />
    </>
  );
}
