"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function ScrollReveal({
  children,
  delay = 0,
  amount = 0.15,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  amount?: number;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const Comp = as === "li" ? motion.li : as === "article" ? motion.article : motion.div;

  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.72, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </Comp>
  );
}

export function InteractiveCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(
        "transition-shadow duration-300 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] dark:hover:shadow-[0_20px_40px_-16px_rgb(0_0_0/0.65)]",
        className,
      )}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

export function ImageReveal({
  children,
  delay = 0,
  amount = 0.15,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  amount?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 1.03 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.85, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

function formatNumber(val: number, decimals: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function AnimatedCounter({
  to,
  from = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.1,
  className,
}: {
  to: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const prefersReducedMotion = useReducedMotion();
  // Start at deterministic final string so SSR and initial hydration always match cleanly.
  const [display, setDisplay] = useState(() => formatNumber(to, decimals));
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!isInView || hasAnimatedRef.current || prefersReducedMotion) return;
    hasAnimatedRef.current = true;

    const controls = animate(from, to, {
      duration,
      ease: EASE_EDITORIAL,
      onUpdate(latest) {
        setDisplay(formatNumber(latest, decimals));
      },
      onComplete() {
        setDisplay(formatNumber(to, decimals));
      },
    });

    return () => controls.stop();
  }, [isInView, prefersReducedMotion, from, to, decimals, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function ScrollProgressBar({
  value,
  barClassName,
  trackClassName,
  delay = 0,
}: {
  value: number;
  barClassName?: string;
  trackClassName?: string;
  delay?: number;
}) {
  const ratio = Math.max(0, Math.min(1, value / 100));

  return (
    <div
      className={cn(
        "h-3 w-full overflow-hidden rounded-pill bg-on-charcoal/10 ring-1 ring-on-charcoal/10",
        trackClassName,
      )}
    >
      <motion.div
        className={cn("h-full w-full origin-left rounded-pill bg-olive-mid", barClassName)}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: ratio }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.9, delay, ease: EASE_EDITORIAL }}
      />
    </div>
  );
}

export function SvgArcStat({
  percent,
  valueLabel,
  label,
  note,
  strokeColor = "var(--olive)",
  tone = "light",
  delay = 0,
}: {
  percent: number;
  valueLabel: string;
  label: string;
  note?: string;
  strokeColor?: string;
  tone?: "light" | "dark";
  delay?: number;
}) {
  const targetLength = Math.max(0, Math.min(1, percent / 100));
  const isLight = tone === "light";

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="relative flex size-36 items-center justify-center sm:size-40">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke={isLight ? "var(--paper-line-strong)" : "rgb(244 241 234 / 0.14)"}
            strokeWidth="8"
          />
          <motion.circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: targetLength }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.95, delay, ease: EASE_EDITORIAL }}
          />
        </svg>
        <span
          className={cn(
            "stat-display absolute text-3xl font-bold sm:text-4xl",
            isLight ? "text-paper-ink" : "text-on-charcoal",
          )}
        >
          {valueLabel}
        </span>
      </div>
      <div>
        <p
          className={cn(
            "text-base leading-snug font-medium",
            isLight ? "text-paper-ink" : "text-on-charcoal",
          )}
        >
          {label}
        </p>
        {note && (
          <p
            className={cn("mt-1 text-xs", isLight ? "text-paper-muted" : "text-on-charcoal-muted")}
          >
            {note}
          </p>
        )}
      </div>
    </div>
  );
}

const EV_BARS = [
  {
    year: "2025",
    value: "1.2 TWh",
    pct: 28,
    note: "EV batteries deployed worldwide",
    highlight: false,
  },
  {
    year: "2030",
    value: "~3 TWh",
    pct: 64,
    note: "About 2.5× growth in five years",
    highlight: false,
  },
  {
    year: "2035",
    value: "4–5 TWh",
    pct: 100,
    note: "One month of sales tops all of 2021",
    highlight: true,
  },
] as const;

export function RisingBarChart() {
  return (
    <div className="w-full">
      <div className="grid grid-cols-3 items-end gap-4 sm:gap-6">
        {EV_BARS.map((bar, idx) => (
          <div key={bar.year} className="flex min-w-0 flex-col">
            <p className="stat-display text-2xl font-bold tracking-tight text-paper-ink sm:text-4xl">
              {bar.value}
            </p>
            <p className="mt-1 text-xs font-medium text-paper-muted">{bar.year}</p>

            <div className="mt-4 flex h-52 w-full items-end rounded-2xl bg-paper-alt p-2 ring-1 ring-paper-line sm:h-64 sm:p-3">
              <motion.div
                style={{ height: `${bar.pct}%` }}
                className={cn(
                  "w-full origin-bottom rounded-xl",
                  bar.highlight ? "bg-olive" : "bg-paper-ink/18",
                )}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.9, delay: idx * 0.12, ease: EASE_EDITORIAL }}
              />
            </div>

            <p className="mt-3 text-xs leading-snug text-paper-muted sm:text-sm">{bar.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PfIntervalDiagram() {
  return (
    <div className="w-full">
      <svg
        viewBox="0 0 860 230"
        role="img"
        aria-label="Scroll-drawn P-F Interval curve showing Point P potential failure, RUL warning window, and Point F functional failure"
        className="h-auto w-full"
      >
        <line x1="56" y1="24" x2="56" y2="188" stroke="var(--paper-line-strong)" strokeWidth="2" />
        <line
          x1="56"
          y1="188"
          x2="824"
          y2="188"
          stroke="var(--paper-line-strong)"
          strokeWidth="2"
        />

        <motion.rect
          x="340"
          y="36"
          width="350"
          height="152"
          rx="10"
          fill="var(--olive-soft)"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.45, ease: EASE_EDITORIAL }}
        />

        <motion.path
          d="M 64 46 C 210 46, 280 56, 340 74 C 470 112, 600 136, 690 162 C 735 174, 765 180, 800 183"
          fill="none"
          stroke="var(--paper-ink)"
          strokeWidth="3.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.1, ease: EASE_EDITORIAL }}
        />

        <motion.g
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.6, ease: EASE_EDITORIAL }}
        >
          <line
            x1="340"
            y1="36"
            x2="340"
            y2="188"
            stroke="var(--olive)"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <line
            x1="690"
            y1="36"
            x2="690"
            y2="188"
            stroke="var(--brick)"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <circle cx="340" cy="74" r="8" fill="var(--olive)" />
          <circle cx="690" cy="162" r="8" fill="var(--brick)" />
          <text
            x="340"
            y="24"
            textAnchor="middle"
            fill="var(--olive)"
            fontSize="13"
            fontWeight="700"
            fontFamily="var(--font-display)"
          >
            P · Potential Failure
          </text>
          <text
            x="690"
            y="24"
            textAnchor="middle"
            fill="var(--brick)"
            fontSize="13"
            fontWeight="700"
            fontFamily="var(--font-display)"
          >
            F · Functional Failure
          </text>
          <text
            x="515"
            y="96"
            textAnchor="middle"
            fill="var(--olive)"
            fontSize="16"
            fontWeight="700"
            fontFamily="var(--font-display)"
          >
            RUL Planning Window
          </text>
          <text x="515" y="118" textAnchor="middle" fill="var(--paper-muted)" fontSize="12">
            Time to plan, order, and replace safely
          </text>
        </motion.g>

        <text
          x="22"
          y="108"
          textAnchor="middle"
          fill="var(--paper-subtle)"
          fontSize="12"
          transform="rotate(-90 22 108)"
        >
          Battery Health
        </text>
        <text x="820" y="212" textAnchor="end" fill="var(--paper-subtle)" fontSize="12">
          Time / Cycles →
        </text>
      </svg>
    </div>
  );
}
