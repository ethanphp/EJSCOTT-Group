import { CalendarCheck, Code, Globe, Storefront } from "@phosphor-icons/react/dist/ssr";

// Icons for each service in lib/services.ts, keyed by slug.
const icons = {
  websites: Globe,
  "booking-systems": CalendarCheck,
  "online-shops": Storefront,
  "custom-built": Code,
} as const;

export default function ServiceIcon({ slug, size = 24 }: { slug: string; size?: number }) {
  const Icon = icons[slug as keyof typeof icons] ?? Globe;
  return <Icon size={size} weight="bold" />;
}
