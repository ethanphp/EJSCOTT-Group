import Link from "next/link";
import { offer, offerActive, offerLastDay } from "@/lib/offer";

/** The ink announcement bar above the header. Renders nothing outside the offer dates. */
export default function OfferBar() {
  if (!offerActive()) return null;
  const lastDay = offerLastDay();

  return (
    <Link
      href="/#offer"
      className="group block border-b-[2.5px] border-ink bg-ink px-5 py-2.5 text-center text-sm text-cream md:px-10"
    >
      <span className="mx-auto flex max-w-[1400px] items-center justify-center gap-3">
        <span className="hidden rounded-full border-2 border-cream bg-green px-2.5 py-0.5 font-display text-xs font-semibold text-ink sm:inline">
          {offer.name}
        </span>
        <span>
          {lastDay ? (
            <>
              <b className="font-display font-semibold text-green">Last day:</b>
              {" no deposit on new websites until midnight."}
            </>
          ) : (
            <>
              <b className="font-display font-semibold text-green">No deposit</b>
              {` on new websites booked by ${offer.endsLabel}.`}
            </>
          )}
        </span>
        <span className="hidden font-semibold text-green underline underline-offset-4 group-hover:text-cream md:inline">
          See the offer
        </span>
      </span>
    </Link>
  );
}
