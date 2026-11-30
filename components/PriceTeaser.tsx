import Link from "next/link";
import Reveal from "@/components/Reveal";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { plans, type PlanNeed } from "@/lib/site";

/** One row of "from" prices with a link to /pricing. Used everywhere except /pricing itself. */
export default function PriceTeaser({
  heading = "Prices you can see before you pick up the phone.",
  highlight,
  websitesOnly = false,
}: {
  heading?: string;
  highlight?: PlanNeed;
  /** Leave out the custom-build tier (the homepage does this). */
  websitesOnly?: boolean;
}) {
  const shown = websitesOnly ? plans.filter((p) => p.need !== "Custom build") : plans;
  return (
    <section className="border-b-[2.5px] border-ink px-5 py-20 md:px-10 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-blue">Pricing</p>
          <h2 className="mt-4 max-w-[26ch] font-display text-4xl font-semibold tracking-tighter md:text-5xl">
            {heading}
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className={`mt-12 grid gap-6 ${websitesOnly ? "md:grid-cols-2 lg:max-w-[900px]" : "md:grid-cols-3"}`}>
            {shown.map((p) => {
              const { headline, unit } = p.price.monthly;
              const featured = p.need === highlight;
              return (
                <li
                  key={p.name}
                  className={`sticker-sm rounded-2xl p-6 ${featured ? "bg-green" : "bg-white"}`}
                >
                  <p className="font-display text-lg font-semibold tracking-tight">{p.name}</p>
                  <p className="mt-3 font-display text-4xl font-semibold tracking-tighter">
                    {headline}
                    {unit && <span className="ml-1 text-base font-medium tracking-normal text-ink/60">{unit}</span>}
                  </p>
                  <p className="mt-2 text-sm text-ink/70">{p.audience}</p>
                </li>
              );
            })}
          </ul>
          <Link
            href="/pricing"
            className="sticker-sm mt-10 inline-flex items-center gap-2 rounded-full bg-blue px-6 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
          >
            See full pricing <ArrowRight weight="bold" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
