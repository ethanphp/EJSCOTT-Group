import type { Metadata } from "next";
import Link from "next/link";
import { optOut } from "@/app/optout/actions";
import SubmitButton from "@/components/portal/SubmitButton";
import { Card, PortalShell, buttonBlue, textLink } from "@/components/portal/ui";
import { PHONE_DISPLAY } from "@/lib/site";

export const metadata: Metadata = {
  title: "Stop follow-up emails",
  robots: { index: false, follow: false },
};

// A button rather than an automatic opt-out, so email scanners that open links
// can't stop the emails by accident. Mail apps' own unsubscribe button posts to
// /api/optout instead.
export default async function OptOutPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string; done?: string; bad?: string }>;
}) {
  const { t, done, bad } = await searchParams;

  return (
    <PortalShell label="Emails">
      <div className="mx-auto max-w-md">
        <Card className="text-center">
          {done ? (
            <>
              <h1 className="font-display text-3xl font-semibold tracking-tighter">Done.</h1>
              <p className="mt-3 leading-relaxed text-ink/70">
                You won&apos;t get any more follow-up emails from us. If you need anything, call or
                text {PHONE_DISPLAY}.
              </p>
            </>
          ) : t && !bad ? (
            <form action={optOut}>
              <input type="hidden" name="t" value={t} />
              <h1 className="font-display text-3xl font-semibold tracking-tighter">Stop follow-up emails?</h1>
              <p className="mt-3 leading-relaxed text-ink/70">
                We&apos;ll stop sending you reminders and requests. Replies to anything you send us
                aren&apos;t affected.
              </p>
              <SubmitButton pendingText="Saving..." className={`${buttonBlue} mt-6 w-full py-4 text-base`}>
                Stop the emails
              </SubmitButton>
            </form>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold tracking-tighter">That link isn&apos;t complete.</h1>
              <p className="mt-3 leading-relaxed text-ink/70">
                Try copying the whole link from the email, or just reply to it and we&apos;ll take
                you off. <Link href="/" className={textLink}>Back to the website</Link>.
              </p>
            </>
          )}
        </Card>
      </div>
    </PortalShell>
  );
}
