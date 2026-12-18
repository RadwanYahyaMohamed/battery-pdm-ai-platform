"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Cpu, FlaskConical, Search, ShieldAlert, SlidersHorizontal } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Label,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  evaluateTrendW,
  type CellMeta,
  type ExplorerIndex,
  type ExplorerRow,
  type TrendWModel,
  type TrendWStatus,
} from "@/lib/trend-w";
import { fmtSigned } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ChartCard } from "@/components/shared/chapter";
import { StatusPill, type PillTone } from "@/components/dashboard/status-pill";
import { MathFormula } from "@/components/shared/math-formula";
import { Skeleton } from "@/components/ui/skeleton";

type CohortKey = "samsung" | "nasa";
type ChartMode = "rul" | "health";
type SeriesKey = "rulTrue" | "rf" | "svr" | "ann" | "ens" | "base" | "tw" | "twBand";

interface SeriesDef {
  key: SeriesKey;
  label: string;
  color: string;
  dash?: string;
  strokeWidth?: number;
  cohorts: CohortKey[];
}

const SERIES_DEFS: SeriesDef[] = [
  {
    key: "rulTrue",
    label: "TRUE remaining life",
    color: "var(--fg)",
    strokeWidth: 2.8,
    cohorts: ["samsung", "nasa"],
  },
  {
    key: "rf",
    label: "RF prediction",
    color: "#2b6cb0",
    strokeWidth: 1.65,
    cohorts: ["samsung", "nasa"],
  },
  {
    key: "svr",
    label: "SVR prediction",
    color: "#22a45d",
    strokeWidth: 1.65,
    cohorts: ["samsung", "nasa"],
  },
  {
    key: "ann",
    label: "ANN prediction",
    color: "#d64545",
    strokeWidth: 1.65,
    cohorts: ["samsung", "nasa"],
  },
  {
    key: "ens",
    label: "ENS (RF+SVR+ANN)",
    color: "#3b3bd4",
    strokeWidth: 1.65,
    cohorts: ["samsung"],
  },
  {
    key: "base",
    label: "Capacity-trend baseline (BASE)",
    color: "#73736e",
    dash: "6 4",
    strokeWidth: 1.75,
    cohorts: ["samsung", "nasa"],
  },
  {
    key: "tw",
    label: "TREND-W (735 B)",
    color: "#f2600c",
    strokeWidth: 2.1,
    cohorts: ["samsung", "nasa"],
  },
  {
    key: "twBand",
    label: "TREND-W 5–95% band",
    color: "#f2600c",
    cohorts: ["nasa"],
  },
];

const GUARD_TONE: Record<TrendWStatus, PillTone> = {
  OK: "ok",
  HISTORY: "neutral",
  TREND: "info",
  TEMP: "warn",
  RANGE: "fault",
};

const RISK_TONE: Record<"OK" | "WATCH" | "REPLACE-SOON", PillTone> = {
  OK: "ok",
  WATCH: "warn",
  "REPLACE-SOON": "fault",
};

export function ModelExplorer() {
  const [indexData, setIndexData] = useState<ExplorerIndex | null>(null);
  const [twModel, setTwModel] = useState<TrendWModel | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cohort, setCohort] = useState<CohortKey>("samsung");
  const [selectedCellId, setSelectedCellId] = useState<string>("S_Fast_01");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [chartMode, setChartMode] = useState<ChartMode>("rul");
  const [clipYAxis, setClipYAxis] = useState<boolean>(true);

  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    rulTrue: true,
    rf: true,
    svr: true,
    ann: true,
    ens: false,
    base: true,
    tw: false,
    twBand: true,
  });

  const cellCacheRef = useRef<Map<string, ExplorerRow[]>>(new Map());
  const [rows, setRows] = useState<ExplorerRow[]>([]);
  const [cellLoading, setCellLoading] = useState<boolean>(true);

  // TREND-W Playground controls
  const [sliderIdx, setSliderIdx] = useState<number>(0);
  const [tStartC, setTStartC] = useState<number>(25.0);
  const [relT, setRelT] = useState<number>(0.88);

  // 1. Load index.json + trend-w-model.json once
  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch("/data/explorer/index.json").then((r) => {
        if (!r.ok) throw new Error(`index.json HTTP ${r.status}`);
        return r.json() as Promise<ExplorerIndex>;
      }),
      fetch("/data/explorer/trend-w-model.json").then((r) => {
        if (!r.ok) throw new Error(`trend-w-model.json HTTP ${r.status}`);
        return r.json() as Promise<TrendWModel>;
      }),
    ])
      .then(([idx, mdl]) => {
        if (!alive) return;
        setIndexData(idx);
        setTwModel(mdl);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, []);

  // 2. Load selected cell JSON with in-memory caching
  useEffect(() => {
    let alive = true;
    const cached = cellCacheRef.current.get(selectedCellId);
    if (cached) {
      setRows(cached);
      setCellLoading(false);
      setSliderIdx(Math.min(Math.max(15, Math.floor(cached.length * 0.45)), cached.length - 1));
      return;
    }

    setCellLoading(true);
    fetch(`/data/explorer/cells/${encodeURIComponent(selectedCellId)}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Cell ${selectedCellId} HTTP ${r.status}`);
        return r.json() as Promise<ExplorerRow[]>;
      })
      .then((data) => {
        if (!alive) return;
        cellCacheRef.current.set(selectedCellId, data);
        setRows(data);
        setCellLoading(false);
        setSliderIdx(Math.min(Math.max(15, Math.floor(data.length * 0.45)), data.length - 1));
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : String(err));
        setCellLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [selectedCellId]);

  const cohortCells: CellMeta[] = useMemo(() => {
    if (!indexData) return [];
    return cohort === "samsung" ? indexData.samsung : indexData.nasa;
  }, [indexData, cohort]);

  const filteredCells = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return cohortCells;
    return cohortCells.filter(
      (c) => c.cellId.toLowerCase().includes(q) || c.group.toLowerCase().includes(q),
    );
  }, [cohortCells, searchQuery]);

  const cellMeta = useMemo(
    () => cohortCells.find((c) => c.cellId === selectedCellId) ?? cohortCells[0] ?? null,
    [cohortCells, selectedCellId],
  );

  function handleCohortSwitch(next: CohortKey) {
    setCohort(next);
    setSearchQuery("");
    if (next === "samsung") {
      setSelectedCellId("S_Fast_01");
      setVisibleSeries({
        rulTrue: true,
        rf: true,
        svr: true,
        ann: true,
        ens: false,
        base: true,
        tw: false,
        twBand: false,
      });
    } else {
      setSelectedCellId("B0005");
      setVisibleSeries({
        rulTrue: true,
        rf: true,
        svr: false,
        ann: false,
        ens: false,
        base: true,
        tw: true,
        twBand: true,
      });
    }
  }

  function toggleSeries(key: SeriesKey) {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  // Prepare Recharts data (with band range + sensible Y-cap so reference chart stays crisp)
  const { chartData, yMax } = useMemo(() => {
    const trueMax = rows.reduce((m, r) => (r.rulTrue !== null && r.rulTrue > m ? r.rulTrue : m), 0);
    const eolRef = cellMeta?.eolEfc ?? (trueMax > 0 ? trueMax : 250);
    const cap = clipYAxis ? Math.ceil((eolRef * 1.25) / 50) * 50 : undefined;

    const mapped = rows.map((r, i) => {
      const clamp = (v: number | null | undefined) => {
        if (v === null || v === undefined) return null;
        if (cap !== undefined && v > cap) return cap;
        return v;
      };
      const lo = clamp(r.twLo);
      const hi = clamp(r.twHi);
      return {
        idx: i + 1,
        efc: r.efc ?? 0,
        rulTrue: r.rulTrue,
        health: r.health,
        sohV: r.sohV ?? null,
        rf: clamp(r.rf),
        svr: clamp(r.svr),
        ann: clamp(r.ann),
        ens: clamp(r.ens),
        base: clamp(r.base),
        tw: clamp(r.tw),
        twBandRange: lo !== null && hi !== null ? ([lo, hi] as [number, number]) : null,
        twStatus: r.twStatus,
      };
    });

    return { chartData: mapped, yMax: cap };
  }, [rows, cellMeta, clipYAxis]);

  // Refusal guard distribution along selected cell
  const guardCounts = useMemo(() => {
    const counts: Record<TrendWStatus, number> = {
      OK: 0,
      HISTORY: 0,
      TREND: 0,
      TEMP: 0,
      RANGE: 0,
    };
    for (const r of rows) {
      const st = (r.twStatus || "HISTORY").toUpperCase() as TrendWStatus;
      if (st in counts) counts[st] += 1;
    }
    return counts;
  }, [rows]);

  // Scorecard summary stats
  const scorecard = useMemo(() => {
    if (!cellMeta) return null;
    const modelKeys =
      cohort === "samsung"
        ? ["ANN", "ENS", "RF", "SVR", "BASE", "TW"]
        : ["TW", "ANN", "RF", "SVR", "BASE"];
    const entries = modelKeys.map((m) => ({
      model: m,
      mae: cellMeta.metrics[m]?.mae ?? null,
      bias: cellMeta.metrics[m]?.bias ?? null,
      ck25: cellMeta.checkpoints?.["25"]?.[m] ?? null,
      ck50: cellMeta.checkpoints?.["50"]?.[m] ?? null,
      ck75: cellMeta.checkpoints?.["75"]?.[m] ?? null,
    }));
    const scored = entries.filter((e) => e.mae !== null);
    const best =
      scored.length > 0
        ? scored.reduce((a, b) => ((a.mae ?? 1e9) <= (b.mae ?? 1e9) ? a : b))
        : null;
    const baseMae = cellMeta.metrics.BASE?.mae ?? null;
    const reductionPct =
      best?.mae !== null && best?.mae !== undefined && baseMae && baseMae > 0
        ? ((baseMae - best.mae) / baseMae) * 100
        : null;
    return { entries, best, baseMae, reductionPct };
  }, [cellMeta, cohort]);

  // Live in-browser TREND-W calculation at sliderIdx
  const liveTrendW = useMemo(() => {
    if (!twModel || rows.length === 0) return null;
    return evaluateTrendW(rows, sliderIdx, twModel, { tStartC, relT });
  }, [twModel, rows, sliderIdx, tStartC, relT]);

  const activeRow = rows[Math.min(sliderIdx, Math.max(rows.length - 1, 0))];

  if (loadError) {
    return (
      <ChartCard title="Model explorer">
        <p className="text-sm text-fault-text">Could not load the explorer data: {loadError}</p>
      </ChartCard>
    );
  }

  const availableSeries = SERIES_DEFS.filter((s) => s.cohorts.includes(cohort));

  const chartHeadline = cellMeta
    ? cellMeta.rightCensored
      ? `${cellMeta.cellId}: never reached end of life`
      : `${cellMeta.cellId}${cellMeta.eolEfc ? `: end of life at ${cellMeta.eolEfc.toFixed(0)} EFC` : ""}`
    : "Loading…";

  return (
    <div className="flex flex-col gap-5">
      {/* Top Selector & Provenance Card */}
      <div className="flex flex-col gap-4">
        {cellMeta?.rightCensored && (
          <StatusPill tone="warn">This cell never reached end of life: trajectory only</StatusPill>
        )}
        <div className="flex flex-col gap-4">
          {/* Cohort Switcher + Search/Dropdown */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Select held-out battery cohort"
              className="inline-flex flex-wrap gap-1.5 rounded-card border border-paper-line bg-paper-alt p-1.5 sm:rounded-pill"
            >
              <button
                type="button"
                role="tab"
                aria-selected={cohort === "samsung"}
                onClick={() => handleCohortSwitch("samsung")}
                className={cn(
                  "min-h-10 rounded-pill px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  cohort === "samsung"
                    ? "bg-charcoal text-on-charcoal shadow-1"
                    : "text-paper-muted hover:text-paper-ink",
                )}
              >
                Samsung 25R · 28 cells
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={cohort === "nasa"}
                onClick={() => handleCohortSwitch("nasa")}
                className={cn(
                  "min-h-10 rounded-pill px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  cohort === "nasa"
                    ? "bg-charcoal text-on-charcoal shadow-1"
                    : "text-paper-muted hover:text-paper-ink",
                )}
              >
                NASA · 5 cells
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative flex items-center">
                <Search
                  aria-hidden
                  className="pointer-events-none absolute left-3 size-3.5 text-paper-muted"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter cell ID…"
                  aria-label="Filter cell ID"
                  className="h-9 w-40 rounded-pill border border-paper-line-strong bg-paper pr-3 pl-8 text-xs text-paper-ink placeholder:text-paper-subtle focus:border-olive focus:outline-none"
                />
              </label>

              <select
                aria-label="Select held-out cell"
                value={selectedCellId}
                onChange={(e) => setSelectedCellId(e.target.value)}
                className="num h-9 rounded-pill border border-paper-line-strong bg-paper-card px-3.5 text-xs font-semibold text-paper-ink focus:border-olive focus:outline-none"
              >
                {filteredCells.map((c) => (
                  <option key={c.cellId} value={c.cellId}>
                    {c.cellId}
                    {c.eolEfc ? ` (EOL ${c.eolEfc.toFixed(0)} EFC)` : " (Right-Censored)"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick-Select Cell Pills */}
          <div className="hidden flex-wrap gap-1.5 sm:flex" aria-label="Quick-select cells">
            {filteredCells.map((c) => {
              const active = c.cellId === selectedCellId;
              return (
                <button
                  key={c.cellId}
                  type="button"
                  onClick={() => setSelectedCellId(c.cellId)}
                  className={cn(
                    "num min-h-9 rounded-pill px-3 py-1.5 text-[11px] font-semibold transition-colors sm:min-h-7 sm:px-2.5 sm:py-1",
                    active
                      ? "bg-olive text-white shadow-1"
                      : "border border-paper-line bg-paper text-paper-muted hover:bg-paper-alt hover:text-paper-ink",
                  )}
                >
                  {c.cellId}
                  {c.rightCensored ? "*" : ""}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Chart + Scorecard Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Interactive Trajectory / Health Chart */}
        <ChartCard
          title={chartHeadline}
          className="xl:col-span-8"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Chart metric view"
                className="flex max-w-full flex-wrap rounded-2xl border border-paper-line bg-paper-alt p-1 sm:inline-flex sm:rounded-pill sm:p-0.5"
              >
                {(
                  [
                    { id: "rul", label: "Remaining life" },
                    { id: "health", label: "Health" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={chartMode === m.id}
                    onClick={() => setChartMode(m.id)}
                    className={cn(
                      "min-h-10 rounded-pill px-3.5 py-2 text-xs font-semibold transition-colors sm:min-h-8 sm:px-3 sm:py-1",
                      chartMode === m.id
                        ? "bg-charcoal text-on-charcoal"
                        : "text-paper-muted hover:text-paper-ink",
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {chartMode === "rul" && (
                <button
                  type="button"
                  aria-pressed={clipYAxis}
                  onClick={() => setClipYAxis((v) => !v)}
                  className={cn(
                    "min-h-10 rounded-pill border px-3 py-2 text-[11px] font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1",
                    clipYAxis
                      ? "border-paper-line-strong bg-paper-alt text-paper-ink"
                      : "border-transparent bg-paper text-paper-muted",
                  )}
                  title="Cap Y-axis near 1.25× EOL so extreme baseline spikes do not flatten the true trajectory"
                >
                  {clipYAxis ? "Y-Axis: Focused" : "Y-Axis: Full"}
                </button>
              )}
            </div>
          }
        >
          {/* Toggleable Series Legend */}
          {chartMode === "rul" && (
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {availableSeries.map((s) => {
                const on = visibleSeries[s.key];
                return (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleSeries(s.key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-[11px] font-semibold transition-all",
                      on
                        ? "border-line-strong bg-surface text-fg shadow-1"
                        : "border-transparent bg-surface-muted/70 text-fg-muted opacity-55 hover:opacity-85",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "inline-block w-3.5",
                        s.key === "twBand"
                          ? "h-2.5 rounded-sm opacity-45"
                          : s.dash
                            ? "border-t-2 border-dashed"
                            : "h-[2.5px] rounded-full",
                      )}
                      style={s.dash ? { borderColor: s.color } : { backgroundColor: s.color }}
                    />
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}

          {cellLoading || chartData.length === 0 ? (
            <Skeleton className="h-[350px] w-full rounded-inner bg-surface-muted" />
          ) : chartMode === "rul" ? (
            <div className="h-[350px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={350}>
                <ComposedChart
                  data={chartData}
                  margin={{ top: 10, right: 16, bottom: 26, left: 10 }}
                >
                  <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="efc"
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                    axisLine={{ stroke: "var(--line-strong)" }}
                    tickLine={false}
                    tickFormatter={(v: number) => `${Math.round(v)}`}
                  >
                    <Label
                      value="Cell Age [EFC = Equivalent Full Cycles]"
                      position="insideBottom"
                      offset={-16}
                      style={{ fill: "var(--fg-muted)", fontSize: 11, fontWeight: 600 }}
                    />
                  </XAxis>
                  <YAxis
                    domain={[0, yMax ?? "auto"]}
                    tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                    axisLine={{ stroke: "var(--line-strong)" }}
                    tickLine={false}
                    width={54}
                  >
                    <Label
                      value="Remaining Useful Life [EFC]"
                      angle={-90}
                      position="insideLeft"
                      offset={4}
                      style={{
                        fill: "var(--fg-muted)",
                        fontSize: 11,
                        fontWeight: 600,
                        textAnchor: "middle",
                      }}
                    />
                  </YAxis>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const pt = payload[0]?.payload as (typeof chartData)[number] | undefined;
                      if (!pt) return null;
                      const showErr = (pred: number | null | undefined) => {
                        if (pred === null || pred === undefined || pt.rulTrue === null) return "";
                        return ` (${fmtSigned(pred - pt.rulTrue, 1)})`;
                      };
                      return (
                        <div className="num rounded-inner border border-line-strong bg-surface/95 p-3 text-xs shadow-2 backdrop-blur">
                          <p className="font-bold text-fg">
                            Age: {pt.efc.toFixed(1)} EFC · h ={" "}
                            {pt.health !== null ? `${(pt.health * 100).toFixed(1)}%` : "—"}
                          </p>
                          <div className="mt-1.5 flex flex-col gap-1">
                            {pt.rulTrue !== null && (
                              <p className="flex justify-between gap-4 font-bold text-fg">
                                <span>TRUE RUL</span>
                                <span>{pt.rulTrue.toFixed(1)} EFC</span>
                              </p>
                            )}
                            {visibleSeries.ann && pt.ann !== null && (
                              <p className="flex justify-between gap-4 text-[#d64545]">
                                <span>ANN</span>
                                <span>
                                  {pt.ann.toFixed(1)}
                                  {showErr(pt.ann)}
                                </span>
                              </p>
                            )}
                            {visibleSeries.rf && pt.rf !== null && (
                              <p className="flex justify-between gap-4 text-[#2b6cb0]">
                                <span>RF</span>
                                <span>
                                  {pt.rf.toFixed(1)}
                                  {showErr(pt.rf)}
                                </span>
                              </p>
                            )}
                            {visibleSeries.svr && pt.svr !== null && (
                              <p className="flex justify-between gap-4 text-[#22a45d]">
                                <span>SVR</span>
                                <span>
                                  {pt.svr.toFixed(1)}
                                  {showErr(pt.svr)}
                                </span>
                              </p>
                            )}
                            {visibleSeries.ens && pt.ens !== null && (
                              <p className="flex justify-between gap-4 text-[#3b3bd4]">
                                <span>ENS</span>
                                <span>
                                  {pt.ens.toFixed(1)}
                                  {showErr(pt.ens)}
                                </span>
                              </p>
                            )}
                            {visibleSeries.base && pt.base !== null && (
                              <p className="flex justify-between gap-4 text-fg-muted">
                                <span>BASE</span>
                                <span>
                                  {pt.base.toFixed(1)}
                                  {showErr(pt.base)}
                                </span>
                              </p>
                            )}
                            {visibleSeries.tw && (
                              <p className="flex justify-between gap-4 text-[#f2600c]">
                                <span>TREND-W ({pt.twStatus})</span>
                                <span>
                                  {pt.tw !== null
                                    ? `${pt.tw.toFixed(1)}${showErr(pt.tw)}`
                                    : "Refused"}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }}
                  />

                  {/* Uncalibrated 5-95% band on NASA */}
                  {cohort === "nasa" && visibleSeries.twBand && (
                    <Area
                      type="monotone"
                      dataKey="twBandRange"
                      name="TREND-W 5–95% band"
                      stroke="none"
                      fill="#f2600c"
                      fillOpacity={0.14}
                      isAnimationActive={false}
                    />
                  )}

                  {visibleSeries.base && (
                    <Line
                      type="monotone"
                      dataKey="base"
                      name="Capacity-trend baseline (BASE)"
                      stroke="#73736e"
                      strokeDasharray="6 4"
                      strokeWidth={1.75}
                      dot={false}
                      isAnimationActive={false}
                      connectNulls={false}
                    />
                  )}
                  {visibleSeries.rf && (
                    <Line
                      type="monotone"
                      dataKey="rf"
                      name="RF prediction"
                      stroke="#2b6cb0"
                      strokeWidth={1.55}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {visibleSeries.svr && (
                    <Line
                      type="monotone"
                      dataKey="svr"
                      name="SVR prediction"
                      stroke="#22a45d"
                      strokeWidth={1.55}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {visibleSeries.ann && (
                    <Line
                      type="monotone"
                      dataKey="ann"
                      name="ANN prediction"
                      stroke="#d64545"
                      strokeWidth={1.55}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {cohort === "samsung" && visibleSeries.ens && (
                    <Line
                      type="monotone"
                      dataKey="ens"
                      name="ENS"
                      stroke="#3b3bd4"
                      strokeWidth={1.55}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {visibleSeries.tw && (
                    <Line
                      type="monotone"
                      dataKey="tw"
                      name="TREND-W"
                      stroke="#f2600c"
                      strokeWidth={2.1}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {visibleSeries.rulTrue && !cellMeta?.rightCensored && (
                    <Line
                      type="linear"
                      dataKey="rulTrue"
                      name="TRUE remaining life"
                      stroke="var(--fg)"
                      strokeWidth={2.8}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {activeRow?.efc !== null && activeRow?.efc !== undefined && (
                    <ReferenceLine
                      x={activeRow.efc}
                      stroke="var(--indigo)"
                      strokeDasharray="3 3"
                      strokeWidth={1.4}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[350px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={350}>
                <ComposedChart
                  data={chartData}
                  margin={{ top: 10, right: 16, bottom: 26, left: 10 }}
                >
                  <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="efc"
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                    axisLine={{ stroke: "var(--line-strong)" }}
                    tickLine={false}
                    tickFormatter={(v: number) => `${Math.round(v)}`}
                  >
                    <Label
                      value="Cell Age [EFC = Equivalent Full Cycles]"
                      position="insideBottom"
                      offset={-16}
                      style={{ fill: "var(--fg-muted)", fontSize: 11, fontWeight: 600 }}
                    />
                  </XAxis>
                  <YAxis
                    domain={[0.6, 1.05]}
                    ticks={[0.6, 0.7, 0.8, 0.85, 0.9, 1.0]}
                    tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                    axisLine={{ stroke: "var(--line-strong)" }}
                    tickLine={false}
                    width={52}
                    tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
                  >
                    <Label
                      value="Capacity Health h_k (Q / Q_ref)"
                      angle={-90}
                      position="insideLeft"
                      offset={4}
                      style={{
                        fill: "var(--fg-muted)",
                        fontSize: 11,
                        fontWeight: 600,
                        textAnchor: "middle",
                      }}
                    />
                  </YAxis>
                  <ReferenceLine
                    y={0.9}
                    stroke="var(--ok)"
                    strokeDasharray="4 4"
                    label={{
                      value: "OK ≥ 90%",
                      position: "insideTopRight",
                      fill: "var(--ok-text)",
                      fontSize: 10,
                    }}
                  />
                  <ReferenceLine
                    y={0.85}
                    stroke="var(--warn)"
                    strokeDasharray="4 4"
                    label={{
                      value: "WATCH 85%",
                      position: "insideTopRight",
                      fill: "var(--warn-text)",
                      fontSize: 10,
                    }}
                  />
                  <ReferenceLine
                    y={0.8}
                    stroke="var(--fault)"
                    strokeDasharray="5 4"
                    strokeWidth={1.6}
                    label={{
                      value: "EOL 80%",
                      position: "insideBottomRight",
                      fill: "var(--fault-text)",
                      fontSize: 10,
                    }}
                  />
                  <Tooltip
                    labelFormatter={(v) => `Age: ${Number(v).toFixed(1)} EFC`}
                    formatter={(val, name) => [`${(Number(val) * 100).toFixed(2)}%`, String(name)]}
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid var(--line-strong)",
                      backgroundColor: "var(--surface)",
                      color: "var(--fg)",
                      fontSize: "12px",
                      fontFamily: "var(--font-mono)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="health"
                    name="Measured SOH (h_k)"
                    stroke="var(--indigo)"
                    strokeWidth={2.4}
                    dot={false}
                    isAnimationActive={false}
                  />
                  {cohort === "nasa" && (
                    <Line
                      type="monotone"
                      dataKey="sohV"
                      name="Voltage-Timing SOH (soh_v)"
                      stroke="#f2600c"
                      strokeDasharray="5 4"
                      strokeWidth={1.8}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Refusal-Guard Summary Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
            <span className="font-semibold text-fg-muted">
              TREND-W Guard Breakdown ({rows.length} discharges):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(["OK", "HISTORY", "TREND", "TEMP", "RANGE"] as const).map((code) => (
                <StatusPill key={code} tone={GUARD_TONE[code]}>
                  <span className="num">
                    {code}: {guardCounts[code]}
                  </span>
                </StatusPill>
              ))}
            </div>
          </div>
        </ChartCard>

        {/* Right Column: Per-Cell Scorecard */}
        <ChartCard title={`Scorecard: ${cellMeta?.cellId ?? "—"}`} className="xl:col-span-4">
          {cellMeta && scorecard ? (
            <div className="flex h-full flex-col gap-4">
              <dl className="grid grid-cols-2 gap-2.5">
                <div className="rounded-inner border border-olive/30 bg-olive-soft p-3 text-paper-ink">
                  <dt className="text-[11px] font-semibold text-olive">True EOL</dt>
                  <dd className="num mt-1 text-lg font-bold">
                    {cellMeta.eolEfc !== null ? `${cellMeta.eolEfc.toFixed(1)} EFC` : "Censored"}
                  </dd>
                  <dd className="num text-[10px] text-paper-muted">{cellMeta.group}</dd>
                </div>
                <div className="rounded-inner border border-paper-line bg-paper p-3">
                  <dt className="text-[11px] font-semibold text-paper-muted">Best Model MAE</dt>
                  <dd className="num mt-1 text-lg font-bold text-paper-ink">
                    {scorecard.best?.mae !== null && scorecard.best?.mae !== undefined
                      ? `${scorecard.best.mae.toFixed(2)}`
                      : "—"}
                  </dd>
                  <dd className="num text-[10px] font-semibold text-olive">
                    {scorecard.best ? `${scorecard.best.model} (EFC)` : "No EOL reached"}
                  </dd>
                </div>
                <div className="rounded-inner border border-paper-line bg-paper p-3">
                  <dt className="text-[11px] font-semibold text-paper-muted">
                    BASE MAE &amp; Drop
                  </dt>
                  <dd className="num mt-1 text-base font-bold text-paper-ink">
                    {scorecard.baseMae !== null ? `${scorecard.baseMae.toFixed(1)} EFC` : "—"}
                  </dd>
                  <dd className="num text-[10px] font-semibold text-olive">
                    {scorecard.reductionPct !== null
                      ? `−${scorecard.reductionPct.toFixed(1)}% vs. BASE`
                      : "Trajectory only"}
                  </dd>
                </div>
                <div className="rounded-inner border border-paper-line bg-paper p-3">
                  <dt className="text-[11px] font-semibold text-paper-muted">Best Mean Bias</dt>
                  <dd className="num mt-1 text-base font-bold text-paper-ink">
                    {scorecard.best?.bias !== null && scorecard.best?.bias !== undefined
                      ? `${fmtSigned(scorecard.best.bias, 1)} EFC`
                      : "—"}
                  </dd>
                  <dd className="text-[10px] text-paper-muted">
                    {scorecard.best?.bias !== null &&
                    scorecard.best?.bias !== undefined &&
                    scorecard.best.bias <= 0
                      ? "Conservative (safe)"
                      : "Optimistic bias"}
                  </dd>
                </div>
              </dl>

              {/* Compact Per-Model Comparison Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-separate border-spacing-0 text-xs">
                  <thead>
                    <tr>
                      {["Model", "MAE", "Bias", "25%", "50%", "75%"].map((h, i, arr) => (
                        <th
                          key={h}
                          scope="col"
                          className={cn(
                            "bg-paper-alt px-2 py-2 font-semibold text-paper-muted",
                            i === 0 ? "rounded-l-control text-left" : "text-right",
                            i === arr.length - 1 && "rounded-r-control",
                          )}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {scorecard.entries.map((row) => {
                      const isBest = scorecard.best?.model === row.model;
                      return (
                        <tr
                          key={row.model}
                          className={cn(isBest && "bg-olive-soft/75 font-semibold")}
                        >
                          <th
                            scope="row"
                            className="num border-b border-line px-2 py-2 text-left font-semibold"
                          >
                            {row.model}
                          </th>
                          <td className="num border-b border-line px-2 py-2 text-right font-semibold">
                            {row.mae !== null ? row.mae.toFixed(1) : "—"}
                          </td>
                          <td className="num border-b border-line px-2 py-2 text-right text-fg-muted">
                            {row.bias !== null ? fmtSigned(row.bias, 1) : "—"}
                          </td>
                          <td className="num border-b border-line px-2 py-2 text-right text-fg-muted">
                            {row.ck25 !== null ? `${row.ck25.toFixed(1)}%` : "—"}
                          </td>
                          <td className="num border-b border-line px-2 py-2 text-right text-fg-muted">
                            {row.ck50 !== null ? `${row.ck50.toFixed(1)}%` : "—"}
                          </td>
                          <td className="num border-b border-line px-2 py-2 text-right text-fg-muted">
                            {row.ck75 !== null ? `${row.ck75.toFixed(1)}%` : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-auto text-[11px] leading-relaxed text-fg-muted">
                25% / 50% / 75% columns report relative EOL prediction error (%) at each lifecycle
                checkpoint. Negative bias means conservative (early) replacement warning.
              </p>
            </div>
          ) : (
            <Skeleton className="h-[320px] w-full rounded-inner bg-surface-muted" />
          )}
        </ChartCard>
      </div>

      {/* Live Browser-Side TREND-W (735 B) Playground */}
      <section
        aria-labelledby="trend-w-playground-title"
        className="rounded-shell border border-white/10 bg-charcoal p-6 text-on-charcoal shadow-editorial sm:p-8"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-olive px-3 py-1 text-xs font-semibold text-white">
                <Cpu aria-hidden className="size-3.5" />
                TREND-W, running in your browser
              </span>
              {liveTrendW && (
                <span className="num rounded-pill bg-charcoal-card px-3 py-1 text-xs font-semibold text-olive-mid">
                  {liveTrendW.runtimeMs.toFixed(2)} ms · same code as the Pi
                </span>
              )}
            </div>
            <h3
              id="trend-w-playground-title"
              className="mt-3 font-serif text-2xl font-normal tracking-tight text-on-charcoal sm:text-3xl"
            >
              Try TREND-W on {cellMeta?.cellId ?? "this cell"}
            </h3>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-on-charcoal-muted">
              Move through this cell&apos;s discharges. Then push the temperature or the voltage
              timing outside the safe range and watch TREND-W refuse to answer.
            </p>
            <MathFormula
              tex="\widehat{\text{RUL}}_k = \max\!\left(0,\; \frac{h_{\text{EOL}} - h_k}{\hat{\beta}_k}\right), \qquad h_k = \frac{Q_k}{Q_{\text{ref}}}"
              display
              className="mt-2.5 inline-block max-w-full rounded-inner bg-charcoal-card px-4 py-2 text-xs text-olive-mid"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setTStartC(25.0);
              setRelT(0.88);
            }}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-pill bg-charcoal-card px-4 text-xs font-semibold text-on-charcoal transition-colors hover:bg-white/15 lg:self-auto"
          >
            <SlidersHorizontal aria-hidden className="size-3.5 text-olive-mid" />
            Reset
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive Sliders */}
          <div className="flex flex-col gap-4 rounded-card border border-white/10 bg-charcoal-card p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="tw-cycle-slider" className="font-semibold text-on-charcoal">
                  Discharge Index (Scrub Cell History)
                </label>
                <span className="num font-bold text-olive-mid">
                  #{sliderIdx + 1} / {rows.length} ({activeRow?.efc?.toFixed(1) ?? "0.0"} EFC)
                </span>
              </div>
              <input
                id="tw-cycle-slider"
                type="range"
                min={0}
                max={Math.max(rows.length - 1, 0)}
                value={sliderIdx}
                onChange={(e) => setSliderIdx(Number(e.target.value))}
                className="mt-2 w-full accent-olive-mid"
              />
              <div className="num mt-1 flex justify-between text-[10px] text-on-charcoal-muted">
                <span>Discharge #1 (HISTORY)</span>
                <span>Mid-life</span>
                <span>Discharge #{rows.length}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="tw-temp-slider" className="font-semibold text-on-charcoal">
                  Start Temperature <MathFormula tex="T_{\text{start}}" /> (°C)
                </label>
                <span
                  className={cn(
                    "num font-bold",
                    twModel && (tStartC < twModel.tmin || tStartC > twModel.tmax)
                      ? "text-amber-muted"
                      : "text-olive-mid",
                  )}
                >
                  {tStartC.toFixed(1)} °C
                </span>
              </div>
              <input
                id="tw-temp-slider"
                type="range"
                min={10}
                max={48}
                step={0.5}
                value={tStartC}
                onChange={(e) => setTStartC(Number(e.target.value))}
                className="mt-2 w-full accent-olive-mid"
              />
              <div className="num mt-1 flex justify-between text-[10px] text-on-charcoal-muted">
                <span>10 °C</span>
                <span>
                  Valid: {twModel?.tmin.toFixed(1) ?? "17.1"}–{twModel?.tmax.toFixed(1) ?? "39.9"}{" "}
                  °C
                </span>
                <span>48 °C</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="tw-relt-slider" className="font-semibold text-on-charcoal">
                  Relative Voltage-Timing rel_t (3.8→3.4 V)
                </label>
                <span
                  className={cn(
                    "num font-bold",
                    twModel && (relT < twModel.p1min || relT > twModel.p1max)
                      ? "text-brick"
                      : "text-olive-mid",
                  )}
                >
                  {relT.toFixed(3)}
                </span>
              </div>
              <input
                id="tw-relt-slider"
                type="range"
                min={0.35}
                max={1.25}
                step={0.01}
                value={relT}
                onChange={(e) => setRelT(Number(e.target.value))}
                className="mt-2 w-full accent-olive-mid"
              />
              <div className="num mt-1 flex justify-between text-[10px] text-on-charcoal-muted">
                <span>0.350</span>
                <span>
                  Valid: {twModel?.p1min.toFixed(3) ?? "0.456"}–
                  {twModel?.p1max.toFixed(3) ?? "1.095"}
                </span>
                <span>1.250</span>
              </div>
            </div>
          </div>

          {/* Live Inference Output Readout */}
          <div className="flex flex-col justify-between gap-4 rounded-card border border-white/10 bg-charcoal-card p-5 lg:col-span-7">
            {liveTrendW ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill tone={GUARD_TONE[liveTrendW.status]}>
                      <span className="num">GUARD: {liveTrendW.status}</span>
                    </StatusPill>
                    <StatusPill tone={RISK_TONE[liveTrendW.risk]}>
                      <span className="num">RISK: {liveTrendW.risk}</span>
                    </StatusPill>
                  </div>
                  <span className="num text-xs text-on-charcoal-muted">
                    Window: m = {liveTrendW.windowPoints} pts · span ={" "}
                    {liveTrendW.windowSpanEfc.toFixed(2)} EFC
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-inner bg-charcoal p-3">
                    <dt className="text-[11px] text-on-charcoal-muted">TREND-W RUL</dt>
                    <dd className="num mt-1 text-xl font-bold text-olive-mid">
                      {liveTrendW.rulEfc !== null
                        ? `${liveTrendW.rulIsLowerLimit ? "≥" : ""}${liveTrendW.rulEfc.toFixed(1)}`
                        : "REFUSED"}
                    </dd>
                    <dd className="num text-[10px] text-on-charcoal-muted">
                      {liveTrendW.rulLoEfc !== null && liveTrendW.rulHiEfc !== null
                        ? `5–95%: ${liveTrendW.rulLoEfc.toFixed(1)}–${liveTrendW.rulHiEfc.toFixed(1)}`
                        : liveTrendW.status}
                    </dd>
                  </div>

                  <div className="rounded-inner bg-charcoal p-3">
                    <dt className="text-[11px] text-on-charcoal-muted">True RUL (Held-Out)</dt>
                    <dd className="num mt-1 text-xl font-bold text-on-charcoal">
                      {activeRow?.rulTrue !== null && activeRow?.rulTrue !== undefined
                        ? `${activeRow.rulTrue.toFixed(1)}`
                        : "—"}
                    </dd>
                    <dd className="num text-[10px] text-on-charcoal-muted">
                      {liveTrendW.rulEfc !== null &&
                      activeRow?.rulTrue !== null &&
                      activeRow?.rulTrue !== undefined
                        ? `Err ${fmtSigned(liveTrendW.rulEfc - activeRow.rulTrue, 1)} EFC`
                        : "Right-censored / Refused"}
                    </dd>
                  </div>

                  <div className="rounded-inner bg-charcoal p-3">
                    <dt className="text-[11px] text-on-charcoal-muted">
                      OLS Slope <MathFormula tex="\hat{\beta}" /> (Δh/EFC)
                    </dt>
                    <dd className="num mt-1 text-base font-bold text-on-charcoal">
                      {liveTrendW.slope !== null ? liveTrendW.slope.toExponential(2) : "—"}
                    </dd>
                    <dd className="num text-[10px] text-on-charcoal-muted">
                      {liveTrendW.slopeSe !== null
                        ? `SE ${liveTrendW.slopeSe.toExponential(1)}`
                        : "Needs window"}
                    </dd>
                  </div>

                  <div className="rounded-inner bg-charcoal p-3">
                    <dt className="text-[11px] text-on-charcoal-muted">SOH (Meas / Volt)</dt>
                    <dd className="num mt-1 text-base font-bold text-on-charcoal">
                      {(liveTrendW.sohMeasured * 100).toFixed(1)}%
                    </dd>
                    <dd className="num text-[10px] text-on-charcoal-muted">
                      soh_v {(liveTrendW.sohVoltage * 100).toFixed(1)}%
                    </dd>
                  </div>
                </dl>

                <div className="flex items-start gap-2.5 rounded-inner bg-charcoal p-3.5 text-xs">
                  {liveTrendW.status === "OK" ? (
                    <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0 text-olive-mid" />
                  ) : (
                    <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-muted" />
                  )}
                  <p className="leading-relaxed text-on-charcoal/90">
                    <strong className="num font-bold text-olive-mid">{liveTrendW.status}:</strong>{" "}
                    {liveTrendW.reason}
                  </p>
                </div>
              </>
            ) : (
              <Skeleton className="h-[200px] w-full rounded-inner bg-charcoal" />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
