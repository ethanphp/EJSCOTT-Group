import { cleanPage, isTrackedEvent, track } from "@/lib/store";

// Counts form steps and contact taps. Sent with navigator.sendBeacon, so the
// body arrives as plain text. Only known events are counted; anything else is
// dropped quietly.

// Counted by the APIs themselves, so the browser can't add to them.
const serverCounted = new Set(["form_sent", "form_failed", "check_run", "check_sent"]);

export async function POST(req: Request) {
  try {
    const body = JSON.parse(await req.text()) as { event?: unknown; page?: unknown };
    if (isTrackedEvent(body.event) && !serverCounted.has(body.event)) {
      await track(body.event, cleanPage(body.page));
    }
  } catch {
    // Ignore malformed bodies.
  }
  return new Response(null, { status: 204 });
}
