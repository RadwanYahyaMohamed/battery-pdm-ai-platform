import { FlaskConical } from "lucide-react";
import type { DataSource } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Rendered automatically by <Panel> / <KpiRow> whenever the data source is "mock",
 * so demo data can never be mistaken for experimental results.
 */
export function DemoBadge({
  source,
  className,
  tone = "light",
}: {
  source: DataSource | undefined;
  className?: string;
  tone?: "light" | "dark";
}) {
  if (source !== "mock") return null;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] leading-none font-semibold tracking-wide uppercase",
        tone === "light" ? "bg-lavender-soft text-fg" : "bg-lavender text-on-lime",
        className,
      )}
      title="Simulated values. Not experimental results."
    >
      <FlaskConical aria-hidden className="size-3" strokeWidth={2} />
      Demo data
    </span>
  );
}
