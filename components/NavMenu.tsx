"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CaretDown } from "@phosphor-icons/react/dist/ssr";

export type NavMenuItem = { href: string; label: string; detail?: string };

/**
 * Desktop header dropdown: a white sticker panel under a nav label.
 * The label itself links to the hub page; the caret (or hovering with a mouse) opens the panel.
 * `columns` > 1 gives a compact grid of plain links (areas, industries); 1 gives rows with detail.
 */
export default function NavMenu({
  id,
  label,
  href,
  items,
  columns = 1,
  allLabel,
}: {
  id: string;
  label: string;
  href: string;
  items: NavMenuItem[];
  columns?: 1 | 2 | 3;
  /** Footer link back to the hub, e.g. "See every area". */
  allLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  // Hover only for a real mouse; touch and pen use the caret button.
  function onEnter(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  }
  function onLeave(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  }

  const panelId = `${id}-menu`;
  const width = columns === 3 ? "w-[540px]" : columns === 2 ? "w-[440px]" : "w-[340px]";
  const grid = columns === 3 ? "grid grid-cols-3 gap-x-2" : columns === 2 ? "grid grid-cols-2 gap-x-2" : "";

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <div className="flex items-center gap-1 text-[15px] font-medium text-ink/80">
        <Link href={href} onClick={() => setOpen(false)} className="cursor-pointer hover:text-ink">
          {label}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? "Hide" : "Show"} ${label.toLowerCase()} menu`}
          onClick={() => setOpen((o) => !o)}
          className="-m-1 cursor-pointer p-1 hover:text-ink"
        >
          <CaretDown size={14} weight="bold" className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        // pt-4 rather than mt-4, so the mouse can cross the gap without closing the panel.
        <div id={panelId} className="absolute top-full left-1/2 -translate-x-1/2 pt-4">
          <div className={`sticker rounded-3xl bg-white p-3 ${width}`}>
            <ul className={grid}>
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`group flex items-center justify-between gap-3 rounded-2xl hover:bg-paper ${
                      item.detail ? "px-4 py-3" : "px-3 py-2"
                    }`}
                  >
                    <span>
                      <span
                        className={`block ${item.detail ? "font-display font-semibold tracking-tight" : "text-[15px]"}`}
                      >
                        {item.label}
                      </span>
                      {item.detail && <span className="block text-sm text-ink/60">{item.detail}</span>}
                    </span>
                    {item.detail && (
                      <ArrowRight
                        size={16}
                        weight="bold"
                        className="shrink-0 text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-ink"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {allLabel && (
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className="group mt-2 flex items-center justify-between gap-3 border-t-2 border-ink/10 px-3 pt-3 pb-2 font-display font-semibold tracking-tight hover:text-green-deep"
              >
                {allLabel}
                <ArrowRight size={16} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
