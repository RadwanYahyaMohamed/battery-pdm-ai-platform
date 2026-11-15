import Link from "next/link";
import { cn } from "@/lib/utils";

/** Project mark: a cell outline with a spark, drawn in lime. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8", className)}>
      <rect x="5" y="7" width="20" height="18" rx="5" fill="var(--lime)" />
      <rect x="25.5" y="12.5" width="3" height="7" rx="1.5" fill="var(--lime)" />
      <path d="M16.6 10.5 11.4 17h4l-1 4.5 5.2-6.5h-4z" fill="var(--on-lime)" />
    </svg>
  );
}

export function Brand({
  tone = "dark",
  compact = false,
  className,
}: {
  tone?: "light" | "dark";
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5 rounded-pill", className)}
      aria-label="Battery PdM: home"
    >
      <BrandMark />
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span
            className={cn(
              "text-[1.05rem] font-bold tracking-tight whitespace-nowrap",
              tone === "dark" ? "text-on-ink" : "text-fg",
            )}
          >
            Battery PdM
          </span>
          <span
            className={cn("text-[11px]", tone === "dark" ? "text-on-ink-muted" : "text-fg-muted")}
          >
            Edge AI platform
          </span>
        </span>
      )}
    </Link>
  );
}
