import Image from "next/image";
import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
import ServicesMenu from "@/components/ServicesMenu";
import OfferBar from "@/components/OfferBar";
import { fromPrice, services } from "@/lib/services";
import { CARE_FROM } from "@/lib/site";

const serviceItems = [
  ...services.map((s) => ({ href: `/services/${s.slug}`, label: s.title, detail: fromPrice(s.plan) })),
  { href: "/switch", label: "Switch your existing site", detail: `Care plans from ${CARE_FROM}` },
];

const links = [
  { href: "/work", label: "Our work" },
  { href: "/pricing", label: "Pricing" },
  { href: "/web-design", label: "Areas" },
  { href: "/websites-for", label: "Industries" },
  { href: "/how-we-work", label: "How we work" },
];

const mobileLinks = [
  { href: "/services", label: "Services" },
  ...links,
  { href: "/switch", label: "Switch to us" },
  { href: "/refer", label: "Refer a business" },
  { href: "/account", label: "Client log in" },
];

/** Pages without their own contact form pass ctaHref="/#contact". */
export default function SiteHeader({ ctaHref = "#contact" }: { ctaHref?: string }) {
  return (
    <>
      <OfferBar />
      <header className="sticky top-0 z-50 border-b-[2.5px] border-ink bg-cream/90 backdrop-blur">
        <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 md:px-10">
          <Link href="/" className="flex shrink-0 items-center" aria-label="EJSCOTT Group home">
            <Image
              src="/logo.svg"
              alt="EJSCOTT Group"
              width={665}
              height={108}
              className="h-9 w-auto"
              priority
            />
          </Link>

          <div className="hidden items-center gap-6 lg:flex">
            <ServicesMenu items={serviceItems} />
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-[15px] font-medium text-ink/80 hover:text-ink">
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/account"
              className="hidden text-[15px] font-medium text-ink/80 hover:text-ink xl:inline"
            >
              Log in
            </Link>
            <a
              href={ctaHref}
              className="sticker-sm hidden rounded-full bg-blue px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none md:inline-block"
            >
              Get a quote
            </a>
            <MobileMenu links={mobileLinks} ctaHref={ctaHref} />
          </div>
        </nav>
      </header>
    </>
  );
}
