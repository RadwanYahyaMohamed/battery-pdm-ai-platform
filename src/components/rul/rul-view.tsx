"use client";

import { History, Hourglass, TrendingDown } from "lucide-react";
import { MODEL_LABELS, type RulEstimate } from "@/types";
import {
  EOL_CAPACITY_FRACTION,
  EOL_PLACEHOLDER_FRACTION,
  getCapacityFade,
  getRulEstimates,
} from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmt, fmtDateTime, PLACEHOLDER } from "@/lib/format";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { Skeleton } from "@/components/ui/skeleton";
import { SemiGauge } from "@/components/charts/semi-gauge";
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
    header: "Remaining cycles",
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

export function RulView() {
  const estimates = useService(fetchEstimates);
  const fade = useService(getCapacityFade);
  const latest = estimates.data?.[0];

  const initialCapacity = fade.data?.[0]?.capacityAh ?? null;
  const eolFraction = EOL_CAPACITY_FRACTION ?? EOL_PLACEHOLDER_FRACTION;
  const eolAh = initialCapacity === null ? null : initialCapacity * eolFraction;
  const eolLabel =
    EOL_CAPACITY_FRACTION === null
      ? `EOL · placeholder ${Math.round(EOL_PLACEHOLDER_FRACTION * 100)} %`
      : `EOL ${Math.round(EOL_CAPACITY_FRACTION * 100)} %`;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Hero metric + semicircle gauge (Reference C) */}
      <Panel
        title="Remaining useful life"
        icon={Hourglass}
        source={estimates.source}
        className="lg:col-span-5"
      >
        {estimates.error ? (
          <ErrorNote error={estimates.error} onRetry={estimates.reload} />
        ) : estimates.loading ? (
          <Skeleton className="mx-auto h-56 w-full max-w-[340px] rounded-card" />
        ) : (
          <>
            <SemiGauge
              value={null}
              ariaLabel="Remaining useful life gauge, no estimate available yet"
              className="mt-2"
            >
              <span className="num text-hero-metric leading-[0.9] font-extralight tracking-tighter">
                {fmt(latest?.rulCycles, 0)}
              </span>
              <span className="mt-1 text-sm text-fg-muted">cycles remaining (estimated)</span>
            </SemiGauge>
            <div className="mt-5 flex justify-center">
              <StatusPill tone={latest?.rulCycles == null ? "neutral" : "ok"}>
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
                {latest?.rulCycles == null ? "Awaiting trained RUL model" : "Model deployed"}
              </StatusPill>
            </div>
            <dl className="mt-6 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <Stat
                label="EOL threshold"
                value={
                  EOL_CAPACITY_FRACTION === null
                    ? "To be configured"
                    : `${Math.round(EOL_CAPACITY_FRACTION * 100)} % capacity`
                }
              />
              <Stat label="Latest capacity" value={`${fmt(latest?.capacityAh, 3)} Ah`} />
              <Stat label="Model" value={latest ? MODEL_LABELS[latest.modelName] : PLACEHOLDER} />
            </dl>
          </>
        )}
      </Panel>

      {/* Dark feature card: capacity fade (Reference A spline on Reference B dark card) */}
      <Panel
        tone="dark"
        title="Capacity fade"
        icon={TrendingDown}
        source={fade.source}
        className="lg:col-span-7"
        bodyClassName="flex-1"
      >
        <ChartLegend
          tone="dark"
          series={[{ key: "cap", label: "Discharge capacity (Ah)", color: "var(--lime)" }]}
          reference={{ label: eolLabel }}
          className="mb-2"
        />
        {fade.error ? (
          <ErrorNote error={fade.error} onRetry={fade.reload} />
        ) : fade.loading || !fade.data ? (
          <Skeleton className="h-[320px] w-full rounded-inner bg-ink-muted" />
        ) : (
          <div className="flex min-h-[300px] flex-1 flex-col">
            <SplineChart
              ariaLabel="Capacity versus cycle number with end-of-life threshold"
              data={fade.data as unknown as Record<string, number>[]}
              xKey="cycle"
              xFormatter={(v) => String(v)}
              series={[{ key: "capacityAh", label: "Capacity", color: "var(--lime)" }]}
              tone="dark"
              unit="Ah"
              digits={3}
              height="fill"
              yDomain={paddedDomain(0.04, 0.2)}
              reference={eolAh === null ? null : { y: eolAh, label: eolLabel, inlineLabel: false }}
            />
          </div>
        )}
        <p className="mt-3 text-xs text-on-ink-muted">
          X axis: charge/discharge cycle. Illustrative curve shape until the NASA Li-ion aging data
          or rig data is loaded.
        </p>
      </Panel>

      <Panel
        title="Estimation history"
        icon={History}
        source={estimates.source}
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
            caption="Past remaining useful life estimates"
          />
        )}
      </Panel>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-inner bg-surface-muted px-3.5 py-3">
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="num mt-1 font-semibold">{value}</dd>
    </div>
  );
}
