"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  BatteryCharging,
  Cpu,
  ExternalLink,
  Gauge,
  ShieldAlert,
  TrendingUp,
  Zap,
} from "lucide-react";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

/** Smooth scroll-triggered number animation (respects prefers-reduced-motion). */
function AnimatedMetric({
  target,
  prefix = "",
  suffix = "",
  decimals = 0,
  rangeEnd,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  rangeEnd?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduceMotion = useReducedMotion();
  const [val, setVal] = useState(target);
  const [endVal, setEndVal] = useState(rangeEnd ?? target);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const duration = 900;
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(target * eased);
      if (rangeEnd !== undefined) setEndVal(rangeEnd * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion, target, rangeEnd]);

  const formatted =
    rangeEnd !== undefined
      ? `${val.toFixed(decimals)}–${endVal.toFixed(decimals)}`
      : val.toFixed(decimals);

  return (
    <span ref={ref} className="num">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

const PROBLEM_CARDS = [
  {
    key: "soc-vs-soh",
    tag: "Hidden Fade",
    title: "Charge ≠ Health (SOC vs. SOH)",
    image: IMAGES.problemSocVsSoh,
    icon: BatteryCharging,
    badge: "4.20 V ≠ 100% Capacity",
    summary:
      "A degraded cell still charges to 4.20 V even after losing 20–30% of its capacity—simple voltage thresholds cannot see hidden capacity fade or approaching degradation knees.",
    bullets: ["Full charge masks lost runtime", "Knee-point fade accelerates late in life"],
  },
  {
    key: "ambiguous-alarms",
    tag: "Root-Cause Blindness",
    title: "Ambiguous Single-Signal Alarms",
    image: IMAGES.problemAmbiguousAlarms,
    icon: AlertTriangle,
    badge: "Kong et al., 2024",
    summary:
      "High temperature or voltage drop could be heavy load, warm ambient air, a faulty sensor, loose connection, or an internal fault. Grouping every anomaly as “battery failure” hides root cause.",
    bullets: ["Separates sensor drift from cell faults", "Physics residuals + ΔT context"],
  },
  {
    key: "reactive-vs-foresight",
    tag: "Edge Prognostics",
    title: "Reactive Cutoff vs. Local Edge Foresight",
    image: IMAGES.problemUpsForesight,
    icon: Cpu,
    badge: "Hardware + Pi 5 Edge AI",
    summary:
      "Conventional BMS hardware cuts power only after a safety limit breaks. Pairing independent hardware protection with local Raspberry Pi 5 Edge AI adds fault isolation and quantified RUL before downtime.",
    bullets: ["AI never replaces hardware fusing", "Honest refusal codes prevent guessing"],
  },
] as const;

export function IndustrialChallenge() {
  return (
    <section
      id="challenge"
      aria-labelledby="challenge-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="challenge-title"
          kicker="The Industrial Challenge"
          title="Why Threshold BMS Isn't Enough."
          lead="Basic protection circuits react after a safety limit breaks—leaving industrial reliability teams blind to hidden capacity fade, ambiguous fault symptoms, and 6× cell-to-cell ageing variance."
        />
      </Reveal>

      {/* 4 Verified Industry Stat Bento Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Stat 1: 45% Power-Related Outages (Dark card with subtle UPS backdrop + progress bar) */}
        <Reveal delay={0.0}>
          <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-card bg-ink p-5 text-on-ink shadow-2">
            <Image
              src={IMAGES.appBackupPower.src}
              alt=""
              fill
              sizes="(min-width: 1280px) 24vw, (min-width: 768px) 48vw, 100vw"
              className="object-cover opacity-20"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/60"
            />
            <div className="relative flex flex-1 flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-ink-muted/90 px-2.5 py-1 text-[11px] font-semibold text-lime">
                  <Zap aria-hidden className="size-3" /> Data-Center Reliability
                </span>
                <span className="num text-xs font-semibold text-on-ink-muted">2025</span>
              </div>

              <p className="mt-4 text-4xl leading-none font-bold tracking-tight text-lime sm:text-[2.75rem]">
                <AnimatedMetric target={45} suffix="%" />
              </p>
              <h3 className="mt-2 text-sm font-bold text-on-ink">
                Power-Related Data-Center Outages
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-on-ink-muted">
                Power incidents caused 45% of impactful outages in 2025, with UPS battery failures
                ranking as the #1 most-cited cause.
              </p>

              {/* Visual 45% bar */}
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[11px] text-on-ink-muted">
                  <span>Power-related share</span>
                  <span className="num font-semibold text-lime">45 / 100</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-pill bg-ink-muted">
                  <motion.div
                    className="h-full rounded-pill bg-lime"
                    initial={{ width: 0 }}
                    whileInView={{ width: "45%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>

              <a
                href="https://intelligence.uptimeinstitute.com/resource/annual-outage-analysis-2026"
                target="_blank"
                rel="noreferrer"
                className="mt-auto inline-flex items-center gap-1 pt-4 text-[11px] font-semibold text-lavender underline-offset-4 hover:underline"
              >
                Uptime Institute · Annual Outage Analysis 2026
                <ExternalLink aria-hidden className="size-3 shrink-0" />
              </a>
            </div>
          </article>
        </Reveal>

        {/* Stat 2: 1.2 TWh Fleet Growth + Sparkline */}
        <Reveal delay={0.05}>
          <article className="flex h-full flex-col justify-between rounded-card bg-surface p-5 shadow-1">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-indigo-soft px-2.5 py-1 text-[11px] font-semibold text-indigo">
                  <TrendingUp aria-hidden className="size-3" /> Global Scale
                </span>
                <span className="num rounded-pill bg-ok-soft px-2 py-0.5 text-[11px] font-bold text-ok-text">
                  +30% YoY · &gt;7×
                </span>
              </div>

              <p className="mt-4 text-4xl leading-none font-bold tracking-tight text-fg sm:text-[2.75rem]">
                <AnimatedMetric target={1.2} decimals={1} suffix=" TWh" />
              </p>
              <h3 className="mt-2 text-sm font-bold">Lithium-Ion Fleet Growth</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
                Global deployment hit 1.2 TWh in 2025 (&gt;7× since 2020), multiplying the number of
                industrial packs needing daily health decisions.
              </p>

              {/* Clean mini SVG sparkline 2020 -> 2025 */}
              <div className="mt-4 rounded-inner bg-surface-muted px-3 py-2.5">
                <div className="mb-1 flex justify-between text-[10px] font-semibold text-fg-muted">
                  <span>2020</span>
                  <span>2025 · 1.2 TWh</span>
                </div>
                <svg
                  viewBox="0 0 180 38"
                  className="h-9 w-full overflow-visible"
                  role="img"
                  aria-label="Rapid growth trend from 2020 to 1.2 TWh in 2025"
                >
                  <defs>
                    <linearGradient id="iea-spark" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--indigo)" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="var(--indigo)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 4 34 L 40 31 L 76 26 L 112 20 L 146 13 L 176 4 L 176 36 L 4 36 Z"
                    fill="url(#iea-spark)"
                  />
                  <motion.path
                    d="M 4 34 L 40 31 L 76 26 L 112 20 L 146 13 L 176 4"
                    fill="none"
                    stroke="var(--indigo)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <circle cx="176" cy="4" r="3.5" fill="var(--indigo)" />
                </svg>
              </div>
            </div>

            <a
              href="https://www.iea.org/reports/global-ev-outlook-2026"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo underline-offset-4 hover:underline"
            >
              IEA · Global EV Outlook 2026
              <ExternalLink aria-hidden className="size-3 shrink-0" />
            </a>
          </article>
        </Reveal>

        {/* Stat 3: Up to 6x Cell-to-Cell Ageing Variance + 20 vs 92 Cycles Bar */}
        <Reveal delay={0.1}>
          <article className="flex h-full flex-col justify-between rounded-card bg-surface p-5 shadow-1">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-warn-soft px-2.5 py-1 text-[11px] font-semibold text-warn-text">
                  <ShieldAlert aria-hidden className="size-3" /> Intrinsic Spread
                </span>
                <span className="num text-[11px] font-semibold text-fg-muted">~93% SOH</span>
              </div>

              <p className="mt-4 text-4xl leading-none font-bold tracking-tight text-fg sm:text-[2.75rem]">
                <AnimatedMetric target={6} prefix="Up to " suffix="×" />
              </p>
              <h3 className="mt-2 text-sm font-bold">Cell-to-Cell Ageing Variance</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
                Same-batch 18650 cells fade at 0.10–0.64 Ah/100 cycles across NASA runs—cells at
                identical ~93% health had 20 to 92 cycles remaining.
              </p>

              {/* 20 vs 92 remaining cycles visual comparison */}
              <div className="mt-4 flex flex-col gap-2 rounded-inner bg-surface-muted p-3 text-[11px]">
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-fg-muted">Fast-fading cell</span>
                    <span className="num font-bold text-warn-text">20 cycles left</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-pill bg-surface">
                    <motion.div
                      className="h-full rounded-pill bg-warn"
                      initial={{ width: 0 }}
                      whileInView={{ width: "22%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-fg-muted">Slow-fading cell</span>
                    <span className="num font-bold text-ok-text">92 cycles left</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-pill bg-surface">
                    <motion.div
                      className="h-full rounded-pill bg-ok"
                      initial={{ width: 0 }}
                      whileInView={{ width: "100%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <a
              href="https://doi.org/10.3390/en11051031"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo underline-offset-4 hover:underline"
            >
              Devie et al. (2018) &amp; NASA PCoE
              <ExternalLink aria-hidden className="size-3 shrink-0" />
            </a>
          </article>
        </Reveal>

        {/* Stat 4: 8-12% Predictive Maintenance Benchmark */}
        <Reveal delay={0.15}>
          <article className="flex h-full flex-col justify-between rounded-card bg-lime p-5 text-on-lime shadow-1">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-ink px-2.5 py-1 text-[11px] font-semibold text-lime">
                  <Gauge aria-hidden className="size-3" /> O&amp;M Benchmark
                </span>
                <span className="text-[11px] font-semibold text-on-lime/75">DOE FEMP</span>
              </div>

              <p className="mt-4 text-4xl leading-none font-bold tracking-tight sm:text-[2.75rem]">
                <AnimatedMetric target={8} rangeEnd={12} suffix="%" />
              </p>
              <h3 className="mt-2 text-sm font-bold">Predictive Maintenance Savings</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-on-lime/80">
                Condition-based maintenance is estimated to save 8–12% over fixed preventive
                schedules alone (general industrial O&amp;M benchmark, not a prototype claim).
              </p>

              {/* Visual comparison pills */}
              <div className="mt-4 flex flex-col gap-2 rounded-inner bg-ink/10 p-3 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-on-lime/75">Fixed Calendar Swap</span>
                  <span className="num font-bold">100% baseline</span>
                </div>
                <div className="flex items-center justify-between rounded-pill bg-ink px-2.5 py-1 text-on-ink">
                  <span className="font-semibold">Condition-Based PdM</span>
                  <span className="num font-bold text-lime">−8% to −12%</span>
                </div>
              </div>
            </div>

            <a
              href="https://www.osti.gov/biblio/1220381"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-on-lime underline-offset-4 hover:underline"
            >
              Sullivan et al., PNNL / U.S. DOE FEMP
              <ExternalLink aria-hidden className="size-3 shrink-0" />
            </a>
          </article>
        </Reveal>
      </div>

      {/* 3 Image-First Visual Problem Breakdown Cards */}
      <ul className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PROBLEM_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Reveal as="li" key={card.key} delay={idx * 0.06}>
              <article className="group flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-2">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
                  <Image
                    src={card.image.src}
                    alt={card.image.alt}
                    fill
                    sizes="(min-width: 1024px) 32vw, 100vw"
                    className={cn(
                      "object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none",
                      card.key === "soc-vs-soh" && "object-[50%_38%]",
                    )}
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
                  />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-pill border border-white/15 bg-ink/70 px-2.5 py-1 text-[11px] font-semibold text-on-ink backdrop-blur-md">
                      <Icon aria-hidden className="size-3.5 text-lime" />
                      {card.tag}
                    </span>
                    <span className="num rounded-pill bg-lime px-2.5 py-1 text-[11px] font-bold text-on-lime shadow-1">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="absolute right-4 bottom-3 left-4 text-lg leading-snug font-bold tracking-tight text-on-ink">
                    {card.title}
                  </h3>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs leading-relaxed text-fg-muted sm:text-sm">{card.summary}</p>
                  <ul className="mt-auto flex flex-wrap gap-2 pt-4">
                    {card.bullets.map((b) => (
                      <li
                        key={b}
                        className="rounded-pill bg-surface-muted px-3 py-1 text-[11px] font-semibold text-fg"
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
