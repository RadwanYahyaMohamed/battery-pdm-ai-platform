"use client";

import { STATION_TIMEOUT_MS, type StationStatus } from "@/hooks/use-station-status";
import { fmtCairoDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Live (green) / Offline (red) badge with "last seen", driven only by real reading age. */
export function StationBadge({ status, className }: { status: StationStatus; className?: string }) {
  const { state, lastSeen, polling } = status;
  const live = state === "live";
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-sm", className)}
    >
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-pill px-3 py-1 font-semibold",
          state === "loading"
            ? "bg-paper-alt text-paper-muted"
            : live
              ? "bg-olive/12 text-olive"
              : "bg-terracotta/12 text-terracotta",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "size-2 rounded-full",
            state === "loading"
              ? "bg-paper-subtle"
              : live
                ? "animate-pulse bg-olive motion-reduce:animate-none"
                : "bg-terracotta",
          )}
        />
        {state === "loading" ? "Checking…" : live ? "Live" : "Offline"}
      </span>
      <span className="text-paper-muted tabular-nums">
        {state === "loading"
          ? null
          : live
            ? `Newest reading ${fmtCairoDateTime(lastSeen!)}`
            : lastSeen
              ? `Last seen: ${fmtCairoDateTime(lastSeen)}`
              : "The Pi has not sent a reading yet"}
      </span>
      <span className="text-xs text-paper-subtle">
        Offline after {STATION_TIMEOUT_MS / 1000} s without a reading
        {polling ? " · Realtime down, checking every 30 s" : ""}
      </span>
    </span>
  );
}
