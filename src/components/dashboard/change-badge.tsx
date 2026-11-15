import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Small pill for a change value (Reference B lime badge). Dark text on lime only. */
export function ChangeBadge({
  delta,
  label,
  className,
}: {
  /** Sign decides the arrow; `null` renders a neutral placeholder. */
  delta: number | null;
  label: string;
  className?: string;
}) {
  const Icon = delta === null || delta === 0 ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "num inline-flex items-center gap-0.5 rounded-pill px-2 py-0.5 text-[11px] leading-5 font-semibold whitespace-nowrap",
        delta === null ? "bg-surface-muted text-fg-muted" : "bg-lime text-on-lime",
        className,
      )}
    >
      <Icon aria-hidden className="size-3" strokeWidth={2.25} />
      {label}
    </span>
  );
}
