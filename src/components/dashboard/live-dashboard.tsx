"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Pause, Play, RefreshCw, RotateCcw } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  REPLAY_PROFILES,
  type OperatorRisk,
  type ReplayCheckpoint,
  type ReplayDatasetProfile,
} from "@/data/replay-profiles";
import { REFUSAL_CODES } from "@/data/rul-results";
import { DEFAULT_DEVICE_ID } from "@/lib/config";
import { getEdgeRulRecords, pingAppwrite, type HealthResult } from "@/lib/services";
import { useStationStatus, type StationStatus } from "@/hooks/use-station-status";
import { useService } from "@/hooks/use-service";
import { fmt, fmtCairoDateTime, PLACEHOLDER } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EdgeRulRecord } from "@/types";
import { SplineChart, paddedDomain, type SplineSeries } from "@/components/charts/spline-chart";
import { ChartCard, Disclosure, Segmented } from "@/components/shared/chapter";
import { PiRecords } from "./pi-records";
import { StationBadge } from "./station-badge";

type Source = "nasa-b0005" | "samsung-25r" | "live" | "records";
type TraceChannel = "voltageV" | "currentA" | "temp";

const EASE = [0.22, 1, 0.36, 1] as const;

const SOURCE_TABS: { value: Source; label: string }[] = [
  { value: "nasa-b0005", label: "NASA B0005" },
  { value: "samsung-25r", label: "Samsung 25R" },
  { value: "live", label: "Our station (Live)" },
  { value: "records", label: "Pi records" },
];

const TRACE_TABS: { value: TraceChannel; label: string }[] = [
  { value: "voltageV", label: "Voltage" },
  { value: "currentA", label: "Current" },
  { value: "temp", label: "Temperature" },
];

const RISK: Record<
  OperatorRisk,
  { word: string; text: string; color: string; line: (cp: ReplayCheckpoint) => string }
> = {
  OK: {
    word: "Healthy",
    text: "text-olive",
    color: "var(--olive)",
    line: () => "No action needed. Keep using the battery.",
  },
  WATCH: {
    word: "Watch",
    text: "text-amber-muted",
    color: "var(--amber-muted)",
    line: () => "Still works, but plan a replacement soon.",
  },
  "REPLACE-SOON": {
    word: "Replace soon",
    text: "text-terracotta",
    color: "var(--terracotta)",
    line: () => "Replace it at the next planned stop.",
  },
};

const REFUSAL_PLAIN: Record<string, string> = {
  HISTORY: "Not enough discharges yet to know the trend.",
  TREND: "Health is not clearly falling yet, so no honest guess is possible.",
  TEMP: "Temperature is outside the range the model was tested on.",
  RANGE: "Readings are outside anything the model has seen.",
};

const fetchEdgeRecords = () => getEdgeRulRecords(10);

/**
 * Below this the INA219 reads a floating input: the cell switch is open or the cell is out.
 * A real 18650 never sits under 2.0 V in this rig (software cut-off is 3.0 V).
 */
const NO_CELL_BELOW_V = 2.0;
/**
 * VIN- of the INA219 has no load wired, so no current can flow. The calibration
 * I = (1.046 · I_raw − 9.16 mA) / 1000 then shows about −0.009 A at zero.
 */
const NO_CURRENT_BELOW_A = 0.02;

export function LiveDashboard() {
  const [sourceOverride, setSourceOverride] = useState<Source | null>(null);

  // Appwrite: the Pi's newest reading (Realtime + polling fallback) and the edge RUL log.
  const station = useStationStatus();
  const edgeRecords = useService(fetchEdgeRecords);
  const edgeList = edgeRecords.data ?? [];
  const hasRigRecord = edgeList.some((r) => r.sourceLabel === "RIG");
  const latestEdge = edgeList.find((r) => r.sourceLabel === "RIG") ?? edgeList[0] ?? null;
  const source: Source = sourceOverride ?? (hasRigRecord ? "live" : "nasa-b0005");
  // "Live" only while the newest real reading is younger than STATION_TIMEOUT_MS (15 s).
  // Old rows stay in the database after the Pi is switched off, so the newest row alone is not enough.
  const live = station.state === "live";
  const isStation = source === "live" || source === "records";

  const profile = isStation
    ? null
    : (REPLAY_PROFILES.find((p) => p.id === source) ?? REPLAY_PROFILES[0]);

  return (
    <div className="flex flex-col gap-10 pt-10">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Segmented
          tabs={SOURCE_TABS}
          value={source}
          onChange={setSourceOverride}
          label="Which battery to show"
          className="self-start"
        />
        <p className="flex items-center gap-2 text-sm text-paper-muted">
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full",
              isStation ? (live ? "bg-olive" : "bg-terracotta") : "bg-amber-muted",
            )}
          />
          <span className="tabular-nums">
            {isStation
              ? live
                ? `Live from the Pi · ${fmtCairoDateTime(station.lastSeen!)}`
                : station.lastSeen
                  ? `Our station · offline, last reading ${fmtCairoDateTime(station.lastSeen)}`
                  : station.state === "loading"
                    ? "Our station · checking…"
                    : "Our station · offline"
              : "Replay of real lab data, not our station"}
          </span>
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={source}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          {profile ? (
            <ReplayView profile={profile} />
          ) : source === "records" ? (
            <PiRecords />
          ) : (
            <LiveView
              station={station}
              latestEdge={latestEdge}
              loading={edgeRecords.loading}
              onShowReplay={() => setSourceOverride("nasa-b0005")}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Replay                                                              */
/* ------------------------------------------------------------------ */

function ReplayView({ profile }: { profile: ReplayDatasetProfile }) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(profile.defaultIndex);
  const [playing, setPlaying] = useState(false);
  const [channel, setChannel] = useState<TraceChannel>("voltageV");
  const last = profile.checkpoints.length - 1;
  const cp = profile.checkpoints[Math.min(idx, last)];

  // "Play" walks through the battery's life, one checkpoint every 1.2 s.
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setIdx((i) => {
        if (i >= last) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 1200);
    return () => clearInterval(t);
  }, [playing, last]);

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (idx >= last) setIdx(0);
    setPlaying(true);
  };

  const risk = RISK[cp.risk];
  const refused = cp.refusal !== "NONE" || cp.rulEfc === null;

  return (
    <div className="flex flex-col gap-20 lg:gap-24">
      {/* Status board: what a technician reads first */}
      <section
        aria-label="Battery status"
        className="grid grid-cols-1 gap-10 rounded-2xl bg-paper-card p-6 ring-1 ring-paper-line sm:p-10 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-5">
          <p className="text-sm text-paper-muted">
            {profile.shortName} · after {cp.efc} full cycles
          </p>
          <AnimatePresence mode="wait">
            <motion.p
              key={cp.risk}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className={cn(
                "mt-3 font-serif text-[clamp(3rem,2rem+4vw,5.5rem)] leading-none",
                risk.text,
              )}
            >
              {risk.word}
            </motion.p>
          </AnimatePresence>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-paper-ink">{risk.line(cp)}</p>
        </div>

        <div className="flex justify-center lg:col-span-3">
          <HealthRing value={cp.sohPct} color={risk.color} />
        </div>

        <div className="lg:col-span-4">
          <p className="text-sm text-paper-muted">Remaining life</p>
          {refused ? (
            <>
              <p className="stat-display mt-2 text-5xl font-bold text-paper-ink">Not yet</p>
              <p className="mt-3 text-base leading-relaxed text-paper-muted">
                <span className="font-semibold text-paper-ink">{cp.refusal}:</span>{" "}
                {REFUSAL_PLAIN[cp.refusal] ?? cp.refusalReason}
              </p>
            </>
          ) : (
            <>
              <p className="stat-display mt-2 text-6xl leading-none font-bold text-paper-ink">
                {cp.rulEfc}
                <span className="ml-2 text-2xl font-semibold text-paper-muted">cycles</span>
              </p>
              <p className="mt-3 text-base text-paper-muted">
                Range {cp.rulLowEfc}–{cp.rulHighEfc} · real answer{" "}
                <span className="font-semibold text-paper-ink">{cp.trueRulEfc}</span>
              </p>
            </>
          )}
        </div>
      </section>

      {/* Life chart + player */}
      <ChartCard
        title="Press play to age the battery"
        action={
          <span className="text-sm text-paper-muted">
            End of life at {profile.eolAh.toFixed(2)} Ah (80% health)
          </span>
        }
      >
        <LifeChart profile={profile} current={cp} />
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : idx >= last ? "Play again" : "Play"}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-charcoal text-on-charcoal transition-transform hover:scale-105"
          >
            {playing ? (
              <Pause aria-hidden className="size-5" />
            ) : idx >= last ? (
              <RotateCcw aria-hidden className="size-5" />
            ) : (
              <Play aria-hidden className="size-5 translate-x-px" />
            )}
          </button>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="life-scrubber" className="sr-only">
              Point in the battery&apos;s life
            </label>
            <input
              id="life-scrubber"
              type="range"
              min={0}
              max={last}
              value={Math.min(idx, last)}
              onChange={(e) => {
                setPlaying(false);
                setIdx(Number(e.target.value));
              }}
              className="h-2 w-full cursor-pointer accent-[var(--olive)]"
            />
            <div className="flex justify-between text-xs text-paper-subtle">
              <span>New</span>
              <span>Worn out</span>
            </div>
          </div>
        </div>
      </ChartCard>

      {/* What the sensors read */}
      <section aria-label="Sensor readings">
        <h2 className="font-serif text-3xl font-normal text-paper-ink">What the sensors read</h2>
        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-paper-line-strong pt-8 lg:grid-cols-4">
          <Reading label="Voltage" sensor="INA219" value={cp.busVoltageV.toFixed(3)} unit="V" />
          <Reading label="Current" sensor="INA219" value={cp.currentA.toFixed(2)} unit="A" />
          <Reading
            label="Cell temperature"
            sensor="DS18B20"
            value={cp.cellTempC.toFixed(1)}
            unit="°C"
            note={`${(cp.cellTempC - cp.ambientTempC).toFixed(1)} °C above the room`}
          />
          <Reading
            label="Room temperature"
            sensor="DHT11"
            value={cp.ambientTempC.toFixed(1)}
            unit="°C"
          />
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <ChartCard
          title="One discharge, minute by minute"
          className="xl:col-span-7"
          action={
            <Segmented
              tabs={TRACE_TABS}
              value={channel}
              onChange={setChannel}
              label="Which reading"
            />
          }
        >
          <DischargeTraceChart
            channel={channel}
            data={profile.dischargeTrace as unknown as Record<string, number>[]}
          />
        </ChartCard>

        <section className="flex flex-col rounded-2xl bg-charcoal p-6 text-on-charcoal sm:p-8 xl:col-span-5">
          <h3 className="font-serif text-2xl font-normal">Fault check</h3>
          <p className="mt-1 text-sm text-on-charcoal-muted">Runs on every reading.</p>
          <div className="mt-6 flex items-center gap-3">
            <span
              className={cn(
                "grid size-10 place-items-center rounded-full",
                cp.stage0Status === "PASS" ? "bg-olive-mid/20 text-olive-mid" : "bg-brick/30",
              )}
            >
              <Check aria-hidden className="size-5" strokeWidth={2.5} />
            </span>
            <div>
              <p className="text-lg font-semibold">
                {cp.stage0Status === "PASS" ? "No fault found" : "Safety limit reached"}
              </p>
              <p className="text-sm text-on-charcoal-muted">Voltage, current and heat in range</p>
            </div>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
            <div>
              <dt className="text-sm text-on-charcoal-muted">Model vs. reading</dt>
              <dd className="stat-display mt-1 text-3xl font-bold">
                {cp.rcResidualMv.toFixed(1)}
                <span className="ml-1 text-base font-medium text-on-charcoal-muted">mV</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-on-charcoal-muted">Drift score</dt>
              <dd className="stat-display mt-1 text-3xl font-bold">{cp.cusumScore.toFixed(2)}</dd>
            </div>
          </dl>
          <p className="mt-auto pt-8 text-sm leading-relaxed text-on-charcoal-muted">
            Research mode: the alarm threshold still has to be tuned on 14 clean runs of our own
            cell.{" "}
            <Link
              href="/fault-diagnosis"
              className="inline-flex items-center gap-1 font-medium text-olive-mid underline-offset-4 hover:underline"
            >
              How it works <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </p>
        </section>
      </div>

      <Disclosure title="Why the monitor sometimes says “Not yet”" hint="The four honest refusals">
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {REFUSAL_CODES.map((rc) => (
            <div
              key={rc.code}
              className={cn(
                "border-t pt-4",
                cp.refusal === rc.code ? "border-olive" : "border-paper-line-strong",
              )}
            >
              <dt className="text-lg font-semibold text-paper-ink">{rc.code}</dt>
              <dd className="mt-1 text-base text-paper-muted">{REFUSAL_PLAIN[rc.code]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-paper-subtle">{profile.benchmarkNote}</p>
      </Disclosure>
    </div>
  );
}

/** A ring that fills to the health percentage. */
function HealthRing({ value, color }: { value: number; color: string }) {
  const reduce = useReducedMotion();
  const r = 78;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, value / 100));
  return (
    <figure className="relative size-52">
      <svg viewBox="0 0 200 200" className="size-full -rotate-90" aria-hidden>
        <circle cx="100" cy="100" r={r} fill="none" stroke="var(--paper-line)" strokeWidth="14" />
        <motion.circle
          cx="100"
          cy="100"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={reduce ? false : { strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - frac) }}
          transition={{ duration: 0.8, ease: EASE }}
        />
      </svg>
      <figcaption className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="stat-display text-5xl font-bold text-paper-ink">
            {value.toFixed(1)}
            <span className="text-2xl">%</span>
          </p>
          <p className="mt-1 text-sm text-paper-muted">health</p>
        </div>
      </figcaption>
    </figure>
  );
}

function LifeChart({
  profile,
  current,
}: {
  profile: ReplayDatasetProfile;
  current: ReplayCheckpoint;
}) {
  const data = profile.checkpoints.map((p) => ({ efc: p.efc, capacityAh: p.capacityAh }));
  const caps = data.map((d) => d.capacityAh);
  const lo = Math.min(profile.eolAh, ...caps) - 0.05;
  const hi = Math.max(...caps) + 0.05;
  return (
    <div className="h-[280px] w-full min-w-0">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 16, right: 16, bottom: 4, left: -4 }}>
          <CartesianGrid stroke="var(--paper-line)" vertical={false} />
          <XAxis
            dataKey="efc"
            type="number"
            domain={["dataMin", "dataMax"]}
            tick={{ fill: "var(--paper-muted)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "var(--paper-line-strong)" }}
            tickFormatter={(v: number) => `${v}`}
          />
          <YAxis
            domain={[lo, hi]}
            tick={{ fill: "var(--paper-muted)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(v: number) => `${v.toFixed(2)}`}
          />
          <Tooltip
            formatter={(v) => [`${Number(v).toFixed(3)} Ah`, "Capacity"]}
            labelFormatter={(l) => `After ${l} full cycles`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--paper-line-strong)",
              background: "var(--paper-card)",
              color: "var(--paper-ink)",
              fontSize: 12,
            }}
          />
          <ReferenceLine
            y={profile.eolAh}
            stroke="var(--terracotta)"
            strokeDasharray="5 5"
            label={{
              value: "end of life",
              position: "insideBottomLeft",
              fill: "var(--terracotta)",
              fontSize: 12,
            }}
          />
          <ReferenceLine x={current.efc} stroke="var(--paper-line-strong)" />
          <Line
            type="monotone"
            dataKey="capacityAh"
            stroke="var(--olive)"
            strokeWidth={3}
            dot={{ r: 3, fill: "var(--olive)", strokeWidth: 0 }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={current.efc}
            y={current.capacityAh}
            r={8}
            fill="var(--paper-card)"
            stroke="var(--olive)"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="-mt-1 text-right text-xs text-paper-subtle">Full cycles (EFC) →</p>
    </div>
  );
}

function Reading({
  label,
  sensor,
  value,
  unit,
  note,
  muted = false,
}: {
  label: string;
  sensor: string;
  value: string;
  unit: string;
  note?: string;
  /** Grey out values that are not live (last reading before the Pi went offline). */
  muted?: boolean;
}) {
  return (
    <div>
      <dt className="text-base text-paper-ink">
        {label} <span className="text-sm text-paper-subtle">· {sensor}</span>
      </dt>
      <dd
        className={cn(
          "stat-display mt-2 text-4xl font-bold lg:text-5xl",
          muted ? "text-paper-subtle" : "text-paper-ink",
        )}
      >
        {value}
        <span className="ml-1.5 text-xl font-semibold text-paper-muted">{unit}</span>
      </dd>
      {note && <dd className="mt-1 text-sm text-paper-muted">{note}</dd>}
    </div>
  );
}

function DischargeTraceChart({
  channel,
  data,
}: {
  channel: TraceChannel;
  data: Record<string, number>[];
}) {
  const common = {
    data,
    xKey: "timeMin",
    xFormatter: (v: string | number) => `${v} min`,
    height: 260,
  } as const;
  if (channel === "voltageV") {
    const series: SplineSeries[] = [{ key: "voltageV", label: "Voltage", color: "var(--olive)" }];
    return (
      <div className="h-[260px] w-full">
        <SplineChart
          {...common}
          ariaLabel="Voltage during one discharge"
          series={series}
          unit="V"
          digits={3}
          yDomain={[2.95, 4.25]}
          reference={{ y: 3.0, label: "3.0 V stop" }}
        />
      </div>
    );
  }
  if (channel === "currentA") {
    const series: SplineSeries[] = [{ key: "currentA", label: "Current", color: "var(--olive)" }];
    return (
      <div className="h-[260px] w-full">
        <SplineChart
          {...common}
          ariaLabel="Current during one discharge"
          series={series}
          unit="A"
          digits={2}
          yDomain={[0, 2.8]}
          reference={{ y: 2.6, label: "2.6 A limit" }}
        />
      </div>
    );
  }
  const series: SplineSeries[] = [
    { key: "cellTempC", label: "Cell", color: "var(--terracotta)" },
    { key: "ambientTempC", label: "Room", color: "var(--paper-subtle)", area: false },
  ];
  return (
    <div className="h-[260px] w-full">
      <SplineChart
        {...common}
        ariaLabel="Cell and room temperature during one discharge"
        series={series}
        unit="°C"
        digits={1}
        yDomain={paddedDomain(0.08, 4)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live station                                                        */
/* ------------------------------------------------------------------ */

type EdgeRecord = EdgeRulRecord;

const READINESS = [
  {
    title: "Voltage and current sensor calibrated",
    detail: "22 Nov 2026 · error down to 28.6 mV and 1.42 mA",
    done: true,
  },
  {
    title: "Both temperature sensors calibrated",
    detail: "23 Nov 2026 · error about 0.18 °C",
    done: true,
  },
  {
    title: "Models timed on the Pi 5",
    detail: "25 Nov 2026 · TREND-W 1.17 ms per discharge",
    done: true,
  },
  {
    title: "Cycle our Samsung 25R cell",
    detail: "Next: 14 clean runs to tune the fault alarm on our own cell",
    done: false,
  },
] as const;

function LiveView({
  station,
  latestEdge,
  loading,
  onShowReplay,
}: {
  station: StationStatus;
  latestEdge: EdgeRecord | null;
  loading: boolean;
  onShowReplay: () => void;
}) {
  const [health, setHealth] = useState<HealthResult | null>(null);
  const [pinging, setPinging] = useState(false);

  const checkHealth = useCallback(async () => {
    setPinging(true);
    setHealth(await pingAppwrite());
    setPinging(false);
  }, []);

  useEffect(() => {
    let alive = true;
    pingAppwrite().then((res) => {
      if (alive) setHealth(res);
    });
    return () => {
      alive = false;
    };
  }, []);

  const live = station.state === "live";
  const latest = station.latest;
  // Honest notes on what the numbers mean, from the station wiring.
  const noCell = latest !== null && latest.voltageV < NO_CELL_BELOW_V;
  const noCurrent = latest !== null && Math.abs(latest.currentA) < NO_CURRENT_BELOW_A;
  const edgeRul = useMemo(() => {
    if (!latestEdge) return null;
    if (latestEdge.status === "OK" && latestEdge.rulEfc !== null)
      return `${latestEdge.rulIsLowerLimit ? "≥ " : ""}${fmt(latestEdge.rulEfc, 0)}`;
    return null;
  }, [latestEdge]);

  return (
    <div className="flex flex-col gap-20 lg:gap-24">
      <section className="rounded-2xl bg-paper-card p-6 ring-1 ring-paper-line sm:p-10">
        <div>
          <p className="text-sm text-paper-muted">Raspberry Pi 5 · {DEFAULT_DEVICE_ID}</p>
          <p
            className={cn(
              "mt-3 font-serif text-[clamp(2.5rem,1.75rem+3vw,4.5rem)] leading-[1.02]",
              live ? "text-olive" : "text-paper-ink",
            )}
          >
            {station.state === "loading" ? "Checking…" : live ? "Live" : "Offline"}
          </p>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-paper-ink">
            {station.state === "loading"
              ? "Looking for the newest reading from the Pi."
              : live
                ? "Readings are coming in from our station right now."
                : latest
                  ? "No reading in the last 15 s, so the Pi is off or offline."
                  : "The Pi is off. Numbers appear when it sends readings."}
          </p>
          <div className="mt-4">
            <StationBadge status={station} />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-sm text-paper-muted">
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  health === null ? "bg-paper-subtle" : health.ok ? "bg-olive" : "bg-terracotta",
                )}
              />
              Cloud database:{" "}
              {health === null
                ? "checking…"
                : health.ok
                  ? `reachable (${health.latencyMs} ms)`
                  : "not reachable"}
            </span>
            <button
              type="button"
              onClick={checkHealth}
              disabled={pinging}
              className="inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm font-medium text-paper-ink ring-1 ring-paper-line-strong transition-colors hover:bg-paper-alt"
            >
              <RefreshCw aria-hidden className={cn("size-3.5", pinging && "animate-spin")} />
              Check again
            </button>
          </div>
        </div>
      </section>

      <section aria-label="Our station">
        <h2 className="font-serif text-3xl font-normal text-paper-ink">Our station</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <figure className="lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="/images/v4/station-top.webp"
                alt="Top view of our test station: power supply, breadboard, sensors, Raspberry Pi 5, fan and the 18650 cell holder on a wooden board"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-sm text-paper-muted">From above</figcaption>
          </figure>
          <figure className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:aspect-auto lg:h-[calc(100%-2rem)]">
              <Image
                src="/images/v4/station-angle.webp"
                alt="Angled view of our test station with the Raspberry Pi 5 and the 18650 cell holder in front"
                fill
                sizes="(min-width: 1024px) 36vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-sm text-paper-muted">From the side</figcaption>
          </figure>
        </div>
      </section>

      <section aria-label="Live sensor readings">
        <h2 className="font-serif text-3xl font-normal text-paper-ink">What the sensors read</h2>
        <p className="mt-2 text-sm text-paper-muted tabular-nums">
          {latest
            ? `${live ? "Newest reading" : "Last reading before the Pi went offline"} · ${fmtCairoDateTime(latest.timestamp)} (Cairo)`
            : "No reading yet"}
        </p>
        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-paper-line-strong pt-8 lg:grid-cols-4">
          <Reading
            label="Voltage"
            sensor="INA219"
            note={
              noCell
                ? "No cell on the sensor: the cell switch is open or the cell is out."
                : undefined
            }
            value={latest ? fmt(latest.voltageV, 3) : PLACEHOLDER}
            muted={!live}
            unit="V"
          />
          <Reading
            label="Current"
            sensor="INA219"
            note={
              noCurrent
                ? "No load is wired, so no current flows. The small negative value is the calibration offset at zero."
                : undefined
            }
            value={latest ? fmt(latest.currentA, 3) : PLACEHOLDER}
            muted={!live}
            unit="A"
          />
          <Reading
            label="Cell temperature"
            sensor="DS18B20"
            value={latest ? fmt(latest.cellTempC, 1) : PLACEHOLDER}
            muted={!live}
            unit="°C"
          />
          <Reading
            label="Room temperature"
            sensor="DHT11"
            value={latest ? fmt(latest.ambientTempC, 1) : PLACEHOLDER}
            muted={!live}
            unit="°C"
          />
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <ChartCard title="Getting the station ready" className="xl:col-span-7">
          <ol className="flex flex-col">
            {READINESS.map((r, idx) => (
              <li
                key={r.title}
                className="flex gap-4 border-t border-paper-line py-4 first:border-t-0 first:pt-0"
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                    r.done ? "bg-olive text-white" : "text-amber-muted ring-2 ring-amber-muted",
                  )}
                >
                  {r.done ? <Check aria-hidden className="size-4" strokeWidth={3} /> : idx + 1}
                </span>
                <div>
                  <p className="text-base font-medium text-paper-ink">{r.title}</p>
                  <p className="mt-0.5 text-sm text-paper-muted">{r.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </ChartCard>

        <section className="flex flex-col rounded-2xl bg-charcoal p-6 text-on-charcoal sm:p-8 xl:col-span-5">
          <h3 className="font-serif text-2xl font-normal">Latest life prediction from the Pi</h3>
          {latestEdge ? (
            <>
              <p className="mt-6 text-sm text-on-charcoal-muted">
                {latestEdge.cellId} · discharge #{latestEdge.dischargeNo} · {latestEdge.sourceLabel}
              </p>
              <p className="stat-display mt-2 text-6xl font-bold">
                {edgeRul ?? "Not yet"}
                {edgeRul && (
                  <span className="ml-2 text-2xl font-semibold text-on-charcoal-muted">cycles</span>
                )}
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
                <div>
                  <dt className="text-sm text-on-charcoal-muted">Health</dt>
                  <dd className="stat-display mt-1 text-2xl font-bold">
                    {latestEdge.sohMeasured != null
                      ? `${(latestEdge.sohMeasured * 100).toFixed(1)}%`
                      : PLACEHOLDER}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-on-charcoal-muted">Status</dt>
                  <dd className="stat-display mt-1 text-2xl font-bold">
                    {latestEdge.status === "OK" ? latestEdge.risk : latestEdge.status}
                  </dd>
                </div>
              </dl>
              <p className="mt-6 text-sm leading-relaxed text-on-charcoal-muted">
                {latestEdge.reason}
              </p>
            </>
          ) : (
            <p className="mt-6 text-base leading-relaxed text-on-charcoal-muted">
              {loading
                ? "Checking the cloud log…"
                : "No prediction uploaded yet. A brand-new cell first answers HISTORY, then TREND, until it has enough discharges."}
            </p>
          )}
          <div className="mt-auto flex flex-wrap gap-3 pt-8">
            <button
              type="button"
              onClick={onShowReplay}
              className="inline-flex items-center gap-1.5 rounded-pill bg-olive-mid px-4 py-2 text-sm font-semibold text-charcoal transition-opacity hover:opacity-90"
            >
              Watch a replay instead
            </button>
            <Link
              href="/rul"
              className="inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-medium text-on-charcoal ring-1 ring-white/20 hover:bg-white/5"
            >
              How the prediction works <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
