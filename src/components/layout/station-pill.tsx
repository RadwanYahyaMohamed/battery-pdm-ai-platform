"use client";

import { useStationStatus } from "@/hooks/use-station-status";
import { cairoToday, fmtCairoDate, fmtCairoTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/** "21:21" if the Pi was last seen today (Cairo), otherwise "12 Dec 2026". */
function shortLastSeen(iso: string) {
  const sameDay = cairoToday(new Date(iso).getTime()) === cairoToday();
  return sameDay ? fmtCairoTime(iso).slice(0, 5) : fmtCairoDate(iso);
}

/**
 * Top-bar status pill. "Live" only while the Pi's newest real reading is fresh;
 * it never says Live just because the site is configured for Appwrite.
 */
export function StationPill() {
  const { state, lastSeen } = useStationStatus();
  const live = state === "live";

  const long =
    state === "loading"
      ? "Checking the Pi…"
      : live
        ? "Live · Appwrite"
        : lastSeen
          ? `Offline · last seen ${shortLastSeen(lastSeen)}`
          : "Pi offline";

  return (
    <span
      role="status"
      aria-live="polite"
      title={
        lastSeen
          ? `Last reading from the Pi: ${fmtCairoDate(lastSeen)} · ${fmtCairoTime(lastSeen)} (Cairo)`
          : undefined
      }
      className="inline-flex h-11 items-center gap-2 rounded-pill border border-paper-line bg-paper-card px-4 text-sm font-medium text-paper-ink"
    >
      <span
        aria-hidden
        className={cn(
          "size-2 rounded-full",
          state === "loading" ? "bg-paper-subtle" : live ? "bg-olive" : "bg-terracotta",
        )}
      />
      <span className="hidden tabular-nums sm:inline">{long}</span>
      <span className="sm:hidden">{state === "loading" ? "…" : live ? "Live" : "Offline"}</span>
    </span>
  );
}
