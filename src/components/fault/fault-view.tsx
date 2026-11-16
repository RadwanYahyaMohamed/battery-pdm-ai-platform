"use client";

import { History, ListTree, ShieldAlert } from "lucide-react";
import {
  FAULT_LABELS,
  MODEL_LABELS,
  faultLabel,
  type FaultClass,
  type FaultPrediction,
} from "@/types";
import { getFaultPredictions } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmtDateTime, fmtPercent, fmtTime, PLACEHOLDER } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/dashboard/panel";
import { ScoreOrb } from "@/components/dashboard/score-orb";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { Skeleton } from "@/components/ui/skeleton";
import { FAULT_META, faultMeta } from "./fault-meta";

const fetchHistory = () => getFaultPredictions(20);

const columns: Column<FaultPrediction>[] = [
  {
    key: "time",
    header: "Time",
    cell: (r) => <span className="num text-fg-muted">{fmtDateTime(r.timestamp)}</span>,
  },
  {
    key: "class",
    header: "Predicted class",
    hideOnCard: true,
    cell: (r) => <ClassCell value={r.predictedClass} />,
  },
  {
    key: "confidence",
    header: "Confidence",
    align: "right",
    cell: (r) => <span className="num">{fmtPercent(r.confidence)}</span>,
  },
  {
    key: "model",
    header: "Model",
    cell: (r) => <span title={MODEL_LABELS[r.modelName]}>{r.modelName}</span>,
  },
  {
    key: "device",
    header: "Device",
    cell: (r) => <span className="num text-fg-muted">{r.deviceId}</span>,
  },
];

export function FaultView() {
  const { data, source, loading, error, reload } = useService(fetchHistory);
  const latest = data?.[0];
  const meta = latest ? faultMeta(latest.predictedClass) : undefined;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <Panel
        title="Current prediction"
        icon={ShieldAlert}
        source={source}
        className="lg:col-span-7"
      >
        {error ? (
          <ErrorNote error={error} onRetry={reload} />
        ) : loading ? (
          <Skeleton className="mx-auto aspect-square w-full max-w-[400px] rounded-full" />
        ) : !latest ? (
          <div className="grid flex-1 place-items-center py-16 text-center">
            <div>
              <ShieldAlert
                aria-hidden
                className="mx-auto size-8 text-fg-subtle"
                strokeWidth={1.5}
              />
              <p className="mt-3 font-semibold">No predictions yet</p>
              <p className="mt-1 text-sm text-fg-muted">
                The first fault prediction appears here when the edge device uploads it.
              </p>
            </div>
          </div>
        ) : (
          <>
            <ScoreOrb
              value={faultLabel(latest.predictedClass)}
              caption="Predicted fault class"
              tone={meta?.tone === "ok" ? "ok" : meta?.tone === "fault" ? "fault" : "warn"}
              chips={[
                { label: "Confidence", value: fmtPercent(latest.confidence), place: "top" },
                { label: "Model", value: latest.modelName, place: "right" },
                { label: "Updated", value: fmtTime(latest.timestamp), place: "bottom" },
                { label: "Device", value: latest.deviceId, place: "left" },
              ]}
            />
            <p className="mt-4 text-center text-sm text-fg-muted">{meta?.description}</p>
          </>
        )}
      </Panel>

      <Panel title="Fault classes" icon={ListTree} className="lg:col-span-5" menu={false}>
        <p className="-mt-2 mb-4 text-sm text-fg-muted">
          Classes the classifier distinguishes (RF, SVM and ANN are compared). Final labels follow
          the training dataset.
        </p>
        <ul className="flex flex-col gap-2.5">
          {(Object.keys(FAULT_META) as FaultClass[]).map((c) => {
            const m = FAULT_META[c];
            const active = latest?.predictedClass === c;
            return (
              <li
                key={c}
                className={cn(
                  "flex items-center gap-3 rounded-pill p-1.5 pr-3 transition-colors",
                  active ? "bg-surface-muted ring-2 ring-fg/10" : "bg-surface-muted/60",
                )}
              >
                <span
                  className={cn("grid size-11 shrink-0 place-items-center rounded-full", m.circle)}
                >
                  <m.icon aria-hidden className="size-5" strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{FAULT_LABELS[c]}</span>
                  <span className="block truncate text-xs text-fg-muted">{m.description}</span>
                </span>
                {active && <StatusPill tone="lime">Current</StatusPill>}
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel title="Prediction history" icon={History} source={source} className="lg:col-span-12">
        {error ? (
          <ErrorNote error={error} onRetry={reload} />
        ) : (
          <DataTable
            columns={columns}
            rows={data}
            loading={loading}
            rowKey={(r) => r.id}
            cardTitle={(r) => <ClassCell value={r.predictedClass} />}
            caption="Past fault predictions"
          />
        )}
        <p className="mt-4 text-xs text-fg-muted">
          Confidence shows {PLACEHOLDER} until a trained classifier reports it.
          {source === "mock" && " Demo rows only illustrate the layout."}
        </p>
      </Panel>
    </div>
  );
}

function ClassCell({ value }: { value: string }) {
  const m = faultMeta(value);
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", m.circle)}>
        <m.icon aria-hidden className="size-3.5" strokeWidth={1.75} />
      </span>
      <StatusPill tone={m.tone}>{faultLabel(value)}</StatusPill>
    </span>
  );
}
