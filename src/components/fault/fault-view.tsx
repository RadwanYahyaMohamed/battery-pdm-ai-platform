"use client";

import Image from "next/image";
import {
  AlertTriangle,
  GitCommitHorizontal,
  History,
  ListTree,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { faultLabel, type FaultPrediction } from "@/types";
import { getFaultPredictions } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmtDateTime, fmtPercent, PLACEHOLDER } from "@/lib/format";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import {
  CANDIDATE_CLASSES,
  ECUI_CASE_STUDY,
  FAULT_PIPELINE,
  FAULT_PROGRESSION,
  SAFETY_NOTE,
  STAGE0_RULES,
} from "@/data/fault-plan";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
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

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Architecture Pipeline */}
      <Panel
        title="Track 1 Inference Pipeline (v4 Architecture)"
        icon={GitCommitHorizontal}
        menu={false}
        badge={<EvidenceBadge kind="in-progress" label="Pre-Deployment Research Mode" />}
        className="lg:col-span-12"
      >
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FAULT_PIPELINE.map((s) => (
            <li
              key={s.step}
              className={cn(
                "flex flex-col gap-2.5 rounded-inner p-4",
                s.status === "completed" && "bg-ok-soft",
                s.status === "partially-evidenced" && "bg-lime/35",
                s.status === "in-progress" && "bg-warn-soft",
                s.status === "pending" && "border-2 border-dashed border-line-strong",
              )}
            >
              <span className="num grid size-8 place-items-center rounded-full bg-surface text-xs font-bold shadow-1">
                {s.step}
              </span>
              <p className="text-sm font-semibold">{s.title}</p>
              <p className="text-xs leading-relaxed text-fg-muted">{s.detail}</p>
              <EvidenceBadge kind={s.status} className="mt-auto self-start" />
            </li>
          ))}
        </ol>
      </Panel>

      {/* v1 -> v4 Engineering Progression */}
      <Panel
        title="Benchmark Progression (v1 → v4 Amendment A1)"
        icon={ShieldAlert}
        menu={false}
        badge={<EvidenceBadge kind="offline" label="24,988 Held-Out Twins · Parity ≤ 1.14e-12" />}
        className="lg:col-span-8"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {FAULT_PROGRESSION.map((r) => (
            <article key={r.version} className="flex flex-col rounded-inner bg-surface-muted p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="num rounded-pill bg-ink px-2.5 py-0.5 text-xs font-bold text-lime">
                  {r.version}
                </span>
                <EvidenceBadge kind={r.status} />
              </div>
              <h3 className="mt-2.5 text-sm font-bold">{r.title}</h3>
              <p className="num mt-1 text-xs font-semibold text-indigo">{r.headlineMetric}</p>
              <p className="mt-2 text-xs leading-relaxed text-fg-muted">{r.summary}</p>
              <p className="mt-auto pt-2.5 text-xs font-medium text-fg">{r.outcome}</p>
            </article>
          ))}
        </div>
      </Panel>

      {/* Stage-0 Deterministic Safety Rules + E-CUI Caveat */}
      <div className="flex flex-col gap-5 lg:col-span-4">
        <section
          aria-labelledby="safety"
          className="flex flex-col overflow-hidden rounded-card bg-ink-card text-on-ink shadow-2"
        >
          <div className="relative aspect-[16/8] w-full overflow-hidden bg-ink">
            <Image
              src={IMAGES.oscilloscope.src}
              alt={IMAGES.oscilloscope.alt}
              fill
              sizes="(min-width: 1024px) 30vw, 100vw"
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink-card via-ink/35 to-transparent"
            />
            <span className="absolute bottom-3 left-4 rounded-pill bg-lime px-3 py-1 text-[11px] font-bold text-on-lime">
              1-RC &amp; Thermal Physics Guards
            </span>
          </div>
          <div className="flex flex-col gap-3 p-card">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-lime text-on-lime">
                <ShieldCheck aria-hidden className="size-5" strokeWidth={1.6} />
              </span>
              <h2 id="safety" className="text-lg font-bold tracking-tight">
                Stage-0 Interlock &amp; Safety
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-on-ink-muted">{SAFETY_NOTE}</p>
            <ul className="mt-1 flex flex-col gap-2 text-xs">
              {STAGE0_RULES.map((rule) => (
                <li key={rule.rule} className="rounded-inner bg-ink-muted p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-on-ink">{rule.rule}</span>
                    <span className="num font-bold text-lime">{rule.threshold}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-on-ink-muted">{rule.action}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <article className="rounded-card bg-warn-soft p-5">
          <div className="flex items-center gap-2 text-warn-text">
            <AlertTriangle aria-hidden className="size-4 shrink-0" />
            <span className="text-xs font-bold uppercase">
              Offline Case Study · {ECUI_CASE_STUDY.code}
            </span>
          </div>
          <p className="mt-2 text-sm font-semibold">{ECUI_CASE_STUDY.result}</p>
          <p className="mt-1 text-xs text-fg-muted">{ECUI_CASE_STUDY.source}</p>
          <p className="mt-2 text-xs leading-relaxed text-fg">{ECUI_CASE_STUDY.caveat}</p>
        </article>
      </div>

      {/* Candidate Classes */}
      <Panel
        title="Fault Taxonomy & Software-Injected Twins"
        icon={ListTree}
        menu={false}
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
                      className="flex flex-col gap-2 rounded-inner border border-line-strong bg-surface-muted/50 p-3.5"
                    >
                      <span className={cn("grid size-9 place-items-center rounded-full", m.circle)}>
                        <m.icon aria-hidden className="size-4" strokeWidth={1.6} />
                      </span>
                      <span className="text-sm font-semibold">{c.label}</span>
                      {c.note && (
                        <span className="self-start rounded-pill bg-surface px-2 py-0.5 text-[11px] font-medium text-fg-muted">
                          {c.note}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Panel>

      {/* Live Appwrite Fault Predictions Log (Standby until rig cycles exist) */}
      <Panel
        title="Live Edge Fault Log (Appwrite)"
        icon={History}
        source={source}
        menu={false}
        className="lg:col-span-5"
      >
        {error ? (
          <ErrorNote error={error} onRetry={reload} />
        ) : (
          <DataTable
            columns={columns}
            rows={data}
            loading={loading}
            rowKey={(r) => r.id}
            cardTitle={(r) => <ClassCell value={r.predictedClass} />}
            caption="Live edge fault predictions persisted in Appwrite"
            empty="Awaiting live Raspberry Pi 5 uploads. Per-cell CUSUM thresholds require ≥ 14 clean Samsung 25R rig runs before deployment."
          />
        )}
        <p className="mt-3 text-xs text-fg-muted">
          Confidence shows {PLACEHOLDER} when a rule or classifier omits probability calibration.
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
