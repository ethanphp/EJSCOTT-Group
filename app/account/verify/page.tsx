import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { completeLogin } from "@/app/account/actions";
import SubmitButton from "@/components/portal/SubmitButton";
import { Card, PortalShell, buttonBlue, textLink } from "@/components/portal/ui";

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <PortalShell label="Your invoices">
      <div className="mx-auto max-w-md">
        <Card className="text-center">
          {token ? (
            <form action={completeLogin}>
              <input type="hidden" name="token" value={token} />
              <h1 className="font-display text-3xl font-semibold tracking-tighter">Nearly there.</h1>
              <p className="mt-3 leading-relaxed text-ink/70">Press the button to open your invoices.</p>
              <SubmitButton pendingText="Logging you in..." className={`${buttonBlue} mt-6 w-full py-4 text-base`}>
                Log in <ArrowRight weight="bold" />
              </SubmitButton>
            </form>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold tracking-tighter">That link isn&apos;t complete.</h1>
              <p className="mt-3 leading-relaxed text-ink/70">
                Try copying the whole link from the email, or{" "}
                <Link href="/account/login" className={textLink}>ask for a new one</Link>.
              </p>
            </>
          )}
        </Card>
      </div>
    </PortalShell>
  );
}
