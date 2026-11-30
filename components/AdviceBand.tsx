import Reveal from "@/components/Reveal";
import { ArrowRight, Phone, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { PHONE_DISPLAY, PHONE_TEL, WHATSAPP } from "@/lib/site";

/** "Not sure what you need?" Honest advice by phone or WhatsApp. Sits after pricing. */
export default function AdviceBand({ formHref = "#contact" }: { formHref?: string }) {
  return (
    <section className="border-b-[2.5px] border-ink bg-paper px-5 py-16 md:px-10">
      <Reveal>
        <div className="mx-auto flex max-w-[1400px] flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tighter md:text-4xl">
              Not sure what you need?
            </h2>
            <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ink/70">
              Tell us what your business does and we&apos;ll tell you honestly
              what&apos;s worth paying for.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <a
              href={PHONE_TEL}
              className="sticker-sm inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-cream transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
            >
              <Phone weight="bold" /> {PHONE_DISPLAY}
            </a>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="sticker-sm inline-flex items-center gap-2 rounded-full bg-green px-6 py-3 font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
            >
              <WhatsappLogo weight="bold" /> WhatsApp us
            </a>
            <a
              href={formHref}
              className="inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4 hover:text-blue"
            >
              Or send a message <ArrowRight weight="bold" />
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
