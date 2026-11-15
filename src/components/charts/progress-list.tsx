"use client";

import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PLACEHOLDER } from "@/lib/format";

export interface ProgressItem {
  key: string;
  label: string;
  /** 0..1, or null for "not measured yet" */
  value: number | null;
  /** Text shown on the right, e.g. "72%" or "3.84 V" */
  display?: string;
  caption?: string;
  icon?: LucideIcon;
  /** bar color token, defaults to indigo */
  color?: "indigo" | "lavender" | "lime" | "ink" | "warn" | "fault";
}

const BAR: Record<NonNullable<ProgressItem["color"]>, string> = {
  indigo: "bg-indigo",
  lavender: "bg-lavender",
  lime: "bg-lime-strong",
  ink: "bg-fg",
  warn: "bg-warn",
  fault: "bg-fault",
};

/** Reference A list with horizontal progress bars and values on the right. */
export function ProgressList({ items, className }: { items: ProgressItem[]; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-5", className)}>
      {items.map((item) => {
        const pct = item.value === null ? 0 : Math.max(0, Math.min(1, item.value)) * 100;
        return (
          <li key={item.key} className="flex items-center gap-3">
            {item.icon && (
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted"
              >
                <item.icon className="size-[18px]" strokeWidth={1.5} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate">{item.label}</span>
                <span className="num shrink-0 text-xs font-medium text-fg-muted">
                  {item.display ?? (item.value === null ? PLACEHOLDER : `${Math.round(pct)}%`)}
                </span>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-pill bg-surface-muted"
                role="progressbar"
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.value === null ? undefined : Math.round(pct)}
              >
                <motion.div
                  className={cn("h-full rounded-pill", BAR[item.color ?? "indigo"])}
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              {item.caption && <p className="mt-1.5 text-xs text-fg-muted">{item.caption}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
