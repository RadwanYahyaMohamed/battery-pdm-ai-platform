"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Activity, ArrowUpRight, Cpu, Database, Filter, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./scroll-motion";

interface WorkflowStep {
  num: string;
  title: string;
  summary: string;
  detail: string;
  href: string;
  hrefLabel: string;
  icon: typeof Database;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    num: "01",
    title: "Acquire Data",
    summary: "One reading per second on-device, backed by eleven public datasets.",
    detail: "Live calibrated Pi 5 telemetry paired with 146 cross-lab benchmark cells.",
    href: "/datasets",
    hrefLabel: "Explore Datasets",
    icon: Database,
  },
  {
    num: "02",
    title: "Preprocess",
    summary: "Calibrate every sensor, cut discharges at 3.00 V, drop bad readings.",
    detail: "Pre-deployment inverse OLS calibration and formal GUM uncertainty bounds.",
    href: "/calibration",
    hrefLabel: "Calibration Lab",
    icon: Filter,
  },
  {
    num: "03",
    title: "Condition Indicators",
    summary: "Track capacity, health, cycle age, voltage timing, and thermal rise.",
    detail: "Lightweight physics indicators execute in 0.10 ms on ARM64 hardware.",
    href: "/rul",
    hrefLabel: "TREND-W Sandbox",
    icon: Activity,
  },
  {
    num: "04",
    title: "Train & Audit",
    summary: "Predict remaining life and isolate faults on strictly unseen cells.",
    detail: "Strict cell-disjoint evaluation verified with pre-registered negative controls.",
    href: "/models",
    hrefLabel: "28-Cell Models",
    icon: ShieldCheck,
  },
  {
    num: "05",
    title: "Deploy on Pi 5",
    summary: "Run offline on Raspberry Pi 5 and sync cleanly when online.",
    detail: "Exact workstation parity and zero-duplicate Appwrite Cloud recovery.",
    href: "/fault-diagnosis",
    hrefLabel: "Fault-ID v4",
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
              Every stage of the pipeline built, verified, and benchmarked on real hardware.
            </p>
          </div>
        </ScrollReveal>

        {/* Scroll-Drawn Connecting Timeline (Desktop) */}
        <div className="mt-14 hidden lg:block" aria-hidden>
          <div className="relative mx-8 flex items-center justify-between">
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-paper-line-strong" />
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
                  "num relative z-10 inline-flex size-8 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-200",
                  activeIdx === idx
                    ? "scale-110 border-olive bg-olive text-white shadow-editorial dark:text-charcoal"
                    : "border-paper-line-strong bg-paper text-paper-muted hover:border-olive hover:text-paper-ink",
                )}
              >
                {step.num}
              </button>
            ))}
          </div>
        </div>

        {/* 5 Open Editorial Steps */}
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-10 lg:grid-cols-5 lg:gap-7">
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
                    "group flex h-full w-full flex-col border-t pt-5 text-left transition-all duration-300 hover:-translate-y-0.5",
                    isActive ? "border-olive" : "border-paper-line hover:border-paper-line-strong",
                  )}
                >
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
                    <span
                      className={cn(
                        "num text-xs font-semibold transition-colors",
                        isActive ? "text-olive" : "text-paper-subtle",
                      )}
                    >
                      {step.num}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-paper-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-paper-muted">{step.summary}</p>
                </button>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Minimal Quiet Hairline Link Bar */}
        <ScrollReveal delay={0.16}>
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-paper-line pt-5 sm:flex-row sm:items-center">
            <p className="text-sm text-paper-muted">
              <span className="num mr-2 font-semibold text-olive">{activeStep.num}</span>
              <span className="font-medium text-paper-ink">{activeStep.title} —</span>{" "}
              {activeStep.detail}
            </p>
            <Link
              href={activeStep.href}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-pill border border-paper-line-strong bg-paper-card px-4 text-xs font-semibold text-paper-ink transition-colors hover:bg-paper-alt"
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
