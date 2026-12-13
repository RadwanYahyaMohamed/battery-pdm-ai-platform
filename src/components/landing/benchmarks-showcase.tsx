"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Hourglass,
  Layers,
  Loader,
  ShieldAlert,
} from "lucide-react";
import { CROSS_LAB_FINDINGS, SAMSUNG_25R_META, SAMSUNG_25R_RESULTS } from "@/data/rul-results";
import { ECUI_CASE_STUDY, FAULT_PROGRESSION } from "@/data/fault-plan";
import { SYSTEM_READINESS } from "@/data/project";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { fmtSigned } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

type TabId = "rul" | "fault" | "readiness";

const TABS: { id: TabId; label: string; icon: typeof Hourglass }[] = [
  { id: "rul", label: "SOH & RUL Prognostics", icon: Hourglass },
  { id: "fault", label: "Fault Diagnosis (v1 → v4)", icon: ShieldAlert },
  { id: "readiness", label: "System Readiness & Roadmap", icon: Layers },
];

export function BenchmarksShowcase() {
  const [tab, setTab] = useState<TabId>("rul");

  return (
    <section
      id="benchmarks"
      aria-labelledby="benchmarks-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <Reveal className="min-w-0">
          <SectionHeading
            id="benchmarks-title"
            kicker="Verified Research & Benchmarks"
            title="Pre-registered evidence, with limits kept visible."
            lead="Cell-wise and run-wise validation results across NASA PCoE, multi-lab pools, and matched 18650 cohorts—explicitly separating verified offline benchmarks from pending hardware milestones."
          />
        </Reveal>

        <Reveal delay={0.06} className="w-full max-w-full sm:w-auto sm:shrink-0">
          <div
            role="tablist"
            aria-label="Benchmark categories"
            className="grid w-full grid-cols-1 gap-1.5 rounded-2xl bg-surface p-1.5 shadow-1 sm:inline-flex sm:w-auto sm:flex-nowrap sm:rounded-pill"
          >
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-pill px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm",
                    active
                      ? "bg-ink text-on-ink shadow-1"
                      : "text-fg-muted hover:bg-surface-muted hover:text-fg",
                  )}
                >
                  <Icon aria-hidden className={cn("size-4 shrink-0", active && "text-lime")} />
                  {t.label}
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>

      <div className="mt-8">
        <AnimatePresence mode="wait">
          {tab === "rul" && (
            <motion.div
              key="rul"
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-5 lg:grid-cols-12"
            >
              {/* Matched 28-cell Samsung 25R table */}
              <div className="flex flex-col rounded-card bg-surface p-card shadow-1 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-fg-muted">
                      Matched-Cohort Proof · {SAMSUNG_25R_META.cells} Cells ·{" "}
                      {SAMSUNG_25R_META.rowsEvaluated.toLocaleString()} Rows
                    </p>
                    <h3 className="mt-1 text-xl font-bold tracking-tight">
                      Samsung INR18650-25R (LOCO Benchmark)
                    </h3>
                  </div>
                  <EvidenceBadge kind="offline" label={SAMSUNG_25R_META.winRate} />
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[480px] border-separate border-spacing-0 text-sm">
                    <thead>
                      <tr>
                        {["Model", "MAE (EFC)", "Bias (EFC)", "R²", "Size / Latency"].map(
                          (h, i, a) => (
                            <th
                              key={h}
                              scope="col"
                              className={cn(
                                "bg-surface-sunken px-3.5 py-2.5 text-xs font-semibold text-fg-muted",
                                i === 0 ? "rounded-l-control text-left" : "text-right",
                                i === a.length - 1 && "rounded-r-control",
                              )}
                            >
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {SAMSUNG_25R_RESULTS.map((row) => (
                        <tr
                          key={row.model}
                          className={cn(row.highlight && "bg-lime/25 font-semibold")}
                        >
                          <th
                            scope="row"
                            className="border-b border-line px-3.5 py-2.5 text-left font-semibold"
                          >
                            {row.model}
                          </th>
                          <td className="num border-b border-line px-3.5 py-2.5 text-right font-semibold">
                            {row.maeEfc.toFixed(2)}
                          </td>
                          <td className="num border-b border-line px-3.5 py-2.5 text-right text-fg-muted">
                            {fmtSigned(row.biasEfc, 1)}
                          </td>
                          <td className="num border-b border-line px-3.5 py-2.5 text-right">
                            {row.r2 !== null ? row.r2.toFixed(2) : "—"}
                          </td>
                          <td className="num border-b border-line px-3.5 py-2.5 text-right text-xs text-fg-muted">
                            {row.modelSize} · {row.desktopLatencyMs}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-fg-muted">
                  5-seed ANN: <strong className="num text-fg">21.91 ± 0.83 EFC</strong> (single-run{" "}
                  <span className="num">23.08 EFC</span>) vs. <span className="num">90.31 EFC</span>{" "}
                  BASE, cutting median EOL error <span className="num">8.16% → 3.68%</span> (
                  {SAMSUNG_25R_META.pValue}). Raspberry Pi 5 (ARM64) runtimes measured directly (
                  <span className="num">1.17 ms</span> TREND-W;{" "}
                  <span className="num">1,387/1,387</span> parity).
                </p>

                <div className="mt-auto pt-4">
                  <Link
                    href="/models"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    Open full Model Evaluation <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </div>
              </div>

              {/* Right column: core cross-lab discoveries & honest rejection */}
              <div className="flex flex-col gap-4 lg:col-span-5">
                {CROSS_LAB_FINDINGS.map((f, idx) => (
                  <article
                    key={f.title}
                    className={cn(
                      "rounded-card p-5 shadow-1",
                      idx === 0 ? "bg-ink-card text-on-ink shadow-2" : "bg-surface",
                    )}
                  >
                    <p
                      className={cn(
                        "num text-xs font-semibold",
                        idx === 0 ? "text-lime" : "text-indigo",
                      )}
                    >
                      {f.metric}
                    </p>
                    <h4 className="mt-1.5 text-base font-bold tracking-tight">{f.title}</h4>
                    <p
                      className={cn(
                        "mt-2 text-xs leading-relaxed",
                        idx === 0 ? "text-on-ink-muted" : "text-fg-muted",
                      )}
                    >
                      {f.text}
                    </p>
                  </article>
                ))}
              </div>
            </motion.div>
          )}

          {tab === "fault" && (
            <motion.div
              key="fault"
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-5 lg:grid-cols-12"
            >
              <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-8">
                {FAULT_PROGRESSION.map((round) => (
                  <li
                    key={round.version}
                    className="flex flex-col rounded-card bg-surface p-5 shadow-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="num rounded-pill bg-ink px-3 py-1 text-xs font-bold text-lime">
                        {round.version}
                      </span>
                      <EvidenceBadge kind={round.status} />
                    </div>
                    <h3 className="mt-3 text-base font-bold tracking-tight">{round.title}</h3>
                    <p className="num mt-1 text-xs font-semibold text-indigo">
                      {round.headlineMetric}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-fg-muted">{round.summary}</p>
                    <p className="mt-auto pt-3 text-xs leading-relaxed font-medium text-fg">
                      {round.outcome}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="flex flex-col gap-4 lg:col-span-4">
                <article className="rounded-card bg-ink-card p-card text-on-ink shadow-2">
                  <span className="inline-flex rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
                    v4 Amendment A1 Impact
                  </span>
                  <h3 className="mt-3 text-lg font-bold tracking-tight">
                    0.302–0.913 ms/reading · ≤ 1.42 MB heap
                  </h3>
                  <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-inner bg-ink-muted p-3">
                      <dt className="text-on-ink-muted">SAM 25R / 30Q / NCR</dt>
                      <dd className="num mt-1 text-base font-bold text-lime">
                        99.3 / 89.7 / 85.1%
                      </dd>
                    </div>
                    <div className="rounded-inner bg-ink-muted p-3">
                      <dt className="text-on-ink-muted">Cross-Cell CUSUM FA</dt>
                      <dd className="num mt-1 text-base font-bold text-warn">6.9–27.8%</dd>
                    </div>
                    <div className="rounded-inner bg-ink-muted p-3">
                      <dt className="text-on-ink-muted">CAT NCR Stage-0</dt>
                      <dd className="num mt-1 text-base font-bold text-lime">100% → 0%</dd>
                    </div>
                    <div className="rounded-inner bg-ink-muted p-3">
                      <dt className="text-on-ink-muted">ARTS 30Q Stage-0</dt>
                      <dd className="num mt-1 text-base font-bold text-lime">53.7% → 5.6%</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-xs leading-relaxed text-on-ink-muted">
                    Worst-case alarm + RF isolation takes <span className="num">30.9 ms</span> on
                    RPi 5. Cross-cell clean-run FA (<span className="num">6.9–27.8%</span>;{" "}
                    <span className="num">6.9%</span> on 25R) requires per-cell CUSUM tuning on ≥ 14
                    clean rig cycles.
                  </p>
                </article>

                <article className="rounded-card bg-warn-soft p-5">
                  <div className="flex items-center gap-2 text-warn-text">
                    <AlertTriangle aria-hidden className="size-4 shrink-0" />
                    <span className="text-xs font-bold tracking-wide uppercase">
                      Offline Case Study · {ECUI_CASE_STUDY.code}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold">{ECUI_CASE_STUDY.result}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
                    {ECUI_CASE_STUDY.caveat}
                  </p>
                  <Link
                    href="/fault-diagnosis"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-fg underline-offset-4 hover:underline"
                  >
                    Inspect Fault Track details <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                </article>
              </div>
            </motion.div>
          )}

          {tab === "readiness" && (
            <motion.div
              key="readiness"
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-5 lg:grid-cols-3"
            >
              {(
                [
                  {
                    tier: "verified",
                    title: "Verified Milestones",
                    subtitle: "Completed offline benchmarks & lab calibration",
                    icon: CheckCircle2,
                    headerTone: "bg-ok-soft text-ok-text",
                  },
                  {
                    tier: "in-progress",
                    title: "In Progress",
                    subtitle: "Endurance cycling & on-cell CUSUM tuning",
                    icon: Loader,
                    headerTone: "bg-warn-soft text-warn-text",
                  },
                  {
                    tier: "next",
                    title: "Next Milestones",
                    subtitle: "Live rig logging & Pi 5 runtime profiling",
                    icon: Clock,
                    headerTone: "bg-indigo-soft text-indigo",
                  },
                ] as const
              ).map((col) => {
                const Icon = col.icon;
                const items = SYSTEM_READINESS.filter((r) => r.tier === col.tier);
                return (
                  <div
                    key={col.tier}
                    className="flex flex-col rounded-card bg-surface p-card shadow-1"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full",
                          col.headerTone,
                        )}
                      >
                        <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                      </span>
                      <div>
                        <h3 className="text-base font-bold tracking-tight">{col.title}</h3>
                        <p className="text-xs text-fg-muted">{col.subtitle}</p>
                      </div>
                    </div>

                    <ul className="mt-5 flex flex-col gap-3">
                      {items.map((item) => (
                        <li
                          key={item.area}
                          className="rounded-inner border border-line bg-surface-muted/70 p-4"
                        >
                          <p className="text-sm font-semibold">{item.area}</p>
                          {item.metric && (
                            <p className="num mt-1 text-xs font-semibold text-indigo">
                              {item.metric}
                            </p>
                          )}
                          <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
                            {item.summary}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
