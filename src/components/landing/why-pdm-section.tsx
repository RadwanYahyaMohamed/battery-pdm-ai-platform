"use client";

import Image from "next/image";
import { Check, Minus } from "lucide-react";
import { motion } from "motion/react";
import {
  AnimatedCounter,
  ImageReveal,
  PfIntervalDiagram,
  ScrollProgressBar,
  ScrollReveal,
} from "./scroll-motion";

const BMS_LIMITS = [
  "Fixed voltage, current, and temperature cutoffs",
  "Trips only after the problem happens",
  "Cannot tell a faulty sensor from a faulty cell",
  "Provides no remaining useful life estimate",
] as const;

const EDGE_ADVANTAGES = [
  "Calibrated sensors backed by a formal GUM uncertainty budget",
  "Remaining useful life (RUL) for planned replacement",
  "Names the failed channel: V, I, T, or soft short",
  "Runs completely on-device and works offline",
] as const;

const MAINTENANCE_MODES = [
  {
    name: "Reactive",
    timing: "TODAY",
    line: "Wait until it breaks — most expensive and most dangerous.",
    highlight: false,
  },
  {
    name: "Preventive",
    timing: "TODAY",
    line: "Replace on a fixed date — throws away healthy cells or acts too late.",
    highlight: false,
  },
  {
    name: "Predictive",
    timing: "OURS",
    line: "Act on real measured condition — right cell, right time.",
    highlight: true,
  },
] as const;

const INDUSTRY_IMPACT = [
  { value: "70–75%", label: "fewer breakdowns" },
  { value: "35–45%", label: "less downtime" },
  { value: "25–30%", label: "lower maintenance cost" },
  { value: "10×", label: "return on investment" },
] as const;

const RESEARCH_GAP = [
  {
    pct: 65.6,
    valueLabel: "65.6%",
    label: "use weak or unclear validation",
    barClass: "bg-warn",
  },
  {
    pct: 26.6,
    valueLabel: "26.6%",
    label: "report inference latency",
    barClass: "bg-on-ink/50",
  },
  {
    pct: 2,
    valueLabel: "0%",
    label: "achieve real field validation",
    barClass: "bg-fault",
  },
] as const;

export function WhyPdmSection() {
  return (
    <div id="why-pdm" className="scroll-mt-20">
      {/* Chapter 3A: Same Model, Same Lab, Different Life */}
      <section
        aria-labelledby="why-pdm-title"
        className="border-t border-line bg-surface py-24 lg:py-32"
      >
        <div className="mx-auto w-full max-w-7xl px-gutter">
          <ScrollReveal>
            <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
              02 · Why Batteries Are Different
            </p>
            <h2
              id="why-pdm-title"
              className="mt-4 max-w-4xl font-serif text-[clamp(2.2rem,1.4rem+2.8vw,3.8rem)] leading-[1.04] font-medium tracking-[-0.02em] text-balance text-fg"
            >
              Same Model. Same Lab. Different Life.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">
              Across 28 identical Samsung INR18650-25R cells reaching{" "}
              <span className="num font-semibold text-fg">h = 0.80</span>, actual life spanned more
              than <strong className="stat-display text-fg">2×</strong> — which is why fixed
              schedules waste healthy cells.
            </p>
          </ScrollReveal>

          <div className="mt-14 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Scroll-Animated Dual-Bar Spread + Swollen Cell */}
            <div className="min-w-0 space-y-8 lg:col-span-6">
              <ScrollReveal>
                <p className="stat-display text-5xl leading-none font-extrabold text-fg sm:text-6xl lg:text-7xl">
                  <AnimatedCounter to={210} /> → <AnimatedCounter to={475} suffix=" EFC" />
                </p>
                <p className="mt-3 text-sm text-fg-muted">
                  Replacing every cell at 210 cycles wastes{" "}
                  <strong className="stat-display text-fg">265 EFC (56%)</strong> of healthy life.
                </p>

                <div className="mt-8 space-y-5">
                  <div>
                    <div className="mb-2 flex items-baseline justify-between text-sm">
                      <span className="font-semibold text-warn-text">Earliest End-of-Life</span>
                      <span className="stat-display font-bold text-fg">210 EFC</span>
                    </div>
                    <div className="h-4 w-full overflow-hidden rounded-pill bg-bg ring-1 ring-line">
                      <motion.div
                        className="h-full origin-left rounded-pill bg-warn"
                        style={{ width: "44%" }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-baseline justify-between text-sm">
                      <span className="font-semibold text-ok-text">
                        Longest-Lived Identical Cell
                      </span>
                      <span className="stat-display font-bold text-fg">475 EFC</span>
                    </div>
                    <div className="h-4 w-full overflow-hidden rounded-pill bg-bg ring-1 ring-line">
                      <motion.div
                        className="h-full origin-left rounded-pill bg-ok"
                        style={{ width: "100%" }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 1.0, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              <ImageReveal delay={0.1}>
                <div className="overflow-hidden rounded-card bg-bg p-3 ring-1 ring-line">
                  <div className="relative aspect-[800/188] w-full overflow-hidden rounded-inner">
                    <Image
                      src="/images/v4/swollen-liion-cell.webp"
                      alt="Swollen lithium-ion pouch battery cell showing physical degradation"
                      fill
                      quality={85}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-2 px-1 text-xs text-fg-muted">
                    Degradation stays invisible until swelling, sudden voltage collapse, or thermal
                    runaway.
                  </p>
                </div>
              </ImageReveal>
            </div>

            {/* Real Paper Fig. 6(a) Trajectory */}
            <div className="min-w-0 lg:col-span-6">
              <ImageReveal delay={0.08}>
                <div className="overflow-hidden rounded-card bg-bg p-4 shadow-1 ring-1 ring-line">
                  <div className="relative aspect-[1170/676] w-full overflow-hidden rounded-inner bg-white">
                    <Image
                      src="/images/v4/fig6a-sfast01-rul.webp"
                      alt="Paper Fig. 6(a): Samsung 25R unseen cell S_Fast_01 predicted remaining useful life vs true RUL"
                      fill
                      quality={85}
                      sizes="(max-width: 1024px) 100vw, 620px"
                      className="object-contain"
                    />
                  </div>
                  <p className="mt-3 px-1 text-xs leading-relaxed text-fg-muted">
                    <strong className="text-fg">Paper Fig. 6(a) — Cell S_Fast_01 (unseen):</strong>{" "}
                    ANN, RF, and SVR track true RUL to end of life at{" "}
                    <span className="stat-display font-semibold text-fg">430 EFC</span> while the
                    capacity-trend baseline over-estimates by hundreds of cycles.
                  </p>
                </div>
              </ImageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 3B: A BMS Reacts. We Predict. (Open Typographic Split) */}
      <section aria-labelledby="bms-vs-ours-title" className="bg-bg py-24 lg:py-32">
        <div className="mx-auto w-full max-w-7xl px-gutter">
          <ScrollReveal>
            <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
              Why Today&apos;s Protection Is Not Enough
            </p>
            <h2
              id="bms-vs-ours-title"
              className="mt-4 font-serif text-[clamp(2.2rem,1.4rem+2.8vw,3.8rem)] leading-[1.04] font-medium tracking-[-0.02em] text-fg"
            >
              A BMS Reacts. We Predict.
            </h2>
          </ScrollReveal>

          <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <ScrollReveal className="min-w-0">
              <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                Conventional BMS
              </p>
              <ul className="mt-6 space-y-5">
                {BMS_LIMITS.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-4 text-base text-fg-muted sm:text-lg"
                  >
                    <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-surface text-fg-subtle shadow-1">
                      <Minus aria-hidden className="size-3.5" />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </ScrollReveal>

            <ScrollReveal
              delay={0.08}
              className="min-w-0 border-t border-line-strong pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-16"
            >
              <p className="text-xs font-semibold tracking-wide text-ok-text uppercase">
                Our Calibrated Edge Node
              </p>
              <ul className="mt-6 space-y-5">
                {EDGE_ADVANTAGES.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-4 text-base font-medium text-fg sm:text-lg"
                  >
                    <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok-text">
                      <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Chapter 3C: P-F Interval & Maintenance Shift */}
      <section aria-labelledby="pf-interval-title" className="bg-surface py-24 lg:py-32">
        <div className="mx-auto w-full max-w-7xl px-gutter">
          <ScrollReveal>
            <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
              03 · Why Predictive Maintenance
            </p>
            <h2
              id="pf-interval-title"
              className="mt-4 max-w-4xl font-serif text-[clamp(2.2rem,1.4rem+2.6vw,3.6rem)] leading-[1.06] font-medium text-balance text-fg"
            >
              Every failure gives a warning window. Predictive maintenance lives inside it.
            </h2>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {MAINTENANCE_MODES.map((mode, idx) => (
              <ScrollReveal key={mode.name} delay={idx * 0.05} className="min-w-0">
                <div
                  className={
                    mode.highlight
                      ? "flex h-full flex-col justify-between rounded-card bg-ink p-7 text-on-ink shadow-1"
                      : "flex h-full flex-col justify-between rounded-card bg-bg p-7 ring-1 ring-line"
                  }
                >
                  <div>
                    <span
                      className={
                        mode.highlight
                          ? "inline-flex rounded-pill bg-lime px-3 py-0.5 text-[11px] font-bold text-on-lime"
                          : "inline-flex rounded-pill bg-surface px-3 py-0.5 text-[11px] font-semibold text-fg-muted"
                      }
                    >
                      {mode.timing}
                    </span>
                    <h3 className="mt-4 text-2xl font-semibold">{mode.name}</h3>
                  </div>
                  <p
                    className={
                      mode.highlight
                        ? "mt-3 text-sm leading-relaxed text-on-ink-muted"
                        : "mt-3 text-sm leading-relaxed text-fg-muted"
                    }
                  >
                    {mode.line}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-12 rounded-shell bg-bg p-6 ring-1 ring-line sm:p-10">
            <PfIntervalDiagram />

            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-line pt-8 lg:grid-cols-4">
              {INDUSTRY_IMPACT.map((item) => (
                <div key={item.label} className="min-w-0">
                  <p className="stat-display text-3xl font-extrabold text-fg sm:text-4xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-sm text-fg-muted">{item.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-fg-subtle">
              Sources: US DOE FEMP O&amp;M Best Practices Guide (Release 3.0, p. 5.4); Deloitte
              Predictive Maintenance.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <ScrollReveal>
              <div className="rounded-card bg-bg p-7 ring-1 ring-line sm:p-8">
                <span className="inline-flex rounded-pill bg-ok-soft px-3 py-1 text-xs font-semibold text-ok-text">
                  PLANNED
                </span>
                <p className="mt-3 text-lg font-medium text-fg">
                  Friday morning. The plant is already stopped. Thirty minutes.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.06}>
              <div className="rounded-card bg-bg p-7 ring-1 ring-line sm:p-8">
                <span className="inline-flex rounded-pill bg-fault-soft px-3 py-1 text-xs font-semibold text-fault-text">
                  UNPLANNED
                </span>
                <p className="mt-3 text-lg font-medium text-fg">
                  Tuesday, 2 PM. The line is at full speed. Workers idle, materials spoiling.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Chapter 3D: Scroll-Animated Research Gap */}
      <section aria-labelledby="research-gap-title" className="bg-ink py-24 text-on-ink lg:py-32">
        <div className="mx-auto w-full max-w-7xl px-gutter">
          <ScrollReveal>
            <p className="text-xs font-semibold tracking-wide text-lime uppercase">
              The Research Gap · Henao Villa et al., Information (May 2026)
            </p>
            <h2
              id="research-gap-title"
              className="mt-4 max-w-4xl font-serif text-[clamp(2.1rem,1.4rem+2.5vw,3.5rem)] leading-[1.06] font-medium text-balance"
            >
              Across 64 industrial predictive-maintenance AI studies:
            </h2>
          </ScrollReveal>

          <div className="mt-14 space-y-10">
            {RESEARCH_GAP.map((row, idx) => (
              <ScrollReveal key={row.label} delay={idx * 0.08}>
                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12 md:gap-8">
                  <div className="md:col-span-3">
                    <p className="stat-display text-5xl leading-none font-extrabold text-lime sm:text-6xl">
                      {row.valueLabel}
                    </p>
                  </div>
                  <div className="md:col-span-9">
                    <p className="mb-3 text-base font-medium text-on-ink sm:text-lg">{row.label}</p>
                    <ScrollProgressBar
                      value={row.pct}
                      barClassName={row.barClass}
                      delay={idx * 0.1}
                    />
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={0.2}>
            <p className="mt-12 border-t border-on-ink/15 pt-8 text-lg text-on-ink-muted">
              Accurate AI lives offline in labs. Cheap IoT monitors skip calibration. We bridge the
              two.
            </p>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
