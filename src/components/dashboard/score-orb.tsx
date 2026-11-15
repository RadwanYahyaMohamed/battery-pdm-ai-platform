"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface OrbChip {
  label: string;
  value: string;
  /** position around the orb */
  place: "top" | "right" | "bottom" | "left";
}

const PLACE: Record<OrbChip["place"], string> = {
  top: "left-1/2 top-0 -translate-x-1/2",
  right: "right-0 top-1/2 -translate-y-1/2 sm:-right-2",
  bottom: "bottom-0 left-1/2 -translate-x-1/2",
  left: "left-0 top-[62%] -translate-y-1/2 sm:-left-2",
};

/**
 * Reference C score element: a large dark orb with soft orange glow, dotted rings and
 * small floating white chips for secondary stats.
 */
export function ScoreOrb({
  value,
  caption,
  chips,
  tone = "neutral",
  className,
}: {
  value: string;
  caption: string;
  chips: OrbChip[];
  tone?: "neutral" | "ok" | "warn" | "fault";
  className?: string;
}) {
  const ring = tone === "fault" ? "var(--fault)" : tone === "ok" ? "var(--ok)" : "var(--orange)";
  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[400px]", className)}>
      {/* dotted rings */}
      <svg viewBox="0 0 400 400" aria-hidden className="absolute inset-0 size-full">
        {[178, 156, 136].map((r, k) => {
          const count = Math.round((2 * Math.PI * r) / (k === 1 ? 11 : 15));
          return Array.from({ length: count }, (_, i) => {
            const a = (i / count) * Math.PI * 2;
            return (
              <circle
                key={`${r}-${i}`}
                cx={200 + r * Math.cos(a)}
                cy={200 + r * Math.sin(a)}
                r={k === 1 ? 3.2 : 1.8}
                fill={ring}
                opacity={k === 1 ? 0.85 : 0.35}
              />
            );
          });
        })}
      </svg>
      {/* orb */}
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-[27%] grid place-items-center rounded-full bg-[radial-gradient(circle_at_50%_40%,#3a2418_0%,#1a1a1a_62%)] text-center text-on-ink shadow-glow"
      >
        <div className="px-3">
          <p className="text-[clamp(1.25rem,0.9rem+1.6vw,2rem)] leading-tight font-bold tracking-tight text-balance">
            {value}
          </p>
          <p className="mt-1 text-xs text-on-ink-muted sm:text-sm">{caption}</p>
        </div>
      </motion.div>
      {chips.map((c) => (
        <div
          key={c.label}
          className={cn(
            "absolute flex flex-col rounded-pill bg-surface px-4 py-1.5 text-left shadow-2",
            PLACE[c.place],
          )}
        >
          <span className="text-[10px] leading-tight text-fg-muted">{c.label}</span>
          <span className="num text-sm leading-tight font-semibold">{c.value}</span>
        </div>
      ))}
    </div>
  );
}
