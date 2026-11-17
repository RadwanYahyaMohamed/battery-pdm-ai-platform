"use client";

import {
  Filter,
  GitCommitHorizontal,
  History,
  ListTree,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { faultLabel, type FaultPrediction } from "@/types";
import { getFaultPredictions } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmtDateTime, fmtPercent, fmtTime, PLACEHOLDER } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CANDIDATE_CLASSES,
  FAULT_PIPELINE,
  LABEL_FILTER_NOTE,
  SAFETY_NOTE,
} from "@/data/fault-plan";
import { Panel } from "@/components/dashboard/panel";
import { ScoreOrb } from "@/components/dashboard/score-orb";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { faultMeta } from "./fault-meta";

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
      {/* Pipeline with honest status */}
      <Panel
        title="Fault-diagnosis pipeline"
        icon={GitCommitHorizontal}
        menu={false}
        className="lg:col-span-12"
      >
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FAULT_PIPELINE.map((s) => (
            <li
              key={s.step}
              className={cn(
                "flex flex-col gap-3 rounded-inner p-4",
                s.status === "completed" && "bg-ok-soft",
                s.status === "in-progress" && "bg-warn-soft",
                s.status === "planned" && "border-2 border-dashed border-line-strong",
              )}
            >
              <span className="num grid size-9 place-items-center rounded-full bg-surface text-sm font-bold shadow-1">
                {s.step}
              </span>
              <p className="font-semibold">{s.title}</p>
              <EvidenceBadge kind={s.status} className="mt-auto self-start" />
            </li>
          ))}
        </ol>
      </Panel>

      {/* Candidate classes */}
      <Panel
        title="Candidate classes"
        icon={ListTree}
        menu={false}
        badge={<EvidenceBadge kind="in-progress" label="6 under evaluation · not finalized" />}
        className="lg:col-span-7"
      >
        <div className="flex flex-col gap-5">
          {CANDIDATE_CLASSES.map((g) => (
            <div key={g.group}>
              <p className="mb-2.5 text-xs font-semibold text-fg-muted">{g.group}</p>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {g.classes.map((c) => {
                  const m = faultMeta(c.key);
                  return (
                    <li
                      key={c.key}
                      className="flex flex-col gap-2 rounded-inner border-2 border-dashed border-line-strong p-3.5"
                    >
                      <span
                        className={cn("grid size-10 place-items-center rounded-full", m.circle)}
                      >
                        <m.icon aria-hidden className="size-[18px]" strokeWidth={1.5} />
                      </span>
                      <span className="text-sm font-semibold">{c.label}</span>
                      {c.note && (
                        <span className="self-start rounded-pill bg-surface-muted px-2 py-0.5 text-[11px] font-semibold text-fg-muted">
                          {c.note}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="flex items-start gap-2 text-sm text-fg-muted">
            <Filter aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
            {LABEL_FILTER_NOTE} Dashed outline = candidate, not final.
          </p>
        </div>
      </Panel>

      {/* Safety note */}
      <section
        aria-labelledby="safety"
        className="flex flex-col gap-4 rounded-card bg-ink-card p-card text-on-ink shadow-2 lg:col-span-5"
      >
        <span className="grid size-12 place-items-center rounded-full bg-lime text-on-lime">
          <ShieldCheck aria-hidden className="size-6" strokeWidth={1.5} />
        </span>
        <h2 id="safety" className="text-2xl font-bold tracking-tight">
          Safety first
        </h2>
        <p className="text-base leading-relaxed">{SAFETY_NOTE}</p>
        <p className="mt-auto text-xs text-on-ink-muted">
          Measurement-system faults are injected in software, so the cell is never pushed outside
          its limits to create them.
        </p>
      </section>

      {/* Demo prediction card */}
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
                { label: "Updated", value: fmtTime(latest.timestamp), place: "bottom" },
                { label: "Device", value: latest.deviceId, place: "left" },
              ]}
            />
            <p className="mt-4 text-center text-sm text-fg-muted">{meta?.description}</p>
          </>
        )}
      </Panel>

      <Panel
        title="How this card will work"
        icon={ShieldAlert}
        menu={false}
        className="lg:col-span-5"
      >
        <ul className="flex flex-col gap-3 text-sm">
          {[
            "The classifier is not trained yet, so this card only shows the layout with demo data.",
            "Once trained, the Raspberry Pi 5 will classify each complete data window and upload the class.",
            "Target from the research question: at least 80% accuracy, with a result within 2 seconds.",
          ].map((t) => (
            <li key={t} className="flex gap-3">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-fg" />
              {t}
            </li>
          ))}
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
