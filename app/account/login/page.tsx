import { redirect } from "next/navigation";
import { Card, PortalShell } from "@/components/portal/ui";
import { getCustomerSession } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function AccountLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getCustomerSession()) redirect("/account");
  const { error } = await searchParams;

  return (
    <PortalShell label="Your invoices">
      <div className="mx-auto max-w-md">
        <p className="font-display text-sm font-semibold uppercase tracking-widest text-ink/70">Your invoices</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tighter md:text-5xl">
          See and pay your invoices.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink/70">
          Pop in your email and we&apos;ll send you a link straight to your invoices. No password to
          remember.
        </p>
        <Card className="mt-8">
          <LoginForm expired={error === "expired"} />
        </Card>
      </div>
    </PortalShell>
  );
}
