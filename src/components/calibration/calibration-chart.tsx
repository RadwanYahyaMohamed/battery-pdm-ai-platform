"use client";

import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  XAxis,
  YAxis,
} from "recharts";

/**
 * Measured vs. reference scatter with the ideal y = x line (dashed).
 * With no points, shows the ideal line and an empty-state message.
 */
export function CalibrationChart({
  points,
  unit,
  ariaLabel,
}: {
  points: { reference: number; measured: number }[];
  unit: string;
  ariaLabel: string;
}) {
  const values = points.flatMap((p) => [p.reference, p.measured]);
  const lo = values.length ? Math.min(...values) : 0;
  const hi = values.length ? Math.max(...values) : 1;
  const ideal = [
    { reference: lo, ideal: lo },
    { reference: hi, ideal: hi },
  ];
  const axis = "var(--on-ink-muted)";

  return (
    <figure className="relative w-full" aria-label={ariaLabel} role="img">
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart margin={{ top: 16, right: 12, bottom: 8, left: -8 }}>
          <CartesianGrid stroke="rgb(255 255 255 / 0.07)" />
          <XAxis
            type="number"
            dataKey="reference"
            domain={[lo, hi]}
            tick={{ fill: axis, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            label={{
              value: `Reference (${unit})`,
              position: "insideBottom",
              offset: -4,
              fill: axis,
              fontSize: 11,
            }}
            tickFormatter={(v: number) => (values.length ? v.toFixed(2) : "")}
          />
          <YAxis
            type="number"
            domain={[lo, hi]}
            tick={{ fill: axis, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={48}
            tickFormatter={(v: number) => (values.length ? v.toFixed(2) : "")}
          />
          <Line
            data={ideal}
            dataKey="ideal"
            stroke="rgb(255 255 255 / 0.45)"
            strokeDasharray="5 5"
            dot={false}
            isAnimationActive={false}
          />
          <Scatter data={points} dataKey="measured" fill="var(--lime)" />
        </ComposedChart>
      </ResponsiveContainer>
      {!points.length && (
        <figcaption className="absolute inset-0 grid place-items-center">
          <span className="rounded-pill bg-ink-muted px-4 py-2 text-sm text-on-ink">
            No calibration points recorded yet
          </span>
        </figcaption>
      )}
    </figure>
  );
}
