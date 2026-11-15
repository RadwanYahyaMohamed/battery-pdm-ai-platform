import { cn } from "@/lib/utils";
import { fmtPercent } from "@/lib/format";

/**
 * Horizontal bars with a vertical marker at the required threshold (e.g. 80 % accuracy).
 * Bars turn green when the requirement is met, warn-orange when below, muted when not measured.
 */
export function ThresholdBars({
  items,
  threshold,
  thresholdLabel,
}: {
  items: { key: string; label: string; value: number | null }[];
  threshold: number;
  thresholdLabel: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* header row uses the same columns as the bars so the label sits over the marker */}
      <div aria-hidden className="flex items-center gap-3">
        <span className="w-20 shrink-0 sm:w-24" />
        <div className="relative h-5 flex-1">
          <span
            className="absolute -translate-x-1/2 rounded-pill bg-fg px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-surface"
            style={{ left: `${threshold * 100}%` }}
          >
            {thresholdLabel}
          </span>
        </div>
        <span className="w-14 shrink-0" />
      </div>
      <ul className="flex flex-col gap-3.5">
        {items.map((it) => {
          const met = it.value !== null && it.value >= threshold;
          return (
            <li key={it.key} className="flex items-center gap-3">
              <span className="w-20 shrink-0 truncate text-sm font-medium sm:w-24">{it.label}</span>
              <div
                className="relative h-3 flex-1 rounded-pill bg-surface-muted"
                role="meter"
                aria-label={`${it.label} accuracy`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={it.value === null ? undefined : Math.round(it.value * 100)}
                aria-valuetext={
                  it.value === null
                    ? "Not measured yet"
                    : `${fmtPercent(it.value)}, ${met ? "meets" : "below"} requirement`
                }
              >
                {it.value !== null && (
                  <span
                    className={cn(
                      "absolute inset-y-0 left-0 rounded-pill",
                      met ? "bg-ok" : "bg-warn",
                    )}
                    style={{ width: `${it.value * 100}%` }}
                  />
                )}
                <span
                  aria-hidden
                  className="absolute -inset-y-1.5 w-0.5 rounded-pill bg-fg"
                  style={{ left: `${threshold * 100}%` }}
                />
              </div>
              <span className="num w-14 shrink-0 text-right text-sm text-fg-muted">
                {fmtPercent(it.value)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
