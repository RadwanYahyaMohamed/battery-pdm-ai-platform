"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { cn } from "@/lib/utils";

export interface SplineSeries {
  key: string;
  label: string;
  /** Any CSS color, usually a token: "var(--indigo)" */
  color: string;
  /** Gradient area under the line (main series). Thin comparison lines set false. */
  area?: boolean;
  strokeWidth?: number;
}

type Datum = Record<string, string | number | null>;

export interface ChartReference {
  y: number;
  label: string;
  inlineLabel?: boolean;
}

export interface SplineChartProps {
  data: Datum[];
  xKey: string;
  series: SplineSeries[];
  /** Pixel height, or "fill" to grow with a flex parent (min 240px). */
  height?: number | "fill";
  tone?: "light" | "dark";
  unit?: string;
  digits?: number;
  /** Recharts domain; defaults to the data range padded by 8 %. */
  yDomain?: React.ComponentProps<typeof YAxis>["domain"];
  /** Dashed horizontal reference line(s); hidden when outside the data range. */
  reference?: ChartReference | ChartReference[] | null;
  xFormatter?: (v: string | number) => string;
  xLabel?: string;
  /** Turn off for high-frequency live streams to avoid re-animating every tick. */
  animate?: boolean;
  className?: string;
  ariaLabel: string;
}

/**
 * Reference A spline chart: smooth monotone line with gradient fill, dashed reference line,
 * vertical hover line and a pill tooltip. Resizes with its container.
 */
export function SplineChart({
  data,
  xKey,
  series,
  height = 260,
  tone = "light",
  unit = "",
  digits = 2,
  yDomain = paddedDomain(0.08),
  reference,
  xFormatter,
  animate = true,
  className,
  ariaLabel,
}: SplineChartProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const dark = tone === "dark";
  const axis = dark ? "var(--on-ink-muted)" : "var(--chart-axis)";
  const grid = dark ? "rgb(255 255 255 / 0.07)" : "var(--chart-grid)";
  const references = reference ? (Array.isArray(reference) ? reference : [reference]) : [];

  return (
    <figure
      className={cn("relative w-full min-w-0", height === "fill" && "min-h-60 flex-1", className)}
      aria-label={ariaLabel}
      role="img"
    >
      <div className={cn(height === "fill" && "absolute inset-0")}>
        <ResponsiveContainer width="100%" height={height === "fill" ? "100%" : height}>
          <AreaChart data={data} margin={{ top: 28, right: 8, bottom: 0, left: -8 }}>
            <defs>
              {series.map((s) => (
                <linearGradient key={s.key} id={`g-${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={dark ? 0.32 : 0.22} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke={grid} vertical={true} horizontal={true} strokeDasharray="0" />
            <XAxis
              dataKey={xKey}
              tickFormatter={xFormatter}
              tick={{ fill: axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={36}
              tickMargin={10}
            />
            <YAxis
              domain={yDomain}
              tick={{ fill: axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={52}
              tickFormatter={(v: number) => v.toFixed(digits > 2 ? 2 : digits)}
            />
            {references.map((reference) => (
              <ReferenceLine
                key={reference.y}
                y={reference.y}
                stroke={dark ? "rgb(255 255 255 / 0.35)" : "var(--line-strong)"}
                strokeDasharray="5 5"
                ifOverflow="discard"
                label={
                  reference.inlineLabel === false
                    ? undefined
                    : {
                        value: reference.label,
                        position: "insideTopRight",
                        fill: axis,
                        fontSize: 11,
                      }
                }
              />
            ))}
            <Tooltip
              cursor={{ stroke: dark ? "var(--on-ink)" : "var(--fg)", strokeWidth: 1 }}
              content={(props) => (
                <PillTooltip {...props} series={series} unit={unit} digits={digits} dark={dark} />
              )}
              isAnimationActive={false}
              offset={0}
              position={{ y: 0 }}
            />
            {series.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={s.strokeWidth ?? (s.area === false ? 1.5 : 2.25)}
                fill={s.area === false ? "transparent" : `url(#g-${uid}-${s.key})`}
                dot={false}
                activeDot={{
                  r: 4.5,
                  fill: dark ? "var(--ink-card)" : "var(--surface)",
                  stroke: s.color,
                  strokeWidth: 2,
                }}
                isAnimationActive={animate}
                animationDuration={700}
                connectNulls
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

/** Domain = [min − pad, max + pad] where pad is a fraction of the visible range. */
export function paddedDomain(fraction: number, minSpan = 0) {
  return [
    (min: number) => min - pad(min, fraction, minSpan),
    (max: number) => max + pad(max, fraction, minSpan),
  ] as [(v: number) => number, (v: number) => number];
}
function pad(v: number, fraction: number, minSpan: number) {
  return Math.max(Math.abs(v) * fraction, minSpan / 2);
}

function PillTooltip({
  active,
  payload,
  series,
  unit,
  digits,
  dark,
}: TooltipContentProps & { series: SplineSeries[]; unit: string; digits: number; dark: boolean }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="flex -translate-x-1/2 flex-col items-center gap-1">
      {payload.map((p) => {
        const s = series.find((x) => x.key === p.dataKey);
        if (!s || typeof p.value !== "number") return null;
        const main = s.area !== false;
        return (
          <span
            key={s.key}
            className={cn(
              "num rounded-pill px-2.5 py-1 text-xs font-semibold whitespace-nowrap shadow-1",
              main
                ? dark
                  ? "bg-lime text-on-lime"
                  : "bg-indigo text-on-indigo"
                : "bg-surface text-fg",
            )}
          >
            {!main && `${s.label} `}
            {p.value.toFixed(digits)}
            {unit && ` ${unit}`}
          </span>
        );
      })}
    </div>
  );
}

/** Legend with colored dots (Reference A). */
export function ChartLegend({
  series,
  reference,
  className,
  tone = "light",
}: {
  series: Pick<SplineSeries, "key" | "label" | "color">[];
  reference?: { label: string } | null;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs", className)}>
      {series.map((s) => (
        <li
          key={s.key}
          className={cn("flex items-center gap-1.5", tone === "dark" ? "text-on-ink" : "text-fg")}
        >
          <span aria-hidden className="size-2 rounded-full" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
      {reference && (
        <li
          className={cn(
            "flex items-center gap-1.5",
            tone === "dark" ? "text-on-ink-muted" : "text-fg-muted",
          )}
        >
          <span aria-hidden className="w-3.5 border-t border-dashed border-current" />
          {reference.label}
        </li>
      )}
    </ul>
  );
}
