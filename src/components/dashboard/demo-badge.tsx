import { Database, FlaskConical } from "lucide-react";
import type { DataSource } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Rendered automatically by <Panel> / <KpiRow> whenever data comes from
 * offline dataset replay or standby mock fixtures, so it is never confused
 * with live Raspberry Pi 5 hardware telemetry.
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
  if (source !== "mock" && source !== "replay") return null;
  const isReplay = source === "replay";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] leading-none font-semibold tracking-wide whitespace-nowrap uppercase",
        isReplay
          ? tone === "light"
            ? "bg-indigo-soft text-fg"
            : "bg-indigo text-on-indigo"
          : tone === "light"
            ? "bg-lavender-soft text-fg"
            : "bg-lavender text-on-lime",
        className,
      )}
      title={
        isReplay
          ? "Verified offline benchmark dataset replay."
          : "Standby preview placeholder while awaiting live hardware ingestion."
      }
    >
      {isReplay ? (
        <Database aria-hidden className="size-3" strokeWidth={2} />
      ) : (
        <FlaskConical aria-hidden className="size-3" strokeWidth={2} />
      )}
      {isReplay ? "Offline replay" : "Standby preview"}
    </span>
  );
}
