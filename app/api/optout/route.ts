import { optoutLeadId } from "@/lib/lead-emails";
import { updateLead } from "@/lib/store";

// One-click unsubscribe (RFC 8058), used by the unsubscribe button mail apps show
// for emails with a List-Unsubscribe header. Mail apps POST here; people use /optout.
export async function POST(req: Request) {
  const id = optoutLeadId(new URL(req.url).searchParams.get("t") ?? undefined);
  if (id) await updateLead(id, { optedOut: true });
  return new Response(null, { status: id ? 200 : 400 });
}
