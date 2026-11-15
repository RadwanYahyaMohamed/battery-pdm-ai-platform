import { cn } from "@/lib/utils";

/**
 * Reference C semicircle gauge: dotted outer track, orange progress arc and a round marker.
 * `value` is a 0..1 fraction; `null` draws only the empty track (placeholder).
 */
export function SemiGauge({
  value,
  className,
  ariaLabel,
  children,
}: {
  value: number | null;
  className?: string;
  ariaLabel: string;
  children?: React.ReactNode;
}) {
  const r = 120;
  const cx = 150;
  const cy = 150;
  const arc = (from: number, to: number, radius = r) => {
    const a0 = Math.PI * (1 - from);
    const a1 = Math.PI * (1 - to);
    const p0 = [cx + radius * Math.cos(a0), cy - radius * Math.sin(a0)];
    const p1 = [cx + radius * Math.cos(a1), cy - radius * Math.sin(a1)];
    return `M ${p0[0]} ${p0[1]} A ${radius} ${radius} 0 0 1 ${p1[0]} ${p1[1]}`;
  };
  const v = value === null ? null : Math.max(0, Math.min(1, value));
  const marker =
    v === null
      ? null
      : [cx + r * Math.cos(Math.PI * (1 - v)), cy - r * Math.sin(Math.PI * (1 - v))];
  const ticks = Array.from({ length: 31 }, (_, i) => i / 30);

  return (
    <div className={cn("relative mx-auto w-full max-w-[340px]", className)}>
      <svg
        viewBox="0 0 300 168"
        role="img"
        aria-label={ariaLabel}
        className="w-full overflow-visible"
      >
        {/* dotted outer ring */}
        {ticks.map((t) => {
          const a = Math.PI * (1 - t);
          return (
            <circle
              key={t}
              cx={cx + (r + 22) * Math.cos(a)}
              cy={cy - (r + 22) * Math.sin(a)}
              r={1.6}
              fill="var(--fg-subtle)"
              opacity={0.45}
            />
          );
        })}
        {/* soft wedge */}
        <path d={`${arc(0, 1, r - 18)} L ${cx} ${cy} Z`} fill="var(--surface-muted)" />
        {/* track */}
        <path
          d={arc(0, 1)}
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth={3}
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
        {v !== null && v > 0 && (
          <path
            d={arc(0, v)}
            fill="none"
            stroke="var(--orange)"
            strokeWidth={7}
            strokeLinecap="round"
          />
        )}
        {marker && (
          <g>
            <circle cx={marker[0]} cy={marker[1]} r={13} fill="var(--orange)" />
            <circle cx={marker[0]} cy={marker[1]} r={4.5} fill="var(--surface)" />
          </g>
        )}
        <circle cx={cx - r} cy={cy} r={4} fill="var(--surface)" stroke="var(--line-strong)" />
        <circle cx={cx + r} cy={cy} r={4} fill="var(--surface)" stroke="var(--line-strong)" />
      </svg>
      {children && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
