"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gauge, History, Hourglass, ShieldAlert, TrendingDown } from "lucide-react";
import { type RulEstimate } from "@/types";
import { getCapacityFade, getRulEstimates } from "@/lib/services";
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
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartLegend, SplineChart, paddedDomain } from "@/components/charts/spline-chart";

const fetchEstimates = () => getRulEstimates(10);

const columns: Column<RulEstimate>[] = [
  {
    key: "time",
    header: "Time",
    hideOnCard: true,
    cell: (r) => <span className="num text-fg-muted">{fmtDateTime(r.timestamp)}</span>,
  },
  {
    key: "rul",
    header: "Remaining (EFC)",
    align: "right",
    cell: (r) => <span className="num font-semibold">{fmt(r.rulCycles, 0)}</span>,
  },
  {
    key: "capacity",
    header: "Capacity (Ah)",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.capacityAh, 3)}</span>,
  },
  {
    key: "device",
    header: "Device",
    cell: (r) => <span className="num text-fg-muted">{r.deviceId}</span>,
  },
];

export function RulView() {
  const estimates = useService(fetchEstimates);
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
          <div className="rounded-inner bg-lime p-4 text-on-lime">
            <p className="text-xs font-semibold text-on-lime/75">Deployed Edge RUL Forecaster</p>
            <p className="num mt-1 text-2xl font-bold">TREND-W (W = 10 EFC)</p>
            <p className="mt-1.5 text-xs text-on-lime/80">
              Own-trend trailing window: 15.8 vs 46.3 EFC on NASA (1.60 ms desktop latency).
              Retained for cross-lab safety because cross-lab ML failed (151.8 vs 73.2 EFC).
            </p>
          </div>
          <div className="rounded-inner bg-surface-muted p-4">
            <p className="text-xs font-semibold text-fg-muted">Matched 28-Cell Samsung 25R Proof</p>
            <p className="num mt-1 text-2xl font-bold">23.1 EFC (ANN)</p>
            <p className="mt-1.5 text-xs text-fg-muted">
              RF 24.6 EFC · vs 90.3 EFC linear baseline ({SAMSUNG_25R_META.winRate}, Wilcoxon{" "}
              {SAMSUNG_25R_META.pValue}). 4 kB ANN, 0.013 ms desktop latency.
            </p>
          </div>
          <div className="rounded-inner bg-surface-muted p-4">
            <p className="text-xs font-semibold text-fg-muted">End-of-Life &amp; SOH Definition</p>
            <p className="num mt-1 text-2xl font-bold">80% SOH (Persistent)</p>
            <p className="mt-1.5 text-xs text-fg-muted">
              Health h = Q / Q_ref via coulomb counting to 3.0 V. EOL = first cycle where h ≤ 0.80
              persists across 3 consecutive discharges (NASA 1.60 Ah; Samsung 25R 2.00 Ah).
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
            cardTitle={(r) => <span className="num">{fmtDateTime(r.timestamp)}</span>}
            caption="Live edge RUL estimates persisted in Appwrite"
            empty="Awaiting live Raspberry Pi 5 uploads. Real Samsung 25R test-station cycling has not started yet; no live cell life predictions are claimed."
          />
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-fg-muted">
          <span className="flex items-center gap-1.5">
            <Gauge aria-hidden className="size-3.5" />
            MATLAB-to-NumPy numerical parity verified within ≤ 1.14e-12.
          </span>
          <Link href="/models" className="inline-flex items-center gap-1 font-semibold text-fg">
            Inspect full RUL &amp; SOH benchmarks <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </Panel>
    </div>
  );
}
