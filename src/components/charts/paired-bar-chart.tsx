"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface PairedBar {
  key: string;
  label: string;
  /** First (reference) value, drawn in lavender. */
  a: number;
  /** Second (highlighted) value, drawn in lime. */
  b: number;
}

/**
 * Reference B style bars on a dark card, two per group (e.g. before vs. after, baseline vs. model).
 * Values are printed above each bar. All bars share ONE unit and one axis, so never mix units.
 */
export function PairedBarChart({
  bars,
  unit,
  digits = 1,
  aLabel,
  bLabel,
  height = 200,
  max,
  className,
  ariaLabel,
}: {
  bars: PairedBar[];
  unit: string;
  digits?: number;
  aLabel: string;
  bLabel: string;
  height?: number;
  max?: number;
  className?: string;
  ariaLabel: string;
}) {
  const top = max ?? Math.max(...bars.flatMap((b) => [b.a, b.b])) * 1.15;
  const fmt = (v: number) => v.toFixed(digits);

  return (
    <figure className={cn("flex flex-col gap-3", className)} aria-label={ariaLabel} role="group">
      <ul className="flex items-end justify-around gap-4" style={{ height }}>
        {bars.map((bar) => (
          <li key={bar.key} className="flex h-full min-w-0 flex-1 items-end justify-center gap-2">
            <Bar
              value={bar.a}
              pct={(bar.a / top) * 100}
              color="lavender"
              text={fmt(bar.a)}
              label={`${bar.label}, ${aLabel}: ${fmt(bar.a)} ${unit}`}
            />
            <Bar
              value={bar.b}
              pct={(bar.b / top) * 100}
              color="lime"
              text={fmt(bar.b)}
              label={`${bar.label}, ${bLabel}: ${fmt(bar.b)} ${unit}`}
            />
          </li>
        ))}
      </ul>
      <ul className="flex justify-around gap-4 text-center text-xs" aria-hidden>
        {bars.map((b) => (
          <li key={b.key} className="min-w-0 flex-1 font-semibold text-on-ink-muted">
            {b.label}
          </li>
        ))}
      </ul>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-ink-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-lavender" /> {aLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-lime" /> {bLabel}
        </span>
        <span className="ml-auto">Unit: {unit}</span>
      </figcaption>
    </figure>
  );
}

function Bar({
  pct,
  color,
  text,
  label,
}: {
  value: number;
  pct: number;
  color: "lime" | "lavender";
  text: string;
  label: string;
}) {
  return (
    <div className="flex h-full w-full max-w-11 flex-col items-center justify-end gap-1.5">
      <span className="num text-[11px] font-semibold text-on-ink">{text}</span>
      <motion.span
        role="img"
        aria-label={label}
        className={cn("block w-full rounded-pill", color === "lime" ? "bg-lime" : "bg-lavender")}
        initial={{ height: 0 }}
        whileInView={{ height: `${Math.max(2, pct)}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
