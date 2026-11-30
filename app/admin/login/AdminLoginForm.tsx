"use client";

import { useActionState } from "react";
import { adminLogin, type FormState } from "@/app/admin/actions";
import { Notice, buttonBlue, inputClass, labelClass } from "@/components/portal/ui";

export default function AdminLoginForm() {
  const [state, action, pending] = useActionState(adminLogin, {} as FormState);
  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2">
        <span className={labelClass}>Password</span>
        <input type="password" name="password" required autoComplete="current-password" className={inputClass} />
      </label>
      <button type="submit" disabled={pending} className={`${buttonBlue} w-full py-4 text-base`}>
        {pending ? "Checking..." : "Log in"}
      </button>
      {state.error && <Notice tone="error">{state.error}</Notice>}
    </form>
  );
}
