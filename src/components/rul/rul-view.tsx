"use client";

import Link from "next/link";
import { ArrowRight, Gauge, History, Hourglass, Ruler, TrendingDown } from "lucide-react";
import { MODEL_LABELS, type RulEstimate } from "@/types";
import { EOL_THRESHOLDS_AH, getCapacityFade, getRulEstimates } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmt, fmtDateTime, PLACEHOLDER } from "@/lib/format";
import { EVIDENCE, OFFLINE_SOURCE_LABEL } from "@/data/rul-results";
import { MODEL_SPEC } from "@/data/project";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SemiGauge } from "@/components/charts/semi-gauge";
import { ChartLegend, SplineChart, paddedDomain } from "@/components/charts/spline-chart";

const fetchEstimates = () => getRulEstimates(10);
const EOL_LABEL = `EOL ${EOL_THRESHOLDS_AH.join(" / ")} Ah`;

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
    key: "device",
    header: "Device",
    cell: (r) => <span className="num text-fg-muted">{r.deviceId}</span>,
  },
];

const REPORTING = [
  {
    title: "A range, not a single number",
    text: "Remaining cycles will be reported as a range from the cell's own capacity trend, narrowing as more cycles are measured.",
  },
  {
    title: "An “insufficient data” state",
    text: "Until enough cycles exist to fit the trend, the dashboard shows “insufficient data” instead of a guess.",
  },
  {
    title: "Why",
    text: EVIDENCE[0].text,
  },
];

export function RulView() {
  const estimates = useService(fetchEstimates);
  const fade = useService(getCapacityFade);
  const latest = estimates.data?.[0];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* EOL thresholds (real definitions) */}
      <Panel
        title="End-of-life thresholds"
        icon={Ruler}
        menu={false}
        badge={<EvidenceBadge kind="offline" label={OFFLINE_SOURCE_LABEL} />}
        className="lg:col-span-12"
      >
        <p className="-mt-1 mb-4 max-w-3xl text-sm text-fg-muted">
          RUL is the number of discharge cycles left before the cell&apos;s capacity falls to a
          declared end-of-life (EOL) threshold. Two thresholds were used in the offline study.
        </p>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MODEL_SPEC.folds.map((f, i) => (
            <div
              key={f.eol}
              className={
                i === 0
                  ? "rounded-inner bg-lime p-4 text-on-lime"
                  : "rounded-inner bg-surface-muted p-4"
              }
            >
              <dt className="text-xs font-semibold opacity-75">
                {i === 0 ? "Direct RUL estimation" : "Health & transfer"}
              </dt>
              <dd className="mt-1 flex flex-wrap items-baseline gap-x-3">
                <span className="num text-metric leading-none font-light">
                  {f.eol.replace("EOL ", "")}
                </span>
                <span className="text-sm">capacity · {f.folds} leave-one-battery-out folds</span>
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      {/* Hero metric + semicircle gauge (demo until deployed) */}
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
              <span className="mt-1 text-sm text-fg-muted">
                cycles remaining (range, estimated)
              </span>
            </SemiGauge>
            <div className="mt-5 flex justify-center">
              <StatusPill tone={latest?.rulCycles == null ? "neutral" : "ok"}>
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
                {latest?.rulCycles == null
                  ? "Insufficient data · not deployed yet"
                  : "Model deployed"}
              </StatusPill>
            </div>
            <dl className="mt-6 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <Stat label="EOL thresholds" value={`${EOL_THRESHOLDS_AH.join(" / ")} Ah`} />
              <Stat label="Latest capacity" value={`${fmt(latest?.capacityAh, 3)} Ah`} />
              <Stat label="Model" value={latest ? MODEL_LABELS[latest.modelName] : PLACEHOLDER} />
            </dl>
          </>
        )}
      </Panel>

      {/* Dark feature card: capacity fade (demo shape) */}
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
          reference={{ label: EOL_LABEL }}
          className="mb-2"
        />
        {fade.error ? (
          <ErrorNote error={fade.error} onRetry={fade.reload} />
        ) : fade.loading || !fade.data ? (
          <Skeleton className="h-[320px] w-full rounded-inner bg-ink-muted" />
        ) : (
          <div className="flex min-h-[300px] flex-1 flex-col">
            <SplineChart
              ariaLabel="Capacity versus cycle number with end-of-life thresholds at 1.4 and 1.6 Ah"
              data={fade.data as unknown as Record<string, number>[]}
              xKey="cycle"
              xFormatter={(v) => String(v)}
              series={[{ key: "capacityAh", label: "Capacity", color: "var(--lime)" }]}
              tone="dark"
              unit="Ah"
              digits={3}
              height="fill"
              yDomain={paddedDomain(0.04, 0.2)}
              reference={EOL_THRESHOLDS_AH.map((y) => ({ y, label: `EOL ${y} Ah` }))}
            />
          </div>
        )}
        <p className="mt-3 text-xs text-on-ink-muted">
          X axis: discharge cycle. The curve is an illustrative shape (demo data) until rig data is
          loaded; the dashed lines are the real EOL thresholds.
        </p>
      </Panel>

      {/* How RUL will be reported */}
      <Panel
        title="How RUL will be reported"
        icon={Gauge}
        menu={false}
        badge={<EvidenceBadge kind="planned" />}
        className="lg:col-span-12"
      >
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {REPORTING.map((r) => (
            <li key={r.title} className="rounded-inner bg-surface-muted p-4">
              <p className="font-semibold">{r.title}</p>
              <p className="mt-1 text-sm text-fg-muted">{r.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-fg-muted">
          {EVIDENCE[1].text}{" "}
          <Link href="/models" className="inline-flex items-center gap-1 font-semibold text-fg">
            Offline results <ArrowRight aria-hidden className="size-3.5" />
          </Link>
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
