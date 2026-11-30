import { SealCheck } from "@phosphor-icons/react/dist/ssr";
import { guarantee } from "@/lib/site";

/** The named fixed-price promise: a white sticker card with a tilted green seal. */
export default function GuaranteeBadge({ className = "" }: { className?: string }) {
  return (
    <div className={`sticker-sm flex items-start gap-4 rounded-2xl bg-white p-5 text-left ${className}`}>
      <span className="sticker-sm flex h-12 w-12 shrink-0 -rotate-6 items-center justify-center rounded-xl bg-green">
        <SealCheck size={24} weight="bold" />
      </span>
      <div>
        <p className="font-display text-lg font-semibold tracking-tight">{guarantee.name}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink/70">{guarantee.line}</p>
      </div>
    </div>
  );
}
