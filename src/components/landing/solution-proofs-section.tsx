import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, WifiOff } from "lucide-react";
import { MathFormula } from "@/components/shared/math-formula";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "./scroll-motion";

const PILLARS = [
  {
    step: "01",
    title: "Calibrated Sensing",
    line: "Inverse OLS + formal GUM uncertainty budget across INA219, DS18B20, and DHT11.",
  },
  {
    step: "02",
    title: "Track A · Prognostics",
    line: "Estimates State of Health (SOH) and Remaining Useful Life (RUL) after every discharge.",
  },
  {
    step: "03",
    title: "Track B · Diagnostics",
    line: "Runs 1 Hz physics residuals + CUSUM + Random Forest to isolate the failed channel.",
  },
  {
    step: "04",
    title: "Edge + Cloud",
    line: "Executes fully on-device; queues locally offline and syncs duplicate-free to Appwrite.",
  },
] as const;

const HEADLINE_PROOFS = [
  {
    metric: <AnimatedCounter to={89.3} decimals={1} prefix="−" suffix="%" />,
    title: "Voltage error drop",
    detail: "266.6 → 28.6 mV after OLS calibration (n = 929 steady readings).",
  },
  {
    metric: <AnimatedCounter to={65.9} decimals={1} prefix="−" suffix="%" />,
    title: "NASA RUL error drop",
    detail: "15.76 EFC error vs. baseline, with zero target-cell training.",
  },
  {
    metric: <AnimatedCounter to={21.91} decimals={2} suffix=" EFC" />,
    title: "Unseen Samsung 25R MAE",
    detail: (
      <>
        ANN across 28 unseen cells{" "}
        <span className="whitespace-nowrap">
          (<MathFormula tex="p = 7.45 \times 10^{-9}" />)
        </span>
        .
      </>
    ),
  },
  {
    metric: (
      <>
        <AnimatedCounter to={93} />–<AnimatedCounter to={98} suffix="%" />
      </>
    ),
    title: "Soft-short balanced accuracy",
    detail: "Emulated 10–100 Ω internal soft shorts isolated in real time.",
  },
  {
    metric: (
      <>
        <AnimatedCounter to={1387} /> / 1,387
      </>
    ),
    title: "Exact Raspberry Pi 5 parity",
    detail: (
      <>
        Workstation vs. ARM64 node{" "}
        <span className="whitespace-nowrap">
          (<MathFormula tex="\le 1.14 \times 10^{-12}\text{ EFC}" />)
        </span>
        .
      </>
    ),
  },
  {
    metric: "< 1 ms",
    title: "Per-reading fault check",
    detail: "0.30–0.91 ms · 29.6 → 38.9 °C CPU · 1.1% of 1 core for 12 cells.",
  },
] as const;

const PORTALS = [
  {
    href: "/calibration",
    title: "GUM-Audited Calibration Lab",
    detail: "Regression curves, error budgets, and 6-page PDF reports.",
  },
  {
    href: "/rul",
    title: "Track A · Live TREND-W Sandbox",
    detail: "Run the 735 B refusal-guarded forecaster right in your browser.",
  },
  {
    href: "/models",
    title: "28-Cell Model Explorer & Parity",
    detail: "Inspect cell-by-cell LOCO curves and 1,387/1,387 parity checks.",
  },
  {
    href: "/fault-diagnosis",
    title: "Track B · 1 Hz Fault-ID v4",
    detail: "Explore 1-RC ECM residuals, CUSUM, and v1 → v4 isolation.",
  },
  {
    href: "/datasets",
    title: "11 Public Datasets & Protocol",
    detail: "Samsung 25R, NASA PCoE, cross-lab LODO, and negative controls.",
  },
  {
    href: "/business-model",
    title: "Industrial Roadmap & Unit Cost",
    detail: "$94 bench node vs. $100K+ outage economics and Stage S1 → S3.",
  },
] as const;

export function SolutionProofsSection() {
  return (
    <section
      id="solution"
      aria-labelledby="solution-title"
      className="scroll-mt-16 border-t border-paper-line bg-paper-alt py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-gutter">
        <ScrollReveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill border border-paper-line bg-paper-card px-3.5 py-1 text-xs font-medium tracking-widest text-olive uppercase">
              05 · Our Solution
            </p>
            <h2
              id="solution-title"
              className="mt-4 font-serif text-[clamp(2.1rem,1.4rem+2.5vw,3.5rem)] leading-[1.08] font-normal tracking-[-0.02em] text-balance text-paper-ink"
            >
              One Node. Two Branches.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-pretty text-paper-muted sm:text-lg">
              Audited low-cost sensing feeds two strictly isolated Edge AI tracks on a single{" "}
              <span className="stat-display font-bold text-paper-ink">$94</span> Raspberry Pi 5
              station.
            </p>
          </div>
        </ScrollReveal>

        {/* Part A: 4 Pillars + Multi-Angle Full-Color Hardware Showcase */}
        <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-5">
            {PILLARS.map((pillar, idx) => (
              <ScrollReveal key={pillar.step} delay={idx * 0.05}>
                <div className="flex items-start gap-4 rounded-2xl bg-paper-card p-6 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] hover:ring-paper-line-strong dark:hover:shadow-[0_20px_40px_-16px_rgb(0_0_0/0.65)]">
                  <span className="num inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-paper-alt text-sm font-bold text-olive ring-1 ring-paper-line">
                    {pillar.step}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-paper-ink sm:text-lg">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-paper-muted">
                      {pillar.line}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}

            <ScrollReveal delay={0.2}>
              <div className="flex items-start gap-4 rounded-2xl bg-paper-card p-6 shadow-editorial ring-1 ring-olive/40 transition-all duration-300 hover:-translate-y-1">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-olive-soft text-olive">
                  <WifiOff aria-hidden className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-olive uppercase">
                    Live Exhibition Proof
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-paper-ink">
                    10-minute Wi-Fi outage → <span className="stat-display font-bold">128</span>{" "}
                    queued readings synced automatically with{" "}
                    <span className="stat-display font-bold">0</span> duplicates.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-7">
            <ImageReveal delay={0.08}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="group overflow-hidden rounded-2xl bg-paper-card p-2.5 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:ring-paper-line-strong">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-paper-alt">
                    <Image
                      src="/images/v4/bench-top-view.webp"
                      alt="Top-down view of the Raspberry Pi 5 prototype showing 18650 cell, DS18B20 probe, fuse, and kill switch"
                      fill
                      quality={85}
                      sizes="(max-width: 640px) 100vw, 340px"
                      className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <p className="mt-2 px-1.5 text-xs font-medium text-paper-muted">
                    Top-down: 18650 holder, 4 A fuse &amp; kill switch
                  </p>
                </div>

                <div className="group overflow-hidden rounded-2xl bg-paper-card p-2.5 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:ring-paper-line-strong">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.04]">
                    <Image
                      src="/images/v4/station-cad-3d.webp"
                      alt="3D CAD layout separating power load bank from battery cell and Raspberry Pi 5"
                      fill
                      quality={85}
                      sizes="(max-width: 640px) 100vw, 340px"
                      className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <p className="mt-2 px-1.5 text-xs font-medium text-paper-muted">
                    3-zone thermal isolation CAD layout
                  </p>
                </div>

                <div className="group overflow-hidden rounded-2xl bg-paper-card p-2.5 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:ring-paper-line-strong">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.04]">
                    <Image
                      src="/images/curated/raspberry-pi-5-board.webp"
                      alt="Top-down full-color Raspberry Pi 5 ARM64 board executing pure Python + NumPy edge inference"
                      fill
                      quality={85}
                      sizes="(max-width: 640px) 100vw, 340px"
                      className="rounded-2xl object-contain p-2.5 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-2 px-1.5 text-xs font-medium text-paper-muted">
                    Pure Python + NumPy on RPi 5 (no GPU)
                  </p>
                </div>

                <div className="group overflow-hidden rounded-2xl bg-paper-card p-2.5 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:ring-paper-line-strong">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-paper-alt">
                    <Image
                      src="/images/lab/ina219-2.webp"
                      alt="Live PiCalib calibration dashboard beside the GW Instek DC laboratory power supply reference"
                      fill
                      quality={85}
                      sizes="(max-width: 640px) 100vw, 340px"
                      className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <p className="mt-2 px-1.5 text-xs font-medium text-paper-muted">
                    Benchmarked vs. GW Instek DC Reference
                  </p>
                </div>
              </div>
            </ImageReveal>

            {/* Target Industrial Context Strip */}
            <ScrollReveal delay={0.14}>
              <div className="grid grid-cols-1 gap-4 rounded-2xl bg-paper-card p-4 shadow-editorial ring-1 ring-paper-line sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-paper-alt">
                    <Image
                      src="/images/v4/datacenter-ups-cabinets.webp"
                      alt="Data center UPS battery cabinets"
                      fill
                      quality={75}
                      sizes="64px"
                      className="rounded-xl object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-paper-ink">
                      Data Centers &amp; Hospitals
                    </p>
                    <p className="text-xs text-paper-muted">Per-cell UPS string telemetry</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-paper-alt">
                    <Image
                      src="/images/v4/utility-solar-bess-aerial.webp"
                      alt="Utility solar and battery energy storage plant"
                      fill
                      quality={75}
                      sizes="64px"
                      className="rounded-xl object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-paper-ink">Solar + BESS Plants</p>
                    <p className="text-xs text-paper-muted">Offline-resilient rack monitoring</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* Part B: What We Proved (6 Spacious High-Contrast KPI Tiles) */}
        <div className="mt-20 border-t border-paper-line pt-16">
          <ScrollReveal>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium tracking-widest text-olive uppercase">
                  Headline Empirical Results
                </p>
                <h3 className="mt-1 font-serif text-3xl font-normal tracking-tight text-paper-ink sm:text-4xl">
                  What We Proved.
                </h3>
              </div>
              <p className="text-xs text-paper-subtle">
                Paper Sections IV, VI &amp; VII · Tables III, V &amp; VI
              </p>
            </div>
          </ScrollReveal>

          <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HEADLINE_PROOFS.map((proof, idx) => (
              <ScrollReveal key={proof.title} as="li" delay={idx * 0.05} className="min-w-0">
                <div className="flex h-full min-w-0 flex-col justify-between rounded-2xl bg-paper-card p-7 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] hover:ring-paper-line-strong dark:hover:shadow-[0_20px_40px_-16px_rgb(0_0_0/0.65)]">
                  <div>
                    <p className="stat-display text-4xl leading-none font-bold text-paper-ink lg:text-5xl">
                      {proof.metric}
                    </p>
                    <p className="mt-4 text-base font-semibold text-paper-ink">{proof.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-paper-muted">
                      {proof.detail}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </ul>
        </div>

        {/* Part C: Deep-Dive Portals */}
        <div className="mt-16 border-t border-paper-line pt-12">
          <p className="text-xs font-medium tracking-widest text-paper-muted uppercase">
            Explore Interactive Platform Modules
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PORTALS.map((portal) => (
              <Link
                key={portal.href}
                href={portal.href}
                className="group flex min-w-0 items-start justify-between gap-3 rounded-2xl bg-paper-card p-5 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] hover:ring-paper-line-strong"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-paper-ink group-hover:underline">
                    {portal.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-paper-muted">
                    {portal.detail}
                  </p>
                </div>
                <ArrowUpRight
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-paper-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper-ink"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
