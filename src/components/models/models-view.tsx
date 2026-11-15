"use client";

import { useState } from "react";
import { BadgeCheck, Gauge, Grid3x3, ListChecks, Sigma, Timer, Trophy } from "lucide-react";
import {
  FAULT_LABELS,
  MODEL_LABELS,
  type FaultClass,
  type FaultModelMetrics,
  type ModelName,
  type RulModelMetrics,
} from "@/types";
import { getFaultModelMetrics, getRulModelMetrics } from "@/lib/services";
import { ACCURACY_REQUIREMENT } from "@/lib/config";
import { useService } from "@/hooks/use-service";
import { fmt, fmtPercent, PLACEHOLDER } from "@/lib/format";
import { Panel } from "@/components/dashboard/panel";
import { PillTabs } from "@/components/dashboard/pill-tabs";
import { StatusPill } from "@/components/dashboard/status-pill";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { ErrorNote } from "@/components/dashboard/error-note";
import { HatchedBarChart } from "@/components/charts/hatched-bar-chart";
import { DotMatrix } from "@/components/charts/dot-matrix";
import { ProgressList } from "@/components/charts/progress-list";
import { ThresholdBars } from "./threshold-bars";

const REQ = ACCURACY_REQUIREMENT;
const MODELS: ModelName[] = ["RF", "SVM", "ANN"];
const CLASSES = Object.keys(FAULT_LABELS) as FaultClass[];
/** Short column codes so the 6×6 matrix fits narrow cards. */
const CLASS_CODES: Record<FaultClass, string> = {
  normal: "N",
  overheating: "OH",
  overcharge: "OC",
  over_discharge: "OD",
  internal_short: "IS",
  sensor_fault: "SF",
};

function bestBy<T extends { model: ModelName }>(
  rows: T[] | undefined,
  pick: (r: T) => number | null,
  higher = true,
) {
  const scored = (rows ?? []).filter((r) => pick(r) !== null);
  if (!scored.length) return null;
  return scored.reduce((a, b) => (pick(b)! > pick(a)! === higher ? b : a)).model;
}

function RequirementPill({ value }: { value: number | null }) {
  if (value === null) return <StatusPill tone="neutral">Pending evidence</StatusPill>;
  return value >= REQ ? (
    <StatusPill tone="ok">Meets ≥ {REQ * 100}%</StatusPill>
  ) : (
    <StatusPill tone="warn">Below {REQ * 100}%</StatusPill>
  );
}

const faultColumns: Column<FaultModelMetrics>[] = [
  { key: "model", header: "Model", hideOnCard: true, cell: (r) => <ModelCell model={r.model} /> },
  {
    key: "acc",
    header: "Accuracy",
    align: "right",
    cell: (r) => <span className="num">{fmtPercent(r.accuracy)}</span>,
  },
  {
    key: "prec",
    header: "Precision",
    align: "right",
    cell: (r) => <span className="num">{fmtPercent(r.precision)}</span>,
  },
  {
    key: "rec",
    header: "Recall",
    align: "right",
    cell: (r) => <span className="num">{fmtPercent(r.recall)}</span>,
  },
  {
    key: "f1",
    header: "F1-score",
    align: "right",
    cell: (r) => <span className="num">{fmtPercent(r.f1)}</span>,
  },
  { key: "req", header: "80 % requirement", cell: (r) => <RequirementPill value={r.accuracy} /> },
];

const rulColumns: Column<RulModelMetrics>[] = [
  { key: "model", header: "Model", hideOnCard: true, cell: (r) => <ModelCell model={r.model} /> },
  {
    key: "mae",
    header: "MAE (cycles)",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.mae, 2)}</span>,
  },
  {
    key: "rmse",
    header: "RMSE (cycles)",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.rmse, 2)}</span>,
  },
  {
    key: "r2",
    header: "R²",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.r2, 3)}</span>,
  },
];

export function ModelsView() {
  const fault = useService(getFaultModelMetrics);
  const rul = useService(getRulModelMetrics);
  const [cmModel, setCmModel] = useState<ModelName>("RF");

  const bestFault = bestBy(fault.data, (r) => r.accuracy);
  const bestRul = bestBy(rul.data, (r) => r.rmse, false);
  const measured = (fault.data ?? []).filter((m) => m.accuracy !== null);
  const passing = measured.filter((m) => (m.accuracy ?? 0) >= REQ).length;
  const cm = fault.data?.find((m) => m.model === cmModel)?.confusionMatrix ?? null;

  return (
    <div className="flex flex-col gap-10">
      {/* Requirement summary */}
      <section aria-labelledby="req-title" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-card bg-lime p-card text-on-lime shadow-1 lg:col-span-4">
          <div className="flex items-center gap-2">
            <BadgeCheck aria-hidden className="size-5" strokeWidth={1.5} />
            <h2 id="req-title" className="font-semibold">
              Accuracy requirement
            </h2>
          </div>
          <p className="mt-6 flex items-baseline gap-2">
            <span className="text-hero-metric leading-[0.85] font-extralight tracking-tighter">
              ≥{REQ * 100}
            </span>
            <span className="text-xl">%</span>
          </p>
          <p className="mt-4 max-w-xs text-sm text-on-lime/80">
            Official capstone criterion: every AI model must show at least {REQ * 100}% accuracy
            with evidence on exhibition day.
          </p>
          <p className="mt-5 inline-flex rounded-pill bg-ink px-3.5 py-2 text-sm font-semibold text-on-ink">
            {measured.length
              ? `${passing} of ${measured.length} measured models pass`
              : "Evidence pending: no models evaluated yet"}
          </p>
        </div>
        <Panel
          title="Fault models vs. requirement"
          icon={Gauge}
          source={fault.source}
          className="lg:col-span-8"
        >
          {fault.error ? (
            <ErrorNote error={fault.error} onRetry={fault.reload} />
          ) : (
            <ThresholdBars
              threshold={REQ}
              thresholdLabel={`${REQ * 100}% minimum`}
              items={MODELS.map((m) => ({
                key: m,
                label: m,
                value: fault.data?.find((x) => x.model === m)?.accuracy ?? null,
              }))}
            />
          )}
          <p className="mt-5 text-xs text-fg-muted">
            Accuracy on the held-out test set. Values show {PLACEHOLDER} until models are trained
            and evaluated; nothing here is estimated.
          </p>
        </Panel>
      </section>

      {/* Track 1 */}
      <section aria-labelledby="t1" className="flex flex-col gap-5">
        <TrackHeading id="t1" kicker="Track 1" title="Fault classification" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Panel
            tone="dark"
            title="Accuracy & F1 by model"
            icon={Trophy}
            source={fault.source}
            className="lg:col-span-7"
          >
            <HatchedBarChart
              ariaLabel="Accuracy and F1-score per fault classification model"
              bars={MODELS.map((m) => {
                const r = fault.data?.find((x) => x.model === m);
                return { key: m, label: m, primary: r?.accuracy ?? null, secondary: r?.f1 ?? null };
              })}
              max={1}
              highlightKey={bestFault}
              threshold={{ value: REQ, label: `${REQ * 100}% required` }}
              format={(v) => `${(v * 100).toFixed(1)}%`}
              primaryLabel="accuracy"
              secondaryLabel="F1-score"
              height={240}
            />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-ink-muted">
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-lime" /> Accuracy (best model)
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-lavender" /> F1-score (best
                model)
              </span>
              <span>Hatched = other models, or not measured yet</span>
            </div>
          </Panel>

          <Panel
            title="Confusion matrix"
            icon={Grid3x3}
            source={fault.source}
            className="lg:col-span-5"
            action={
              <PillTabs
                tabs={MODELS.map((m) => ({ value: m, label: m }))}
                value={cmModel}
                onChange={setCmModel}
                label="Model for the confusion matrix"
              />
            }
          >
            <DotMatrix
              ariaLabel={`Confusion matrix for ${MODEL_LABELS[cmModel]} (rows: actual, columns: predicted)`}
              values={cm ?? CLASSES.map(() => CLASSES.map(() => null))}
              rowLabels={CLASSES.map((c) => FAULT_LABELS[c])}
              colLabels={CLASSES.map((c) => CLASS_CODES[c])}
            />
            <p className="mt-3 text-xs text-fg-muted">
              Rows: actual class · Columns: predicted class (
              {CLASSES.map((c) => `${CLASS_CODES[c]} = ${FAULT_LABELS[c]}`).join(", ")}).{" "}
              {cm ? "" : "Empty until the test-set predictions are exported."}
            </p>
          </Panel>

          <Panel
            title="Classification metrics"
            icon={ListChecks}
            source={fault.source}
            className="lg:col-span-12"
          >
            {fault.error ? (
              <ErrorNote error={fault.error} onRetry={fault.reload} />
            ) : (
              <DataTable
                columns={faultColumns}
                rows={fault.data}
                loading={fault.loading}
                rowKey={(r) => r.model}
                cardTitle={(r) => <ModelCell model={r.model} />}
                caption="Fault classification metrics per model"
              />
            )}
          </Panel>
        </div>
      </section>

      {/* Track 2 */}
      <section aria-labelledby="t2" className="flex flex-col gap-5">
        <TrackHeading id="t2" kicker="Track 2" title="RUL regression" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Panel
            title="Regression metrics"
            icon={Sigma}
            source={rul.source}
            className="lg:col-span-7"
          >
            {rul.error ? (
              <ErrorNote error={rul.error} onRetry={rul.reload} />
            ) : (
              <DataTable
                columns={rulColumns}
                rows={rul.data}
                loading={rul.loading}
                rowKey={(r) => r.model}
                cardTitle={(r) => <ModelCell model={r.model} />}
                caption="RUL regression metrics per model"
              />
            )}
            <p className="mt-4 text-xs text-fg-muted">
              Lower MAE/RMSE is better; R² closer to 1 is better.{" "}
              {bestRul
                ? `Best by RMSE: ${MODEL_LABELS[bestRul]}.`
                : "Best model is highlighted once measured."}
            </p>
          </Panel>
          <Panel
            title="Goodness of fit (R²)"
            icon={Trophy}
            source={rul.source}
            className="lg:col-span-5"
          >
            <ProgressList
              items={MODELS.map((m) => {
                const r2 = rul.data?.find((x) => x.model === m)?.r2 ?? null;
                return {
                  key: m,
                  label: MODEL_LABELS[m],
                  value: r2 === null ? null : Math.max(0, r2),
                  display: fmt(r2, 3),
                  color: bestRul === m ? ("lime" as const) : ("indigo" as const),
                };
              })}
            />
          </Panel>
        </div>
      </section>

      {/* Response time */}
      <section aria-labelledby="t3" className="flex flex-col gap-5">
        <TrackHeading id="t3" kicker="Design requirement" title="Response time" />
        <Panel title="Inference latency on Raspberry Pi 5" icon={Timer} source={fault.source}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MODELS.map((m) => (
              <LatencyCell
                key={m}
                label={`${m} · fault + RUL`}
                fault={fault.data?.find((x) => x.model === m)?.latencyMs ?? null}
                rul={rul.data?.find((x) => x.model === m)?.latencyMs ?? null}
              />
            ))}
            <div className="rounded-inner bg-ink-card p-4 text-on-ink">
              <p className="text-xs text-on-ink-muted">End-to-end (sensor → dashboard)</p>
              <p className="mt-2 flex items-baseline gap-1.5">
                <span className="num text-metric leading-none font-light">{PLACEHOLDER}</span>
                <span className="text-sm text-on-ink-muted">ms</span>
              </p>
              <p className="mt-2 text-xs text-on-ink-muted">Target: TBD</p>
            </div>
          </div>
        </Panel>
      </section>
    </div>
  );
}

function TrackHeading({ id, kicker, title }: { id: string; kicker: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="rounded-pill bg-fg px-3 py-1 text-xs font-semibold text-surface">
        {kicker}
      </span>
      <h2 id={id} className="text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}

function ModelCell({ model }: { model: ModelName }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-bold">
        {model}
      </span>
      <span className="font-medium">{MODEL_LABELS[model]}</span>
    </span>
  );
}

function LatencyCell({
  label,
  fault,
  rul,
}: {
  label: string;
  fault: number | null;
  rul: number | null;
}) {
  return (
    <div className="rounded-inner bg-surface-muted p-4">
      <p className="text-xs text-fg-muted">{label}</p>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="num text-metric leading-none font-light">{fmt(fault, 1)}</span>
        <span className="text-sm text-fg-muted">ms</span>
        <span className="num ml-auto text-sm text-fg-muted">/ {fmt(rul, 1)} ms</span>
      </p>
      <p className="mt-2 text-xs text-fg-muted">Fault / RUL inference</p>
    </div>
  );
}
