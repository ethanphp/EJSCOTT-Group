import { cronAllowed, runDaily } from "@/lib/cron";
import { paused } from "@/lib/site";

// Every morning (vercel.json): follow-up emails that are due, then the summary.
export const maxDuration = 120;

export async function GET(req: Request) {
  if (!cronAllowed(req)) return new Response("Unauthorized", { status: 401 });
  // Switched off in lib/site.ts (paused.dailyJobs).
  if (paused.dailyJobs) return Response.json({ paused: true });
  return Response.json(await runDaily());
}
