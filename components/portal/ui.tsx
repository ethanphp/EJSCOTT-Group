import Image from "next/image";
import Link from "next/link";

// Shared building blocks for the customer account and admin areas, so both stay
// on the sticker system in BRANDING.md.

// Same as `inputClass` in ContactForm. Copied rather than imported: that file is a
// client module, so a server component importing it would get a reference, not the string.
export const inputClass =
  "rounded-xl border-2 border-ink/15 bg-cream px-4 py-3 outline-none transition-colors focus:border-ink focus-visible:ring-4 focus-visible:ring-green/40";

export const buttonBlue =
  "sticker-sm inline-flex items-center justify-center gap-2 rounded-full bg-blue px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-60";
export const buttonInk =
  "sticker-sm inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-60";
export const buttonWhite =
  "sticker-sm inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-60";
export const textLink = "font-semibold underline decoration-2 underline-offset-4 hover:text-ink";
export const labelClass = "font-display text-sm font-semibold";

/** "13 Dec, 14:05" in UK time. */
export const formatWhen = (ms: number) =>
  new Date(ms).toLocaleString("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** "13 Dec 2026" from a YYYY-MM-DD date. */
export const formatDay = (ymd: string) =>
  new Date(`${ymd}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function PortalShell({
  label,
  nav,
  actions,
  children,
}: {
  label: string;
  nav?: { href: string; label: string }[];
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b-[2.5px] border-ink bg-cream">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="EJSCOTT Group home">
              <Image src="/logo.svg" alt="EJSCOTT Group" width={665} height={108} className="h-9 w-auto" priority />
            </Link>
            <span className="sticker-sm hidden rotate-[-3deg] rounded-full bg-white px-3 py-1 font-display text-xs font-semibold uppercase tracking-widest sm:inline-block">
              {label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {nav?.map((l) => (
              <Link key={l.href} href={l.href} className="text-[15px] font-medium text-ink/80 hover:text-ink">
                {l.label}
              </Link>
            ))}
            {actions}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-12 md:px-10 md:py-16">{children}</main>
    </div>
  );
}

export function PageTitle({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-[60ch]">
        <p className="font-display text-sm font-semibold uppercase tracking-widest text-ink/70">{eyebrow}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tighter md:text-5xl">{title}</h1>
        {lead && <p className="mt-4 text-lg leading-relaxed text-ink/70">{lead}</p>}
      </div>
      {children}
    </div>
  );
}

const pillColours: Record<string, string> = {
  Paid: "bg-green",
  Due: "bg-white",
  Overdue: "bg-[#ffe1dc]",
  Draft: "bg-paper",
  Cancelled: "bg-paper",
  "Written off": "bg-paper",
  Emailed: "bg-green",
  Saved: "bg-white",
  "Email failed": "bg-[#ffe1dc]",
  New: "bg-white",
  Replied: "bg-paper",
  Quoted: "bg-paper",
  Won: "bg-green",
  Lost: "bg-[#ffe1dc]",
};

export function StatusPill({ label }: { label: string }) {
  return (
    <span
      className={`inline-block rounded-full border-2 border-ink px-3 py-0.5 font-display text-xs font-semibold ${
        pillColours[label] ?? "bg-white"
      }`}
    >
      {label}
    </span>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "ok"; children: React.ReactNode }) {
  const bg = tone === "error" ? "bg-[#ffe1dc]" : tone === "ok" ? "bg-green" : "bg-white";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl border-2 border-ink px-4 py-3 text-sm font-medium ${bg}`}>
      {children}
    </p>
  );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`sticker rounded-3xl bg-white p-6 md:p-8 ${className}`}>{children}</div>;
}
