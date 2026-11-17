"use client";

import { motion } from "motion/react";
import { fmtSigned } from "@/lib/format";

/**
 * Horizontal diverging bars on a dark card (Reference B palette): for each row, MAE (always ≥ 0,
 * lime) and bias (signed, lavender) drawn from a shared zero line. Axis spans −limit … +limit.
 */
export function DivergingBars({
  rows,
  limit,
}: {
  rows: { key: string; label: string; mae: number; bias: number }[];
  limit: number;
}) {
  const pct = (v: number) => (Math.min(Math.abs(v), limit) / limit) * 50;
  const ticks = [-limit, -limit / 2, 0, limit / 2, limit];

  return (
    <figure
      aria-label="Random Forest RUL error per held-out cell: MAE and bias in cycles"
      role="group"
    >
      <div className="flex flex-col gap-4">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[4.5rem_1fr] items-center gap-3">
            <span className="num text-sm font-semibold">{r.label}</span>
            <div className="flex flex-col gap-1.5">
              <Track
                value={r.mae}
                width={pct(r.mae)}
                color="bg-lime"
                label={`${r.label} MAE ${r.mae.toFixed(1)} cycles`}
                text={r.mae.toFixed(1)}
              />
              <Track
                value={r.bias}
                width={pct(r.bias)}
                color="bg-lavender"
                label={`${r.label} bias ${fmtSigned(r.bias, 1)} cycles`}
                text={fmtSigned(r.bias, 1)}
              />
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-[4.5rem_1fr] gap-3">
        <span />
        <div className="num flex justify-between text-[11px] text-on-ink-muted">
          {ticks.map((t) => (
            <span key={t}>{t > 0 ? `+${t}` : t}</span>
          ))}
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-ink-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-lime" /> MAE
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-lavender" /> Bias (pred − true)
        </span>
        <span className="ml-auto">Cycles</span>
      </figcaption>
    </figure>
  );
}

function Track({
  value,
  width,
  color,
  label,
  text,
}: {
  value: number;
  width: number;
  color: string;
  label: string;
  text: string;
}) {
  const negative = value < 0;
  return (
    <div className="relative h-4 rounded-pill bg-ink-muted" role="img" aria-label={label}>
      <span aria-hidden className="absolute inset-y-[-3px] left-1/2 w-px bg-on-ink/40" />
      <motion.span
        aria-hidden
        className={`absolute inset-y-0 rounded-pill ${color}`}
        style={negative ? { right: "50%" } : { left: "50%" }}
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.max(width, 0.8)}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
      <span
        aria-hidden
        className="num absolute top-1/2 -translate-y-1/2 text-[10px] font-semibold text-on-ink"
        style={
          negative
            ? width > 12
              ? { right: `calc(50% + 6px)`, color: "var(--on-lime)" }
              : { right: `calc(50% + ${width}% + 6px)` }
            : width > 12
              ? { left: `calc(50% + 6px)`, color: "var(--on-lime)" }
              : { left: `calc(50% + ${width}% + 6px)` }
        }
      >
        {text}
      </span>
    </div>
  );
}
