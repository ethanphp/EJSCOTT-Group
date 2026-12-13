"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarCheck, Check, CheckCircle, WarningCircle, XCircle } from "@phosphor-icons/react/dist/ssr";
import { inputClass } from "@/components/ContactForm";
import { readAttribution } from "@/lib/attribution";
import { isEmail } from "@/lib/contact-check";
import { BOOK_CALL_URL, PHONE_DISPLAY, WHATSAPP } from "@/lib/site";
import type { CheckResult, Finding } from "@/lib/website-check";

const waitingLines = [
  "Opening your site on a test phone...",
  "Timing how long it takes to load...",
  "Checking what Google can see...",
  "Looking for anything broken...",
  "Nearly done. Google takes its time...",
];

const SHOWN = 3;

const findingIcon = {
  bad: { Icon: XCircle, bg: "bg-[#ffe1dc]" },
  warn: { Icon: WarningCircle, bg: "bg-paper" },
  good: { Icon: CheckCircle, bg: "bg-green" },
} as const;

function scoreBg(n: number) {
  return n >= 90 ? "bg-green" : n >= 50 ? "bg-white" : "bg-[#ffe1dc]";
}

export default function WebsiteCheck({ source = "/website-check" }: { source?: string }) {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<"idle" | "checking" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [overall, setOverall] = useState(0);
  const [line, setLine] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({ name: "", business: "", email: "", website: "" });
  const [send, setSend] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    if (state !== "checking") return;
    const timer = window.setInterval(() => setLine((l) => Math.min(l + 1, waitingLines.length - 1)), 6000);
    return () => window.clearInterval(timer);
  }, [state]);

  async function runCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setState("checking");
    setLine(0);
    setError("");
    setSend("idle");
    try {
      const res = await fetch("/api/website-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, source }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(data?.error ?? "The check didn't finish. Try again in a minute.");
        setState("error");
        return;
      }
      setResult(data.result);
      setOverall(data.overall);
      setState("done");
      window.setTimeout(() => resultRef.current?.focus(), 50);
    } catch {
      setError("Couldn't connect. Check your internet and try again.");
      setState("error");
    }
  }

  async function sendReport(e: React.FormEvent) {
    e.preventDefault();
    if (!result) return;
    if (!isEmail(form.email.trim())) {
      setSendError("That email address doesn't look quite right. Please check it.");
      setSend("error");
      return;
    }
    setSend("sending");
    setSendError("");
    try {
      const res = await fetch("/api/website-check/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: result.id, source, attribution: readAttribution() }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setSend("sent");
      } else {
        setSendError(data?.error ?? "Something went wrong sending your report.");
        setSend("error");
      }
    } catch {
      setSendError("Couldn't connect. Check your internet and try again.");
      setSend("error");
    }
  }

  const problems = result?.findings.filter((f) => f.level !== "good").length ?? 0;
  const hidden = result ? Math.max(0, result.findings.length - SHOWN) : 0;

  return (
    <div className="sticker rounded-3xl bg-white p-6 text-left md:p-10">
      <form onSubmit={runCheck} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="check-url" className="sr-only">Your website address</label>
        <input
          id="check-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="yourbusiness.co.uk"
          className={`${inputClass} flex-1 text-lg`}
        />
        <button
          type="submit"
          disabled={state === "checking"}
          className="sticker-sm inline-flex items-center justify-center gap-2 rounded-full bg-blue px-7 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-60"
        >
          {state === "checking" ? "Checking..." : "Check my website"} <ArrowRight weight="bold" />
        </button>
      </form>

      {state === "checking" && (
        <p role="status" className="mt-6 rounded-xl border-2 border-ink bg-paper px-4 py-3 font-medium">
          {waitingLines[line]} <span className="text-ink/60">It usually takes 20 to 40 seconds.</span>
        </p>
      )}

      {state === "error" && (
        <p role="alert" className="mt-6 rounded-xl border-2 border-ink bg-[#ffe1dc] px-4 py-3 text-sm font-medium">
          {error}
        </p>
      )}

      {state === "done" && result && (
        <div ref={resultRef} tabIndex={-1} className="mt-8 outline-none" aria-live="polite">
          <div className="flex flex-wrap items-center gap-6">
            <div className={`sticker flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-3xl ${scoreBg(overall)}`}>
              <span className="font-display text-4xl font-semibold tracking-tighter">{overall}</span>
              <span className="text-xs font-semibold">out of 100</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="break-words font-display text-sm font-semibold uppercase tracking-widest text-ink/60">{result.url}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                {problems === 0
                  ? "It's in good shape."
                  : `We found ${problems} thing${problems === 1 ? "" : "s"} worth fixing.`}
              </h3>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Speed on a phone", result.scores.speed],
              ["How Google sees it", result.scores.google],
              ["Easy for everyone", result.scores.accessibility],
              ["Built properly", result.scores.bestPractice],
            ].map(([label, value]) => (
              <div key={label} className={`sticker-sm rounded-2xl px-4 py-3 ${scoreBg(value as number)}`}>
                <dt className="text-sm font-semibold">{label}</dt>
                <dd className="font-display text-2xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-8 flex flex-col gap-3">
            {result.findings.slice(0, SHOWN).map((f) => (
              <FindingRow key={f.title} finding={f} />
            ))}
          </ul>

          <div className="mt-8 rounded-2xl border-2 border-ink bg-cream p-6">
            {send === "sent" ? (
              <div role="status">
                <p className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
                  <Check weight="bold" /> Sent. Check your inbox.
                </p>
                <p className="mt-2 text-ink/70">
                  Ethan will have a look too. If you&apos;d like to talk it through, call or text{" "}
                  {PHONE_DISPLAY}
                  {BOOK_CALL_URL ? " or book a call." : "."}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {BOOK_CALL_URL && (
                    <a
                      href={BOOK_CALL_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="sticker-sm inline-flex items-center gap-2 rounded-full bg-blue px-6 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5"
                    >
                      <CalendarCheck weight="bold" /> Book a call
                    </a>
                  )}
                  <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noreferrer"
                    className="sticker-sm inline-flex items-center gap-2 rounded-full bg-green px-6 py-3 font-semibold text-ink transition-transform hover:-translate-y-0.5"
                  >
                    Message on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={sendReport}>
                <h4 className="font-display text-xl font-semibold tracking-tight">
                  {hidden > 0 ? `Get the full report, with ${hidden} more finding${hidden === 1 ? "" : "s"}.` : "Get the full report by email."}
                </h4>
                <p className="mt-2 text-ink/70">
                  It explains each problem in plain English, and Ethan will tell you what he&apos;d fix first if you reply.
                </p>
                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold">Your name</span>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      autoComplete="name"
                      className={inputClass}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold">Business <span className="font-normal text-ink/60">(optional)</span></span>
                    <input
                      value={form.business}
                      onChange={(e) => setForm({ ...form, business: e.target.value })}
                      autoComplete="organization"
                      className={inputClass}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold">Email</span>
                    <input
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      type="email"
                      required
                      autoComplete="email"
                      className={inputClass}
                    />
                  </label>
                </div>
                {/* Honeypot: hidden from people, filled in by spam bots. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="check-website">Website</label>
                  <input
                    id="check-website"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>
                <button
                  type="submit"
                  disabled={send === "sending"}
                  className="sticker-sm mt-5 inline-flex items-center gap-2 rounded-full bg-blue px-7 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-60"
                >
                  {send === "sending" ? "Sending..." : "Email me the report"} <ArrowRight weight="bold" />
                </button>
                {send === "error" && (
                  <p role="alert" className="mt-4 rounded-xl border-2 border-ink bg-[#ffe1dc] px-4 py-3 text-sm font-medium">
                    {sendError}
                  </p>
                )}
                <p className="mt-4 text-xs text-ink/60">
                  We&apos;ll email you the report and may follow up once about it.{" "}
                  <a href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy policy</a>
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {state !== "done" && (
        <p className="mt-5 text-sm text-ink/60">
          Free, and you don&apos;t need to give us anything to see the results. Tested by Google&apos;s
          own PageSpeed tool, as a phone.
        </p>
      )}
    </div>
  );
}

function FindingRow({ finding }: { finding: Finding }) {
  const { Icon, bg } = findingIcon[finding.level];
  return (
    <li className="flex gap-4">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink ${bg}`}>
        <Icon size={22} weight="bold" />
      </span>
      <span>
        <span className="block font-semibold">{finding.title}</span>
        <span className="block text-ink/70">{finding.detail}</span>
      </span>
    </li>
  );
}
