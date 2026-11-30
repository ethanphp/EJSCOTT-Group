"use client";

import { useActionState, useEffect, useState } from "react";
import { createCustomer, type FormState } from "@/app/admin/actions";
import { Notice, buttonBlue, inputClass, labelClass } from "@/components/portal/ui";

const empty = { name: "", email: "", business: "", phone: "" };

export default function NewCustomerForm() {
  const [state, action, pending] = useActionState(createCustomer, {} as FormState);
  // Controlled, so a rejected submit keeps what was typed (React resets plain fields).
  const [values, setValues] = useState(empty);

  useEffect(() => {
    // Clear the form once the customer has been added.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (state.ok) setValues(empty);
  }, [state]);

  function field(name: keyof typeof empty) {
    return {
      name,
      value: values[name],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
      autoComplete: "off",
    };
  }

  return (
    <form action={action} className="mt-5 flex flex-col gap-4">
      <Field label="Name" required {...field("name")} />
      <Field label="Email" type="email" required {...field("email")} />
      <Field label="Business (optional)" {...field("business")} />
      <Field label="Phone (optional)" type="tel" {...field("phone")} />
      <button type="submit" disabled={pending} className={`${buttonBlue} mt-2 w-full py-3`}>
        {pending ? "Adding..." : "Add customer"}
      </button>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.ok && <Notice tone="ok">{state.ok}</Notice>}
    </form>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-2">
      <span className={labelClass}>{label}</span>
      <input {...props} className={inputClass} />
    </label>
  );
}
