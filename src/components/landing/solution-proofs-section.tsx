import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, WifiOff } from "lucide-react";
import { MathFormula } from "@/components/shared/math-formula";
import { Reveal } from "./reveal";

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
    value: "−89.3%",
    title: "Voltage error drop",
    detail: "266.6 → 28.6 mV after OLS calibration (n = 929 steady readings).",
  },
  {
    value: "−65.9%",
    title: "NASA RUL error drop",
    detail: "15.76 EFC error vs. baseline, with zero target-cell training.",
  },
  {
    value: "21.91 EFC",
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
    value: "93–98%",
    title: "Soft-short balanced accuracy",
    detail: "Emulated 10–100 Ω internal soft shorts isolated in real time.",
  },
  {
    value: "1,387 / 1,387",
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
    value: "< 1 ms",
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
      className="border-y border-line bg-surface py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1280px] px-gutter">
        <Reveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill bg-surface-muted px-3.5 py-1 text-xs font-semibold tracking-wide text-fg uppercase">
              04 · Our Solution
            </p>
            <h2
              id="solution-title"
              className="mt-4 font-serif text-[clamp(2.1rem,1.4rem+2.5vw,3.4rem)] leading-[1.04] font-medium tracking-[-0.02em] text-balance text-fg"
            >
              One Node. Two Branches.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-pretty text-fg-muted sm:text-lg">
              Audited low-cost sensing feeds two strictly isolated Edge AI tracks on a single{" "}
              <span className="num font-semibold text-fg">$94</span> Raspberry Pi 5 station.
            </p>
          </div>
        </Reveal>

        {/* Part A: 4 Pillars + Real Station Photos */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-6">
            {PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.step} delay={idx * 0.04}>
                <div className="flex items-start gap-4 rounded-card bg-bg p-5 shadow-1 sm:p-6">
                  <span className="num inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink text-sm font-bold text-lime">
                    {pillar.step}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-fg sm:text-lg">{pillar.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-fg-muted">
                      {pillar.line}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.18}>
              <div className="flex items-start gap-4 rounded-card bg-ink p-5 text-on-ink shadow-1 sm:p-6">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime text-on-lime">
                  <WifiOff aria-hidden className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-lime uppercase">
                    Live Exhibition Proof
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-on-ink">
                    10-minute Wi-Fi outage → <span className="num font-bold">128</span> queued
                    readings synced automatically with <span className="num font-bold">0</span>{" "}
                    duplicates.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-6">
            <Reveal delay={0.08}>
              <div className="overflow-hidden rounded-card bg-bg p-3 shadow-1">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-inner bg-surface-sunken">
                  <Image
                    src="/images/v4/bench-station-color.webp"
                    alt="Color view of the Raspberry Pi 5 battery monitoring prototype with sensors and cooling fan"
                    fill
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 600px"
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-inner bg-surface-sunken sm:col-span-4">
                    <Image
                      src="/images/v4/prototype-bench-bw.webp"
                      alt="Bench calibration wiring connected to GW Instek GPD-3303D reference power supply"
                      fill
                      quality={80}
                      sizes="(max-width: 640px) 100vw, 200px"
                      className="object-cover"
                    />
                  </div>
                  <div className="px-2 pb-1 sm:col-span-8">
                    <p className="text-sm font-semibold text-fg">
                      Raspberry Pi 5 · INA219 · DS18B20 · DHT11
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                      Active BOM: <span className="num font-semibold text-fg">$94 (4,678 EGP)</span>
                      , benchmarked against GW Instek GPD-3303D.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Part B: What We Proved (6 Spacious KPI Tiles) */}
        <div className="mt-20 border-t border-line pt-16">
          <Reveal>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                  Headline Empirical Results
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium tracking-tight text-fg sm:text-3xl">
                  What We Proved.
                </h3>
              </div>
              <p className="text-xs text-fg-subtle">
                Paper Sections IV, VI &amp; VII · Tables III, V &amp; VI
              </p>
            </div>
          </Reveal>

          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HEADLINE_PROOFS.map((proof, idx) => (
              <Reveal key={proof.title} as="li" delay={idx * 0.04} className="min-w-0">
                <div className="flex h-full min-w-0 flex-col justify-between rounded-card bg-bg p-6 shadow-1 sm:p-7">
                  <div>
                    <p className="num text-3xl font-bold tracking-tight text-fg sm:text-[2.15rem]">
                      {proof.value}
                    </p>
                    <p className="mt-3 text-base font-semibold text-fg">{proof.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{proof.detail}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* Part C: Deep-Dive Portals */}
        <div className="mt-16 border-t border-line pt-12">
          <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
            Explore Interactive Platform Modules
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PORTALS.map((portal) => (
              <Link
                key={portal.href}
                href={portal.href}
                className="group flex min-w-0 items-start justify-between gap-3 rounded-inner bg-bg p-5 ring-1 ring-line transition-all hover:-translate-y-0.5 hover:ring-line-strong"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg group-hover:underline">
                    {portal.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-fg-muted">
                    {portal.detail}
                  </p>
                </div>
                <ArrowUpRight
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
