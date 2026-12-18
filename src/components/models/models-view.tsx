"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import {
  EDGE_BENCHMARKS,
  HEALTH_TRANSFER,
  RUL_DIRECT_NASA,
  RUL_NASA_EOL16,
  SAMSUNG_25R_META,
  SAMSUNG_25R_RESULTS,
  type DirectRow,
  type Samsung25rRow,
} from "@/data/rul-results";
import { FAULT_PROGRESSION } from "@/data/fault-plan";
import { fmtSigned } from "@/lib/format";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { PairedBarChart } from "@/components/charts/paired-bar-chart";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "@/components/landing/scroll-motion";
import { BigStat, Chapter, Disclosure } from "@/components/shared/chapter";
import { PageScrollProgress } from "@/components/shared/page-motion";
import { DivergingBars } from "./diverging-bars";
import { ModelExplorer } from "./model-explorer";

const EASE = [0.22, 1, 0.36, 1] as const;

const FIVE_GATES = [
  "Lowest error on cells it never saw",
  "Safe bias: warns early, not late",
  "Beats the baseline on every cell",
  "Survives the shuffle test",
  "Runs in milliseconds on the Pi",
] as const;

const WINNERS = [
  {
    name: "ANN",
    job: "Life prediction when we know the battery type",
    value: "21.91",
    detail: "EFC error, best on 28 / 28 cells",
  },
  {
    name: "TREND-W",
    job: "Life prediction for a battery we know nothing about",
    value: "−65.9%",
    detail: "error on NASA, zero training",
  },
  {
    name: "Random Forest",
    job: "Naming the fault (beat SVM, ANN and rule lookup)",
    value: "18 / 19",
    detail: "test folds where it was chosen",
  },
] as const;

/** Plain names for the six systems scored on the 28 Samsung cells. */
const SYSTEM_LABELS: Record<string, string> = {
  "ANN (MLP · 5-Seed / Single)": "ANN",
  "Ensemble (RF+SVR+ANN)": "Ensemble",
  "Random Forest (RF)": "Random Forest",
  "SVR (RBF)": "SVR",
  "Linear Baseline (BASE)": "Capacity-trend baseline",
  "TREND-W (W = 10 EFC)": "TREND-W",
};

const PI_STATS = [
  { value: "1.17 ms", label: "Life update per discharge", tone: "olive" as const },
  { value: "0.30–0.91 ms", label: "Fault check per reading", tone: "ink" as const },
  {
    value: "30.9 ms",
    label: "Worst case: alarm + naming the fault, 65× under budget",
    tone: "ink" as const,
  },
  {
    value: "29.6 → 38.9 °C",
    label: "Pi CPU temperature under the full test load",
    tone: "ink" as const,
  },
  { value: "1.1%", label: "Of one CPU core to watch 12 cells", tone: "olive" as const },
  { value: "1,387 / 1,387", label: "Same decisions as the workstation", tone: "ink" as const },
] as const;

const samsungColumns: Column<Samsung25rRow>[] = [
  {
    key: "model",
    header: "Model",
    hideOnCard: true,
    cell: (r) => <span className="font-semibold">{r.model}</span>,
  },
  {
    key: "mae",
    header: "MAE (EFC)",
    align: "right",
    cell: (r) => <span className="num font-semibold">{r.maeEfc.toFixed(2)}</span>,
  },
  {
    key: "bias",
    header: "Bias (EFC)",
    align: "right",
    cell: (r) => <span className="num">{fmtSigned(r.biasEfc, 1)}</span>,
  },
  {
    key: "r2",
    header: "R²",
    align: "right",
    cell: (r) => <span className="num">{r.r2 !== null ? r.r2.toFixed(2) : "—"}</span>,
  },
  {
    key: "size",
    header: "Size",
    align: "right",
    cell: (r) => <span className="num text-paper-muted">{r.modelSize}</span>,
  },
  {
    key: "latency",
    header: "Desktop Latency",
    align: "right",
    cell: (r) => <span className="num text-paper-muted">{r.desktopLatencyMs}</span>,
  },
];

const nasaColumns: Column<DirectRow>[] = [
  {
    key: "cell",
    header: "Held-out cell",
    hideOnCard: true,
    cell: (r) => <span className="num font-semibold">{r.cell}</span>,
  },
  {
    key: "cycles",
    header: "Cycles",
    align: "right",
    cell: (r) => <span className="num">{r.cycles ?? "—"}</span>,
  },
  {
    key: "base",
    header: "Baseline MAE",
    align: "right",
    cell: (r) => <span className="num">{r.baselineMae.toFixed(1)}</span>,
  },
  {
    key: "mae",
    header: "RF MAE",
    align: "right",
    cell: (r) => <span className="num font-semibold">{r.rfMae.toFixed(1)}</span>,
  },
  {
    key: "r2",
    header: "RF R²",
    align: "right",
    cell: (r) => <span className="num">{r.rfR2.toFixed(2)}</span>,
  },
  {
    key: "bias",
    header: "RF Bias",
    align: "right",
    cell: (r) => <span className="num">{r.biasText ?? fmtSigned(r.rfBias ?? 0, 1)}</span>,
  },
];

export function ModelsView() {
  const nasaDirectRows = [...RUL_DIRECT_NASA.rows, RUL_DIRECT_NASA.mean];

  return (
    <div className="flex flex-col">
      <PageScrollProgress />

      {/* 1 · Explorer */}
      <Chapter
        id="explorer"
        kicker="Try it yourself"
        title="Pick a cell the model never saw."
        lead="Replay any of the 28 Samsung cells, or move the sliders in the TREND-W playground."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <ModelExplorer />
      </Chapter>

      {/* 2 · How we picked the winners (slide 49) */}
      <Chapter
        tone="alt"
        kicker="Model selection"
        title="How we picked the winners."
        lead="A model had to pass all five:"
      >
        <ul className="flex flex-wrap gap-3">
          {FIVE_GATES.map((gate, idx) => (
            <ScrollReveal key={gate} as="li" delay={0.06 * idx}>
              <span className="inline-flex items-center gap-2.5 rounded-pill bg-paper-card px-5 py-3 text-base text-paper-ink ring-1 ring-paper-line">
                <Check aria-hidden className="size-4 text-olive" strokeWidth={2.5} />
                {gate}
              </span>
            </ScrollReveal>
          ))}
        </ul>
        <ul className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WINNERS.map((w, idx) => (
            <ScrollReveal key={w.name} as="li" delay={0.1 * idx} className="h-full">
              <article
                className={cn(
                  "flex h-full flex-col rounded-2xl p-6 sm:p-8",
                  idx === 0
                    ? "bg-charcoal text-on-charcoal"
                    : "bg-paper-card text-paper-ink ring-1 ring-paper-line",
                )}
              >
                <h3 className="font-serif text-3xl font-normal">{w.name}</h3>
                <p
                  className={cn(
                    "mt-2 text-base",
                    idx === 0 ? "text-on-charcoal-muted" : "text-paper-muted",
                  )}
                >
                  {w.job}
                </p>
                <p
                  className={cn(
                    "stat-display mt-auto pt-8 text-5xl leading-none font-bold",
                    idx === 0 ? "text-olive-mid" : "text-olive",
                  )}
                >
                  {w.value}
                </p>
                <p
                  className={cn(
                    "mt-2 text-sm",
                    idx === 0 ? "text-on-charcoal-muted" : "text-paper-muted",
                  )}
                >
                  {w.detail}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </ul>
        <p className="mt-8 text-sm text-paper-subtle">
          Our paper, Sections V-B, V-C and VI. Open-loop battery model chosen over EKF: the EKF hid
          sensor bias.
        </p>
      </Chapter>

      {/* 3 · Six systems on the same 28 cells */}
      <Chapter
        kicker="Samsung 25R · 28 cells"
        title="Six systems. One fair test."
        lead="Every system was scored on the same 1,849 rows, always on a cell it never trained on."
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SystemBars rows={SAMSUNG_25R_RESULTS} />
            <p className="mt-6 text-sm text-paper-muted">
              Average error in EFC, lower is better. TREND-W is the best method across labs, but the
              worst inside this one: its settings were frozen on other labs.
            </p>
          </div>
          <dl className="flex flex-col gap-8 lg:col-span-5">
            <BigStat
              value={<AnimatedCounter to={21.91} decimals={2} />}
              label="EFC error: ANN (± 0.83 over 5 seeds)"
              tone="olive"
            />
            <BigStat
              value={<AnimatedCounter to={90.31} decimals={2} />}
              label="EFC error: old capacity-trend baseline"
              tone="terracotta"
            />
            <BigStat
              value="3.68%"
              size="md"
              label="Median end-of-life error with the ANN (baseline: 8.16%)"
            />
          </dl>
        </div>
        <div className="mt-12">
          <Disclosure title="Full results table and known limits" hint={SAMSUNG_25R_META.dataset}>
            <DataTable
              columns={samsungColumns}
              rows={SAMSUNG_25R_RESULTS}
              rowKey={(r) => r.model}
              cardTitle={(r) => <span className="font-semibold">{r.model}</span>}
              caption="Samsung 25R leave-one-cell-out life error in EFC across 1,849 rows"
            />
            <ul className="flex flex-col gap-2 text-sm leading-relaxed text-paper-muted">
              {SAMSUNG_25R_META.limits.map((lim) => (
                <li key={lim} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-terracotta" />
                  {lim}
                </li>
              ))}
            </ul>
          </Disclosure>
        </div>
      </Chapter>

      {/* 4 · Health transfers, ageing pace does not */}
      <Chapter
        tone="alt"
        kicker="What we learned from NASA"
        title="Health transfers. Ageing pace does not."
        lead="Our voltage signal reads a new cell's health well. But two cells at the same health can have very different lives left."
      >
        <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <BigStat
            value={<AnimatedCounter to={0.5} decimals={2} suffix=" pp" />}
            label="Health error on unseen NASA cells (Random Forest)"
            tone="olive"
          />
          <BigStat
            value="20 → 92"
            label="Cycles left, for cells at the same ~93% health"
            tone="terracotta"
          />
          <BigStat value="6×" label="Spread in how fast those cells faded" />
        </dl>
        <p className="mt-12 max-w-3xl font-serif text-[clamp(1.5rem,1.2rem+1.1vw,2.25rem)] leading-snug text-paper-ink">
          That is why the Pi predicts life from each battery&apos;s own trend, not from other labs.
        </p>
        <div className="mt-12">
          <Disclosure
            title="NASA details"
            hint="Per-cell errors, health error and the 1.4 Ah subset"
          >
            <div className="rounded-2xl bg-charcoal p-5 text-on-charcoal sm:p-6">
              <p className="mb-4 text-base font-medium">
                Random Forest life error per NASA cell (cycles, EOL 1.6 Ah)
              </p>
              <DivergingBars
                rows={RUL_NASA_EOL16.map((r) => ({
                  key: r.cell,
                  label: r.otherCampaign ? `${r.cell}*` : r.cell,
                  mae: r.mae,
                  bias: r.bias,
                }))}
                limit={100}
              />
              <p className="mt-4 text-sm text-on-charcoal-muted">
                *B0036 comes from a different NASA test campaign: −77.6 cycles bias.
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              <BigStat
                value={`${HEALTH_TRANSFER.similar.rf.toFixed(2)} pp`}
                size="md"
                label="Health error, RF"
              />
              <BigStat
                value={`${HEALTH_TRANSFER.similar.linear.toFixed(2)} pp`}
                size="md"
                label="Health error, linear"
              />
              <BigStat
                value={`${HEALTH_TRANSFER.otherCampaign.rf.toFixed(2)} pp`}
                size="md"
                label="B0036, RF"
              />
              <BigStat
                value={`${HEALTH_TRANSFER.otherCampaign.linear.toFixed(2)} pp`}
                size="md"
                label="B0036, linear"
              />
            </dl>
            <DataTable
              columns={nasaColumns}
              rows={nasaDirectRows}
              rowKey={(r) => r.cell}
              cardTitle={(r) => <span className="num">{r.cell}</span>}
              caption="NASA direct life estimation at EOL 1.4 Ah across 3 cells"
            />
            <PairedBarChart
              ariaLabel="NASA mean absolute error in cycles: trend baseline versus Random Forest"
              unit="cycles"
              digits={1}
              aLabel="Baseline MAE"
              bLabel="RF MAE"
              height={210}
              bars={nasaDirectRows.map((r) => ({
                key: r.cell,
                label: r.cell,
                a: r.baselineMae,
                b: r.rfMae,
              }))}
            />
          </Disclosure>
        </div>
      </Chapter>

      {/* 5 · Fault rounds */}
      <Chapter
        kicker="Fault diagnosis"
        title="Four rounds, each one written down first."
        lead="Every round was planned before we saw the results. When one failed, we said so and built the next."
      >
        <ol className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {FAULT_PROGRESSION.map((r, idx) => (
            <ScrollReveal key={r.version} as="li" delay={0.08 * idx}>
              <div className="border-t-2 border-paper-line-strong pt-5">
                <span className="stat-display text-3xl font-bold text-olive">{r.version}</span>
                <h3 className="mt-3 text-lg font-medium text-paper-ink">{r.title}</h3>
                <p className="mt-2 text-sm text-paper-muted">{r.headlineMetric}</p>
              </div>
            </ScrollReveal>
          ))}
        </ol>
        <Link
          href="/fault-diagnosis"
          className="mt-12 inline-flex h-12 items-center gap-2 rounded-pill bg-charcoal px-6 text-base font-semibold text-on-charcoal transition-transform hover:scale-[1.02]"
        >
          See how faults are caught
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </Chapter>

      {/* 6 · Fast enough for a $94 computer (slide 57) */}
      <Chapter
        id="edge"
        tone="alt"
        kicker="On the Raspberry Pi 5"
        title="Fast enough for a $94 computer."
      >
        <div className="grid grid-cols-1 items-center gap-12 xl:grid-cols-12">
          <ImageReveal className="max-w-md xl:col-span-4 xl:max-w-none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white ring-1 ring-paper-line">
              <Image
                src={IMAGES.curatedRpi5.src}
                alt={IMAGES.curatedRpi5.alt}
                fill
                sizes="(min-width: 1024px) 36vw, 100vw"
                className="object-contain p-6"
              />
            </div>
          </ImageReveal>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 xl:col-span-8">
            {PI_STATS.map((s) => (
              <BigStat key={s.label} value={s.value} size="md" label={s.label} tone={s.tone} />
            ))}
          </dl>
        </div>
        <p className="mt-8 text-sm text-paper-subtle">
          Our paper, Section VII-B, Table VI and Fig. 12 (Raspberry Pi 5, pure NumPy).
        </p>
        <div className="mt-10">
          <Disclosure title="Pi vs. workstation check" hint="Every number we compared">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    {["Metric", "Life prediction", "Fault diagnosis"].map((h) => (
                      <th
                        key={h}
                        scope="col"
                        className="border-b border-paper-line-strong px-4 py-3 text-left text-sm font-medium text-paper-muted"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {EDGE_BENCHMARKS.map((e) => (
                    <tr key={e.metric}>
                      <th
                        scope="row"
                        className="border-b border-paper-line px-4 py-3 text-left font-medium text-paper-ink"
                      >
                        {e.metric}
                      </th>
                      <td className="num border-b border-paper-line px-4 py-3 text-paper-ink">
                        {e.rul}
                      </td>
                      <td className="num border-b border-paper-line px-4 py-3 text-paper-ink">
                        {e.fault}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Disclosure>
        </div>
      </Chapter>
    </div>
  );
}

/** Horizontal bars: average life error of each system, drawn in when scrolled into view. */
function SystemBars({ rows }: { rows: readonly Samsung25rRow[] }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const sorted = [...rows].sort((a, b) => a.maeEfc - b.maeEfc);
  const max = Math.max(...sorted.map((r) => r.maeEfc));
  return (
    <ul
      ref={ref}
      className="flex flex-col gap-5"
      aria-label="Average life error per system, in EFC"
    >
      {sorted.map((r, idx) => {
        const learned = r.kind === "Learned";
        return (
          <li
            key={r.model}
            className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-4 sm:grid-cols-[12rem_1fr]"
          >
            <span className="text-base text-paper-ink">{SYSTEM_LABELS[r.model] ?? r.model}</span>
            <div className="flex items-center gap-3">
              <motion.span
                className={cn("block h-7 rounded-r-md", learned ? "bg-olive" : "bg-terracotta/70")}
                style={{ width: `${(r.maeEfc / max) * 78}%`, transformOrigin: "left" }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={inView || reduce ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.8, delay: 0.08 * idx, ease: EASE }}
              />
              <span className="num shrink-0 text-base font-semibold text-paper-ink">
                {r.maeEfc.toFixed(1)}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
