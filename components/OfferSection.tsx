import Reveal from "@/components/Reveal";
import GiftTag from "@/components/GiftTag";
import { ArrowRight, Plus } from "@phosphor-icons/react/dist/ssr";
import { offer, offerLastDay, offerTerms } from "@/lib/offer";

const steps = [
  { title: `Book by ${offer.endsLabel}`, copy: "Tell us about your business and approve your quote." },
  { title: "Pay no deposit", copy: "Monthly plans start at £39, with nothing up front." },
  { title: "Go live within a week", copy: `Book by ${offer.liveByLabel} to be live before New Year.` },
];

/** The blue homepage section for the December offer. The page only renders it while the offer runs. */
export default function OfferSection() {
  return (
    <section
      id="offer"
      className="relative overflow-hidden border-b-[2.5px] border-ink bg-blue px-5 py-24 text-white md:px-10 md:py-28"
    >
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-green">
            {offer.name} · December only
          </p>
          <h2 className="mt-4 max-w-[18ch] font-display text-4xl font-semibold tracking-tighter md:text-6xl">
            Start January with a website that&apos;s already working.
          </h2>
          <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-white/85 md:text-xl">
            {`Book a new website before ${offer.endsLabel} and there's no deposit to pay.`}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <a
              href="#contact"
              className="sticker inline-flex items-center gap-2 rounded-full bg-cream px-7 py-3.5 font-semibold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
            >
              Get a quote <ArrowRight weight="bold" />
            </a>
          </div>

          <details className="group mt-8 max-w-[60ch]">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 font-display font-semibold underline decoration-2 underline-offset-4 [&::-webkit-details-marker]:hidden">
              Read the small print
              <Plus weight="bold" className="transition-transform group-open:rotate-45" />
            </summary>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-white/85">
              {offerTerms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </details>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative">
            <GiftTag className="absolute -top-14 right-2 rotate-[5deg] text-lg">
              {offerLastDay() ? "Last day" : `Ends ${offer.endsLabel.replace("December", "Dec")}`}
            </GiftTag>
            <ol className="grid gap-5">
              {steps.map((s, i) => (
                <li key={s.title} className="sticker flex items-center gap-5 rounded-3xl bg-cream p-6 text-ink">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-green font-display text-xl font-semibold">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-display text-xl font-semibold tracking-tight">{s.title}</span>
                    <span className="mt-1 block text-ink/70">{s.copy}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
