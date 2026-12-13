"use client";

import { useActionState, useState } from "react";
import { PaperPlaneTilt, Plus, Trash } from "@phosphor-icons/react/dist/ssr";
import { createInvoice, type FormState } from "@/app/admin/actions";
import { Notice, buttonBlue, buttonWhite, inputClass, labelClass } from "@/components/portal/ui";

type Line = { key: number; description: string; amount: string; quantity: string };

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export default function InvoiceForm({
  customers,
  defaultCustomer,
  defaultLine,
}: {
  customers: { id: string; label: string }[];
  defaultCustomer?: string;
  defaultLine?: { description: string; amount: string };
}) {
  const [state, action, pending] = useActionState(createInvoice, {} as FormState);
  // Controlled, because React resets uncontrolled fields after every submit and
  // the details would be lost when Stripe rejects something.
  const [customer, setCustomer] = useState(defaultCustomer ?? "");
  const [days, setDays] = useState("14");
  const [description, setDescription] = useState(defaultLine?.description ?? "");
  const [lines, setLines] = useState<Line[]>([
    { key: 0, description: defaultLine?.description ?? "", amount: defaultLine?.amount ?? "", quantity: "1" },
  ]);

  const total = lines.reduce((sum, l) => {
    const amount = Number(l.amount.replace(/[£,\s]/g, ""));
    const qty = Number(l.quantity || 1);
    return Number.isFinite(amount) && Number.isFinite(qty) ? sum + amount * qty : sum;
  }, 0);

  function update(key: number, field: keyof Omit<Line, "key">, value: string) {
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, [field]: value } : l)));
  }

  return (
    <form action={action} className="sticker grid gap-8 rounded-3xl bg-white p-6 md:p-8">
      <div className="grid gap-6 md:grid-cols-[1fr_200px]">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Customer</span>
          <select
            name="customer"
            required
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            className={inputClass}
          >
            <option value="" disabled>Choose a customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Days to pay</span>
          <input type="number" name="days" min={0} max={365} required value={days} onChange={(e) => setDays(e.target.value)} className={inputClass} />
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Note on the invoice (optional)</span>
        <input
          name="description"
          maxLength={500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Starter website deposit"
          className={inputClass}
        />
      </label>

      <fieldset>
        <legend className={labelClass}>Lines</legend>
        <div className="mt-3 flex flex-col gap-3">
          {lines.map((line, i) => (
            <div key={line.key} className="grid grid-cols-[1fr_auto] gap-3 md:grid-cols-[1fr_140px_90px_auto]">
              <input
                name="line_description"
                aria-label={`Line ${i + 1} description`}
                placeholder="What it's for"
                value={line.description}
                onChange={(e) => update(line.key, "description", e.target.value)}
                className={`${inputClass} col-span-2 md:col-span-1`}
              />
              <input
                name="line_amount"
                aria-label={`Line ${i + 1} price in pounds`}
                placeholder="£ price"
                inputMode="decimal"
                value={line.amount}
                onChange={(e) => update(line.key, "amount", e.target.value)}
                className={inputClass}
              />
              <input
                name="line_quantity"
                aria-label={`Line ${i + 1} quantity`}
                type="number"
                min={1}
                value={line.quantity}
                onChange={(e) => update(line.key, "quantity", e.target.value)}
                className={`${inputClass} hidden md:block`}
              />
              <button
                type="button"
                aria-label={`Remove line ${i + 1}`}
                disabled={lines.length === 1}
                onClick={() => setLines((ls) => ls.filter((l) => l.key !== line.key))}
                className="sticker-sm flex h-12 w-12 items-center justify-center self-center rounded-xl bg-white disabled:opacity-40"
              >
                <Trash weight="bold" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            setLines((ls) => [...ls, { key: Math.max(...ls.map((l) => l.key)) + 1, description: "", amount: "", quantity: "1" }])
          }
          className={`${buttonWhite} mt-4`}
        >
          <Plus weight="bold" /> Add a line
        </button>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-6 border-t-2 border-ink/10 pt-6">
        <p className="font-display text-2xl font-semibold tracking-tight">Total {gbp.format(total)}</p>
        <div className="flex flex-wrap gap-3">
          <button type="submit" name="intent" value="draft" disabled={pending} className={`${buttonWhite} px-6 py-3`}>
            Save as draft
          </button>
          <button type="submit" name="intent" value="send" disabled={pending} className={`${buttonBlue} px-6 py-3`}>
            {pending ? "Working..." : "Send to customer"} <PaperPlaneTilt weight="bold" />
          </button>
        </div>
      </div>

      {state.error && <Notice tone="error">{state.error}</Notice>}
    </form>
  );
}
