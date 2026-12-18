"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Activity, ArrowUpRight, Cpu, Database, Filter, ShieldCheck } from "lucide-react";
import { MathFormula } from "@/components/shared/math-formula";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./scroll-motion";

interface WorkflowStep {
  num: string;
  title: string;
  summary: string;
  evidence: string;
  metric: string;
  href: string;
  hrefLabel: string;
  icon: typeof Database;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    num: "01",
    title: "Acquire Data",
    summary:
      "Calibrated sensors at 1 Hz (INA219, DS18B20, DHT11) + 11 public datasets (146 cross-lab cells, 24,988 fault runs).",
    evidence:
      "Multi-source acquisition spans real 1 Hz Raspberry Pi 5 telemetry and 11 strictly isolated public cohorts.",
    metric: "1 Hz + 11 Datasets · 146 Cells",
    href: "/datasets",
    hrefLabel: "Explore Datasets & Protocol",
    icon: Database,
  },
  {
    num: "02",
    title: "Preprocess",
    summary:
      "Apply pre-deployment inverse OLS calibration (−63.1% to −89.3% MAE), cut every discharge at 3.00 V, filter dropouts.",
    evidence:
      "Every voltage, current, and temperature reading passes inverse OLS + GUM uncertainty auditing before model ingestion.",
    metric: "−89.3% V Error · 3.00 V Cutoff",
    href: "/calibration",
    hrefLabel: "Open Calibration Lab",
    icon: Filter,
  },
  {
    num: "03",
    title: "Condition Indicators",
    summary:
      "Extract physics features: discharge capacity, state of health, cycle age (EFC), 3.8 → 3.4 V timing, and thermal rise.",
    evidence:
      "Lightweight physics indicators avoid opaque end-to-end waveforms and execute in 0.10 ms on ARM64 hardware.",
    metric: "0.10 ms Feature Extraction",
    href: "/rul",
    hrefLabel: "Try TREND-W Sandbox",
    icon: Activity,
  },
  {
    num: "04",
    title: "Train & Audit Models",
    summary:
      "Cell-disjoint LOCO / LOBO / LODO evaluation + pre-registered negative controls (TREND-W, ANN, RF Fault-ID v4).",
    evidence:
      "Tracks never share splits or labels; 28-cell LOCO ANN reaches 21.91 EFC MAE (p = 7.45e-9) and TREND-W cuts NASA error 65.9%.",
    metric: "28-Cell LOCO · Negative Controls",
    href: "/models",
    hrefLabel: "Inspect 28-Cell Models",
    icon: ShieldCheck,
  },
  {
    num: "05",
    title: "Deploy on ARM64",
    summary:
      "Pure Python + NumPy on $94 Raspberry Pi 5 (< 1 ms), offline SQLite/local queue, duplicate-free Appwrite sync to pdm.engineer.",
    evidence:
      "Exact 1,387/1,387 parity with workstation FP64 and 128/128 zero-duplicate recovery after a live 10-minute Wi-Fi outage.",
    metric: "< 1 ms · 1,387/1,387 Parity",
    href: "/fault-diagnosis",
    hrefLabel: "Inspect Fault-ID v4",
    icon: Cpu,
  },
];

export function PdmWorkflowSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeStep = WORKFLOW_STEPS[activeIdx];

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-title"
      className="scroll-mt-16 border-t border-paper-line bg-paper py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-gutter">
        <ScrollReveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill border border-paper-line bg-paper-alt px-3.5 py-1 text-xs font-medium tracking-widest text-olive uppercase">
              04 · Predictive Maintenance Workflow
            </p>
            <h2
              id="workflow-title"
              className="mt-4 font-serif text-[clamp(2rem,1.4rem+2.3vw,3.35rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-paper-ink"
            >
              From Data to Decision in Five Audited Steps.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-pretty text-paper-muted sm:text-lg">
              Standard predictive-maintenance architecture (MathWorks e-book; Paper Sections
              III–VII) where every box was built, audited, and benchmarked on real hardware.
            </p>
          </div>
        </ScrollReveal>

        {/* Scroll-Drawn Connecting Flow Beam (Desktop) */}
        <div className="mt-14 hidden lg:block" aria-hidden>
          <div className="relative mx-10 flex items-center justify-between">
            <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-paper-line" />
            <motion.div
              className="absolute inset-x-0 top-1/2 h-0.5 origin-left -translate-y-1/2 bg-olive"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            />
            {WORKFLOW_STEPS.map((step, idx) => (
              <button
                key={step.num}
                type="button"
                tabIndex={-1}
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  "num relative z-10 inline-flex size-9 items-center justify-center rounded-full border text-xs font-bold transition-all duration-200",
                  activeIdx === idx
                    ? "scale-110 border-olive bg-olive text-white shadow-editorial dark:text-charcoal"
                    : "border-paper-line-strong bg-paper-card text-paper-muted hover:border-olive hover:text-paper-ink",
                )}
              >
                {step.num}
              </button>
            ))}
          </div>
        </div>

        {/* 5 Interactive Step Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-8 lg:grid-cols-5">
          {WORKFLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeIdx === idx;
            return (
              <ScrollReveal key={step.num} delay={idx * 0.06} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-pressed={isActive}
                  className={cn(
                    "group flex h-full w-full flex-col justify-between rounded-2xl p-5 text-left transition-all duration-300 hover:-translate-y-1",
                    isActive
                      ? "bg-paper-card shadow-editorial ring-1 ring-olive/55"
                      : "bg-paper-card/85 ring-1 ring-paper-line hover:bg-paper-card hover:shadow-editorial hover:ring-paper-line-strong",
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                          isActive
                            ? "bg-olive-soft text-olive"
                            : "bg-paper-alt text-paper-muted group-hover:text-olive",
                        )}
                      >
                        <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                      </span>
                      <span className="num text-xs font-semibold text-paper-subtle">
                        {step.num}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-semibold text-paper-ink">{step.title}</h3>

                    <p className="mt-2 text-xs leading-relaxed text-paper-muted">
                      {idx === 2 ? (
                        <>
                          Extract physics features: capacity <MathFormula tex="Q" />, health{" "}
                          <MathFormula tex="h_k" />, cycle age (EFC), 3.8 → 3.4 V timing, and{" "}
                          <MathFormula tex="\Delta T" />.
                        </>
                      ) : (
                        step.summary
                      )}
                    </p>
                  </div>

                  <p className="num mt-4 border-t border-paper-line pt-3 text-[11px] font-semibold text-olive">
                    {step.metric}
                  </p>
                </button>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Selected Step Detail Bar */}
        <ScrollReveal delay={0.18}>
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-paper-alt p-5 ring-1 ring-paper-line sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="num rounded-pill bg-olive-soft px-2.5 py-0.5 text-[11px] font-bold text-olive">
                  Step {activeStep.num} · {activeStep.title}
                </span>
                <span className="num text-xs font-medium text-paper-subtle">
                  {activeStep.metric}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-paper-ink">{activeStep.evidence}</p>
            </div>
            <Link
              href={activeStep.href}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-pill border border-paper-line-strong bg-paper-card px-4 text-xs font-semibold text-paper-ink transition-colors hover:bg-charcoal hover:text-on-charcoal dark:hover:bg-paper-ink dark:hover:text-paper"
            >
              {activeStep.hrefLabel}
              <ArrowUpRight aria-hidden className="size-3.5" />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
