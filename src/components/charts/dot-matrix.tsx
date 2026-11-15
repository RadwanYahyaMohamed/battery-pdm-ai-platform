import { cn } from "@/lib/utils";

/**
 * Reference B dot matrix: a grid of circles in lavender shades.
 * `values` is a row-major matrix of 0..1 intensities; `null` cells render as empty dots.
 * Used for the confusion-matrix placeholder.
 */
export function DotMatrix({
  values,
  rowLabels,
  colLabels,
  className,
  ariaLabel,
}: {
  values: (number | null)[][];
  rowLabels?: string[];
  colLabels?: string[];
  className?: string;
  ariaLabel: string;
}) {
  const cols = values[0]?.length ?? 0;
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="mx-auto border-separate border-spacing-1.5" aria-label={ariaLabel}>
        {colLabels && (
          <thead>
            <tr>
              {rowLabels && (
                <th scope="col" className="sr-only">
                  Actual class
                </th>
              )}
              {colLabels.map((c) => (
                <th
                  key={c}
                  scope="col"
                  className="px-0.5 pb-1 text-[10px] font-medium text-fg-muted"
                >
                  <span className="block max-w-12 truncate" title={c}>
                    {c}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {values.map((row, i) => (
            <tr key={i}>
              {rowLabels && (
                <th
                  scope="row"
                  className="pr-2 text-right text-[10px] font-medium whitespace-nowrap text-fg-muted"
                >
                  {rowLabels[i]}
                </th>
              )}
              {Array.from({ length: cols }, (_, j) => {
                const v = row[j];
                return (
                  <td key={j} className="p-0">
                    <span
                      className={cn(
                        "mx-auto block size-6 rounded-full sm:size-7",
                        v === null || v === undefined
                          ? i === j
                            ? "bg-lavender-soft"
                            : "bg-surface-muted"
                          : v > 0.66
                            ? "bg-lavender"
                            : v > 0.33
                              ? "bg-lavender/60"
                              : v > 0
                                ? "bg-lavender/30"
                                : "bg-surface-muted",
                      )}
                      title={v === null || v === undefined ? "Not measured yet" : v.toFixed(2)}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
