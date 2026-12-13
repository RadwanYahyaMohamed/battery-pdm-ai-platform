"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Cpu,
  Database,
  Gauge,
  HeartPulse,
  Hourglass,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
  ThermometerSun,
  Zap,
} from "lucide-react";
import { REPLAY_PROFILES, type OperatorRisk } from "@/data/replay-profiles";
import { REFUSAL_CODES } from "@/data/rul-results";
import { STAGE0_RULES } from "@/data/fault-plan";
import { appwriteConfig, DEFAULT_DEVICE_ID } from "@/lib/config";
import { IMAGES } from "@/lib/images";
import { getEdgeRulRecords, pingAppwrite, type HealthResult } from "@/lib/services";
import { useLiveReadings } from "@/hooks/use-live-readings";
import { useService } from "@/hooks/use-service";
import { fmt, fmtTime, PLACEHOLDER } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EdgeSourceLabel } from "@/types";
import {
  ChartLegend,
  SplineChart,
  paddedDomain,
  type SplineSeries,
} from "@/components/charts/spline-chart";
import { EvidenceBadge } from "./evidence-badge";
import { Panel } from "./panel";
import { PillTabs } from "./pill-tabs";
import { StatusDot } from "./status-dot";
import { StatusPill, type PillTone } from "./status-pill";

type OperatingMode = "replay" | "live";
type TraceChannel = "voltageV" | "currentA" | "temp";

const RISK_TONE: Record<OperatorRisk, PillTone> = {
  OK: "ok",
  WATCH: "warn",
  "REPLACE-SOON": "fault",
};

const TRACE_TABS: { value: TraceChannel; label: string }[] = [
  { value: "voltageV", label: "Bus Voltage" },
  { value: "currentA", label: "Current" },
  { value: "temp", label: "Temperature" },
];

const EDGE_SOURCE_TONE: Record<EdgeSourceLabel, PillTone> = {
  RIG: "ok",
  REPLAY: "info",
  DEMO: "warn",
  SYNTHETIC: "warn",
};

const fetchEdgeRecords = () => getEdgeRulRecords(10);

export function LiveDashboard() {
  const [modeOverride, setModeOverride] = useState<OperatingMode | null>(null);
  const [profileId, setProfileId] = useState<string>(REPLAY_PROFILES[0].id);
  const [checkpointIdx, setCheckpointIdx] = useState<number>(REPLAY_PROFILES[0].defaultIndex);
  const [traceChannel, setTraceChannel] = useState<TraceChannel>("voltageV");

  // Appwrite live status & edge RUL records
  const { readings, latest, loading: liveLoading } = useLiveReadings(60);
  const edgeRecords = useService(fetchEdgeRecords);
  const edgeList = edgeRecords.data ?? [];
  const hasRigRecord = edgeList.some((r) => r.sourceLabel === "RIG");
  const latestEdge = edgeList.find((r) => r.sourceLabel === "RIG") ?? edgeList[0] ?? null;
  const mode: OperatingMode = modeOverride ?? (hasRigRecord ? "live" : "replay");

  const [health, setHealth] = useState<HealthResult | null>(null);
  const [pinging, setPinging] = useState(false);

  const checkHealth = useCallback(async () => {
    setPinging(true);
    setHealth(await pingAppwrite());
    setPinging(false);
  }, []);

  useEffect(() => {
    if (mode !== "live") return;
    let alive = true;
    pingAppwrite().then((res) => {
      if (alive) setHealth(res);
    });
    return () => {
      alive = false;
    };
  }, [mode]);

  const profile = useMemo(
    () => REPLAY_PROFILES.find((p) => p.id === profileId) ?? REPLAY_PROFILES[0],
    [profileId],
  );

  const safeIdx = Math.min(checkpointIdx, profile.checkpoints.length - 1);
  const cp = profile.checkpoints[safeIdx];

  const handleProfileChange = (nextId: string) => {
    const next = REPLAY_PROFILES.find((p) => p.id === nextId) ?? REPLAY_PROFILES[0];
    setProfileId(next.id);
    setCheckpointIdx(next.defaultIndex);
  };

  const hasLiveTelemetry = readings.length > 0 && latest !== undefined;

  return (
    <div className="flex flex-col gap-5">
      {/* Honest Operating Mode Switcher */}
      <section
        aria-label="Operating mode"
        className="flex flex-col gap-3 rounded-card bg-surface p-4 shadow-1 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          role="tablist"
          aria-label="Telemetry source mode"
          className="grid grid-cols-1 gap-1.5 rounded-inner bg-surface-muted p-1 sm:inline-flex sm:rounded-pill"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "replay"}
            onClick={() => setModeOverride("replay")}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-pill px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm",
              mode === "replay" ? "bg-ink text-on-ink shadow-1" : "text-fg-muted hover:text-fg",
            )}
          >
            <Database aria-hidden className={cn("size-4", mode === "replay" && "text-lime")} />
            Demo / Offline Replay
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "live"}
            onClick={() => setModeOverride("live")}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-pill px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm",
              mode === "live" ? "bg-ink text-on-ink shadow-1" : "text-fg-muted hover:text-fg",
            )}
          >
            <Radio aria-hidden className={cn("size-4", mode === "live" && "text-lime")} />
            Live Edge Station (Pi 5)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {mode === "replay" ? (
            <>
              <EvidenceBadge kind="offline" label={`DEMO / REPLAY · ${profile.shortName}`} />
              <span className="num rounded-pill bg-surface-muted px-3 py-1 font-semibold text-fg">
                {profile.id === "nasa-b0005"
                  ? "Cell: NASA B0005 (18650 · 2.0 Ah)"
                  : "Cell: Samsung INR18650-25R (2.5 Ah)"}
              </span>
            </>
          ) : (
            <>
              <StatusPill
                tone={
                  hasLiveTelemetry
                    ? "ok"
                    : latestEdge
                      ? EDGE_SOURCE_TONE[latestEdge.sourceLabel]
                      : "warn"
                }
              >
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
                {hasLiveTelemetry
                  ? `RIG · Live @ ${fmtTime(latest.timestamp)}`
                  : latestEdge
                    ? `${latestEdge.sourceLabel} · ${latestEdge.cellId} #${latestEdge.dischargeNo}`
                    : "DEMO / STANDBY · Awaiting Rig Log"}
              </StatusPill>
              <span className="num text-fg-muted">ISEF EBED-10 · {DEFAULT_DEVICE_ID}</span>
            </>
          )}
        </div>
      </section>

      <AnimatePresence mode="wait">
        {mode === "replay" ? (
          <motion.div
            key="replay-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            {/* Benchmark selector + cycle scrubber with subtle visual backdrop */}
            <section className="relative overflow-hidden rounded-card bg-ink p-5 text-on-ink shadow-2">
              <Image
                src={
                  profile.id === "samsung-25r"
                    ? IMAGES.curatedSamsung25r.src
                    : IMAGES.oscilloscope.src
                }
                alt=""
                fill
                sizes="100vw"
                className="object-cover opacity-15"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/75"
              />
              <div className="relative">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <EvidenceBadge
                        kind="offline"
                        label={`Replay Mode · ${profile.shortName}`}
                        tone="dark"
                      />
                      <span className="num rounded-pill border border-white/15 bg-ink-muted px-3 py-1 text-xs font-semibold text-on-ink">
                        {profile.id === "nasa-b0005"
                          ? "Cell: NASA B0005 (18650 · 2.0 Ah)"
                          : "Cell: Samsung INR18650-25R (2.5 Ah)"}
                      </span>
                      <span className="num rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
                        Checkpoint: {cp.efc} EFC
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-lg font-bold tracking-tight sm:text-xl">
                      {profile.name}
                    </h2>
                    <p className="mt-1 text-xs text-on-ink-muted">{profile.protocolSummary}</p>
                  </div>

                  {/* Dataset toggle pills */}
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {REPLAY_PROFILES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleProfileChange(p.id)}
                        className={cn(
                          "rounded-pill px-4 py-2 text-xs font-semibold transition-colors",
                          p.id === profile.id
                            ? "bg-lime text-on-lime"
                            : "bg-ink-muted text-on-ink hover:bg-on-ink/15",
                        )}
                      >
                        {p.shortName}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lifecycle scrubber */}
                <div className="mt-5 flex flex-col gap-3 rounded-inner bg-ink-card p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous lifecycle checkpoint"
                      disabled={safeIdx <= 0}
                      onClick={() => setCheckpointIdx((i) => Math.max(0, i - 1))}
                      className="grid size-9 place-items-center rounded-full bg-ink-muted text-on-ink transition-colors hover:bg-on-ink/15 disabled:opacity-40"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next lifecycle checkpoint"
                      disabled={safeIdx >= profile.checkpoints.length - 1}
                      onClick={() =>
                        setCheckpointIdx((i) => Math.min(profile.checkpoints.length - 1, i + 1))
                      }
                      className="grid size-9 place-items-center rounded-full bg-ink-muted text-on-ink transition-colors hover:bg-on-ink/15 disabled:opacity-40"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="replay-scrubber" className="font-medium text-on-ink-muted">
                        Scrub Degradation Lifecycle ({profile.checkpoints[0].efc} →{" "}
                        {profile.checkpoints[profile.checkpoints.length - 1].efc} EFC)
                      </label>
                      <span className="num font-semibold text-lime">
                        SOH {cp.sohPct.toFixed(1)}% · Q = {cp.capacityAh.toFixed(3)} Ah
                      </span>
                    </div>
                    <input
                      id="replay-scrubber"
                      type="range"
                      min={0}
                      max={profile.checkpoints.length - 1}
                      value={safeIdx}
                      onChange={(e) => setCheckpointIdx(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer accent-lime"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Strictly Supported Hardware Telemetry Channels (4 cards) */}
            <section aria-label="Supported sensor telemetry channels">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <TelemetryCard
                  icon={Zap}
                  label="Bus Voltage"
                  sensor="INA219 · I²C 0x40"
                  value={cp.busVoltageV.toFixed(3)}
                  unit="V"
                  hint="Calibrated high-side bus channel"
                />
                <TelemetryCard
                  icon={Activity}
                  label="Bidirectional Current"
                  sensor="INA219 · 0.1 Ω R100"
                  value={cp.currentA.toFixed(2)}
                  unit="A"
                  hint={`${Math.round(cp.currentA * 1000)} mA (+ discharge)`}
                />
                <TelemetryCard
                  icon={Thermometer}
                  label="Cell Surface Temp"
                  sensor="DS18B20 · GPIO4"
                  value={cp.cellTempC.toFixed(1)}
                  unit="°C"
                  hint={`ΔT = +${(cp.cellTempC - cp.ambientTempC).toFixed(1)} °C above ambient`}
                />
                <TelemetryCard
                  icon={ThermometerSun}
                  label="Ambient Temp"
                  sensor="DHT11 · GPIO22 (Calibrated)"
                  value={cp.ambientTempC.toFixed(1)}
                  unit="°C"
                  hint="Ambient baseline for ΔT · humidity not used"
                />
              </div>
            </section>

            {/* Track 2 Prognostics + Risk & Refusal Status */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <Panel
                title="Track 2 · SOH & RUL Prognostics"
                icon={Hourglass}
                source="replay"
                menu={false}
                className="lg:col-span-5"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-inner bg-lime p-4 text-on-lime">
                    <p className="text-xs font-semibold text-on-lime/75">Estimated SOH</p>
                    <p className="num mt-1.5 text-3xl leading-none font-bold tracking-tight">
                      {cp.sohPct.toFixed(1)}
                      <span className="ml-0.5 text-base font-medium">%</span>
                    </p>
                    <p className="num mt-2 text-xs text-on-lime/80">
                      Q = {cp.capacityAh.toFixed(3)} Ah / {profile.qRefAh.toFixed(3)} Ah
                    </p>
                  </div>

                  <div className="rounded-inner bg-surface-muted p-4">
                    <p className="text-xs font-semibold text-fg-muted">RUL Estimate (EFC)</p>
                    <p className="num mt-1.5 text-3xl leading-none font-bold tracking-tight">
                      {cp.rulEfc !== null ? cp.rulEfc : PLACEHOLDER}
                      {cp.rulEfc !== null && (
                        <span className="ml-1 text-sm font-medium text-fg-muted">EFC</span>
                      )}
                    </p>
                    <p className="num mt-2 text-xs text-fg-muted">
                      {cp.rulLowEfc !== null && cp.rulHighEfc !== null
                        ? `5–95% line-fit range: ${cp.rulLowEfc}–${cp.rulHighEfc} EFC`
                        : "Withheld by refusal guard"}
                    </p>
                  </div>
                </div>

                {/* Operator Risk & Refusal Code badges */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-inner border border-line p-3.5">
                    <p className="text-xs text-fg-muted">Operator Risk Level</p>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusPill tone={RISK_TONE[cp.risk]}>
                        <span aria-hidden className="size-1.5 rounded-full bg-current" />
                        {cp.risk}
                      </StatusPill>
                    </div>
                  </div>
                  <div className="rounded-inner border border-line p-3.5">
                    <p className="text-xs text-fg-muted">Refusal Code</p>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusPill tone={cp.refusal === "NONE" ? "ok" : "info"}>
                        {cp.refusal === "NONE" ? "ACTIVE · NO REFUSAL" : `REFUSAL: ${cp.refusal}`}
                      </StatusPill>
                    </div>
                  </div>
                </div>

                <p className="mt-3 rounded-inner bg-surface-muted px-3.5 py-2.5 text-xs leading-relaxed text-fg-muted">
                  <strong className="font-semibold text-fg">Forecaster Note:</strong>{" "}
                  {cp.refusalReason} (Offline ground truth at {cp.efc} EFC:{" "}
                  <span className="num font-semibold text-fg">{cp.trueRulEfc} EFC</span> remaining.)
                </p>

                {/* Refusal code legend */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {REFUSAL_CODES.map((rc) => (
                    <span
                      key={rc.code}
                      title={rc.meaning}
                      className={cn(
                        "num rounded-pill px-2.5 py-1 text-[11px] font-semibold",
                        cp.refusal === rc.code
                          ? "bg-indigo text-on-indigo"
                          : "bg-surface-muted text-fg-muted",
                      )}
                    >
                      {rc.code}
                    </span>
                  ))}
                </div>
              </Panel>

              {/* Degradation Curve (SOH & Capacity vs EFC) */}
              <Panel
                tone="dark"
                title="Capacity & SOH Degradation Replay"
                icon={HeartPulse}
                source="replay"
                menu={false}
                className="lg:col-span-7"
              >
                <ChartLegend
                  tone="dark"
                  series={[
                    { key: "capacityAh", label: "Discharge Capacity (Ah)", color: "var(--lime)" },
                  ]}
                  reference={{ label: `80% SOH EOL (${profile.eolAh.toFixed(2)} Ah)` }}
                  className="mb-2"
                />
                <div className="h-[260px] w-full">
                  <SplineChart
                    ariaLabel={`${profile.name} capacity degradation across equivalent full cycles`}
                    data={profile.checkpoints.map((p) => ({
                      efc: p.efc,
                      capacityAh: p.capacityAh,
                    }))}
                    xKey="efc"
                    xFormatter={(v) => `${v} EFC`}
                    series={[{ key: "capacityAh", label: "Capacity", color: "var(--lime)" }]}
                    tone="dark"
                    unit="Ah"
                    digits={3}
                    height={260}
                    yDomain={paddedDomain(0.04, 0.15)}
                    reference={{ y: profile.eolAh, label: `EOL ${profile.eolAh.toFixed(2)} Ah` }}
                  />
                </div>
                <p className="mt-3 text-xs text-on-ink-muted">{profile.benchmarkNote}</p>
              </Panel>
            </div>

            {/* Discharge Waveform + Fault Track v4 Diagnostic Panel */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <Panel
                title="Single-Cycle Discharge Telemetry Replay"
                icon={Gauge}
                source="replay"
                menu={false}
                className="lg:col-span-7"
                action={
                  <PillTabs
                    tabs={TRACE_TABS}
                    value={traceChannel}
                    onChange={setTraceChannel}
                    label="Telemetry trace channel"
                    className="hidden sm:flex"
                  />
                }
              >
                <PillTabs
                  tabs={TRACE_TABS}
                  value={traceChannel}
                  onChange={setTraceChannel}
                  label="Telemetry trace channel"
                  className="mb-3 self-start sm:hidden"
                />
                <DischargeTraceChart
                  channel={traceChannel}
                  data={profile.dischargeTrace as unknown as Record<string, number>[]}
                />
                <p className="mt-3 text-xs text-fg-muted">
                  X axis: elapsed discharge time (minutes). Shows only the four physical channels
                  measured by our Raspberry Pi 5 sensor bus (INA219 V/I, DS18B20 cell temp, DHT11
                  ambient temp).
                </p>
              </Panel>

              {/* Fault Track v4 Diagnostic Panel */}
              <Panel
                title="Track 1 · Fault Diagnostics (v4)"
                icon={ShieldAlert}
                menu={false}
                badge={<EvidenceBadge kind="in-progress" label="Pre-Deployment Research Mode" />}
                className="lg:col-span-5"
              >
                <p className="rounded-inner bg-warn-soft px-3.5 py-2.5 text-xs leading-relaxed text-warn-text">
                  <strong>Pending On-Cell CUSUM Calibration:</strong> Offline v4 on Samsung 25R
                  reaches 99.3% fault-type isolation, but 64.1% detection and 6.9% false alarms stay
                  below our ≥ 80% / ≤ 5% target bar until calibrated on ≥ 14 clean rig cycles.
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-inner bg-surface-muted p-3">
                    <dt className="text-fg-muted">Stage-0 Interlock</dt>
                    <dd className="mt-1 flex items-center gap-1.5 font-bold text-ok-text">
                      <ShieldCheck aria-hidden className="size-4" />
                      {cp.stage0Status}
                    </dd>
                  </div>
                  <div className="rounded-inner bg-surface-muted p-3">
                    <dt className="text-fg-muted">1-RC Residual RMS</dt>
                    <dd className="num mt-1 text-base font-bold">
                      {cp.rcResidualMv.toFixed(1)} mV
                    </dd>
                  </div>
                  <div className="rounded-inner bg-surface-muted p-3">
                    <dt className="text-fg-muted">CUSUM Monitor</dt>
                    <dd className="num mt-1 text-base font-bold">{cp.cusumScore.toFixed(2)}</dd>
                  </div>
                  <div className="rounded-inner bg-surface-muted p-3">
                    <dt className="text-fg-muted">MATLAB-to-NumPy Parity</dt>
                    <dd className="num mt-1 font-bold text-indigo">≤ 1.14e-12</dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-fg-muted">
                    Stage-0 Deterministic Safety Guards
                  </p>
                  <ul className="flex flex-col gap-1.5 text-xs">
                    {STAGE0_RULES.slice(0, 3).map((r) => (
                      <li
                        key={r.rule}
                        className="flex items-center justify-between gap-2 rounded-control bg-surface-muted/80 px-3 py-2"
                      >
                        <span className="font-medium">{r.rule}</span>
                        <span className="num font-semibold text-fg-muted">{r.threshold}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-4">
                  <Link
                    href="/fault-diagnosis"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold underline-offset-4 hover:underline"
                  >
                    View Fault v1 → v4 Progression <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                </div>
              </Panel>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="live-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            {/* Honest Live Edge Station Standby / Active Visual Split Header */}
            <section className="relative overflow-hidden rounded-card bg-ink p-6 text-on-ink shadow-2">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                <div className="flex flex-col gap-4 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={hasLiveTelemetry ? "ok" : "warn"}>
                        <span aria-hidden className="size-1.5 rounded-full bg-current" />
                        {hasLiveTelemetry
                          ? "Live Ingestion Active"
                          : "Live Edge Rig · Ready / Calibrated"}
                      </StatusPill>
                      <span className="num rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
                        3 / 3 Sensors Calibrated
                      </span>
                      <span className="num rounded-pill bg-ink-muted px-3 py-1 text-xs text-on-ink-muted">
                        DB: {appwriteConfig.databaseId}
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
                      {hasLiveTelemetry
                        ? "Streaming Live Telemetry from Raspberry Pi 5"
                        : "Edge Rig Calibrated (3/3) — Ready for Endurance Cycling"}
                    </h2>
                    <p className="mt-2 text-sm text-on-ink-muted">
                      {hasLiveTelemetry
                        ? `Receiving live Appwrite Realtime rows from ${latest.deviceId}.`
                        : "All 3 rig sensors (INA219, DS18B20, DHT11) are calibrated across 1,022 lab readings and Appwrite tables are provisioned. Zero fabricated live cycles are displayed until physical endurance runs begin."}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-2 rounded-inner bg-ink-card p-4 sm:max-w-md">
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-xs font-semibold">
                        <Cloud aria-hidden className="size-4 text-lime" />
                        Appwrite Backend
                      </span>
                      <button
                        type="button"
                        onClick={checkHealth}
                        disabled={pinging}
                        className="inline-flex items-center gap-1 rounded-pill bg-ink-muted px-2.5 py-1 text-[11px] font-semibold text-on-ink hover:bg-on-ink/15"
                      >
                        <RefreshCw className={cn("size-3", pinging && "animate-spin")} />
                        Ping
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <StatusDot
                        status={health === null ? "unknown" : health.ok ? "online" : "offline"}
                      />
                      {health === null
                        ? "Checking endpoint…"
                        : health.ok
                          ? `Reachable (${health.latencyMs} ms)`
                          : "Unreachable"}
                    </div>
                    <p className="num text-[11px] text-on-ink-muted">
                      {health?.checkedAt
                        ? `Last checked ${fmtTime(health.checkedAt)}`
                        : appwriteConfig.endpoint || "Endpoint configured via env"}
                    </p>
                  </div>
                </div>

                {/* Real Hardware Station Preview (Raspberry Pi 5 + Bench Fixture) */}
                <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                  <figure className="group relative aspect-[4/3] overflow-hidden rounded-inner border border-white/10 bg-ink-card">
                    <Image
                      src={IMAGES.calibBenchWiring.src}
                      alt={IMAGES.calibBenchWiring.alt}
                      fill
                      sizes="(min-width: 1024px) 18vw, 48vw"
                      className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent"
                    />
                    <figcaption className="absolute right-2.5 bottom-2.5 left-2.5 text-[11px] font-semibold text-on-ink">
                      18650 Test Bench
                    </figcaption>
                  </figure>
                  <figure className="group relative aspect-[4/3] overflow-hidden rounded-inner border border-white/10 bg-ink-card">
                    <Image
                      src={IMAGES.raspberryPi.src}
                      alt={IMAGES.raspberryPi.alt}
                      fill
                      sizes="(min-width: 1024px) 18vw, 48vw"
                      className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent"
                    />
                    <figcaption className="absolute right-2.5 bottom-2.5 left-2.5 text-[11px] font-semibold text-on-ink">
                      Raspberry Pi 5 · {DEFAULT_DEVICE_ID}
                    </figcaption>
                  </figure>
                </div>
              </div>
            </section>

            {/* Live Channels (zero fabricated values when standby) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <TelemetryCard
                icon={Zap}
                label="Bus Voltage"
                sensor="INA219 · I²C 0x40 (Calibrated · 28.6 mV)"
                value={hasLiveTelemetry ? fmt(latest.voltageV, 3) : PLACEHOLDER}
                unit="V"
                hint={
                  hasLiveTelemetry
                    ? `RIG · Live @ ${fmtTime(latest.timestamp)}`
                    : "Calibrated · awaiting live sensor stream"
                }
              />
              <TelemetryCard
                icon={Activity}
                label="Bidirectional Current"
                sensor="INA219 · 0.1 Ω R100 (Calibrated · 1.42 mA)"
                value={hasLiveTelemetry ? fmt(latest.currentA, 3) : PLACEHOLDER}
                unit="A"
                hint={
                  hasLiveTelemetry
                    ? `RIG · Live @ ${fmtTime(latest.timestamp)}`
                    : "Calibrated · awaiting live sensor stream"
                }
              />
              <TelemetryCard
                icon={Thermometer}
                label="Cell Surface Temp"
                sensor="DS18B20 · GPIO4 (Calibrated · 0.18 °C)"
                value={hasLiveTelemetry ? fmt(latest.cellTempC, 1) : PLACEHOLDER}
                unit="°C"
                hint={
                  hasLiveTelemetry
                    ? `RIG · Live @ ${fmtTime(latest.timestamp)}`
                    : "Calibrated (n=409) · awaiting live sensor stream"
                }
              />
              <TelemetryCard
                icon={ThermometerSun}
                label="Ambient Temp"
                sensor="DHT11 · GPIO22 (Calibrated · 0.18 °C)"
                value={hasLiveTelemetry ? fmt(latest.ambientTempC, 1) : PLACEHOLDER}
                unit="°C"
                hint={
                  hasLiveTelemetry
                    ? `RIG · Live @ ${fmtTime(latest.timestamp)} · humidity unused`
                    : "Calibrated (n=378) · humidity not used"
                }
              />
            </div>

            {/* Live Ingestion Readiness Checklist */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <Panel
                title="Edge Station Ingestion Readiness"
                icon={Cpu}
                menu={false}
                className="lg:col-span-7"
              >
                <ul className="flex flex-col gap-3 text-sm">
                  {[
                    {
                      title: "INA219 Voltage & Current Lab Calibration",
                      status: "completed" as const,
                      detail:
                        "Verified 22 Nov 2026 (n = 235 samples, V MAE 28.6 mV / R² = 0.99995, I MAE 1.42 mA).",
                    },
                    {
                      title: "DS18B20 & DHT11 Thermal Lab Calibration",
                      status: "completed" as const,
                      detail:
                        "Verified 23 Nov 2026: DS18B20 (n = 409, MAE 0.175 °C, R² = 0.999974) & DHT11 (n = 378, MAE 0.177 °C, 38.7% RH).",
                    },
                    {
                      title: "Samsung INR18650-25R Endurance Cycling",
                      status: "in-progress" as const,
                      detail:
                        "Rig is 3/3 calibrated & ready; next step is running ≥ 14 clean baseline cycles to calibrate per-cell CUSUM thresholds.",
                    },
                    {
                      title: "Raspberry Pi 5 Runtime Latency & Memory Profiling",
                      status: "completed" as const,
                      detail:
                        "Measured 25 Nov 2026 on Pi 5 (Python 3.13.5 / NumPy 2.5.5, CPU 29.6 → 38.9 °C): TREND-W 1.165 ms/discharge; ANN 0.016 ms, SVR 0.066 ms, RF 2.771 ms; parity ≤ 1.14e-12.",
                    },
                  ].map((item) => (
                    <li
                      key={item.title}
                      className="flex flex-col justify-between gap-2 rounded-inner bg-surface-muted p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold">{item.title}</p>
                        <p className="mt-0.5 text-xs text-fg-muted">{item.detail}</p>
                      </div>
                      <EvidenceBadge kind={item.status} className="self-start sm:self-center" />
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel
                title="Live Prognostics & Safety Guard"
                icon={AlertTriangle}
                menu={false}
                badge={
                  <StatusPill tone={latestEdge ? EDGE_SOURCE_TONE[latestEdge.sourceLabel] : "warn"}>
                    {latestEdge ? latestEdge.sourceLabel : "DEMO"}
                  </StatusPill>
                }
                className="lg:col-span-5"
              >
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-inner bg-surface-muted p-3.5">
                    <dt className="text-fg-muted">Health h (SOH)</dt>
                    <dd className="num mt-1 text-xl font-bold">
                      {latestEdge?.sohMeasured !== null && latestEdge?.sohMeasured !== undefined
                        ? `${(latestEdge.sohMeasured * 100).toFixed(1)}%`
                        : PLACEHOLDER}
                    </dd>
                  </div>
                  <div className="rounded-inner bg-surface-muted p-3.5">
                    <dt className="text-fg-muted">Edge RUL (TREND-W)</dt>
                    <dd className="num mt-1 text-xl font-bold">
                      {latestEdge && latestEdge.status === "OK" && latestEdge.rulEfc !== null
                        ? `${latestEdge.rulIsLowerLimit ? "≥ " : ""}${fmt(latestEdge.rulEfc, 1)} EFC`
                        : latestEdge
                          ? `Refused (${latestEdge.status})`
                          : PLACEHOLDER}
                    </dd>
                    {latestEdge?.status === "OK" &&
                      latestEdge.rulLoEfc !== null &&
                      latestEdge.rulHiEfc !== null && (
                        <p className="num mt-1 text-[11px] text-fg-muted">
                          5–95% line-fit: {fmt(latestEdge.rulLoEfc, 1)}–
                          {fmt(latestEdge.rulHiEfc, 1)} EFC
                        </p>
                      )}
                  </div>
                  <div className="rounded-inner bg-surface-muted p-3.5">
                    <dt className="text-fg-muted">Operator Risk</dt>
                    <dd className="mt-1.5">
                      <StatusPill
                        tone={
                          latestEdge?.risk === "OK"
                            ? "ok"
                            : latestEdge?.risk === "WATCH"
                              ? "warn"
                              : latestEdge?.risk === "REPLACE-SOON"
                                ? "fault"
                                : "neutral"
                        }
                      >
                        {latestEdge ? latestEdge.risk : "STANDBY"}
                      </StatusPill>
                    </dd>
                  </div>
                  <div className="rounded-inner bg-surface-muted p-3.5">
                    <dt className="text-fg-muted">Refusal / Status Code</dt>
                    <dd className="mt-1.5">
                      <StatusPill tone={latestEdge?.status === "OK" ? "ok" : "info"}>
                        {latestEdge ? latestEdge.status : "HISTORY"}
                      </StatusPill>
                    </dd>
                  </div>
                </dl>
                {latestEdge ? (
                  <p className="mt-3 rounded-inner bg-surface-muted px-3.5 py-2.5 text-xs leading-relaxed text-fg-muted">
                    <strong className="font-semibold text-fg">
                      {latestEdge.cellId} #{latestEdge.dischargeNo} ({latestEdge.modelName} ·{" "}
                      {latestEdge.modelVersion || "frozen"}
                      {latestEdge.piLatencyMs !== null
                        ? ` · ${latestEdge.piLatencyMs.toFixed(2)} ms`
                        : ""}
                      ):
                    </strong>{" "}
                    {latestEdge.reason}
                  </p>
                ) : (
                  <p className="mt-4 text-xs leading-relaxed text-fg-muted">
                    {liveLoading || edgeRecords.loading
                      ? "Querying Appwrite edge_rul_records…"
                      : "Awaiting Raspberry Pi 5 edge_rul_records uploads. Offline Demo/Replay remains default until a real RIG record arrives."}
                  </p>
                )}
                <p className="mt-2 text-[11px] leading-relaxed text-fg-subtle">
                  ISEF EBED-10 limitations: not validated on the real rig yet; Fault-ID (v1–v4) did
                  not meet pre-registered criteria; 5–95% RUL range is a straight-line fit range.
                </p>
                <div className="mt-auto flex flex-wrap gap-3 pt-4">
                  <Link
                    href="/rul"
                    className="inline-flex items-center gap-1.5 rounded-pill bg-ink px-4 py-2 text-xs font-semibold text-on-ink hover:opacity-90"
                  >
                    Inspect Edge RUL Log <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setModeOverride("replay")}
                    className="inline-flex items-center gap-1.5 rounded-pill bg-surface-muted px-4 py-2 text-xs font-semibold text-fg hover:bg-surface-sunken"
                  >
                    Switch to Demo / Replay
                  </button>
                </div>
              </Panel>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TelemetryCard({
  icon: Icon,
  label,
  sensor,
  value,
  unit,
  hint,
}: {
  icon: typeof Zap;
  label: string;
  sensor: string;
  value: string;
  unit: string;
  hint: string;
}) {
  return (
    <article className="flex flex-col justify-between rounded-card bg-surface p-5 shadow-1">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-fg-muted">{label}</p>
          <p className="mt-0.5 text-[11px] text-fg-subtle">{sensor}</p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted">
          <Icon aria-hidden className="size-4 text-fg" strokeWidth={1.6} />
        </span>
      </div>
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="num text-3xl leading-none font-light tracking-tight">{value}</span>
        <span className="text-sm font-medium text-fg-muted">{unit}</span>
      </div>
      <p className="mt-2.5 text-xs text-fg-muted">{hint}</p>
    </article>
  );
}

function DischargeTraceChart({
  channel,
  data,
}: {
  channel: TraceChannel;
  data: Record<string, number>[];
}) {
  if (channel === "voltageV") {
    const series: SplineSeries[] = [
      { key: "voltageV", label: "Bus Voltage (INA219)", color: "var(--indigo)" },
    ];
    return (
      <>
        <ChartLegend
          series={series}
          reference={{ label: "Stage-0 cutoff 3.0 V" }}
          className="mb-2"
        />
        <div className="h-[240px] w-full">
          <SplineChart
            ariaLabel="Single-cycle discharge bus voltage trace"
            data={data}
            xKey="timeMin"
            xFormatter={(v) => `${v}m`}
            series={series}
            unit="V"
            digits={3}
            height={240}
            yDomain={[2.95, 4.25]}
            reference={{ y: 3.0, label: "3.0 V stop" }}
          />
        </div>
      </>
    );
  }

  if (channel === "currentA") {
    const series: SplineSeries[] = [
      { key: "currentA", label: "Discharge Current (INA219)", color: "var(--indigo)" },
    ];
    return (
      <>
        <ChartLegend series={series} reference={{ label: "Stage-0 stop 2.6 A" }} className="mb-2" />
        <div className="h-[240px] w-full">
          <SplineChart
            ariaLabel="Single-cycle discharge current trace"
            data={data}
            xKey="timeMin"
            xFormatter={(v) => `${v}m`}
            series={series}
            unit="A"
            digits={2}
            height={240}
            yDomain={[0, 2.8]}
            reference={{ y: 2.6, label: "2.6 A limit" }}
          />
        </div>
      </>
    );
  }

  const series: SplineSeries[] = [
    { key: "cellTempC", label: "Cell Surface (DS18B20)", color: "var(--indigo)" },
    { key: "ambientTempC", label: "Ambient (DHT11)", color: "var(--warn)", area: false },
  ];
  return (
    <>
      <ChartLegend series={series} className="mb-2" />
      <div className="h-[240px] w-full">
        <SplineChart
          ariaLabel="Single-cycle cell surface and ambient temperature trace"
          data={data}
          xKey="timeMin"
          xFormatter={(v) => `${v}m`}
          series={series}
          unit="°C"
          digits={1}
          height={240}
          yDomain={paddedDomain(0.08, 4)}
        />
      </div>
    </>
  );
}
