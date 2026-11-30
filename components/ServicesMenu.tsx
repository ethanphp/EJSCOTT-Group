"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CaretDown } from "@phosphor-icons/react/dist/ssr";

/** Desktop "Services" dropdown: a white sticker panel listing each service page. */
export default function ServicesMenu({
  items,
}: {
  items: { href: string; label: string; detail: string }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative"
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="services-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-[15px] font-medium text-ink/80 hover:text-ink"
      >
        Services
        <CaretDown size={14} weight="bold" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          id="services-menu"
          className="sticker absolute top-full left-1/2 mt-4 w-[340px] -translate-x-1/2 rounded-3xl bg-white p-3"
        >
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 hover:bg-paper"
                >
                  <span>
                    <span className="block font-display font-semibold tracking-tight">{item.label}</span>
                    <span className="block text-sm text-ink/60">{item.detail}</span>
                  </span>
                  <ArrowRight
                    size={16}
                    weight="bold"
                    className="shrink-0 text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-ink"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
