import { ArrowRight, Phone, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { PHONE_TEL, WHATSAPP } from "@/lib/site";
import { offerActive } from "@/lib/offer";

/** Pages without their own contact form pass ctaHref="/#contact". */
export default function MobileContactBar({ ctaHref = "#contact" }: { ctaHref?: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-[1fr_1fr_1.25fr] gap-2 border-t-[2.5px] border-ink bg-cream px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <a
        href={PHONE_TEL}
        className="sticker-sm inline-flex items-center justify-center gap-1.5 rounded-full bg-ink py-3 text-sm font-semibold text-cream active:translate-y-0.5 active:shadow-none"
      >
        <Phone weight="bold" /> Call
      </a>
      <a
        href={WHATSAPP}
        target="_blank"
        rel="noreferrer"
        className="sticker-sm inline-flex items-center justify-center gap-1.5 rounded-full bg-green py-3 text-sm font-semibold text-ink active:translate-y-0.5 active:shadow-none"
      >
        <WhatsappLogo weight="bold" /> WhatsApp
      </a>
      <a
        href={ctaHref}
        className="sticker-sm inline-flex items-center justify-center gap-1.5 rounded-full bg-blue py-3 text-sm font-semibold text-white active:translate-y-0.5 active:shadow-none"
      >
        {offerActive() ? "£0 deposit" : "Get a quote"} <ArrowRight weight="bold" />
      </a>
    </div>
  );
}
