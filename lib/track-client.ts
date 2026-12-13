// Browser side of /api/track. Fire-and-forget: tracking must never get in the
// way of someone getting in touch.

export type ClientEvent =
  | "form_seen"
  | "form_step_2"
  | "form_step_3"
  | "call_tap"
  | "whatsapp_tap"
  | "email_tap"
  | "book_tap";

export function trackEvent(event: ClientEvent) {
  try {
    const body = JSON.stringify({ event, page: window.location.pathname });
    if (navigator.sendBeacon?.("/api/track", body)) return;
    void fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {
    // Never let tracking break the page.
  }
}
