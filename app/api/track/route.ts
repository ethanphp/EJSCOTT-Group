import { cleanPage, isTrackedEvent, track } from "@/lib/store";

// Counts form steps and contact taps. Sent with navigator.sendBeacon, so the
// body arrives as plain text. Only known events are counted; anything else is
// dropped quietly.
export async function POST(req: Request) {
  try {
    const body = JSON.parse(await req.text()) as { event?: unknown; page?: unknown };
    // form_sent and form_failed are counted by the contact API itself.
    if (isTrackedEvent(body.event) && body.event !== "form_sent" && body.event !== "form_failed") {
      await track(body.event, cleanPage(body.page));
    }
  } catch {
    // Ignore malformed bodies.
  }
  return new Response(null, { status: 204 });
}
