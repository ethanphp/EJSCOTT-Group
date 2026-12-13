"use client";

import { useEffect } from "react";
import { ATTRIBUTION_KEY, type Attribution } from "@/lib/attribution";

/**
 * Notes how this visit started (first page, referring site, utm_ tags) so an enquiry
 * sent later in the visit can say where it came from. Session only. Renders nothing.
 */
export default function AttributionCapture() {
  useEffect(() => {
    try {
      if (/^\/(admin|account)(\/|$)/.test(window.location.pathname)) return;
      if (window.sessionStorage.getItem(ATTRIBUTION_KEY)) return;
      const params = new URLSearchParams(window.location.search);
      const tag = (name: string) => (params.get(name) ?? "").slice(0, 60);
      const first: Attribution = {
        landing: window.location.pathname.slice(0, 100),
        referrer: document.referrer.slice(0, 200),
        utmSource: tag("utm_source"),
        utmMedium: tag("utm_medium"),
        utmCampaign: tag("utm_campaign"),
      };
      window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(first));
    } catch {
      // Storage blocked (private mode etc.). The enquiry just won't say where it came from.
    }
  }, []);
  return null;
}
