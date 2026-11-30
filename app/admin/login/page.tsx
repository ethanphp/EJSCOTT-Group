import { redirect } from "next/navigation";
import { Card, PortalShell } from "@/components/portal/ui";
import { isAdmin } from "@/lib/auth";
import AdminLoginForm from "./AdminLoginForm";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <PortalShell label="Admin">
      <div className="mx-auto max-w-md">
        <h1 className="font-display text-4xl font-semibold tracking-tighter">Admin login.</h1>
        <Card className="mt-8">
          <AdminLoginForm />
        </Card>
      </div>
    </PortalShell>
  );
}
