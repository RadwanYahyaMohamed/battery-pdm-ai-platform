"use client";

import { CalendarDays } from "lucide-react";
import { useNow } from "@/hooks/use-now";
import { fmtDate } from "@/lib/format";

/** Today's date as a white pill. Rendered after mount so prerendering never reads the clock. */
export function DatePill() {
  const now = useNow(60_000);
  return (
    <span className="inline-flex h-11 items-center gap-2 rounded-pill bg-surface px-4 text-sm font-medium shadow-1">
      <CalendarDays aria-hidden className="size-4 text-fg-muted" strokeWidth={1.5} />
      <span className="num min-w-[9ch]">{now ? fmtDate(now) : " "}</span>
    </span>
  );
}
