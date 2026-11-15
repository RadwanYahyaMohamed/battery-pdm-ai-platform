"use client";

import {
  Activity,
  BatteryCharging,
  Cpu,
  Gauge,
  Thermometer,
  ThermometerSun,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { DeviceStatus, SensorQuantity, SensorReading } from "@/types";
import { useLiveReadings } from "@/hooks/use-live-readings";
import { useNow } from "@/hooks/use-now";
import { OFFLINE_AFTER_MS } from "@/lib/services";
import { fmt, fmtSigned, fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartLegend,
  SplineChart,
  paddedDomain,
  type SplineSeries,
} from "@/components/charts/spline-chart";
import { ProgressList } from "@/components/charts/progress-list";
import { ChangeBadge } from "./change-badge";
import { KpiRow, type KpiItem } from "./kpi-row";
import { Panel } from "./panel";
import { PillTabs } from "./pill-tabs";
import { StatusDot, STATUS_LABELS } from "./status-dot";

/* ── Metric definitions ─────────────────────────────────────────── */

interface MetricDef {
  key: SensorQuantity;
  label: string;
  short: string;
  unit: string;
  digits: number;
  deltaDigits: number;
  icon: typeof Zap;
  /** Generic 18650 datasheet window, used for the operating-window bars. Confirm against the cell's datasheet. */
  window: [number, number];
  reference: { y: number; label: string } | null;
}

const METRICS: Record<SensorQuantity, MetricDef> = {
  voltageV: {
    key: "voltageV",
    label: "Cell voltage",
    short: "Voltage",
    unit: "V",
    digits: 3,
    deltaDigits: 3,
    icon: Zap,
    window: [2.5, 4.2],
    reference: { y: 3.6, label: "Nominal 3.6 V" },
  },
  currentA: {
    key: "currentA",
    label: "Current",
    short: "Current",
    unit: "A",
    digits: 3,
    deltaDigits: 3,
    icon: Activity,
    window: [0, 2],
    reference: { y: 1, label: "CC set-point 1.0 A" },
  },
  cellTempC: {
    key: "cellTempC",
    label: "Cell surface temp.",
    short: "Cell temp.",
    unit: "°C",
    digits: 1,
    deltaDigits: 2,
    icon: Thermometer,
    window: [0, 60],
    reference: { y: 45, label: "Alert 45 °C" },
  },
  ambientTempC: {
    key: "ambientTempC",
    label: "Ambient temp.",
    short: "Ambient",
    unit: "°C",
    digits: 0,
    deltaDigits: 0,
    icon: ThermometerSun,
    window: [0, 50],
    reference: null,
  },
};

type FeatureKey = Exclude<SensorQuantity, "ambientTempC">;
const FEATURE_TABS: { value: FeatureKey; label: string }[] = [
  { value: "voltageV", label: "Voltage" },
  { value: "currentA", label: "Current" },
  { value: "cellTempC", label: "Cell temp." },
];

const timeTick = (v: string | number) => fmtTime(String(v)).slice(0, 5);

function delta(latest?: SensorReading, previous?: SensorReading, key?: SensorQuantity) {
  if (!latest || !previous || !key) return null;
  return latest[key] - previous[key];
}

/* ── Component ─────────────────────────────────────────────────── */

export function LiveDashboard() {
  const { readings, latest, previous, source, loading, received } = useLiveReadings(60);
  const now = useNow(1000);
  const [feature, setFeature] = useState<FeatureKey>("voltageV");

  const lastUpdateMs = latest ? new Date(latest.timestamp).getTime() : null;
  const status: DeviceStatus =
    lastUpdateMs === null || now === null
      ? "unknown"
      : now.getTime() - lastUpdateMs > OFFLINE_AFTER_MS
        ? "offline"
        : "online";

  const intervalS =
    latest && previous
      ? (new Date(latest.timestamp).getTime() - new Date(previous.timestamp).getTime()) / 1000
      : null;

  const kpis: KpiItem[] = (Object.values(METRICS) as MetricDef[]).map((m) => {
    const d = delta(latest, previous, m.key);
    return {
      key: m.key,
      label: m.label,
      icon: m.icon,
      value: fmt(latest?.[m.key], m.digits),
      unit: m.unit,
      badge: (
        <ChangeBadge
          delta={d === null ? null : Number(d.toFixed(m.deltaDigits))}
          label={d === null ? "—" : `${fmtSigned(d, m.deltaDigits)} ${m.unit}`}
        />
      ),
    };
  });

  const fm = METRICS[feature];
  const featureStats = useMemo(() => {
    const values = readings.map((r) => r[feature]);
    if (!values.length) return null;
    return { min: Math.min(...values), max: Math.max(...values) };
  }, [readings, feature]);

  const windowItems = (["voltageV", "currentA", "cellTempC"] as const).map((k) => {
    const m = METRICS[k];
    const v = latest?.[k];
    const [lo, hi] = m.window;
    return {
      key: k,
      label: `${m.short}  ·  ${lo}–${hi} ${m.unit}`,
      value: v === undefined ? null : (v - lo) / (hi - lo),
      display: v === undefined ? undefined : `${fmt(v, m.digits)} ${m.unit}`,
      icon: m.icon,
      color:
        k === "cellTempC" && v !== undefined && v > 45 ? ("fault" as const) : ("indigo" as const),
    };
  });

  const tempSeries: SplineSeries[] = [
    { key: "cellTempC", label: "Cell surface (DS18B20)", color: "var(--indigo)" },
    { key: "ambientTempC", label: "Ambient (DHT11)", color: "var(--fault)", area: false },
  ];
  const currentSeries: SplineSeries[] = [
    { key: "currentA", label: "Current (INA219)", color: "var(--indigo)" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Device status strip */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex h-10 items-center gap-2.5 rounded-pill bg-surface px-4 shadow-1">
          <StatusDot status={status} />
          <span className="font-semibold">Device {STATUS_LABELS[status].toLowerCase()}</span>
        </span>
        <span className="inline-flex h-10 items-center gap-2 rounded-pill bg-surface px-4 text-fg-muted shadow-1">
          Last update
          <span className="num font-semibold text-fg">
            {latest ? fmtTime(latest.timestamp) : "—"}
          </span>
        </span>
      </div>

      <KpiRow items={kpis} source={source} loading={loading} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Dark feature card, Reference B */}
        <Panel
          tone="dark"
          icon={fm.icon}
          title={`${fm.label} · live`}
          source={source}
          className="lg:col-span-8"
          bodyClassName="flex-1"
          action={
            <PillTabs
              tabs={FEATURE_TABS}
              value={feature}
              onChange={setFeature}
              label="Metric shown in the live chart"
              tone="dark"
              className="hidden sm:flex"
            />
          }
        >
          <PillTabs
            tabs={FEATURE_TABS}
            value={feature}
            onChange={setFeature}
            label="Metric shown in the live chart"
            tone="dark"
            className="mb-4 self-start sm:hidden"
          />
          <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
            <div>
              <div className="flex items-center gap-2">
                <span aria-hidden className="h-8 w-1.5 rounded-pill bg-lime" />
                {loading ? (
                  <Skeleton className="h-11 w-36 rounded-control bg-ink-muted" />
                ) : (
                  <span className="flex items-baseline gap-1.5">
                    <span className="num text-[clamp(2.4rem,1.8rem+2vw,3.4rem)] leading-none font-light tracking-tight">
                      {fmt(latest?.[feature], fm.digits)}
                    </span>
                    <span className="text-sm text-on-ink-muted">{fm.unit}</span>
                  </span>
                )}
              </div>
              <p className="mt-2 pl-3.5 text-xs text-on-ink-muted">Latest reading</p>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span aria-hidden className="h-8 w-1.5 rounded-pill bg-lavender" />
                <span className="num text-2xl leading-none font-light tracking-tight">
                  {featureStats
                    ? `${fmt(featureStats.min, fm.digits)}–${fmt(featureStats.max, fm.digits)}`
                    : "—"}
                </span>
                <span className="text-sm text-on-ink-muted">{fm.unit}</span>
              </div>
              <p className="mt-2 pl-3.5 text-xs text-on-ink-muted">
                Range, last {readings.length} samples
              </p>
            </div>
          </div>
          <div className="mt-4 -mb-2 flex min-h-[280px] flex-1 flex-col">
            {loading ? (
              <Skeleton className="h-full min-h-[280px] w-full flex-1 rounded-inner bg-ink-muted" />
            ) : (
              <SplineChart
                ariaLabel={`${fm.label} over the last ${readings.length} readings`}
                data={readings as unknown as Record<string, number | string>[]}
                xKey="timestamp"
                xFormatter={timeTick}
                series={[{ key: feature, label: fm.label, color: "var(--lime)" }]}
                tone="dark"
                unit={fm.unit}
                digits={fm.digits}
                height="fill"
                yDomain={paddedDomain(0.012, feature === "voltageV" ? 0.05 : 1)}
                reference={fm.reference}
                animate={false}
              />
            )}
          </div>
        </Panel>

        {/* Device card + operating window */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <Panel title="Edge device" icon={Cpu} source={source}>
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "relative grid size-20 shrink-0 place-items-center rounded-full",
                  status === "online"
                    ? "bg-ok-soft"
                    : status === "offline"
                      ? "bg-fault-soft"
                      : "bg-surface-muted",
                )}
              >
                <span className="grid size-14 place-items-center rounded-full bg-fg text-surface shadow-2">
                  <BatteryCharging aria-hidden className="size-6" strokeWidth={1.5} />
                </span>
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                  {STATUS_LABELS[status]}
                  <StatusDot status={status} />
                </p>
                <p className="truncate text-sm text-fg-muted">Raspberry Pi 5 · 4 GB</p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-2.5 text-sm">
              <Stat label="Last update" value={latest ? fmtTime(latest.timestamp) : "—"} />
              <Stat
                label="Interval"
                value={intervalS === null ? "—" : `${intervalS.toFixed(1)} s`}
              />
              <Stat label="Received" value={String(received)} hint="this session" />
              <Stat label="Offline after" value={`${OFFLINE_AFTER_MS / 1000} s`} hint="no data" />
            </dl>
          </Panel>

          <Panel title="Operating window" icon={Gauge} source={source} className="flex-1">
            <ProgressList items={windowItems} />
            <p className="mt-5 text-xs text-fg-muted">
              Generic 18650 limits. Confirm against the datasheet of the cell under test.
            </p>
          </Panel>
        </div>

        {/* Reference A spline charts */}
        <Panel title="Current" icon={Activity} source={source} className="lg:col-span-6">
          <ChartLegend
            series={currentSeries}
            reference={METRICS.currentA.reference}
            className="mb-1 justify-end"
          />
          {loading ? (
            <Skeleton className="h-[240px] w-full rounded-inner" />
          ) : (
            <SplineChart
              ariaLabel="Discharge current over time"
              data={readings as unknown as Record<string, number | string>[]}
              xKey="timestamp"
              xFormatter={timeTick}
              series={currentSeries}
              unit="A"
              digits={3}
              height={240}
              yDomain={paddedDomain(0.04, 0.1)}
              reference={
                METRICS.currentA.reference && { ...METRICS.currentA.reference, inlineLabel: false }
              }
              animate={false}
            />
          )}
        </Panel>

        <Panel title="Temperature" icon={Thermometer} source={source} className="lg:col-span-6">
          <ChartLegend series={tempSeries} className="mb-1 justify-end" />
          {loading ? (
            <Skeleton className="h-[240px] w-full rounded-inner" />
          ) : (
            <SplineChart
              ariaLabel="Cell surface and ambient temperature over time"
              data={readings as unknown as Record<string, number | string>[]}
              xKey="timestamp"
              xFormatter={timeTick}
              series={tempSeries}
              unit="°C"
              digits={1}
              height={240}
              yDomain={paddedDomain(0.05, 4)}
              animate={false}
            />
          )}
        </Panel>
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-inner bg-surface-muted px-3.5 py-3">
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="num mt-1 font-semibold">
        {value}
        {hint && <span className="ml-1 text-xs font-normal text-fg-muted">{hint}</span>}
      </dd>
    </div>
  );
}
