"use client";

import { useState } from "react";
import { Activity, ClipboardCheck, Ruler, Thermometer, ThermometerSun, Zap } from "lucide-react";
import type { CalibratedQuantity, CalibratedSensor, CalibrationRecord } from "@/types";
import { getCalibrationRecords } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmt, PLACEHOLDER } from "@/lib/format";
import { Panel } from "@/components/dashboard/panel";
import { PillTabs } from "@/components/dashboard/pill-tabs";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { DemoBadge } from "@/components/dashboard/demo-badge";
import { CalibrationChart } from "./calibration-chart";

interface Channel {
  key: string;
  sensor: CalibratedSensor;
  quantity: CalibratedQuantity;
  label: string;
  unit: string;
  icon: typeof Zap;
  method: string;
}

const CHANNELS: Channel[] = [
  {
    key: "ina-v",
    sensor: "INA219",
    quantity: "voltage",
    label: "Cell voltage",
    unit: "V",
    icon: Zap,
    method: "Compare against a calibrated digital multimeter across the 3.0–4.2 V range.",
  },
  {
    key: "ina-i",
    sensor: "INA219",
    quantity: "current",
    label: "Current",
    unit: "A",
    icon: Activity,
    method: "Series reference ammeter at several constant-current set-points.",
  },
  {
    key: "ds-t",
    sensor: "DS18B20",
    quantity: "temperature",
    label: "Cell surface temp.",
    unit: "°C",
    icon: Thermometer,
    method: "Reference thermometer in a stirred water bath at several temperatures.",
  },
  {
    key: "dht-t",
    sensor: "DHT11",
    quantity: "temperature",
    label: "Ambient temp.",
    unit: "°C",
    icon: ThermometerSun,
    method: "Side-by-side with a reference thermometer in still air (humidity unused).",
  },
];

const find = (rows: CalibrationRecord[] | undefined, c: Channel) =>
  rows?.filter((r) => r.sensor === c.sensor && r.quantity === c.quantity) ?? [];

const unitOf = (r: CalibrationRecord) =>
  r.quantity === "voltage" ? "V" : r.quantity === "current" ? "A" : "°C";

const columns: Column<CalibrationRecord>[] = [
  {
    key: "sensor",
    header: "Sensor",
    hideOnCard: true,
    cell: (r) => <span className="font-semibold">{r.sensor}</span>,
  },
  { key: "qty", header: "Quantity", cell: (r) => <span className="capitalize">{r.quantity}</span> },
  {
    key: "ref",
    header: "Reference",
    align: "right",
    cell: (r) => <span className="num">{fmtUnit(r.referenceValue, unitOf(r))}</span>,
  },
  {
    key: "meas",
    header: "Measured",
    align: "right",
    cell: (r) => <span className="num">{fmtUnit(r.measuredValue, unitOf(r))}</span>,
  },
  {
    key: "err",
    header: "Error",
    align: "right",
    cell: (r) => <span className="num">{fmtUnit(r.error, unitOf(r))}</span>,
  },
  {
    key: "cf",
    header: "Correction factor",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.correctionFactor, 4)}</span>,
  },
  {
    key: "date",
    header: "Date",
    cell: (r) => <span className="num text-fg-muted">{r.date ?? PLACEHOLDER}</span>,
  },
];

function fmtUnit(v: number | null, unit: string) {
  return v === null ? PLACEHOLDER : `${fmt(v, 3)} ${unit}`;
}

export function CalibrationView() {
  const { data, source, loading, error, reload } = useService(getCalibrationRecords);
  const [channelKey, setChannelKey] = useState(CHANNELS[0].key);
  const channel = CHANNELS.find((c) => c.key === channelKey) ?? CHANNELS[0];
  const points = find(data, channel)
    .filter((r) => r.referenceValue !== null && r.measuredValue !== null)
    .map((r) => ({ reference: r.referenceValue!, measured: r.measuredValue! }));

  return (
    <div className="flex flex-col gap-5">
      {/* channel status cards */}
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {CHANNELS.map((c) => {
          const recs = find(data, c);
          const done = recs.some((r) => r.correctionFactor !== null);
          return (
            <li
              key={c.key}
              className="relative flex flex-col gap-4 rounded-card bg-surface p-card shadow-1"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-surface-muted">
                  <c.icon aria-hidden className="size-[18px]" strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{c.sensor}</p>
                  <p className="text-xs text-fg-muted">{c.label}</p>
                </div>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-xs text-fg-muted">Correction factor</p>
                  <p className="num text-metric leading-none font-light">
                    {fmt(recs.find((r) => r.correctionFactor !== null)?.correctionFactor, 4)}
                  </p>
                </div>
                <StatusPill tone={done ? "ok" : "neutral"}>
                  {done ? "Calibrated" : "Pending"}
                </StatusPill>
              </div>
              <p className="text-xs text-fg-muted">{c.method}</p>
              <DemoBadge source={source} className="absolute -top-2.5 right-5 shadow-1" />
            </li>
          );
        })}
      </ul>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel
          tone="dark"
          title="Measured vs. reference"
          icon={Ruler}
          source={source}
          className="lg:col-span-7"
        >
          <PillTabs
            tabs={CHANNELS.map((c) => ({ value: c.key, label: `${c.sensor} · ${c.unit}` }))}
            value={channelKey}
            onChange={setChannelKey}
            label="Sensor channel"
            tone="dark"
            className="mb-4 self-start"
          />
          <CalibrationChart
            points={points}
            unit={channel.unit}
            ariaLabel={`${channel.sensor} ${channel.label}: measured versus reference values`}
          />
          <p className="mt-3 text-xs text-on-ink-muted">
            Dashed line: ideal response (measured = reference). Points: calibration measurements.
          </p>
        </Panel>

        <Panel
          title="Suggested procedure"
          icon={ClipboardCheck}
          className="lg:col-span-5"
          menu={false}
        >
          <ol className="flex flex-col gap-3 text-sm">
            {[
              "Warm up the rig and reference instrument for 10 minutes.",
              "Record at least 5 reference points across the operating range of each channel.",
              "Compute error = measured − reference for every point.",
              "Fit a linear correction (gain/offset) and store the correction factor.",
              "Re-measure to verify the corrected error, then log the date.",
            ].map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-lime text-xs font-bold text-on-lime">
                  {i + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel
          title="Calibration records"
          icon={ClipboardCheck}
          source={source}
          className="lg:col-span-12"
        >
          {error ? (
            <ErrorNote error={error} onRetry={reload} />
          ) : (
            <DataTable
              columns={columns}
              rows={data}
              loading={loading}
              rowKey={(r) => r.id}
              cardTitle={(r) => (
                <span>
                  {r.sensor}{" "}
                  <span className="font-normal text-fg-muted capitalize">· {r.quantity}</span>
                </span>
              )}
              caption="Sensor calibration records"
            />
          )}
        </Panel>
      </div>
    </div>
  );
}
