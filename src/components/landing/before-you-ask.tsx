"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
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

const RECAP_POINTS = [
  { num: "01", text: "Batteries fail silently, and fail when they are needed most." },
  { num: "02", text: "Inspections and BMS cutoffs miss it. A fixed schedule wastes good cells." },
  { num: "03", text: "Our $94 node predicts remaining life and names what failed, on the device." },
  { num: "04", text: "Tested strictly, reported honestly, with a clear path to industry." },
] as const;

const SOURCES_LIST = [
  "Korea Times (27 Sep 2025) & Asia Economy (28 Sep 2025) — Daejeon NIRS UPS fire & battery age.",
  "Korea Times (16 Oct 2022) & Data Center Knowledge (24 Oct 2022) — Pangyo Kakao outage & BMS claim.",
  "US EPA & Fortune (17 Jan 2025) — Moss Landing Vistra 300 MW BESS fire.",
  "Youm7 (13 Sep 2026), Egypt Telegraph (14 Sep 2026), Copts Today (24 Jan 2026) — Al-Bagour Hospital & Ismailia.",
  "GSMA (Iberian grid collapse, Apr 2025); KTVU / FCC (13 Nov 2019); Al Borsa (25 Jun 2014).",
  "IEA Global EV Outlook; Uptime Institute Annual Outage Analysis 2025; Siemens Senseye (2024).",
  "US DOE FEMP O&M Best Practices Guide 3.0; Deloitte Predictive Maintenance.",
  "F. Wang et al., Nature Commun. 15 (2024); C. F. Henao Villa et al., Information (May 2026).",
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
              05 · Before You Ask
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
                className="overflow-hidden rounded-2xl bg-paper-card shadow-editorial ring-1 ring-paper-line"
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

        {/* In 30 Seconds — Calm Executive Recap */}
        <ScrollReveal delay={0.08}>
          <div className="mt-16 rounded-3xl bg-paper-card p-8 shadow-editorial ring-1 ring-paper-line-strong sm:p-12">
            <p className="text-xs font-semibold tracking-widest text-olive uppercase">
              In 30 Seconds
            </p>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {RECAP_POINTS.map((point) => (
                <div key={point.num} className="min-w-0 border-t border-paper-line pt-4">
                  <p className="stat-display text-sm font-bold text-olive">{point.num}</p>
                  <p className="mt-2 text-sm leading-relaxed text-paper-ink">{point.text}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Compact Collapsible Sources */}
        <details className="mt-8 rounded-2xl bg-paper-card px-6 py-4 ring-1 ring-paper-line">
          <summary className="cursor-pointer list-none text-xs font-semibold tracking-wide text-paper-muted uppercase select-none hover:text-paper-ink">
            Sources &amp; Citations (click to expand)
          </summary>
          <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-paper-line pt-4 text-xs text-paper-muted md:grid-cols-2">
            {SOURCES_LIST.map((src) => (
              <li key={src}>· {src}</li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
