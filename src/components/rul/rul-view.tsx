"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gauge, History, Hourglass, ShieldAlert, TrendingDown } from "lucide-react";
import { type EdgeRulRecord, type EdgeSourceLabel } from "@/types";
import { getCapacityFade, getEdgeRulRecords } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmt, fmtDateTime } from "@/lib/format";
import { IMAGES } from "@/lib/images";
import {
  OFFLINE_25R_LABEL,
  REFUSAL_CODES,
  RISK_LEVELS,
  SAMSUNG_25R_META,
} from "@/data/rul-results";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill, type PillTone } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { MathFormula } from "@/components/shared/math-formula";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartLegend, SplineChart, paddedDomain } from "@/components/charts/spline-chart";

const fetchEdgeRecords = () => getEdgeRulRecords(20);

const SOURCE_TONE: Record<EdgeSourceLabel, PillTone> = {
  RIG: "ok",
  REPLAY: "info",
  DEMO: "warn",
  SYNTHETIC: "warn",
};

function riskTone(risk: string): PillTone {
  if (risk === "OK") return "ok";
  if (risk === "WATCH") return "warn";
  if (risk === "REPLACE-SOON") return "fault";
  return "neutral";
}

const columns: Column<EdgeRulRecord>[] = [
  {
    key: "source",
    header: "Source",
    cell: (r) => <StatusPill tone={SOURCE_TONE[r.sourceLabel]}>{r.sourceLabel}</StatusPill>,
  },
  {
    key: "cell",
    header: "Cell / Cycle",
    cell: (r) => (
      <div>
        <span className="num font-semibold">{r.cellId}</span>
        <p className="num text-[11px] text-fg-muted">
          #{r.dischargeNo} · {r.efc.toFixed(1)} EFC
        </p>
      </div>
    ),
  },
  {
    key: "health",
    header: "Health h",
    align: "right",
    cell: (r) => (
      <span className="num font-semibold">
        {r.sohMeasured !== null ? `${(r.sohMeasured * 100).toFixed(1)}%` : "—"}
      </span>
    ),
  },
  {
    key: "risk",
    header: "Risk",
    cell: (r) => <StatusPill tone={riskTone(r.risk)}>{r.risk}</StatusPill>,
  },
  {
    key: "rul",
    header: "RUL (EFC) / Status",
    cell: (r) =>
      r.status === "OK" && r.rulEfc !== null ? (
        <div>
          <span className="num font-semibold">
            {r.rulIsLowerLimit ? "≥ " : ""}
            {fmt(r.rulEfc, 1)} EFC
          </span>
          {r.rulLoEfc !== null && r.rulHiEfc !== null && (
            <p className="num text-[11px] text-fg-muted">
              5–95% line-fit: {fmt(r.rulLoEfc, 1)}–{fmt(r.rulHiEfc, 1)} EFC
            </p>
          )}
        </div>
      ) : (
        <div>
          <StatusPill tone="info">REFUSAL: {r.status}</StatusPill>
          <p className="mt-1 max-w-xs text-[11px] text-fg-muted">{r.reason}</p>
        </div>
      ),
  },
  {
    key: "model",
    header: "Model & Pi Latency",
    hideOnCard: true,
    cell: (r) => (
      <div>
        <span className="num font-medium">
          {r.modelName} · {r.modelVersion || "frozen"}
        </span>
        <p className="num text-[11px] text-fg-muted">
          {r.piLatencyMs !== null ? `${r.piLatencyMs.toFixed(2)} ms` : "—"}
        </p>
      </div>
    ),
  },
  {
    key: "time",
    header: "Time",
    hideOnCard: true,
    cell: (r) => <span className="num text-fg-muted">{fmtDateTime(r.timestamp)}</span>,
  },
];

export function RulView() {
  const estimates = useService(fetchEdgeRecords);
  const fade = useService(getCapacityFade);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Architecture Summary Cards + Cell Visual */}
      <Panel
        title="Deployed Edge Strategy & Matched-Cohort Evidence"
        icon={Hourglass}
        menu={false}
        badge={<EvidenceBadge kind="offline" label={OFFLINE_25R_LABEL} />}
        className="lg:col-span-12"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <figure className="relative aspect-[16/10] overflow-hidden rounded-inner bg-ink md:aspect-auto md:min-h-[150px]">
            <Image
              src={IMAGES.curatedSamsung25r.src}
              alt={IMAGES.curatedSamsung25r.alt}
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 46vw, 100vw"
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
            />
            <figcaption className="absolute right-3 bottom-3 left-3 text-xs font-semibold text-on-ink">
              Samsung INR18650-25R · 28-Cell LOCO Cohort
            </figcaption>
          </figure>
          <div className="min-w-0 overflow-hidden rounded-inner bg-lime p-4 text-on-lime">
            <p className="text-xs font-semibold text-on-lime/75">Deployed Edge RUL Forecaster</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
              <span className="num text-2xl font-bold">TREND-W</span>
              <span className="num text-sm font-semibold text-on-lime/80">(735 B)</span>
            </p>
            <p className="mt-1.5 text-xs text-on-lime/80">
              Own-trend trailing window: NASA LOBO MAE 46.27 → 15.76 EFC (−65.9%) at 1.17
              ms/discharge on RPi 5 with 1,387/1,387 exact parity (1.14×10⁻¹² EFC). Retained because
              146-cell cross-lab RF collapsed to 151.8 EFC.
            </p>
          </div>
          <div className="min-w-0 overflow-hidden rounded-inner bg-surface-muted p-4">
            <p className="text-xs font-semibold text-fg-muted">Matched 28-Cell Samsung 25R Proof</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
              <span className="num text-2xl font-bold">21.91</span>
              <span className="num text-sm font-semibold text-fg-muted">± 0.83 EFC</span>
            </p>
            <p className="mt-1.5 text-xs text-fg-muted">
              5-seed ANN (single-run 23.08 EFC) vs. 90.31 EFC BASE ({SAMSUNG_25R_META.winRate},
              exact Wilcoxon <MathFormula tex="p = 7.45 \times 10^{-9}" />
              ), cutting median EOL error 8.16% → 3.68%.
            </p>
          </div>
          <div className="min-w-0 overflow-hidden rounded-inner bg-surface-muted p-4">
            <p className="text-xs font-semibold text-fg-muted">End-of-Life &amp; SOH Definition</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
              <span className="num text-2xl font-bold">80% SOH</span>
              <span className="text-sm font-semibold text-fg-muted">(Persistent)</span>
            </p>
            <MathFormula
              tex="Q_k = \frac{1}{3600}\int |I(t)|\,dt, \quad h_k = \frac{Q_k}{Q_{\text{ref}}} \le 0.80"
              display
              className="mt-1 text-xs text-fg"
            />
            <p className="mt-1 text-xs text-fg-muted">
              EOL = first cycle where <MathFormula tex="h_k \le 0.80" /> persists across 3
              consecutive discharges (NASA 1.60 Ah; Samsung 25R 2.00 Ah).
            </p>
          </div>
        </div>
      </Panel>

      {/* Dark feature card: Verified NASA B0005 capacity fade replay */}
      <Panel
        tone="dark"
        title="Capacity Fade Replay · NASA B0005"
        icon={TrendingDown}
        source={fade.source}
        menu={false}
        className="lg:col-span-7"
      >
        <ChartLegend
          tone="dark"
          series={[{ key: "cap", label: "Discharge capacity (Ah)", color: "var(--lime)" }]}
          reference={{ label: "80% SOH EOL (1.60 Ah)" }}
          className="mb-2"
        />
        {fade.error ? (
          <ErrorNote error={fade.error} onRetry={fade.reload} />
        ) : fade.loading || !fade.data ? (
          <Skeleton className="h-[260px] w-full rounded-inner bg-ink-muted" />
        ) : (
          <div className="h-[260px] w-full">
            <SplineChart
              ariaLabel="NASA B0005 offline replay capacity versus equivalent full cycles with 1.60 Ah EOL threshold"
              data={fade.data as unknown as Record<string, number>[]}
              xKey="cycle"
              xFormatter={(v) => `${v} EFC`}
              series={[{ key: "capacityAh", label: "Capacity", color: "var(--lime)" }]}
              tone="dark"
              unit="Ah"
              digits={3}
              height={260}
              yDomain={paddedDomain(0.04, 0.15)}
              reference={{ y: 1.6, label: "EOL 1.60 Ah" }}
            />
          </div>
        )}
        <p className="mt-3 text-xs text-on-ink-muted">
          Verified offline benchmark replay (NASA PCoE B0005). For interactive lifecycle scrubbing
          across NASA B0005 and Samsung INR18650-25R, open the{" "}
          <Link
            href="/dashboard"
            className="font-semibold text-lime underline-offset-4 hover:underline"
          >
            Telemetry Dashboard
          </Link>
          .
        </p>
      </Panel>

      {/* Operator Risk Levels & Honest Refusal Codes */}
      <Panel
        title="Operator Risk Tiers & Refusal Codes"
        icon={ShieldAlert}
        menu={false}
        className="lg:col-span-5"
      >
        <p className="text-xs font-semibold text-fg-muted">Operator Risk Levels (SOH-based)</p>
        <ul className="mt-2 flex flex-col gap-2">
          {RISK_LEVELS.map((r) => (
            <li
              key={r.level}
              className="flex items-center justify-between gap-3 rounded-inner bg-surface-muted px-3.5 py-2.5 text-xs"
            >
              <div className="flex items-center gap-2">
                <StatusPill tone={r.tone}>{r.level}</StatusPill>
                <span className="num font-semibold">{r.range}</span>
              </div>
              <span className="text-right text-fg-muted">{r.action}</span>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-xs font-semibold text-fg-muted">
          Honest Refusal Codes (Never Guess Out-of-Domain)
        </p>
        <ul className="mt-2 flex flex-col gap-2 text-xs">
          {REFUSAL_CODES.map((rc) => (
            <li key={rc.code} className="rounded-inner border border-line p-3">
              <span className="num font-bold text-indigo">{rc.code}</span>
              <p className="mt-0.5 text-fg-muted">{rc.meaning}</p>
            </li>
          ))}
        </ul>
      </Panel>

      {/* Live Appwrite RUL History */}
      <Panel
        title="Live Edge RUL History (Appwrite)"
        icon={History}
        source={estimates.source}
        menu={false}
        className="lg:col-span-12"
      >
        {estimates.error ? (
          <ErrorNote error={estimates.error} onRetry={estimates.reload} />
        ) : (
          <DataTable
            columns={columns}
            rows={estimates.data}
            loading={estimates.loading}
            rowKey={(r) => r.id}
            cardTitle={(r) => (
              <span className="num">
                {r.sourceLabel} · {r.cellId} #{r.dischargeNo}
              </span>
            )}
            caption="Live Raspberry Pi 5 edge RUL records persisted in Appwrite"
            empty="Awaiting Raspberry Pi 5 edge records. No physical rig cell has been validated yet; replay records appear here once uploaded."
          />
        )}
        <p className="mt-4 rounded-inner bg-surface-muted px-3.5 py-2.5 text-xs leading-relaxed text-fg-muted">
          <strong className="font-semibold text-fg">ISEF Project EBED-10 Limitations:</strong> No
          model has been validated on the physical test rig yet. Track 1 Fault-ID (v1–v4) did not
          meet its pre-registered criteria and is reported honestly as a limitation. The TREND-W
          5–95% RUL range is a straight-line fit range, not a calibrated 90% confidence interval.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-fg-muted">
          <span className="flex flex-wrap items-center gap-1.5">
            <Gauge aria-hidden className="size-3.5" />
            1,387/1,387 exact MATLAB-to-ARM64 NumPy parity verified within{" "}
            <MathFormula tex="\le 1.14 \times 10^{-12}\,\text{EFC}" />.
          </span>
          <Link href="/models" className="inline-flex items-center gap-1 font-semibold text-fg">
            Inspect full RUL &amp; SOH benchmarks <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </Panel>
    </div>
  );
}
