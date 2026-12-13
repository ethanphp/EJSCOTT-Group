import Image from "next/image";
import Link from "next/link";
import { industries } from "@/lib/industries";
import { PHONE_DISPLAY, PHONE_TEL, WHATSAPP, company, referral } from "@/lib/site";
import { services } from "@/lib/services";

const companyLinks = [
  { href: "/work", label: "Our work" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/switch", label: "Switch to us" },
  { href: "/website-check", label: "Free website check" },
  { href: "/refer", label: "Refer a business" },
  { href: "/account", label: "Client log in" },
  { href: "/privacy", label: "Privacy" },
];
import { shortName, towns } from "@/lib/towns";

export default function SiteFooter() {
  return (
    <footer className="border-t-[2.5px] border-ink bg-ink text-cream">
      <div className="mx-auto max-w-[1400px] px-5 pt-16 pb-28 md:px-10 md:pb-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="md:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex" aria-label="EJSCOTT Group home">
              <Image
                src="/logo-dark.svg"
                alt="EJSCOTT Group"
                width={665}
                height={108}
                className="h-10 w-auto"
              />
            </Link>
            <p className="mt-5 max-w-[40ch] text-sm leading-relaxed text-cream/60">
              Websites, booking, online shops and custom builds, designed in
              Stevenage for businesses across Hertfordshire and the UK.
            </p>
            <p className="mt-5 text-sm">
              <a href={PHONE_TEL} className="font-semibold text-cream hover:text-green">
                {PHONE_DISPLAY}
              </a>
              <span className="mx-3 text-cream/30">|</span>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="font-semibold text-cream hover:text-green">
                WhatsApp
              </a>
            </p>
            <p className="mt-3 text-sm">
              <a href={`mailto:${company.email}`} className="font-semibold text-cream hover:text-green">
                {company.email}
              </a>
            </p>
            <p className="mt-5 text-sm">
              <Link href="/refer" className="font-semibold text-green hover:underline">
                Refer a business, get {referral.clientReward} →
              </Link>
            </p>
          </div>

          <nav aria-label="Services">
            <p className="font-display text-sm font-semibold uppercase tracking-widest text-green">
              <Link href="/services" className="hover:underline">Services</Link>
            </p>
            <ul className="mt-4 grid gap-y-2 text-sm text-cream/70">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="hover:text-cream">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <p className="font-display text-sm font-semibold uppercase tracking-widest text-green">
              Company
            </p>
            <ul className="mt-4 grid gap-y-2 text-sm text-cream/70">
              {companyLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-cream">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 grid gap-12 border-t border-cream/15 pt-12 lg:grid-cols-[2fr_1.4fr]">

          <nav aria-label="Areas">
            <p className="font-display text-sm font-semibold uppercase tracking-widest text-green">
              <Link href="/web-design" className="hover:underline">Web design in Hertfordshire</Link>
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-cream/70 sm:grid-cols-3">
              {towns.map((t) => (
                <li key={t.slug}>
                  <Link href={`/web-design/${t.slug}`} className="hover:text-cream">
                    {shortName(t)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Industries">
            <p className="font-display text-sm font-semibold uppercase tracking-widest text-green">
              <Link href="/websites-for" className="hover:underline">Who we build for</Link>
            </p>
            <ul className="mt-4 grid gap-y-2 text-sm text-cream/70">
              {industries.map((i) => (
                <li key={i.slug}>
                  <Link href={`/websites-for/${i.slug}`} className="hover:text-cream">
                    {i.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 space-y-2 border-t border-cream/15 pt-8 text-center text-xs leading-relaxed text-cream/60">
          <p>
            © {new Date().getFullYear()} {company.legalName}
            <span className="mx-2 text-cream/30">|</span>
            <Link href="/privacy" className="underline underline-offset-2 hover:text-cream">
              Privacy
            </Link>
          </p>
          <p>
            Registered in {company.registeredIn}, company number {company.number}. Registered
            office: {company.registeredOffice}.
          </p>
        </div>
      </div>
    </footer>
  );
}
