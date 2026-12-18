"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Thin olive line at the very top of the window that fills as the reader scrolls the page. */
export function PageScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-olive"
    />
  );
}

/**
 * The "module" drawing from slide 27: a 6 x 6 block of cells where one cell is weak.
 * Cells appear one row at a time, then the weak cell starts to pulse.
 */
export function WeakCellGrid({
  rows = 6,
  cols = 6,
  weakIndex = 15,
  className,
}: {
  rows?: number;
  cols?: number;
  weakIndex?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const cells = Array.from({ length: rows * cols }, (_, i) => i);
  return (
    <div className={cn("relative grid h-full w-full place-items-center", className)}>
      <div
        className="grid gap-1.5 rounded-xl bg-charcoal p-3 md:gap-[clamp(4px,0.45vw,8px)]"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        aria-hidden
      >
        {cells.map((i) => {
          const weak = i === weakIndex;
          const row = Math.floor(i / cols);
          return (
            <motion.span
              key={i}
              className={cn(
                "relative block size-[clamp(10px,3.6vw,18px)] rounded-full md:size-[clamp(8px,1.15vw,18px)]",
                weak ? "bg-terracotta" : "bg-olive-mid/85",
              )}
              initial={reduce ? false : { opacity: 0, scale: 0.4 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35, delay: 0.05 * row + 0.015 * (i % cols), ease: EASE }}
            >
              {weak && !reduce && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-terracotta"
                  animate={{ scale: [1, 2.1], opacity: [0.55, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 0.8 }}
                />
              )}
            </motion.span>
          );
        })}
      </div>
      <p className="absolute top-3 left-4 inline-flex items-center gap-1.5 text-xs font-medium text-terracotta sm:text-sm">
        <span aria-hidden className="size-2.5 rounded-full bg-terracotta" />
        one weak cell
      </p>
    </div>
  );
}

/** An arrow that slides in after the card before it, so the 1 cell → module → pack story reads left to right. */
export function FlowArrow({ delay = 0, className }: { delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 48 16"
      className={cn("h-4 w-12 text-paper-subtle", className)}
      aria-hidden
      initial={reduce ? false : { opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      <path
        d="M2 8 H44 M36 2 L44 8 L36 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}
