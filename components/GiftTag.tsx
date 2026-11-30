import type { ReactNode } from "react";

/**
 * A sticker cut like a gift tag: a punched hole on the left and, optionally, a loop of
 * string. Used only while a seasonal offer is running (see lib/offer.ts).
 */
export default function GiftTag({
  children,
  color = "green",
  string = false,
  className = "",
}: {
  children: ReactNode;
  color?: "green" | "blue" | "white";
  string?: boolean;
  className?: string;
}) {
  const bg = color === "green" ? "bg-green text-ink" : color === "blue" ? "bg-blue text-white" : "bg-white text-ink";
  // `className` (position, rotation, size) goes on the wrapper, so an absolutely placed
  // tag still shrinks to fit its text.
  return (
    <span className={`inline-block ${className}`}>
      <span
        className={`sticker-sm relative inline-flex items-center whitespace-nowrap rounded-l-md rounded-r-xl py-[0.45em] pr-[0.95em] pl-[1.85em] font-display font-semibold tracking-tight ${bg}`}
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-[0.6em] h-[0.55em] w-[0.55em] -translate-y-1/2 rounded-full border-2 border-ink bg-cream"
        />
        {string && (
          <svg
            aria-hidden="true"
            viewBox="0 0 60 26"
            className="pointer-events-none absolute top-1/2 left-[-2.6em] h-[1.6em] w-[3.6em] -translate-y-[62%] overflow-visible"
          >
            <path d="M50 13 C 36 0, 22 28, 2 6" stroke="#0e1210" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </svg>
        )}
        {children}
      </span>
    </span>
  );
}
