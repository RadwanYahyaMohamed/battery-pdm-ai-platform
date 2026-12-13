"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Cpu,
  HeartPulse,
  Layers,
  Lightbulb,
  ShieldAlert,
  Sigma,
  Timer,
} from "lucide-react";
import {
  CROSS_LAB_FINDINGS,
  EDGE_BENCHMARKS,
  HEALTH_TRANSFER,
  OFFLINE_25R_LABEL,
  OFFLINE_NASA_LABEL,
  RUL_DIRECT_NASA,
  RUL_NASA_EOL16,
  SAMSUNG_25R_META,
  SAMSUNG_25R_RESULTS,
  type DirectRow,
  type Samsung25rRow,
} from "@/data/rul-results";
import { ECUI_CASE_STUDY, FAULT_EVALUATION, FAULT_PROGRESSION } from "@/data/fault-plan";
import { RESPONSE_TIME_TARGET_S } from "@/lib/config";
import { fmtSigned } from "@/lib/format";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { PairedBarChart } from "@/components/charts/paired-bar-chart";
import { DivergingBars } from "./diverging-bars";
import { ModelExplorer } from "./model-explorer";

type ModelsTab =
  "all" | "explorer" | "samsung-25r" | "nasa-transfer" | "fault-bench" | "edge-bench";

const MODEL_TABS: { id: ModelsTab; label: string; icon: typeof Sigma }[] = [
  { id: "all", label: "All Benchmarks", icon: Layers },
  { id: "explorer", label: "Interactive Explorer", icon: Activity },
  { id: "samsung-25r", label: "Samsung 25R (RUL)", icon: Sigma },
  { id: "nasa-transfer", label: "NASA SOH & LODO", icon: HeartPulse },
  { id: "fault-bench", label: "Fault v1 → v4", icon: ShieldAlert },
  { id: "edge-bench", label: "Edge Parity & Pi 5", icon: Cpu },
];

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
    cell: (r) => <span className="num text-fg-muted">{r.modelSize}</span>,
  },
  {
    key: "latency",
    header: "Desktop Latency",
    align: "right",
    cell: (r) => <span className="num text-fg-muted">{r.desktopLatencyMs}</span>,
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
  const [activeTab, setActiveTab] = useState<ModelsTab>("all");
  const nasaDirectRows = [...RUL_DIRECT_NASA.rows, RUL_DIRECT_NASA.mean];
  const show = (tab: Exclude<ModelsTab, "all">) => activeTab === "all" || activeTab === tab;

  return (
    <div className="flex flex-col gap-8">
      {/* Sticky Segmented Section Filter Bar */}
      <div className="sticky top-2 z-20 rounded-card border border-line-strong bg-surface/95 p-2 shadow-2 backdrop-blur-md">
        <div
          role="tablist"
          aria-label="Filter benchmark sections"
          className="flex scrollbar-none flex-nowrap gap-1.5 overflow-x-auto sm:flex-wrap"
        >
          {MODEL_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-2 rounded-pill px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:flex-initial sm:text-sm",
                  active
                    ? "bg-ink text-on-ink shadow-1"
                    : "bg-surface-muted/70 text-fg-muted hover:bg-surface-muted hover:text-fg",
                )}
              >
                <Icon aria-hidden className={cn("size-4 shrink-0", active && "text-lime")} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Model Explorer & Live TREND-W Sandbox */}
      {show("explorer") && (
        <section aria-labelledby="interactive-explorer" className="flex flex-col gap-5">
          <TrackHeading
            id="interactive-explorer"
            kicker="Interactive Replay & Sandbox"
            title="Held-Out Cell Explorer & Live TREND-W (735 B) Playground"
          />
          <ModelExplorer />
        </section>
      )}

      {/* Section A: Matched 28-Cell Samsung INR18650-25R Proof */}
      {show("samsung-25r") && (
        <section aria-labelledby="samsung-25r" className="flex flex-col gap-5">
          <TrackHeading
            id="samsung-25r"
            kicker="Track 2 · Matched Cohort"
            title="Samsung INR18650-25R (28-Cell LOCO Proof)"
          />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col justify-between overflow-hidden rounded-card bg-lime p-card text-on-lime shadow-1 lg:col-span-4">
              <div className="flex items-center gap-2">
                <Sigma aria-hidden className="size-5 shrink-0" strokeWidth={1.6} />
                <p className="font-semibold">Best Matched-Cohort Model (ANN)</p>
              </div>
              <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="num text-4xl leading-none font-bold tracking-tight xl:text-5xl">
                  21.91
                </span>
                <span className="num text-sm font-semibold whitespace-nowrap text-on-lime/80 sm:text-base">
                  ± 0.83 EFC
                </span>
              </p>
              <p className="mt-4 text-sm text-on-lime/85">
                5-seed ANN MAE across <strong>1,849 rows</strong> (single-run{" "}
                <strong className="num">23.08 EFC</strong>, 28 held-out Samsung 25R cells, 4 kB
                footprint, 0.016 ms on RPi 5) versus <strong className="num">90.31 EFC</strong>{" "}
                BASE, winning <strong>28/28 cells</strong> (exact Wilcoxon{" "}
                <strong className="num">p = 7.45×10⁻⁹</strong>) and cutting median EOL error{" "}
                <strong className="num">8.16% → 3.68%</strong>.
              </p>
              <p className="mt-5">
                <span className="inline-flex rounded-pill bg-ink px-3.5 py-2 text-xs font-semibold text-on-ink">
                  {OFFLINE_25R_LABEL}
                </span>
              </p>
            </div>

            <Panel
              title="All 6 Evaluated Systems (Same-Lab LOCO)"
              icon={BarChart3}
              badge={<EvidenceBadge kind="offline" label="Jeong 2025 · Dataset 3" />}
              menu={false}
              className="lg:col-span-8"
            >
              <DataTable
                columns={samsungColumns}
                rows={SAMSUNG_25R_RESULTS}
                rowKey={(r) => r.model}
                cardTitle={(r) => <span className="font-semibold">{r.model}</span>}
                caption="Samsung INR18650-25R leave-one-cell-out RUL errors in EFC across 1,849 rows"
              />
              <div className="mt-4 rounded-inner bg-warn-soft p-4">
                <p className="flex items-center gap-2 text-xs font-bold text-warn-text uppercase">
                  <AlertTriangle aria-hidden className="size-4 shrink-0" />
                  Documented Scientific Limits
                </p>
                <ul className="mt-2 flex flex-col gap-1 text-xs leading-relaxed text-fg-muted">
                  {SAMSUNG_25R_META.limits.map((lim) => (
                    <li key={lim}>• {lim}</li>
                  ))}
                </ul>
              </div>
            </Panel>
          </div>
        </section>
      )}

      {/* Section B: Cross-Lab Transfer & NASA PCoE Findings */}
      {show("nasa-transfer") && (
        <section aria-labelledby="nasa-transfer" className="flex flex-col gap-5">
          <TrackHeading
            id="nasa-transfer"
            kicker="Track 2 · SOH & Transfer"
            title="Health Transfers Across Labs; Ageing Pace Does Not"
          />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel
              tone="dark"
              title="NASA EOL 1.6 Ah · Cross-Campaign RUL Breakdown"
              icon={BarChart3}
              badge={<EvidenceBadge kind="offline" label={OFFLINE_NASA_LABEL} tone="dark" />}
              menu={false}
              className="lg:col-span-7"
            >
              <DivergingBars
                rows={RUL_NASA_EOL16.map((r) => ({
                  key: r.cell,
                  label: r.otherCampaign ? `${r.cell}*` : r.cell,
                  mae: r.mae,
                  bias: r.bias,
                }))}
                limit={100}
              />
              <p className="mt-4 text-xs text-on-ink-muted">
                MAE and bias (pred − true) in cycles across 5 LOBO folds. *B0036 comes from a
                separate test campaign (−77.6 cycle bias), proving direct RUL does not transfer
                across campaigns. Deployed TREND-W (735 B, 1.17 ms) cuts NASA LOBO MAE from 46.27 →
                15.76 EFC (−65.9%).
              </p>
            </Panel>

            <Panel
              title="Unseen-Cell SOH Error (NASA LOBO)"
              icon={HeartPulse}
              badge={<EvidenceBadge kind="offline" label={OFFLINE_NASA_LABEL} />}
              menu={false}
              className="lg:col-span-5"
            >
              <p className="-mt-1 mb-4 text-sm text-fg-muted">
                Mean absolute SOH error from relative voltage-timing features (
                {HEALTH_TRANSFER.unit}
                ).
              </p>
              <dl className="grid grid-cols-2 gap-2.5">
                <HealthStat label="Random Forest" value={HEALTH_TRANSFER.similar.rf} highlight />
                <HealthStat label="Linear model" value={HEALTH_TRANSFER.similar.linear} />
              </dl>
              <p className="mt-5 text-xs font-semibold text-fg-muted">
                Unseen campaign cell ({HEALTH_TRANSFER.otherCampaign.cell})
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-2.5">
                <HealthStat label="Random Forest" value={HEALTH_TRANSFER.otherCampaign.rf} />
                <HealthStat label="Linear model" value={HEALTH_TRANSFER.otherCampaign.linear} />
              </dl>
            </Panel>

            <Panel
              title="NASA EOL 1.4 Ah Subset (3 Cells · Early Benchmark)"
              icon={Sigma}
              badge={<EvidenceBadge kind="offline" label={OFFLINE_NASA_LABEL} />}
              menu={false}
              className="lg:col-span-7"
            >
              <DataTable
                columns={nasaColumns}
                rows={nasaDirectRows}
                rowKey={(r) => r.cell}
                cardTitle={(r) => <span className="num">{r.cell}</span>}
                caption="NASA PCoE direct RUL estimation at EOL 1.4 Ah across 3 cells"
              />
            </Panel>

            <Panel
              tone="dark"
              title="NASA Baseline vs. RF MAE (Cycles)"
              icon={BarChart3}
              badge={<EvidenceBadge kind="offline" label="3 Cells · EOL 1.4 Ah" tone="dark" />}
              menu={false}
              className="lg:col-span-5"
            >
              <PairedBarChart
                ariaLabel="NASA PCoE mean absolute error in cycles: trend baseline versus Random Forest"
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
            </Panel>

            <Panel
              title="Engineering Takeaways"
              icon={Lightbulb}
              menu={false}
              className="lg:col-span-12"
            >
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {CROSS_LAB_FINDINGS.map((e) => (
                  <li key={e.title} className="rounded-inner bg-surface-muted p-4">
                    <p className="num text-xs font-semibold text-indigo">{e.metric}</p>
                    <p className="mt-1 font-semibold">{e.title}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{e.text}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </section>
      )}

      {/* Section C: Track 1 Fault Diagnosis Progression (v1 -> v4) */}
      {show("fault-bench") && (
        <section aria-labelledby="fault-bench" className="flex flex-col gap-5">
          <TrackHeading
            id="fault-bench"
            kicker="Track 1 · Fault Identification"
            title="Physics-Residual & CUSUM Progression (v1 → v4)"
          />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel
              title="Four Pre-Registered Rounds (24,988 Held-Out Twins)"
              icon={ShieldAlert}
              badge={
                <EvidenceBadge kind="in-progress" label="64.1% Det / 6.9% FA (Below Target)" />
              }
              menu={false}
              className="lg:col-span-8"
            >
              <p className="-mt-1 mb-4 text-xs text-fg-muted">{FAULT_EVALUATION.cohorts}</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FAULT_PROGRESSION.map((r) => (
                  <div key={r.version} className="rounded-inner bg-surface-muted p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="num rounded-pill bg-ink px-2.5 py-0.5 text-xs font-bold text-lime">
                        {r.version}
                      </span>
                      <EvidenceBadge kind={r.status} />
                    </div>
                    <p className="mt-2 text-sm font-semibold">{r.title}</p>
                    <p className="num mt-0.5 text-xs font-semibold text-indigo">
                      {r.headlineMetric}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{r.outcome}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/fault-diagnosis"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold"
              >
                Inspect Stage-0 rules &amp; Fault pipeline{" "}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </Panel>

            <div className="flex flex-col gap-4 lg:col-span-4">
              <div className="overflow-hidden rounded-card bg-ink-card text-on-ink shadow-2">
                <div className="relative aspect-[16/8] w-full overflow-hidden bg-ink">
                  <Image
                    src={IMAGES.bms.src}
                    alt={IMAGES.bms.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink-card via-ink/35 to-transparent"
                  />
                  <span className="absolute bottom-3 left-4 rounded-pill bg-lime px-3 py-1 text-[11px] font-bold text-on-lime">
                    Offline Emulated Short Study
                  </span>
                </div>
                <div className="p-card">
                  <p className="text-lg font-bold">{ECUI_CASE_STUDY.code} · Cui et al.</p>
                  <p className="num mt-2 text-2xl font-bold text-lime">92.9–98.0% BA</p>
                  <p className="mt-1 text-xs text-on-ink-muted">
                    10–100 Ω emulated soft shorts across 70 NCM cells (credible &lt; 200 Ω).
                  </p>
                  <p className="mt-3 rounded-inner bg-ink-muted p-3 text-xs leading-relaxed text-on-ink/85">
                    {ECUI_CASE_STUDY.caveat}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section D: Numerical Parity & Pending Pi 5 Edge Benchmarks */}
      {show("edge-bench") && (
        <section aria-labelledby="edge-bench" className="flex flex-col gap-5">
          <TrackHeading
            id="edge-bench"
            kicker="Edge Runtime"
            title="MATLAB-to-NumPy Parity & Raspberry Pi 5 Profiling"
          />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel
              title="Edge Verification Matrix"
              icon={Cpu}
              menu={false}
              className="lg:col-span-8"
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[460px] border-separate border-spacing-0 text-sm">
                  <thead>
                    <tr>
                      {["Metric", "Track 2 (SOH / RUL)", "Track 1 (Faults)"].map((h, i, a) => (
                        <th
                          key={h}
                          scope="col"
                          className={cn(
                            "bg-surface-sunken px-4 py-3 text-left text-xs font-medium text-fg-muted",
                            i === 0 && "rounded-l-control",
                            i === a.length - 1 && "rounded-r-control",
                          )}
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
                          className="border-b border-line px-4 py-3 text-left font-medium"
                        >
                          {e.metric}
                        </th>
                        <td className="num border-b border-line px-4 py-3 text-xs">{e.rul}</td>
                        <td className="num border-b border-line px-4 py-3 text-xs">{e.fault}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <div className="relative flex min-w-0 flex-col justify-between gap-5 overflow-hidden rounded-card bg-lime p-card text-on-lime shadow-1 lg:col-span-4">
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Timer aria-hidden className="size-5 shrink-0" strokeWidth={1.6} />
                  <p className="font-semibold">Measured Pi 5 ARM64 Runtime</p>
                </div>
                <div className="relative size-11 shrink-0 overflow-hidden rounded-full border-2 border-ink/20 bg-white">
                  <Image
                    src={IMAGES.curatedRpi5.src}
                    alt={IMAGES.curatedRpi5.alt}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
              </div>
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="num text-4xl leading-none font-bold tracking-tight xl:text-5xl">
                  1.17
                </span>
                <span className="num text-base font-semibold text-on-lime/80 sm:text-lg">
                  ms / discharge
                </span>
              </p>
              <p className="text-sm text-on-lime/80">
                Measured directly on Raspberry Pi 5 (4 GB, ARM64): <strong>TREND-W</strong> (735 B)
                at <strong className="num">1.17 ms/discharge</strong> with{" "}
                <strong className="num">1,387/1,387</strong> exact parity (
                <span className="num">1.14×10⁻¹² EFC</span>), and <strong>Fault-ID v4</strong> at{" "}
                <strong className="num">0.302–0.913 ms/reading</strong> (
                <span className="num">≤ 1.42 MB</span> heap, <span className="num">30.9 ms</span>{" "}
                worst-case alarm+RF) — orders of magnitude below the ≤ {RESPONSE_TIME_TARGET_S} s
                target.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function TrackHeading({ id, kicker, title }: { id: string; kicker: string; title: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-3">
      <span className="rounded-pill bg-fg px-3 py-1 text-xs font-semibold text-surface">
        {kicker}
      </span>
      <h2 id={id} className="text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}

function HealthStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn("rounded-inner p-4", highlight ? "bg-lime text-on-lime" : "bg-surface-muted")}
    >
      <dt className={cn("text-xs", highlight ? "text-on-lime/75" : "text-fg-muted")}>{label}</dt>
      <dd className="mt-1">
        <span className="num text-metric leading-none font-light">{value.toFixed(2)}</span>{" "}
        <span className="text-xs">pp</span>
      </dd>
    </div>
  );
}
