import { after } from "next/server";
import { clean, readJson } from "@/lib/leads";
import { cacheGet, cacheSet, cleanPage, overLimit, track } from "@/lib/store";
import { checkId, normaliseUrl, overallScore, runWebsiteCheck, type CheckResult } from "@/lib/website-check";

// Google's check usually takes 15–40 seconds.
export const maxDuration = 90;

const CACHE_SECONDS = 24 * 60 * 60;

function clientIp(req: Request) {
  return (req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim();
}

export async function POST(req: Request) {
  const body = await readJson(req);
  const url = normaliseUrl(clean(body?.url, 300));
  if (!url) {
    return Response.json(
      { success: false, error: "That doesn't look like a web address. Try something like yourbusiness.co.uk." },
      { status: 400 }
    );
  }

  const id = checkId(url);
  const cached = await cacheGet<CheckResult>(`check:${id}`);
  if (cached) return Response.json({ success: true, result: cached, overall: overallScore(cached) });

  // Each check uses some of Google's free allowance, so keep a lid on them.
  if ((await overLimit(`check:ip:${clientIp(req)}`, 8, 60 * 60)) || (await overLimit("check:all", 300, 24 * 60 * 60))) {
    return Response.json(
      { success: false, error: "That's a lot of checks for one hour. Try again a bit later, or just send us your web address." },
      { status: 429 }
    );
  }

  try {
    const result = await runWebsiteCheck(url);
    await cacheSet(`check:${id}`, result, CACHE_SECONDS);
    after(() => track("check_run", cleanPage(clean(body?.source, 100))));
    return Response.json({ success: true, result, overall: overallScore(result) });
  } catch (error) {
    console.error("Website check failed", url, error);
    return Response.json(
      {
        success: false,
        error: "Google couldn't open that website. Check the address is right and the site is up, then try again.",
      },
      { status: 502 }
    );
  }
}
