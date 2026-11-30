import { adminLogout } from "@/app/admin/actions";
import SubmitButton from "@/components/portal/SubmitButton";
import { PortalShell, buttonWhite } from "@/components/portal/ui";

const nav = [
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin", label: "Invoices" },
  { href: "/admin/customers", label: "Customers" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell
      label="Admin"
      nav={nav}
      actions={
        <form action={adminLogout}>
          <SubmitButton pendingText="Logging out..." className={buttonWhite}>Log out</SubmitButton>
        </form>
      }
    >
      {children}
    </PortalShell>
  );
}
