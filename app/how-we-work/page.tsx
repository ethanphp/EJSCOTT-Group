import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileContactBar from "@/components/MobileContactBar";
import SimpleHero from "@/components/SimpleHero";
import ContactSection from "@/components/ContactSection";
import JsonLd, { breadcrumbJsonLd } from "@/components/JsonLd";
import { Phone, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { PHONE_DISPLAY, PHONE_TEL, SITE_URL, WHATSAPP, businessJsonLd, howWeWork, ogImage } from "@/lib/site";

const title = "How We Work";
const description = `How EJSCOTT Group works: one person start to finish, plain English, fixed prices and same-day replies. Call ${PHONE_DISPLAY}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/how-we-work" },
  openGraph: { title, description, url: "/how-we-work", siteName: "EJSCOTT Group", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

export default function HowWeWorkPage() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            businessJsonLd,
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "How we work", url: `${SITE_URL}/how-we-work` },
            ]),
          ],
        }}
      />

      <SiteHeader />

      <main className="flex-1">
        <SimpleHero
          title="How we work."
          lead="The promises we make to every client. Hold us to them."
        />

        <section className="border-b-[2.5px] border-ink px-5 pt-12 pb-24 md:px-10 md:pb-32">
          <div className="mx-auto max-w-[1400px]">
            <ol className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {howWeWork.map((p, i) => (
                <li key={p.title}>
                  <Reveal delay={(i % 4) * 0.1} className="h-full">
                    <div className="sticker h-full rounded-3xl bg-white p-8">
                      <span className="font-display text-sm font-semibold text-ink/30">0{i + 1}</span>
                      <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">{p.title}</h2>
                      <p className="mt-3 leading-relaxed text-ink/65">{p.copy}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>

            <Reveal>
              <div className="mt-16 flex flex-wrap items-center gap-4">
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
                <Link
                  href="/pricing"
                  className="font-semibold underline decoration-2 underline-offset-4 hover:text-blue"
                >
                  See pricing
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <ContactSection source="/how-we-work" />
      </main>

      <SiteFooter />
      <MobileContactBar />
    </>
  );
}
