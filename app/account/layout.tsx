import type { Metadata } from "next";

// Private area: never indexed, and always rendered fresh from Stripe.
export const metadata: Metadata = {
  title: "Your invoices",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
