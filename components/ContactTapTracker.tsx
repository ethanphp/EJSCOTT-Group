"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/track-client";

/** Counts taps on any Call, WhatsApp or email link on the page. Renders nothing. */
export default function ContactTapTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link || /^\/(admin|account)(\/|$)/.test(window.location.pathname)) return;
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) trackEvent("call_tap");
      else if (href.startsWith("mailto:")) trackEvent("email_tap");
      else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) trackEvent("whatsapp_tap");
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
