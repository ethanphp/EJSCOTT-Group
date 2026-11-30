"use client";

import { useActionState } from "react";
import { ArrowRight, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { requestLoginLink, type LoginState } from "@/app/account/actions";
import { Notice, buttonBlue, inputClass, labelClass } from "@/components/portal/ui";
import { PHONE_DISPLAY } from "@/lib/site";

const initial: LoginState = { status: "idle" };

export default function LoginForm({ expired }: { expired: boolean }) {
  const [state, action, pending] = useActionState(requestLoginLink, initial);

  if (state.status === "sent") {
    return (
      <div className="text-center">
        <span className="sticker-sm mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-green">
          <EnvelopeSimple size={28} weight="bold" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight">Check your email.</h2>
        <p className="mt-3 leading-relaxed text-ink/70">
          If that address has invoices with me, a login link is on its way. It works once and
          runs out in 20 minutes. Nothing there? Check your junk folder, or call me on{" "}
          {PHONE_DISPLAY}.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      {expired && <Notice>That link has run out or was already used. Pop your email in for a fresh one.</Notice>}
      <label className="flex flex-col gap-2">
        <span className={labelClass}>Your email address</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@yourbusiness.co.uk"
          className={inputClass}
        />
        <span className="text-sm text-ink/60">The one your invoices are sent to. No password needed.</span>
      </label>
      <button type="submit" disabled={pending} className={`${buttonBlue} w-full py-4 text-base`}>
        {pending ? "Sending..." : "Email me a login link"}
        <ArrowRight weight="bold" />
      </button>
      {state.status === "error" && (
        <Notice tone="error">
          {state.message} You can also call or WhatsApp me on {PHONE_DISPLAY}.
        </Notice>
      )}
    </form>
  );
}
