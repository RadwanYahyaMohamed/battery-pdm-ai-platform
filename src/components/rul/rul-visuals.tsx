"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Small helpers ------------------------------------------------------------------------- */

/** Turns a list of [x, y] points into an SVG path string. */
function toPath(points: [number, number][]) {
  return points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
}

/** Draws a path from start to end once it scrolls into view. */
function DrawPath({
  d,
  delay = 0,
  duration = 1.2,
  className,
  strokeWidth = 1.5,
  dashed,
}: {
  d: string;
  delay?: number;
  duration?: number;
  className?: string;
  strokeWidth?: number;
  dashed?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dashed ? "5 6" : undefined}
      className={className}
      initial={reduce ? false : { pathLength: 0, opacity: 0 }}
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration, delay, ease: EASE }}
    />
  );
}

/** Fades an SVG group in after a delay. */
function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.g
      className={className}
      initial={reduce ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {children}
    </motion.g>
  );
}

/* 1 · What is RUL? (our own drawing of the idea on slide 23) ------------------------------ */

const FAIL_Y = 250;
const START_Y = 46;
const X0 = 40;

/** One aging curve: starts healthy at the left, bends down and crosses the failure line after `life` px. */
function agingCurve(life: number, wobble: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const x = X0 + u * life;
    const y =
      START_Y + Math.pow(u, 1.7) * (FAIL_Y - START_Y) + Math.sin(u * 9 + wobble) * 3 * (1 - u);
    pts.push([x, y]);
  }
  return pts;
}

const TRAINING_LIVES = [300, 340, 365, 395, 420, 450, 480, 505, 535];

export function RulConceptDiagram({ className }: { className?: string }) {
  const current = agingCurve(470, 1.3).slice(0, 22); // stops part-way: "now"
  const nowPt = current[current.length - 1];
  const projected = agingCurve(470, 1.3).slice(21);
  const failX = X0 + 470;
  return (
    <svg
      viewBox="0 0 600 312"
      role="img"
      aria-label="Grey curves show how other batteries aged until they crossed the failure line. A green curve shows this battery so far. The gap from now to its expected crossing is the remaining useful life."
      className={cn("h-auto w-full", className)}
    >
      {/* axes */}
      <line x1={X0} y1={20} x2={X0} y2={280} className="stroke-paper-line-strong" strokeWidth={1} />
      <line
        x1={X0}
        y1={280}
        x2={585}
        y2={280}
        className="stroke-paper-line-strong"
        strokeWidth={1}
      />
      <text x={X0 + 6} y={18} className="fill-paper-subtle text-[14px]">
        health
      </text>
      <text x={585} y={298} textAnchor="end" className="fill-paper-subtle text-[14px]">
        age →
      </text>

      {/* failure line */}
      <line
        x1={X0}
        y1={FAIL_Y}
        x2={585}
        y2={FAIL_Y}
        strokeDasharray="4 5"
        strokeWidth={1.2}
        className="stroke-terracotta"
      />
      <text x={X0 + 6} y={FAIL_Y - 8} className="fill-terracotta text-[14px] font-medium">
        failure line
      </text>

      {/* training curves */}
      <g className="text-paper-subtle/70">
        {TRAINING_LIVES.map((life, i) => (
          <DrawPath key={life} d={toPath(agingCurve(life, i))} delay={0.08 * i} strokeWidth={1.2} />
        ))}
      </g>

      {/* failure events */}
      {TRAINING_LIVES.map((life, i) => (
        <FadeIn key={`f${life}`} delay={1.1 + 0.06 * i}>
          <circle cx={X0 + life} cy={FAIL_Y} r={4.5} className="fill-terracotta" />
        </FadeIn>
      ))}

      {/* this battery */}
      <g className="text-olive">
        <DrawPath d={toPath(current)} delay={1.5} duration={1.1} strokeWidth={3.5} />
      </g>
      <g className="text-olive/70">
        <DrawPath d={toPath(projected)} delay={2.6} duration={0.9} strokeWidth={2} dashed />
      </g>
      <FadeIn delay={2.5}>
        <circle cx={nowPt[0]} cy={nowPt[1]} r={6} className="fill-olive" />
        <text
          x={nowPt[0] - 10}
          y={nowPt[1] - 12}
          textAnchor="end"
          className="fill-olive text-[15px] font-semibold"
        >
          now
        </text>
      </FadeIn>

      {/* RUL bracket */}
      <FadeIn delay={3.2}>
        <line
          x1={nowPt[0]}
          y1={272}
          x2={failX}
          y2={272}
          strokeWidth={2}
          className="stroke-paper-ink"
        />
        <line
          x1={nowPt[0]}
          y1={265}
          x2={nowPt[0]}
          y2={279}
          strokeWidth={2}
          className="stroke-paper-ink"
        />
        <line
          x1={failX}
          y1={265}
          x2={failX}
          y2={279}
          strokeWidth={2}
          className="stroke-paper-ink"
        />
        <text
          x={(nowPt[0] + failX) / 2}
          y={300}
          textAnchor="middle"
          className="fill-paper-ink text-[16px] font-semibold"
        >
          RUL
        </text>
      </FadeIn>
    </svg>
  );
}

/* 2 · Voltage timing: new vs. aged (slide 34) --------------------------------------------- */

/** A simple constant-current discharge shape from 4.2 V to 3.0 V over `length` px. */
function dischargeCurve(length: number): { pts: [number, number][]; t38: number; t34: number } {
  const vToY = (v: number) => 30 + ((4.2 - v) / 1.2) * 200;
  const pts: [number, number][] = [];
  let t38 = 0;
  let t34 = 0;
  let prevV = 4.2;
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    const v = 4.18 - 0.42 * u - 0.12 * u * u - 0.62 * Math.pow(Math.max(0, (u - 0.8) / 0.2), 2.2);
    const x = 50 + u * length;
    if (prevV > 3.8 && v <= 3.8) t38 = x;
    if (prevV > 3.4 && v <= 3.4) t34 = x;
    prevV = v;
    pts.push([x, vToY(Math.max(3.0, v))]);
  }
  return { pts, t38, t34 };
}

export function VoltageTimingDiagram({ className }: { className?: string }) {
  const fresh = dischargeCurve(470);
  const aged = dischargeCurve(330);
  const vToY = (v: number) => 30 + ((4.2 - v) / 1.2) * 200;
  return (
    <svg
      viewBox="0 0 560 300"
      role="img"
      aria-label="Two discharge curves. The new cell takes longer to fall from 3.8 to 3.4 volts than the aged cell."
      className={cn("h-auto w-full", className)}
    >
      <rect
        x={50}
        y={vToY(3.8)}
        width={490}
        height={vToY(3.4) - vToY(3.8)}
        className="fill-olive-soft"
        opacity={0.7}
      />
      {[4.2, 3.8, 3.4, 3.0].map((v) => (
        <g key={v}>
          <line x1={50} y1={vToY(v)} x2={540} y2={vToY(v)} className="stroke-paper-line" />
          <text x={42} y={vToY(v) + 4} textAnchor="end" className="fill-paper-subtle text-[14px]">
            {v.toFixed(1)} V
          </text>
        </g>
      ))}
      <g className="text-olive">
        <DrawPath d={toPath(fresh.pts)} strokeWidth={3} duration={1.4} />
      </g>
      <g className="text-terracotta">
        <DrawPath d={toPath(aged.pts)} strokeWidth={3} duration={1.1} delay={0.3} />
      </g>

      {/* time bars inside the 3.8 → 3.4 V window */}
      <FadeIn delay={1.4}>
        <line
          x1={fresh.t38}
          y1={262}
          x2={fresh.t34}
          y2={262}
          strokeWidth={6}
          strokeLinecap="round"
          className="stroke-olive"
        />
        <text x={fresh.t34 + 10} y={266} className="fill-olive text-[15px] font-semibold">
          new
        </text>
        <line
          x1={aged.t38}
          y1={282}
          x2={aged.t34}
          y2={282}
          strokeWidth={6}
          strokeLinecap="round"
          className="stroke-terracotta"
        />
        <text x={aged.t34 + 10} y={286} className="fill-terracotta text-[15px] font-semibold">
          aged
        </text>
      </FadeIn>
      <text x={540} y={250} textAnchor="end" className="fill-paper-subtle text-[14px]">
        time →
      </text>
    </svg>
  );
}

/* 3 · TREND-W (slide 35) ------------------------------------------------------------------- */

export function TrendWDiagram({ className }: { className?: string }) {
  const hToY = (h: number) => 40 + ((1.0 - h) / 0.2) * 180;
  // last-10-EFC health readings, gently falling with sensor noise
  const dots = [0.952, 0.946, 0.947, 0.938, 0.935, 0.929, 0.927, 0.919, 0.916, 0.909].map(
    (h, i) => [105 + i * 12, hToY(h)] as [number, number],
  );
  const nowX = dots[dots.length - 1][0];
  // fitted line: slope from the first to the last dot, extended until it reaches 0.80
  const [x1, y1] = dots[0];
  const [x2, y2] = dots[dots.length - 1];
  const slope = (y2 - y1) / (x2 - x1);
  const crossX = x1 + (hToY(0.8) - y1) / slope;
  return (
    <svg
      viewBox="0 0 520 280"
      role="img"
      aria-label="Health readings from the last 10 equivalent full cycles are fitted with a straight line. Where the line reaches 0.80, end of life, gives the remaining useful life."
      className={cn("h-auto w-full", className)}
    >
      <line x1={50} y1={20} x2={50} y2={240} className="stroke-paper-line-strong" />
      <line x1={50} y1={240} x2={505} y2={240} className="stroke-paper-line-strong" />
      <text x={42} y={hToY(1.0) + 4} textAnchor="end" className="fill-paper-subtle text-[14px]">
        1.00
      </text>
      <text x={42} y={hToY(0.8) + 4} textAnchor="end" className="fill-terracotta text-[14px]">
        0.80
      </text>
      <line
        x1={50}
        y1={hToY(0.8)}
        x2={505}
        y2={hToY(0.8)}
        strokeDasharray="4 5"
        className="stroke-terracotta"
      />
      <text x={58} y={hToY(0.8) - 8} className="fill-terracotta text-[14px]">
        end of life
      </text>

      <FadeIn delay={0.1}>
        <rect
          x={93}
          y={hToY(0.97)}
          width={nowX - 81}
          height={hToY(0.89) - hToY(0.97)}
          rx={8}
          className="fill-olive-soft"
        />
        <text x={93} y={hToY(0.97) - 8} className="fill-olive text-[14px] font-medium">
          health, last 10 EFC
        </text>
      </FadeIn>
      {dots.map(([x, y], i) => (
        <FadeIn key={x} delay={0.25 + i * 0.07}>
          <circle cx={x} cy={y} r={4.5} className="fill-olive" />
        </FadeIn>
      ))}
      <g className="text-paper-ink">
        <DrawPath
          d={`M${x1} ${y1} L${crossX} ${hToY(0.8)}`}
          delay={1.1}
          duration={1.1}
          dashed
          strokeWidth={1.8}
        />
      </g>
      <FadeIn delay={2}>
        <line
          x1={nowX}
          y1={hToY(0.8) + 22}
          x2={crossX}
          y2={hToY(0.8) + 22}
          strokeWidth={2}
          className="stroke-paper-ink"
        />
        <line
          x1={nowX}
          y1={hToY(0.8) + 15}
          x2={nowX}
          y2={hToY(0.8) + 29}
          strokeWidth={2}
          className="stroke-paper-ink"
        />
        <line
          x1={crossX}
          y1={hToY(0.8) + 15}
          x2={crossX}
          y2={hToY(0.8) + 29}
          strokeWidth={2}
          className="stroke-paper-ink"
        />
        <text
          x={(nowX + crossX) / 2}
          y={hToY(0.8) + 44}
          textAnchor="middle"
          className="fill-paper-ink text-[16px] font-semibold"
        >
          RUL
        </text>
        <text x={nowX} y={256} textAnchor="middle" className="fill-paper-subtle text-[14px]">
          now
        </text>
      </FadeIn>
      <text x={505} y={258} textAnchor="end" className="fill-paper-subtle text-[14px]">
        age (EFC) →
      </text>
    </svg>
  );
}

/* 4 · 28 cells, 28 wins (slide 53) -------------------------------------------------------- */

export function CellWinsGrid({ count = 28, className }: { count?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <ul
      className={cn("grid grid-cols-7 gap-2.5 sm:gap-3", className)}
      aria-label={`${count} of ${count} unseen cells where the ANN beat the baseline`}
    >
      {Array.from({ length: count }, (_, i) => (
        <motion.li
          key={i}
          className="grid aspect-square place-items-center rounded-full bg-olive text-white"
          initial={reduce ? false : { opacity: 0, scale: 0.3 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35, delay: 0.04 * i, ease: EASE }}
        >
          <Check aria-hidden className="size-1/2" strokeWidth={2.5} />
        </motion.li>
      ))}
    </ul>
  );
}
