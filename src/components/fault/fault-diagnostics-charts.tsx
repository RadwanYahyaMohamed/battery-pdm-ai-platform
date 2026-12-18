"use client";

import { useState } from "react";
import { AlertTriangle, BarChart3, Grid3X3, ShieldCheck, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Label,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CONFUSION_MATRICES,
  ECUI_SWEEP,
  STAGE0_AMENDMENT_A1,
  type ConfusionCohortKey,
} from "@/data/fault-charts";
import { cn } from "@/lib/utils";
import { ChartCard } from "@/components/shared/chapter";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";

/* ── 1. Stage-0 Amendment A1 Impact Chart ────────────────────── */

export function Stage0AmendmentChart({ className }: { className?: string }) {
  return (
    <ChartCard
      title="Stage-0 false alarms on healthy runs, before and after the fix"
      icon={BarChart3}
      menu={false}
      badge={<EvidenceBadge kind="completed" label="v3 Pre-Fix → v4 Amend. A1" />}
      className={className}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 font-medium text-fg-muted">
            <span className="size-2.5 rounded-sm bg-fault" />
            v3 Stage-0 (pre-fix)
          </span>
          <span className="flex items-center gap-1.5 font-medium text-fg">
            <span className="size-2.5 rounded-sm bg-ok" />
            v4 Stage-0 (Amendment A1)
          </span>
        </div>
        <span className="num font-semibold text-ok-text">
          CAT NCR 100% → 0% · ARTS 30Q 53.7% → 5.6%
        </span>
      </div>

      <div className="h-[260px] w-full min-w-0">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={STAGE0_AMENDMENT_A1}
            margin={{ top: 14, right: 16, bottom: 20, left: 6 }}
            barGap={6}
          >
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="cohort"
              tick={{ fill: "var(--chart-axis)", fontSize: 11, fontWeight: 600 }}
              axisLine={{ stroke: "var(--line-strong)" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 105]}
              ticks={[0, 20, 40, 60, 80, 100]}
              tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={46}
              tickFormatter={(v: number) => `${v}%`}
            >
              <Label
                value="Clean-Run Alarm (%)"
                angle={-90}
                position="insideLeft"
                offset={4}
                style={{
                  fill: "var(--fg-muted)",
                  fontSize: 11,
                  fontWeight: 600,
                  textAnchor: "middle",
                }}
              />
            </YAxis>
            <Tooltip
              formatter={(value, name) => [`${Number(value).toFixed(1)}%`, String(name)]}
              contentStyle={{
                borderRadius: "14px",
                border: "1px solid var(--line-strong)",
                backgroundColor: "var(--surface)",
                color: "var(--fg)",
                fontSize: "12px",
                fontFamily: "var(--font-mono)",
              }}
            />
            <Bar
              dataKey="v3PreFix"
              name="v3 Stage-0 (pre-fix)"
              fill="var(--fault)"
              radius={[8, 8, 0, 0]}
              maxBarSize={44}
            />
            <Bar
              dataKey="v4AmendmentA1"
              name="v4 Stage-0 (Amendment A1)"
              fill="var(--ok)"
              radius={[8, 8, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Honest Operating Envelope Summary Strip */}
      <div className="mt-4 rounded-inner border border-line bg-surface-muted/70 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-fg">
            Full-System Operating Envelope vs. Pre-Registered Gate (Det ≥ 80% &amp; FA ≤ 5%)
          </span>
          <span className="num rounded-pill bg-warn-soft px-2.5 py-0.5 text-[11px] font-bold text-warn-text">
            All Cohorts: SUCCESS = false
          </span>
        </div>
        <dl className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {STAGE0_AMENDMENT_A1.map((row) => (
            <div
              key={row.cohort}
              className="flex items-center justify-between rounded-control bg-surface px-3 py-2 text-xs shadow-1"
            >
              <div>
                <dt className="font-semibold text-fg">{row.cohort}</dt>
                <dd className="text-[11px] text-fg-muted">{row.classes}</dd>
              </div>
              <div className="num text-right">
                <span className="block font-bold text-fg">Det {row.detRate.toFixed(1)}%</span>
                <span className="block text-[11px] font-semibold text-warn-text">
                  FA {row.fullSysFa.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </ChartCard>
  );
}

/* ── 2. Interactive Isolation Confusion Matrices ─────────────── */

export function ConfusionMatrixExplorer({ className }: { className?: string }) {
  const [cohort, setCohort] = useState<ConfusionCohortKey>("sam25r");
  const [hovered, setHovered] = useState<{
    trueLabel: string;
    predLabel: string;
    count: number;
    pct: number;
  } | null>(null);

  const data = CONFUSION_MATRICES[cohort];

  return (
    <ChartCard
      title="True fault vs. what the model called it"
      icon={Grid3X3}
      menu={false}
      badge={<EvidenceBadge kind="offline" label={data.baSummary} />}
      action={
        <div
          role="tablist"
          aria-label="Select confusion matrix cohort"
          className="flex max-w-full flex-wrap rounded-2xl border border-paper-line bg-paper-alt p-1 sm:inline-flex sm:rounded-pill"
        >
          {(["sam25r", "arts30q"] as const).map((k) => {
            const active = cohort === k;
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCohort(k);
                  setHovered(null);
                }}
                className={cn(
                  "min-h-10 rounded-pill px-3.5 py-2 text-xs font-semibold transition-colors sm:min-h-8 sm:px-3 sm:py-1",
                  active
                    ? "bg-charcoal text-on-charcoal shadow-1"
                    : "text-paper-muted hover:text-paper-ink",
                )}
              >
                {CONFUSION_MATRICES[k].shortLabel}
              </button>
            );
          })}
        </div>
      }
      className={className}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fg-muted">
        <span className="font-medium text-fg">{data.label}</span>
        <span className="num">
          {hovered
            ? `True ${hovered.trueLabel} → Pred ${hovered.predLabel}: ${hovered.pct.toFixed(1)}% (${hovered.count.toLocaleString()})`
            : "Hover any cell to inspect exact count & recall"}
        </span>
      </div>

      {/* Heatmap Matrix Grid */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[340px] border-separate border-spacing-1.5 text-center">
          <thead>
            <tr>
              <th className="w-24 rounded-control bg-paper-alt px-2.5 py-2 text-left text-[11px] font-semibold text-paper-muted">
                True \ Pred
              </th>
              {data.cols.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="num rounded-control bg-paper-alt px-3 py-2 text-xs font-bold text-paper-ink"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rIdx) => (
              <tr key={row.label}>
                <th
                  scope="row"
                  className="rounded-control bg-paper px-2.5 py-3 text-left text-xs font-bold text-paper-ink"
                >
                  <span className="num">{row.label}</span>
                  <span className="num block text-[10px] font-normal text-fg-muted">
                    n = {row.total.toLocaleString()}
                  </span>
                </th>
                {row.counts.map((cnt, cIdx) => {
                  const pct = row.total > 0 ? (100 * cnt) / row.total : 0;
                  const isDiag = rIdx === cIdx;
                  const isCouplingHighlight =
                    data.highlightCell?.row === rIdx && data.highlightCell?.col === cIdx;
                  const alpha = Math.max(0.06, Math.min(0.92, pct / 100));

                  return (
                    <td
                      key={`${row.label}-${data.cols[cIdx]}`}
                      onMouseEnter={() =>
                        setHovered({
                          trueLabel: row.label,
                          predLabel: data.cols[cIdx],
                          count: cnt,
                          pct,
                        })
                      }
                      onMouseLeave={() => setHovered(null)}
                      style={
                        isDiag
                          ? {
                              backgroundColor: `color-mix(in srgb, var(--olive) ${Math.round(Math.max(0.2, alpha) * 100)}%, transparent)`,
                            }
                          : isCouplingHighlight
                            ? {
                                backgroundColor:
                                  "color-mix(in srgb, var(--terracotta) 22%, transparent)",
                              }
                            : { backgroundColor: `rgb(20 20 20 / ${Math.min(0.14, alpha * 0.5)})` }
                      }
                      className={cn(
                        "num rounded-inner px-3 py-3 transition-transform hover:scale-[1.02]",
                        isDiag && pct >= 50 ? "text-white" : "text-fg",
                        isCouplingHighlight && "ring-2 ring-warn ring-offset-1 ring-offset-surface",
                      )}
                    >
                      <span className="block text-sm font-bold">{pct.toFixed(1)}%</span>
                      <span
                        className={cn(
                          "block text-[11px]",
                          isDiag && pct >= 50 ? "text-white/80" : "text-fg-muted",
                        )}
                      >
                        ({cnt.toLocaleString()})
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Coupling & Operating Gate Callouts */}
      {data.highlightCell && (
        <div className="mt-4 flex items-start gap-2.5 rounded-inner bg-warn-soft p-3.5 text-xs">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-warn-text" />
          <div>
            <p className="font-bold text-warn-text">
              Highlighted Off-Diagonal: I → T Coupling (116 / 278 Stage-1 I Events)
            </p>
            <p className="mt-1 leading-relaxed text-fg">{data.highlightCell.note}</p>
          </div>
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-fg-muted">{data.explanation}</p>
    </ChartCard>
  );
}

/* ── 3. E-CUI Emulated Soft-Short Credibility Sweep (10–1,000 Ω) */

type EcuiModelKey = "rf" | "ann" | "svm";

const ECUI_SERIES: {
  key: EcuiModelKey;
  label: string;
  color: string;
  dash?: string;
}[] = [
  { key: "rf", label: "RF (Deployed)", color: "var(--olive)" },
  { key: "ann", label: "ANN", color: "var(--paper-ink)" },
  { key: "svm", label: "SVM", color: "var(--terracotta)", dash: "5 4" },
];

export function EcuiCredibilityChart({ className }: { className?: string }) {
  const [visible, setVisible] = useState<Record<EcuiModelKey, boolean>>({
    rf: true,
    ann: true,
    svm: true,
  });

  function toggleModel(key: EcuiModelKey) {
    setVisible((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.rf && !next.ann && !next.svm) return prev;
      return next;
    });
  }

  return (
    <ChartCard
      title="Soft-short accuracy, from 10 to 1,000 Ω"
      icon={TrendingUp}
      menu={false}
      badge={<EvidenceBadge kind="offline" label="70 NCM Cells · Cui et al. (2023)" />}
      action={
        <div className="flex flex-wrap items-center gap-1.5">
          {ECUI_SERIES.map((s) => {
            const on = visible[s.key];
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleModel(s.key)}
                className={cn(
                  "inline-flex min-h-10 items-center gap-1.5 rounded-pill border px-3 py-2 text-xs font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1",
                  on
                    ? "border-line-strong bg-surface text-fg shadow-1"
                    : "border-transparent bg-surface-muted text-fg-muted opacity-60",
                )}
              >
                <span
                  aria-hidden
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.label}
              </button>
            );
          })}
        </div>
      }
      className={className}
    >
      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-ok-soft px-3 py-1 font-semibold text-ok-text">
          <ShieldCheck aria-hidden className="size-3.5" />
          Credible Regime (10–200 Ω) · RF 92.9–98.0% at 10–100 Ω
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-warn-soft px-3 py-1 font-semibold text-warn-text">
          <AlertTriangle aria-hidden className="size-3.5" />
          Wrong-Sign CE Flip Artifact (≥ 400 Ω)
        </span>
      </div>

      <div className="h-[300px] w-full min-w-0">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={ECUI_SWEEP} margin={{ top: 14, right: 20, bottom: 26, left: 8 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
            <ReferenceArea x1={10} x2={200} fill="var(--olive)" fillOpacity={0.08} />
            <ReferenceArea x1={400} x2={1000} fill="var(--terracotta)" fillOpacity={0.1} />
            <ReferenceLine
              x={200}
              stroke="var(--olive)"
              strokeDasharray="5 4"
              strokeWidth={1.5}
              label={{
                value: "200 Ω Bound",
                position: "insideTopRight",
                fill: "var(--ok-text)",
                fontSize: 10,
                fontWeight: 700,
              }}
            />
            <ReferenceLine
              x={400}
              stroke="var(--terracotta)"
              strokeDasharray="3 3"
              strokeWidth={1.5}
              label={{
                value: "≥ 400 Ω CE Flip",
                position: "insideTopLeft",
                fill: "var(--warn-text)",
                fontSize: 10,
                fontWeight: 700,
              }}
            />
            <XAxis
              dataKey="ohm"
              type="number"
              scale="log"
              domain={[9, 1100]}
              ticks={[10, 20, 50, 100, 200, 400, 1000]}
              tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              axisLine={{ stroke: "var(--line-strong)" }}
              tickLine={false}
              tickFormatter={(v: number) => `${v} Ω`}
            >
              <Label
                value="Emulated Parallel Short Resistance R_short (Ω, Log Scale)"
                position="insideBottom"
                offset={-16}
                style={{ fill: "var(--fg-muted)", fontSize: 11, fontWeight: 600 }}
              />
            </XAxis>
            <YAxis
              domain={[55, 102]}
              ticks={[60, 70, 80, 90, 100]}
              tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={48}
              tickFormatter={(v: number) => `${v}%`}
            >
              <Label
                value="Balanced Accuracy (%)"
                angle={-90}
                position="insideLeft"
                offset={4}
                style={{
                  fill: "var(--fg-muted)",
                  fontSize: 11,
                  fontWeight: 600,
                  textAnchor: "middle",
                }}
              />
            </YAxis>
            <Tooltip
              labelFormatter={(ohm) => {
                const n = Number(ohm);
                const tag =
                  n <= 200
                    ? "Credible Physical Regime"
                    : n >= 400
                      ? "Wrong-Sign CE Flip Artifact"
                      : "Boundary Transition";
                return `R_short = ${n} Ω · ${tag}`;
              }}
              formatter={(value, name) => [`${Number(value).toFixed(2)}%`, String(name)]}
              contentStyle={{
                borderRadius: "14px",
                border: "1px solid var(--line-strong)",
                backgroundColor: "var(--surface)",
                color: "var(--fg)",
                fontSize: "12px",
                fontFamily: "var(--font-mono)",
              }}
            />
            {ECUI_SERIES.map(
              (s) =>
                visible[s.key] && (
                  <Line
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    strokeWidth={s.key === "rf" ? 2.5 : 2}
                    strokeDasharray={s.dash}
                    dot={{ r: 3.5, fill: s.color, stroke: "var(--surface)", strokeWidth: 1.25 }}
                    activeDot={{ r: 5.5 }}
                  />
                ),
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-fg-muted">
        RF (Deployed) reaches <strong className="num text-fg">92.9–98.0%</strong> balanced accuracy
        across <span className="num">10–100 Ω</span> (<span className="num">88.8%</span> at{" "}
        <span className="num">200 Ω</span>). Physical credibility is strictly bounded below{" "}
        <span className="num font-semibold text-fg">200 Ω</span>; apparent separability at{" "}
        <span className="num font-semibold text-warn-text">≥ 400 Ω</span> is a post-hoc audited
        wrong-sign Coulombic-efficiency artifact, never claimed as a physical soft-short detector.
      </p>
    </ChartCard>
  );
}
