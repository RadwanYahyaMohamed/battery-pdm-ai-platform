"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { PLACEHOLDER } from "@/lib/format";

export interface HatchedBar {
  key: string;
  label: string;
  /** Primary metric (lime when highlighted). `null` = not measured yet. */
  primary: number | null;
  /** Optional secondary metric (lavender when highlighted). */
  secondary?: number | null;
}

/**
 * Reference B bar chart on a dark card: inactive bars are hatched dark grey, the best
 * (highlighted) item gets a solid lime bar and a lavender bar. Optional dashed threshold.
 * With no data, all bars render as hatched placeholders, and nothing is highlighted.
 */
export function HatchedBarChart({
  bars,
  max,
  highlightKey,
  threshold,
  format = (v) => v.toFixed(1),
  primaryLabel,
  secondaryLabel,
  height = 220,
  className,
  ariaLabel,
}: {
  bars: HatchedBar[];
  max: number;
  highlightKey?: string | null;
  threshold?: { value: number; label: string };
  format?: (v: number) => string;
  primaryLabel: string;
  secondaryLabel?: string;
  height?: number;
  className?: string;
  ariaLabel: string;
}) {
  const hasSecondary = bars.some((b) => b.secondary !== undefined);
  // placeholder heights give the empty chart a believable rhythm without implying values
  const ghost = [0.42, 0.58, 0.5, 0.66, 0.46, 0.6];
  const pct = (v: number | null | undefined, i: number) =>
    v === null || v === undefined ? ghost[i % ghost.length] * 100 : Math.max(2, (v / max) * 100);

  return (
    <figure className={cn("flex flex-col gap-3", className)} aria-label={ariaLabel}>
      <div className="relative" style={{ height }}>
        {threshold && (
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-on-ink/40"
            style={{ bottom: `${(threshold.value / max) * 100}%` }}
          >
            <span className="absolute -top-6 right-0 rounded-pill bg-ink-muted px-2 py-0.5 text-[11px] font-medium text-on-ink">
              {threshold.label}
            </span>
          </div>
        )}
        <ul className="flex h-full items-end justify-around gap-3">
          {bars.map((b, i) => {
            const active = highlightKey === b.key;
            return (
              <li
                key={b.key}
                className="flex h-full min-w-0 flex-1 items-end justify-center gap-1.5"
              >
                <Bar
                  heightPct={pct(b.primary, i)}
                  active={active}
                  color="lime"
                  empty={b.primary === null}
                  label={`${b.label} ${primaryLabel}: ${b.primary === null ? "not measured yet" : format(b.primary)}`}
                />
                {hasSecondary && (
                  <Bar
                    heightPct={pct(b.secondary, i + 1) * 0.86}
                    active={active}
                    color="lavender"
                    empty={b.secondary === null || b.secondary === undefined}
                    label={`${b.label} ${secondaryLabel}: ${
                      b.secondary === null || b.secondary === undefined
                        ? "not measured yet"
                        : format(b.secondary)
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <ul className="flex justify-around gap-3 text-center text-xs">
        {bars.map((b) => (
          <li key={b.key} className="min-w-0 flex-1">
            <span
              className={cn(
                "block font-semibold",
                highlightKey === b.key ? "text-on-ink" : "text-on-ink-muted",
              )}
            >
              {b.label}
              {highlightKey === b.key && <span aria-hidden> ↗</span>}
            </span>
            <span className="num block text-on-ink-muted">
              {b.primary === null ? PLACEHOLDER : format(b.primary)}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Bar({
  heightPct,
  active,
  color,
  empty,
  label,
}: {
  heightPct: number;
  active: boolean;
  color: "lime" | "lavender";
  empty: boolean;
  label: string;
}) {
  return (
    <motion.span
      role="img"
      aria-label={label}
      className={cn(
        "block w-full max-w-9 rounded-pill",
        active && !empty ? (color === "lime" ? "bg-lime" : "bg-lavender") : "hatched bg-ink-muted",
        empty && "opacity-70",
      )}
      initial={{ height: 0 }}
      animate={{ height: `${heightPct}%` }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
