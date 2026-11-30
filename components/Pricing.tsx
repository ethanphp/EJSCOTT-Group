"use client";

import { useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import GuaranteeBadge from "@/components/GuaranteeBadge";
import GiftTag from "@/components/GiftTag";
import { offer, offerPlans } from "@/lib/offer";
import { ArrowRight, Check, Minus } from "@phosphor-icons/react/dist/ssr";
import { CARE_FROM, comparison, planIncludes, plans, promises, type Billing } from "@/lib/site";

export const CHOOSE_NEED_EVENT = "ejscott:choose-need";

export function chooseNeed(need: string) {
  window.dispatchEvent(new CustomEvent(CHOOSE_NEED_EVENT, { detail: need }));
}

/** The plans, toggle and comparison table. Only used on /pricing, under its SimpleHero. */
export default function Pricing({ highlight, offerOn = false }: { highlight?: string; offerOn?: boolean }) {
  const [billing, setBilling] = useState<Billing>("monthly");
  // The December offer, passed in by the page so server and browser agree (lib/offer.ts).
  const deal = (need: string) => (offerOn ? offerPlans[need as keyof typeof offerPlans] : undefined);
  const headline = (p: (typeof plans)[number]) => {
    const d = deal(p.need);
    return billing === "once" && d?.onceHeadline ? d.onceHeadline : p.price[billing].headline;
  };

  return (
    <section id="pricing" aria-label="Plans" className="border-b-[2.5px] border-ink px-5 pt-8 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-[1400px]">
        {offerOn && (
          <Reveal className="mb-10 flex flex-wrap items-center justify-center gap-4 text-center text-lg">
            <GiftTag>December offer</GiftTag>
            <span>
              {`Book by ${offer.endsLabel}: `}
              <b>no deposit</b>
              {" on monthly plans, or "}
              <b>save up to £150</b>
              {" if you pay once."}
            </span>
          </Reveal>
        )}
        <Reveal delay={0.1} className="flex justify-center">
          <div
            role="group"
            aria-label="Payment option"
            className="sticker-sm inline-flex rounded-full bg-white p-1"
          >
            {(
              [
                ["monthly", "Deposit + monthly"],
                ["once", "Pay once"],
              ] as [Billing, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setBilling(value)}
                aria-pressed={billing === value}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  billing === value ? "bg-ink text-cream" : "text-ink/70 hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {plans.map((p, i) => {
            const price = p.price[billing];
            const featured = highlight ? p.need === highlight : p.featured;
            const d = deal(p.need);
            return (
              <Reveal key={p.name} delay={i * 0.12}>
                <div
                  className={`sticker relative flex h-full flex-col rounded-3xl p-8 ${
                    featured ? "bg-green" : "bg-white"
                  }`}
                >
                  {featured && (
                    <span className="sticker-sm absolute -top-4 right-6 rotate-[3deg] rounded-full bg-blue px-4 py-1 text-xs font-semibold text-white">
                      {highlight ? "Best fit for you" : "Most popular"}
                    </span>
                  )}
                  {d && (
                    <GiftTag color="blue" className="absolute -top-5 left-6 -rotate-[3deg] text-sm">
                      {d.tag}
                    </GiftTag>
                  )}
                  <h3 className="font-display text-2xl font-semibold tracking-tight">{p.name}</h3>
                  <p className="mt-2 text-sm text-ink/70">{p.audience}</p>
                  <p className="mt-6 font-display text-5xl font-semibold tracking-tighter">
                    {billing === "once" && d?.onceWas && (
                      <span className="mr-3 text-2xl text-ink/40 line-through decoration-2">{d.onceWas}</span>
                    )}
                    {headline(p)}
                    {price.unit && (
                      <span className="ml-1 text-base font-medium tracking-normal text-ink/60">
                        {price.unit}
                      </span>
                    )}
                  </p>
                  <p className="mt-2 text-sm text-ink/70">
                    {billing === "monthly" && d?.monthlyDetail ? (
                      <>
                        <span className="mr-2 line-through">{d.monthlyWas}</span>
                        <b className="text-ink">{d.monthlyDetail}</b>
                      </>
                    ) : (
                      price.detail
                    )}
                    {d?.note && <b className="block pt-1 text-ink">{d.note}</b>}
                  </p>
                  <ul className="mt-8 flex-1 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check weight="bold" className="mt-1 shrink-0 text-green-deep" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#contact"
                    onClick={() => chooseNeed(p.need)}
                    className={`sticker-sm mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none ${
                      featured ? "bg-ink text-cream" : "bg-blue text-white"
                    }`}
                  >
                    Get a quote
                    <ArrowRight weight="bold" />
                  </a>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <p className="mt-10 text-center font-display text-lg font-semibold tracking-tight">
            {planIncludes}
          </p>

          <div className="sticker mt-14 rounded-3xl bg-white p-6 md:p-8">
            <h3 className="font-display text-2xl font-semibold tracking-tight">Compare plans</h3>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption className="sr-only">What each plan includes</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-3 pr-4 font-semibold">
                      <span className="sr-only">Feature</span>
                    </th>
                    {plans.map((p) => (
                      <th key={p.name} scope="col" className="px-4 py-3 font-display text-base font-semibold tracking-tight">
                        {p.name}
                        <span className="block text-sm font-medium text-ink/60">
                          {headline(p)}
                          {p.price[billing].unit && ` ${p.price[billing].unit}`}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => (
                    <tr key={row.feature} className="border-b border-ink/10 last:border-0">
                      <th scope="row" className="py-3 pr-4 font-medium">
                        {row.feature}
                      </th>
                      {row.values.map((v, i) => (
                        <td key={plans[i].name} className="px-4 py-3 text-ink/70">
                          {v === true ? (
                            <Check weight="bold" className="text-green-deep" aria-label="Included" />
                          ) : v === false ? (
                            <Minus weight="bold" className="text-ink/30" aria-label="Not included" />
                          ) : (
                            v
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <GuaranteeBadge className="mt-8 md:max-w-[640px]" />

          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((promise) => (
              <li key={promise} className="flex items-center gap-3 font-medium">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-green">
                  <Check size={16} weight="bold" />
                </span>
                {promise}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-ink/70">
            Already have a website that needs looking after? Care plans start at {CARE_FROM}.{" "}
            <Link
              href="/switch"
              className="font-semibold text-ink underline decoration-2 underline-offset-4 hover:text-blue"
            >
              Switch to us
            </Link>
          </p>
          <p className="mt-3 text-sm text-ink/60">
            On our website plans, you&apos;ll see your homepage design before you pay anything.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
