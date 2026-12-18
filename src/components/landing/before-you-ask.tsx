"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Activity, ArrowRight, ChevronDown, Cpu, FileText, Gauge, ShieldAlert } from "lucide-react";
import { PAPER_PDF_PATH } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { ReferencesShowcase } from "./references-showcase";
import { ScrollReveal } from "./scroll-motion";

interface FaqItem {
  id: string;
  tag: string;
  question: string;
  answer: string;
  stats: Array<{ value: string; label: string }>;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "q1",
    tag: "Q1",
    question: "Is this only for Samsung 25R?",
    answer:
      "No. Samsung INR18650-25R is our reference test cell on the station. Our methods were evaluated across 11 public datasets spanning NCM, NCA, and NMC chemistries on strictly unseen cells — and TREND-W requires zero training because it reads each battery's own history.",
    stats: [
      { value: "11", label: "public datasets, cell-disjoint splits" },
      { value: "146", label: "cells in cross-lab training pool" },
      { value: "3", label: "fault cell types (25R, 30Q, NCR18650B)" },
    ],
  },
  {
    id: "q2",
    tag: "Q2",
    question: "How much would it save?",
    answer:
      "We did not measure savings in a real plant, so we will not invent a number. However, our cohort data shows replacing every cell at 210 cycles throws away 265 cycles (56% of life) on a 475-EFC cell — and one avoided data-center outage ($100K+) outweighs a $94 node.",
    stats: [
      { value: "265", label: "cycles thrown away per strong cell" },
      { value: "56%", label: "cell life wasted on a fixed schedule" },
      { value: "$94", label: "per node vs. $100K+ per outage" },
    ],
  },
  {
    id: "q3",
    tag: "Q3",
    question: "Would it have prevented these incidents?",
    answer:
      "We will not claim that, because several incident root causes remained under investigation. What those failures share is the exact gap we target: an aging battery that passed routine inspection and a BMS that gave zero warning beforehand.",
    stats: [
      { value: "11 yrs", label: "age of Korean UPS that passed check" },
      { value: "0", label: "BMS alerts before Kakao fire (maker)" },
      { value: "1 Hz", label: "our per-cell continuous monitoring rate" },
    ],
  },
  {
    id: "q4",
    tag: "Q4",
    question: "Isn't it just one cell?",
    answer:
      "Yes, by design as a single-cell reference node. Compute is not the bottleneck: monitoring a 12-cell module takes 1.1% of one CPU core (10.96 ms/s), and 12 simultaneous alarms finish in 370 ms (5.4× faster than our 2 s budget). Phase IV scales to 4S–12S via isolated multiplexers.",
    stats: [
      { value: "10.96 ms/s", label: "1.1% of 1 CPU core for 12 cells" },
      { value: "370 ms", label: "worst case, 12 alarms at once" },
      { value: "~$6.7", label: "compute cost per cell across 12S" },
    ],
  },
  {
    id: "q5",
    tag: "Q5",
    question: "Others report higher accuracy?",
    answer:
      "True — for example, 0.87% SOH error from an offline lab PINN (Wang et al.). We are not claiming the single highest offline accuracy score; we are the first to integrate calibrated $94 sensing, zero-training RUL, fault isolation, negative controls, and verified ARM64 parity on one device.",
    stats: [
      { value: "0.87%", label: "offline lab PINN (Wang et al.)" },
      { value: "15.76 EFC", label: "our TREND-W on NASA, zero training" },
      { value: "Yes", label: "calibration + parity + controls in one" },
    ],
  },
  {
    id: "q6",
    tag: "Q6",
    question: "What if the Raspberry Pi crashes?",
    answer:
      "The battery remains protected by three independent safety tiers with zero cloud dependence: P1 (TP4056 stops at 4.22 V without the Pi), P2 (Pi software trips MOSFET & relay on V, I, or 55 °C thermal limits), and P3 (4 A fuse, 6 A physical kill switch, and DW01 IC cut the circuit).",
    stats: [
      { value: "3", label: "independent protection tiers" },
      { value: "55 °C", label: "software thermal cutoff threshold" },
      { value: "0", label: "cloud dependence for safety" },
    ],
  },
];

const RECAP_CARDS = [
  {
    num: "01",
    stat: "0 Alerts",
    title: "Batteries fail silently when needed most",
    text: "Routine periodic inspections and fixed threshold BMS cutoffs miss latent degradation until smoke, outage, or explosion.",
    accent: "terracotta" as const,
    icon: ShieldAlert,
  },
  {
    num: "02",
    stat: "210 → 475",
    title: "Fixed schedules waste healthy cell life",
    text: "Across 28 identical Samsung 25R cells, lifespan varied > 2× — fixed replacement discards 56% of strong cells.",
    accent: "olive" as const,
    icon: Gauge,
  },
  {
    num: "03",
    stat: "< 1 ms · $94",
    title: "Predict life & name faults on-device",
    text: "Pure Python + NumPy on a Raspberry Pi 5 runs calibrated sensing, zero-training RUL, and 1 Hz fault isolation completely offline.",
    accent: "olive" as const,
    icon: Cpu,
  },
  {
    num: "04",
    stat: "1,387 / 1,387",
    title: "Tested strictly, reported honestly",
    text: "Cell-disjoint splits across 11 cohorts, exact ARM64 vs. x86-64 parity, negative controls, and a Phase I–V path to industry.",
    accent: "terracotta" as const,
    icon: Activity,
  },
] as const;

export function BeforeYouAsk() {
  const [openId, setOpenId] = useState<string>("q1");

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-16 border-t border-paper-line bg-paper-alt py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-gutter">
        <ScrollReveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill border border-paper-line bg-paper-card px-3.5 py-1 text-xs font-medium tracking-widest text-olive uppercase">
              06 · Before You Ask
            </p>
            <h2
              id="faq-title"
              className="mt-4 font-serif text-[clamp(2rem,1.4rem+2.3vw,3.35rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-paper-ink"
            >
              The Hard Questions, Answered Honestly.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-pretty text-paper-muted sm:text-lg">
              Every engineering boundary, negative control, and safety limit stated plainly.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 space-y-4">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl bg-paper-card shadow-editorial ring-1 ring-paper-line transition-colors hover:ring-paper-line-strong"
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? "" : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-paper-alt/60 sm:px-8 sm:py-6"
                >
                  <span className="flex min-w-0 items-center gap-4">
                    <span
                      className={cn(
                        "num shrink-0 rounded-pill px-3 py-1 text-xs font-bold ring-1 transition-colors",
                        isOpen
                          ? "bg-olive-soft text-olive ring-olive/30"
                          : "bg-paper-alt text-paper-ink ring-paper-line",
                      )}
                    >
                      {item.tag}
                    </span>
                    <span className="text-base font-semibold text-paper-ink sm:text-lg">
                      {item.question}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-5 shrink-0 text-paper-muted transition-transform duration-200",
                      isOpen && "rotate-180 text-paper-ink",
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden border-t border-paper-line"
                    >
                      <div className="px-6 pt-5 pb-6 sm:px-8 sm:pb-8">
                        <p className="max-w-3xl text-sm leading-relaxed text-paper-muted sm:text-base">
                          {item.answer}
                        </p>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {item.stats.map((stat) => (
                            <div
                              key={stat.label}
                              className="min-w-0 rounded-xl bg-paper-alt p-5 ring-1 ring-paper-line"
                            >
                              <p className="stat-display text-3xl font-bold text-paper-ink">
                                {stat.value}
                              </p>
                              <p className="mt-1.5 text-xs leading-snug text-paper-muted">
                                {stat.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Grand Finale: In 30 Seconds */}
        <div className="mt-24 border-t border-paper-line pt-20 lg:pt-24">
          <ScrollReveal>
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-widest text-olive uppercase">
                Executive Summary
              </p>
              <h3 className="mt-3 font-serif text-[clamp(2.2rem,1.4rem+2.6vw,3.6rem)] leading-[1.08] font-normal tracking-[-0.02em] text-paper-ink">
                In 30 Seconds.
              </h3>
              <p className="mt-3 text-base leading-relaxed text-paper-muted sm:text-lg">
                The entire project in four verifiable facts.
              </p>
            </div>
          </ScrollReveal>

          <ul className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
            {RECAP_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <ScrollReveal key={card.num} as="li" delay={idx * 0.06} className="min-w-0">
                  <div className="group flex h-full min-w-0 flex-col justify-between rounded-3xl bg-paper-card p-7 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] hover:ring-paper-line-strong sm:p-8 dark:hover:shadow-[0_20px_40px_-16px_rgb(0_0_0/0.65)]">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={
                            card.accent === "terracotta"
                              ? "inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-terracotta-soft text-terracotta transition-transform duration-300 group-hover:scale-105"
                              : "inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-olive-soft text-olive transition-transform duration-300 group-hover:scale-105"
                          }
                        >
                          <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                        </span>
                        <span className="num text-xs font-semibold text-paper-subtle">
                          {card.num}
                        </span>
                      </div>
                      <p className="stat-display mt-6 text-3xl font-bold text-paper-ink sm:text-4xl">
                        {card.stat}
                      </p>
                      <p className="mt-2 text-lg font-semibold text-paper-ink">{card.title}</p>
                      <p className="mt-2 text-sm leading-relaxed text-paper-muted">{card.text}</p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </ul>

          {/* Finale Action Bar */}
          <ScrollReveal delay={0.18}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-pill bg-charcoal px-5 text-sm font-semibold text-on-charcoal transition-transform hover:scale-[1.02] dark:bg-paper-ink dark:text-paper"
              >
                Launch Live Dashboard
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                href="/models"
                className="inline-flex h-11 items-center rounded-pill border border-paper-line-strong bg-paper-card px-5 text-sm font-semibold text-paper-ink transition-colors hover:bg-paper"
              >
                Explore 28-Cell Models
              </Link>
              <a
                href={PAPER_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-pill border border-paper-line-strong bg-paper-card px-5 text-sm font-medium text-paper-muted transition-colors hover:bg-paper hover:text-paper-ink"
              >
                <FileText aria-hidden className="size-4 text-olive" />
                Read Full 25-Page Paper
              </a>
            </div>
          </ScrollReveal>
        </div>

        {/* Collapsible Interactive Sources, References & Citations Hub */}
        <ReferencesShowcase />
      </div>
    </section>
  );
}
