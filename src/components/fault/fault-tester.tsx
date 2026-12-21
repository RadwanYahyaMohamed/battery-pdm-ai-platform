"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Check,
  Cpu,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  TreePine,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BigStat, Chapter, ChartCard, Disclosure, Segmented } from "@/components/shared/chapter";
import { AnimatedCounter, ScrollReveal } from "@/components/landing/scroll-motion";
import { Skeleton } from "@/components/ui/skeleton";
import {
  loadCase,
  loadIndex,
  loadSummary,
  OUTCOME_TEXT,
  outcomeGood,
  SENSOR_WORD,
  TYPE_NAME,
  type CaseData,
  type CaseIndex,
  type CaseSummary,
  type Outcome,
  type Summary,
} from "./fault-tester-data";

type Speed = "1" | "10" | "60";
const SPEEDS: { value: Speed; label: string }[] = [
  { value: "1", label: "1×" },
  { value: "10", label: "10×" },
  { value: "60", label: "60×" },
];
/** State updates per second while playing; the chart does not need more. */
const FRAME_MS = 66;

const C = {
  measured: "var(--oi-blue)",
  model: "var(--oi-orange)",
  residual: "var(--oi-vermilion)",
  gPos: "var(--oi-green)",
  gNeg: "var(--oi-purple)",
  ink: "var(--chart-axis)",
  alarm: "var(--terracotta)",
};

const pct = (x: number | null | undefined, d = 1) =>
  x === null || x === undefined ? "–" : `${(x * 100).toFixed(d)}%`;
const mins = (s: number) => s / 60;
/** Round up to 1, 2 or 5 × 10^n, for calm symmetric axes. */
function niceCeil(x: number) {
  const p = 10 ** Math.floor(Math.log10(x));
  const m = x / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}
const fmtS = (s: number) => `${Math.round(s).toLocaleString("en-US")} s`;

/* ──────────────────────────────────────────────────────────────── page */

export function FaultTester() {
  const [index, setIndex] = useState<CaseIndex | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([loadIndex(), loadSummary()])
      .then(([i, s]) => {
        if (!alive) return;
        setIndex(i);
        setSummary(s);
      })
      .catch((e: unknown) => alive && setLoadError(String(e)));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="flex flex-col">
      <Chapter
        kicker="Fault-ID v4 · held-out runs"
        title="Test the fault model on a run it never saw."
        lead="Pick a run, press Play, and watch it decide. Every curve is our model's real output."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <p className="-mt-4 mb-10 max-w-3xl rounded-xl bg-paper-alt px-4 py-3 text-sm leading-relaxed text-paper-ink ring-1 ring-paper-line">
          The faults are added in software to real recorded lab runs: the datasets have no real
          sensor faults. Our station does not run this model live.
        </p>
        {loadError ? (
          <p className="text-base text-terracotta">Could not load the test runs: {loadError}</p>
        ) : !index ? (
          <Skeleton className="h-[640px] w-full rounded-2xl" />
        ) : (
          <Player cases={index.cases} />
        )}
      </Chapter>

      <HowItDecided />

      {summary && <Scoreboard s={summary} />}
      {summary?.pi5_bench && <PiSpeed s={summary} />}
      {index && summary && <DataMethod index={index} s={summary} />}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────── player */

function Player({ cases }: { cases: CaseSummary[] }) {
  const [selected, setSelected] = useState(cases[0]?.id ?? "");
  const [data, setData] = useState<CaseData | null>(null);
  const [caseError, setCaseError] = useState<string | null>(null);
  const [pos, setPos] = useState(0); // data time in seconds
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>("60");
  const [finished, setFinished] = useState<Set<string>>(() => new Set());

  const markFinished = useCallback((id: string) => {
    setFinished((s) => (s.has(id) ? s : new Set(s).add(id)));
  }, []);

  const selectCase = useCallback((id: string) => {
    setSelected(id);
    setData(null);
    setCaseError(null);
    setPlaying(false);
  }, []);

  useEffect(() => {
    let alive = true;
    loadCase(selected)
      .then((d) => {
        if (!alive) return;
        setData(d);
        setPos(d.trace.t_s[0]);
      })
      .catch((e: unknown) => alive && setCaseError(String(e)));
    return () => {
      alive = false;
    };
  }, [selected]);

  const t0 = data?.trace.t_s[0] ?? 0;
  const tEnd = data ? data.trace.t_s[data.trace.t_s.length - 1] : 0;

  // play loop: advance data time by wall time × speed, a few frames per second
  const posRef = useRef(pos);
  useEffect(() => {
    posRef.current = pos;
  }, [pos]);
  useEffect(() => {
    if (!playing || !data) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      acc += now - last;
      last = now;
      if (acc >= FRAME_MS) {
        const next = Math.min(tEnd, posRef.current + (acc / 1000) * Number(speed));
        acc = 0;
        posRef.current = next;
        setPos(next);
        if (next >= tEnd) {
          setPlaying(false);
          markFinished(data.id); // reveal the outcome badge once watched to the end
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, data, speed, tEnd, markFinished]);

  const toggle = useCallback(() => {
    if (!data) return;
    if (pos >= tEnd) setPos(t0);
    setPlaying((p) => !p);
  }, [data, pos, tEnd, t0]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!data) return;
      setPlaying(false);
      const span = (tEnd - t0) / 100; // 1 % of the run per key press
      setPos((p) => Math.max(t0, Math.min(tEnd, p + dir * span)));
    },
    [data, tEnd, t0],
  );

  const onKey = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const isRange = (e.target as HTMLInputElement).type === "range";
    if (e.key === " " && tag !== "BUTTON") {
      e.preventDefault();
      toggle();
    } else if (!isRange && tag !== "BUTTON" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <CasePicker cases={cases} selected={selected} onSelect={selectCase} finished={finished} />

      {caseError ? (
        <p className="text-base text-terracotta">Could not load this run: {caseError}</p>
      ) : !data ? (
        <Skeleton className="h-[560px] w-full rounded-2xl" />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12" onKeyDown={onKey}>
          <ChartCard
            className="xl:col-span-8"
            title={
              <span>
                {data.title}
                <span className="ml-2 align-middle text-sm text-paper-muted">
                  {TYPE_NAME[data.type]} · {data.run_id}
                </span>
              </span>
            }
          >
            <Controls
              playing={playing}
              onToggle={toggle}
              onRestart={() => {
                setPlaying(false);
                setPos(t0);
              }}
              pos={pos}
              t0={t0}
              tEnd={tEnd}
              onScrub={(v) => {
                setPlaying(false);
                setPos(v);
                if (v >= tEnd) markFinished(data.id);
              }}
              speed={speed}
              onSpeed={setSpeed}
            />
            <TraceCharts data={data} pos={pos} />
          </ChartCard>
          <Verdict data={data} pos={pos} tEnd={tEnd} />
        </div>
      )}
    </div>
  );
}

function CasePicker({
  cases,
  selected,
  onSelect,
  finished,
}: {
  cases: CaseSummary[];
  selected: string;
  onSelect: (id: string) => void;
  finished: Set<string>;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Pick a test run"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {cases.map((c) => {
        const active = c.id === selected;
        const shown = finished.has(c.id);
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(c.id)}
            className={cn(
              "flex min-h-28 flex-col rounded-2xl p-4 text-left ring-1 transition-colors focus-visible:ring-2 focus-visible:ring-focus",
              active
                ? "bg-charcoal text-on-charcoal ring-charcoal"
                : "bg-paper-card text-paper-ink ring-paper-line hover:bg-paper-alt",
            )}
          >
            <span className={cn("text-xs font-medium", active ? "text-olive-mid" : "text-olive")}>
              {TYPE_NAME[c.type]}
            </span>
            <span className="mt-1 font-serif text-xl leading-snug">{c.title}</span>
            <span
              className={cn(
                "mt-1 text-sm leading-snug",
                active ? "text-on-charcoal-muted" : "text-paper-muted",
              )}
            >
              {c.fault}
            </span>
            <span className="mt-auto pt-3">
              {shown ? (
                <OutcomeBadge outcome={c.outcome} dark={active} />
              ) : (
                <span
                  className={cn("text-xs", active ? "text-on-charcoal-muted" : "text-paper-subtle")}
                >
                  Result shows after the run
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function OutcomeBadge({ outcome, dark }: { outcome: Outcome; dark?: boolean }) {
  const good = outcomeGood(outcome);
  const Icon = good ? Check : X;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold",
        good
          ? dark
            ? "bg-olive-mid/20 text-olive-mid"
            : "bg-olive-soft text-olive"
          : dark
            ? "bg-terracotta/25 text-on-charcoal"
            : "bg-terracotta-soft text-terracotta",
      )}
    >
      <Icon aria-hidden className="size-3.5" strokeWidth={2} />
      {OUTCOME_TEXT[outcome]}
    </span>
  );
}

function Controls({
  playing,
  onToggle,
  onRestart,
  pos,
  t0,
  tEnd,
  onScrub,
  speed,
  onSpeed,
}: {
  playing: boolean;
  onToggle: () => void;
  onRestart: () => void;
  pos: number;
  t0: number;
  tEnd: number;
  onScrub: (v: number) => void;
  speed: Speed;
  onSpeed: (s: Speed) => void;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? "Pause" : "Play"}
          className="inline-flex min-h-10 items-center gap-2 rounded-pill bg-charcoal px-5 text-sm font-semibold text-on-charcoal transition-colors hover:bg-charcoal/90 focus-visible:ring-2 focus-visible:ring-focus"
        >
          {playing ? (
            <Pause aria-hidden className="size-4" />
          ) : (
            <Play aria-hidden className="size-4" />
          )}
          {playing ? "Pause" : pos >= tEnd ? "Play again" : "Play"}
        </button>
        <button
          type="button"
          onClick={onRestart}
          aria-label="Back to the start"
          className="inline-flex size-10 items-center justify-center rounded-pill text-paper-muted ring-1 ring-paper-line transition-colors hover:text-paper-ink focus-visible:ring-2 focus-visible:ring-focus"
        >
          <RotateCcw aria-hidden className="size-4" />
        </button>
        <Segmented tabs={SPEEDS} value={speed} onChange={onSpeed} label="Playback speed" />
        <span className="text-sm text-paper-muted tabular-nums">
          {mins(pos - t0).toFixed(1)} / {mins(tEnd - t0).toFixed(1)} min
        </span>
      </div>
      <input
        type="range"
        min={t0}
        max={tEnd}
        step={(tEnd - t0) / 1000 || 1}
        value={pos}
        onChange={(e) => onScrub(Number(e.target.value))}
        aria-label="Time in the run"
        aria-valuetext={`${mins(pos - t0).toFixed(1)} minutes`}
        className="w-full accent-[var(--olive)]"
      />
      <p className="text-xs text-paper-subtle">
        1× = real time. Space plays or pauses; the arrow keys step through the run.
      </p>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────── charts */

interface Row {
  m: number;
  V: number | null;
  Vm: number | null;
  r: number | null;
  gp: number | null;
  gn: number | null;
}

function TraceCharts({ data, pos }: { data: CaseData; pos: number }) {
  const tr = data.trace;
  const isT = data.plot_channel === "T";
  const t0 = tr.t_s[0];

  const rows = useMemo<Row[]>(() => {
    // z = (residual − this cell's usual offset) / its usual noise: the value CUSUM adds up
    const r = isT ? tr.zT : tr.zV;
    const gp = isT ? tr.gT_pos : tr.gV_pos;
    const gn = isT ? tr.gT_neg : tr.gV_neg;
    return tr.t_s.map((t, i) => {
      const res = r?.[i] ?? null;
      return {
        m: mins(t - t0),
        V: tr.V[i],
        Vm: tr.V_model[i],
        r: res,
        gp: gp?.[i] ?? null,
        gn: gn?.[i] ?? null,
      };
    });
  }, [tr, isT, t0]);

  // binary search: last point at or before the play head
  const n = useMemo(() => {
    let lo = 0;
    let hi = tr.t_s.length - 1;
    if (pos < tr.t_s[0]) return 0;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (tr.t_s[mid] <= pos) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  }, [pos, tr.t_s]);
  const shown = rows.slice(0, n);

  const xMax = mins(tr.t_s[tr.t_s.length - 1] - t0);
  const xStep = xMax > 120 ? 30 : xMax > 40 ? 15 : 5;
  const xTicks = Array.from({ length: Math.floor(xMax / xStep) + 1 }, (_, i) => i * xStep);
  const h = isT ? data.channels.T?.h : data.channels.V.h;

  const vals = (a: (number | null)[]) => a.filter((x): x is number => x !== null);
  const vAll = vals([...tr.V, ...tr.V_model]);
  const vDom: [number, number] = [
    Math.floor(Math.min(...vAll) * 10) / 10,
    Math.ceil(Math.max(...vAll) * 10) / 10,
  ];
  const rAll = vals(rows.map((x) => x.r));
  const rB = niceCeil(Math.max(1e-6, ...rAll.map(Math.abs)));
  const rTicks = [-rB, -rB / 2, 0, rB / 2, rB];
  const gAll = vals(rows.flatMap((x) => [x.gp, x.gn]));
  const gStep = niceCeil((Math.max(h ?? 0, ...gAll) * 1.05) / 4);
  const gTicks = Array.from(
    { length: Math.ceil((Math.max(h ?? 0, ...gAll) * 1.05) / gStep) + 1 },
    (_, i) => i * gStep,
  );
  const gMax = gTicks[gTicks.length - 1];

  const onset = data.truth ? mins(data.truth.onset_s - t0) : null;
  const first = data.outcome.first_alarm;
  const alarmM = first && pos >= first.t_s ? mins(first.t_s - t0) : null;
  const alarmLabel =
    first && data.outcome.delay_s !== null
      ? `ALARM, +${Math.round(data.outcome.delay_s)} s`
      : "ALARM";
  const onsetShown = onset !== null && pos >= (data.truth?.onset_s ?? Infinity);
  const showQ = data.events.some((e) => e.by === "RESIDUAL_Q") && data.channels.Q;
  const qPts = data.rest_checks
    .filter((q) => q.t_s <= pos)
    .map((q) => ({ m: mins(q.t_s - t0), q: Math.abs(q.zQ) }));

  const common = {
    margin: { top: 8, right: 12, bottom: 0, left: 0 },
  };
  const xAxis = (last: boolean) => (
    <XAxis
      dataKey="m"
      type="number"
      domain={[0, xMax]}
      hide={!last}
      tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
      tickLine={false}
      axisLine={{ stroke: "var(--line-strong)" }}
      ticks={xTicks}
      tickFormatter={(v: number) => `${Math.round(v)}`}
      label={
        last
          ? {
              value: "Time [min]",
              position: "insideBottom",
              offset: 0,
              fill: "var(--chart-axis)",
              fontSize: 11,
            }
          : undefined
      }
      height={last ? 44 : 0}
    />
  );
  const yAxis = (
    label: string,
    domain: [number, number],
    fmtTick?: (v: number) => string,
    ticks?: number[],
  ) => (
    <YAxis
      domain={domain}
      ticks={ticks}
      width={58}
      tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
      tickLine={false}
      axisLine={{ stroke: "var(--line-strong)" }}
      tickFormatter={fmtTick}
      label={{
        value: label,
        angle: -90,
        position: "insideLeft",
        offset: 10,
        fill: "var(--chart-axis)",
        fontSize: 11,
        style: { textAnchor: "middle" },
      }}
    />
  );
  const marks = (labels: boolean) => (
    <>
      {onsetShown && onset !== null && (
        <ReferenceArea
          x1={onset}
          x2={xMax}
          fill="var(--terracotta)"
          fillOpacity={0.08}
          stroke="none"
          ifOverflow="hidden"
          label={
            labels
              ? {
                  value: "fault injected here",
                  position: "insideBottomLeft",
                  fill: "var(--terracotta)",
                  fontSize: 11,
                }
              : undefined
          }
        />
      )}
      {alarmM !== null && (
        <ReferenceLine
          x={alarmM}
          stroke={C.alarm}
          strokeWidth={2}
          label={
            labels
              ? {
                  value: alarmLabel,
                  position: "insideTopRight",
                  fill: C.alarm,
                  fontSize: 11,
                  fontWeight: 700,
                }
              : undefined
          }
        />
      )}
    </>
  );

  const legend = (items: { color: string; label: string; dash?: boolean }[]) => (
    <ul className="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-paper-muted">
      {items.map((it) => (
        <li key={it.label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn(
              "inline-block w-4",
              it.dash ? "border-t-2 border-dashed" : "h-[2.5px] rounded-full",
            )}
            style={it.dash ? { borderColor: it.color } : { backgroundColor: it.color }}
          />
          {it.label}
        </li>
      ))}
    </ul>
  );

  return (
    <figure
      tabIndex={0}
      aria-label={`${data.title}: measured voltage, model voltage, residual and CUSUM over time. Space plays, arrow keys step.`}
      className="flex flex-col gap-4 rounded-xl focus-visible:ring-2 focus-visible:ring-focus"
    >
      <div>
        <p className="mb-1 text-sm font-medium text-paper-ink">
          A · Voltage: measured vs physics model
        </p>
        {legend([
          { color: C.measured, label: "Measured" },
          { color: C.model, label: "Model (1-RC)", dash: true },
        ])}
        <div className="h-[170px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={shown} {...common} syncId="ft">
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
              {xAxis(false)}
              {yAxis("V", vDom, (v) => v.toFixed(1))}
              <Line
                dataKey="V"
                stroke={C.measured}
                strokeWidth={1.8}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
                connectNulls={false}
              />
              <Line
                dataKey="Vm"
                stroke={C.model}
                strokeWidth={1.8}
                strokeDasharray="5 4"
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
              {marks(true)}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm font-medium text-paper-ink">
          B · {isT ? "Temperature" : "Voltage"} residual, normalised (z)
        </p>
        <div className="h-[120px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={shown} {...common} syncId="ft">
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
              {xAxis(false)}
              {yAxis(
                "z",
                [-rB, rB],
                (v) => (Math.abs(v) >= 10 || v === 0 ? v.toFixed(0) : v.toFixed(1)),
                rTicks,
              )}
              <ReferenceLine y={0} stroke="var(--line-strong)" />
              {marks(false)}
              <Line
                dataKey="r"
                stroke={C.residual}
                strokeWidth={1.5}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
                connectNulls={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm font-medium text-paper-ink">
          C · CUSUM of the {isT ? "temperature" : "voltage"} residual
        </p>
        {legend([
          { color: C.gPos, label: "g⁺ (drifting up)" },
          { color: C.gNeg, label: "g⁻ (drifting down)", dash: true },
          { color: C.ink, label: `alarm threshold h = ${h?.toFixed(0)}`, dash: true },
        ])}
        <div className={cn("w-full min-w-0", showQ ? "h-[130px]" : "h-[160px]")}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={shown} {...common} syncId="ft">
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
              {xAxis(!showQ)}
              {yAxis(
                "CUSUM",
                [0, gMax],
                (v) => (v >= 1000 ? `${v / 1000}k` : v.toFixed(0)),
                gTicks,
              )}
              {h !== undefined && <ReferenceLine y={h} stroke={C.ink} strokeDasharray="6 4" />}
              {marks(false)}
              <Line
                dataKey="gp"
                stroke={C.gPos}
                strokeWidth={1.8}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
              <Line
                dataKey="gn"
                stroke={C.gNeg}
                strokeWidth={1.8}
                strokeDasharray="5 4"
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {showQ && data.channels.Q && (
        <div>
          <p className="mb-1 text-sm font-medium text-paper-ink">
            D · Charge check at each rest: |SOC residual| (z) vs its threshold
          </p>
          <div className="h-[120px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={qPts} {...common} syncId="ft">
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                {xAxis(true)}
                {yAxis(
                  "|z|",
                  [
                    0,
                    Math.max(data.channels.Q.h, ...data.rest_checks.map((q) => Math.abs(q.zQ))) *
                      1.15,
                  ],
                  (v) => v.toFixed(1),
                )}
                <ReferenceLine y={data.channels.Q.h} stroke={C.ink} strokeDasharray="6 4" />
                {marks(false)}
                <Scatter dataKey="q" fill={C.measured} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      <figcaption className="text-xs text-paper-subtle">
        {data.readings.toLocaleString("en-US")} readings, one every {data.dt_s} s
        {data.downsample.factor > 1 &&
          `; chart shows every ${data.downsample.factor}th reading (onset and alarm kept exactly)`}
        . z = (measured − model − this cell&apos;s usual offset) ÷ its usual noise. Each reading g⁺
        adds z − {data.cusum_k} and g⁻ adds −z − {data.cusum_k} (never below 0); both restart from
        zero after an alarm.
      </figcaption>
    </figure>
  );
}

/* ──────────────────────────────────────────────────────────────── verdict */

function Verdict({ data, pos, tEnd }: { data: CaseData; pos: number; tEnd: number }) {
  const first = data.outcome.first_alarm;
  const alarm = first !== null && pos >= first.t_s;
  const ended = pos >= tEnd;
  const decided = alarm || ended;
  const truth = data.truth;
  const label = data.outcome.label;
  const t0 = data.trace.t_s[0];

  const rows: { k: string; v: React.ReactNode }[] = [
    {
      k: "Status",
      v: alarm ? (
        <span className="font-semibold text-terracotta">
          ALARM at {mins(first.t_s - t0).toFixed(1)} min
        </span>
      ) : ended ? (
        <span className="font-semibold">No alarm in the whole run</span>
      ) : (
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="size-2 rounded-full bg-olive motion-safe:animate-pulse" />
          Monitoring…
        </span>
      ),
    },
    {
      k: "Raised by",
      v: alarm ? first.by_text : "–",
    },
    {
      k: "Sensor named",
      v: alarm ? `${first.sensor} (${SENSOR_WORD[first.sensor] ?? first.sensor})` : "–",
    },
    {
      k: "True fault",
      v: truth ? `${truth.sensor} · ${truth.text}` : "None: clean run",
    },
    {
      k: "Delay",
      v:
        alarm && data.outcome.delay_s !== null
          ? `${fmtS(data.outcome.delay_s)} after the fault started`
          : alarm && !truth
            ? "No fault was injected"
            : "–",
    },
  ];

  return (
    <section
      aria-live="polite"
      className="flex flex-col rounded-2xl bg-charcoal p-6 text-on-charcoal sm:p-7 xl:col-span-4"
    >
      <h3 className="font-serif text-2xl font-normal">Live verdict</h3>
      <dl className="mt-6 flex flex-col gap-4">
        {rows.map((r) => (
          <div key={r.k} className="border-t border-white/10 pt-3">
            <dt className="text-sm text-on-charcoal-muted">{r.k}</dt>
            <dd className="mt-0.5 text-base leading-snug">{r.v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto border-t border-white/10 pt-5">
        <p className="text-sm text-on-charcoal-muted">Result</p>
        <p
          className={cn(
            "stat-display mt-1 text-4xl font-bold",
            !decided
              ? "text-on-charcoal-muted"
              : outcomeGood(label)
                ? "text-olive-mid"
                : "text-on-charcoal",
          )}
        >
          {decided ? OUTCOME_TEXT[label] : "…"}
        </p>
        {decided && !outcomeGood(label) && (
          <p className="mt-2 text-sm leading-relaxed text-on-charcoal-muted">
            {label === "MISSED" && "The fault stayed below the alarm threshold for the whole run."}
            {label === "FALSE ALARM" && "The model raised an alarm on a healthy run."}
            {label === "DETECTED+WRONG" &&
              (truth?.sensor === "I" && first?.sensor === "T"
                ? "It caught the fault but blamed the wrong sensor: a current error heats the cell like a temperature error."
                : "It caught the fault but blamed the wrong sensor.")}
          </p>
        )}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────── how it decided */

function HowItDecided() {
  const steps = [
    {
      icon: ListChecks,
      title: "Stage 0 · rule check",
      line: "Limits, frozen readings and gaps name a broken sensor at once.",
    },
    {
      icon: Activity,
      title: "Physics residual + CUSUM",
      line: "A 1-RC cell model predicts the voltage; CUSUM adds up the misfit until it crosses h.",
    },
    {
      icon: TreePine,
      title: "Random Forest",
      line: "At the alarm, it reads 29 features and names the sensor: V, I or T.",
    },
  ];
  return (
    <Chapter tone="alt" kicker="How it decided" title="Three steps, every reading.">
      <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <ScrollReveal key={s.title} as="li" delay={0.08 * i}>
            <div className="border-t border-paper-line-strong pt-5">
              <span className="grid size-12 place-items-center rounded-full bg-paper-card text-olive ring-1 ring-paper-line">
                <s.icon aria-hidden className="size-5" strokeWidth={1.6} />
              </span>
              <h3 className="mt-4 text-lg font-medium text-paper-ink">{s.title}</h3>
              <p className="mt-1.5 text-base leading-relaxed text-paper-muted">{s.line}</p>
            </div>
          </ScrollReveal>
        ))}
      </ol>
    </Chapter>
  );
}

/* ──────────────────────────────────────────────────────────────── scoreboard */

function PassFail({ pass }: { pass: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-xs font-semibold",
        pass ? "bg-olive-soft text-olive" : "bg-terracotta-soft text-terracotta",
      )}
    >
      {pass ? <Check aria-hidden className="size-3" /> : <X aria-hidden className="size-3" />}
      {pass ? "Pass" : "Fail"}
    </span>
  );
}

function Scoreboard({ s }: { s: Summary }) {
  const S = s.success.SAM;
  const A = s.success.ARTS;
  const rows = [
    {
      what: "Faults detected",
      target: `≥ ${pct(s.targets.detection, 0)}`,
      sam: S.detection_qual.raw,
      arts: A.detection_qual.raw,
      ps: S.pass_detection.raw === 1,
      pa: A.pass_detection.raw === 1,
      fmt: (x: number | null) => pct(x),
    },
    {
      what: "Clean runs with a false alarm",
      target: `≤ ${pct(s.targets.false_alarm_runs, 0)}`,
      sam: S.fa_runs.raw,
      arts: A.fa_runs.raw,
      ps: S.pass_false_alarms.raw === 1,
      pa: A.pass_false_alarms.raw === 1,
      fmt: (x: number | null) => pct(x),
    },
    {
      what: "Right sensor named (balanced accuracy)",
      target: `≥ ${pct(s.targets.isolation, 0)}`,
      sam: S.iso_ba_strict_qual.raw,
      arts: A.iso_ba_strict_qual.raw,
      ps: S.pass_isolation.raw === 1,
      pa: A.pass_isolation.raw === 1,
      fmt: (x: number | null) => pct(x),
    },
    {
      what: "Lead over the simpler methods",
      target: `> ${(s.targets.margin * 100).toFixed(0)} points`,
      sam: S.margin_over_best_comparator.raw,
      arts: A.margin_over_best_comparator.raw,
      ps: S.pass_margin.raw === 1,
      pa: A.pass_margin.raw === 1,
      fmt: (x: number | null) =>
        x === null ? "–" : `${x >= 0 ? "+" : "−"}${Math.abs(x * 100).toFixed(1)} pts`,
    },
  ];
  return (
    <Chapter
      kicker="Honest scoreboard"
      title="It did not pass its own test."
      lead="Targets were written down before the run. Detection and false alarms missed them; naming the sensor passed."
    >
      <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3">
        <BigStat
          value={<AnimatedCounter to={(S.detection_qual.raw ?? 0) * 100} decimals={1} suffix="%" />}
          label="Faults detected, Samsung 25R (target 80%)"
          tone="terracotta"
        />
        <BigStat
          value={<AnimatedCounter to={(S.fa_runs.raw ?? 0) * 100} decimals={1} suffix="%" />}
          label="Clean runs with a false alarm (target ≤ 5%)"
          tone="terracotta"
        />
        <BigStat
          value={
            <AnimatedCounter to={(S.iso_ba_strict_qual.raw ?? 0) * 100} decimals={1} suffix="%" />
          }
          label="Right sensor named once detected (passed)"
          tone="olive"
        />
      </dl>

      <div className="mt-14 overflow-x-auto rounded-2xl bg-paper-card ring-1 ring-paper-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="sr-only">Fault-ID v4 success criteria on held-out cells</caption>
          <thead>
            <tr className="border-b border-paper-line text-paper-muted">
              <th scope="col" className="px-5 py-3 font-medium">
                Criterion
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Target
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Samsung 25R
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Samsung 30Q
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.what} className="border-b border-paper-line last:border-0">
                <th scope="row" className="px-5 py-3 font-medium text-paper-ink">
                  {r.what}
                </th>
                <td className="px-5 py-3 text-paper-muted tabular-nums">{r.target}</td>
                <td className="px-5 py-3 tabular-nums">
                  <span className="mr-2 text-paper-ink">{r.fmt(r.sam)}</span>
                  <PassFail pass={r.ps} />
                </td>
                <td className="px-5 py-3 tabular-nums">
                  <span className="mr-2 text-paper-ink">{r.fmt(r.arts)}</span>
                  <PassFail pass={r.pa} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Confusion title="Samsung 25R · which sensor it named" m={s.confusion.SAM} />
        <Confusion
          title="Samsung 30Q · which sensor it named"
          m={s.confusion.ARTS}
          highlight={["I", "T"]}
        />
      </div>
      <p className="mt-8 max-w-3xl text-base text-paper-ink">
        Next (Phase II): a per-cell CUSUM burn-in and adaptive thresholds, to cut the false alarms.
      </p>
    </Chapter>
  );
}

function Confusion({
  title,
  m,
  highlight,
}: {
  title: string;
  m: Summary["confusion"]["SAM"];
  highlight?: [string, string];
}) {
  const cols = m.cols.filter((c) => c !== "OTHER");
  return (
    <div className="min-w-0 overflow-x-auto rounded-2xl bg-paper-card p-5 ring-1 ring-paper-line">
      <p className="mb-3 text-base font-medium text-paper-ink">{title}</p>
      <table className="w-full text-sm tabular-nums">
        <caption className="sr-only">
          {title}: rows are the true faulty sensor, columns the sensor named
        </caption>
        <thead>
          <tr className="text-paper-muted">
            <th scope="col" className="py-1.5 pr-3 text-left font-medium">
              True ↓ / named →
            </th>
            {cols.map((c) => (
              <th key={c} scope="col" className="px-2 py-1.5 text-right font-medium">
                {c === "UNKNOWN" ? "Unsure" : c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.rows.map((r) => (
            <tr key={r.true} className="border-t border-paper-line">
              <th scope="row" className="py-1.5 pr-3 text-left font-medium text-paper-ink">
                {r.true}
              </th>
              {cols.map((c) => {
                const v = r.counts[m.cols.indexOf(c)];
                const diag = c === r.true;
                const hot = highlight && r.true === highlight[0] && c === highlight[1];
                return (
                  <td
                    key={c}
                    className={cn(
                      "px-2 py-1.5 text-right",
                      diag
                        ? "font-semibold text-olive"
                        : hot
                          ? "font-semibold text-terracotta"
                          : "text-paper-muted",
                    )}
                  >
                    {v.toLocaleString("en-US")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {highlight && (
        <p className="mt-3 text-xs text-paper-muted">
          Current faults named as temperature: a current error heats the cell like a temperature
          error.
        </p>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────── Pi speed */

function PiSpeed({ s }: { s: Summary }) {
  const rows = s.pi5_bench?.rows ?? [];
  const sam = (opt: string) =>
    rows.find((r) => r.system_file.includes("SAM") && r.residual_option === opt);
  const open = sam("OPEN");
  const ekf = sam("EKF");
  const worst = Math.max(...rows.map((r) => r.worst_case_ms_new_reading_plus_isolation.raw ?? 0));
  return (
    <Chapter
      tone="alt"
      kicker="On the edge"
      title="Fast enough for the Pi in our $94 node."
      lead="Measured on the Raspberry Pi 5 itself, not on a laptop."
    >
      <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3">
        <BigStat
          value={
            <AnimatedCounter to={open?.ms_per_reading_chain.raw ?? 0} decimals={2} suffix=" ms" />
          }
          label="Per reading, Samsung 25R, open-loop model"
          tone="olive"
        />
        <BigStat
          value={
            <AnimatedCounter to={ekf?.ms_per_reading_chain.raw ?? 0} decimals={2} suffix=" ms" />
          }
          label="Per reading, with the Kalman-filter option"
        />
        <BigStat
          value={<AnimatedCounter to={worst} decimals={1} suffix=" ms" />}
          label="Worst case: a reading plus naming the sensor"
        />
      </dl>
      <p className="mt-8 flex items-center gap-2 text-sm text-paper-muted">
        <Cpu aria-hidden className="size-4" strokeWidth={1.6} />
        At one reading per second that is under 1 ms of work per second; naming the sensor runs only
        at an alarm.
      </p>
    </Chapter>
  );
}

/* ──────────────────────────────────────────────────────────────── data & method */

function DataMethod({ index, s }: { index: CaseIndex; s: Summary }) {
  const commit = index.source.bpm_commit.slice(0, 7);
  return (
    <Chapter kicker="For reviewers" title="Data and method.">
      <Disclosure
        title="Where every number comes from"
        hint="Datasets, licences, held-out fold, checks"
      >
        <ul className="flex flex-col gap-3 text-base leading-relaxed text-paper-ink">
          <li>
            <span className="font-medium">Samsung 25R:</span> Jeong et al., Mendeley Data, CC BY
            4.0. Readings every 10 s.
          </li>
          <li>
            <span className="font-medium">Samsung 30Q:</span> ARTS-Lab, CC BY-SA 4.0; the traces
            here are shared under the same licence. Readings every 1 s.
          </li>
          <li>
            <span className="font-medium">Held out:</span> each run is scored by the fold model that
            never saw its cell (fold 1 for every run here).
          </li>
          <li>
            <span className="font-medium">Faults:</span> added in software to real runs, at a random
            time between 20% and 70% of the run. Signals are rounded to the rig&apos;s resolution: 4
            mV, 1 mA, 0.0625 °C.
          </li>
          <li>
            <span className="font-medium">Model:</span> these fold models use the open-loop 1-RC
            model (no Kalman filter). The deployed Samsung model uses the Kalman-filter option.
          </li>
          <li>
            <span className="font-medium">Checks:</span> for every run, the recorded trace gives
            exactly the alarms of SystemV3.process() and of MATLAB&apos;s results.
          </li>
          <li>
            <span className="font-medium">Source:</span>{" "}
            <code className="text-sm">{index.source.script}</code>, D:\BatteryPM commit{" "}
            <code className="text-sm">{commit}</code>; scores from{" "}
            <code className="text-sm">fault_id/results/v4</code>.
          </li>
          <li className="text-paper-muted">
            The Catenaro (NCR18650B) data are CC BY-NC-ND, so no raw traces from it are shown.
          </li>
        </ul>
        <p className="text-sm text-paper-muted">{s.source.targets}.</p>
      </Disclosure>
    </Chapter>
  );
}
