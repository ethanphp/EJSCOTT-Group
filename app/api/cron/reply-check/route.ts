import { cronAllowed, runReplyCheck } from "@/lib/cron";
import { paused } from "@/lib/site";

// Working-day afternoons (vercel.json): a nudge about leads still waiting for a reply.
export const maxDuration = 30;

export async function GET(req: Request) {
  if (!cronAllowed(req)) return new Response("Unauthorized", { status: 401 });
  // Switched off in lib/site.ts (paused.dailyJobs).
  if (paused.dailyJobs) return Response.json({ paused: true });
  return Response.json(await runReplyCheck());
}
