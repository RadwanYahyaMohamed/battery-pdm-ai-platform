import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
  align?: "left" | "right";
  /** Hide this column in the stacked mobile card (e.g. when it is the card title). */
  hideOnCard?: boolean;
}

/**
 * Reference A table: soft tinted header row, thin row dividers, muted secondary text.
 * Below 768px it becomes a list of stacked cards (no horizontal scrolling).
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  cardTitle,
  loading,
  caption,
  empty = "No records yet.",
}: {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  /** Rendered as the heading of each mobile card. */
  cardTitle: (row: T) => React.ReactNode;
  loading?: boolean;
  caption: string;
  empty?: string;
}) {
  if (loading || !rows) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-12 rounded-inner" />
        ))}
      </div>
    );
  }
  if (!rows.length) return <p className="py-8 text-center text-sm text-fg-muted">{empty}</p>;

  return (
    <>
      {/* ≥ md: real table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    "bg-surface-sunken px-4 py-3 text-xs font-medium whitespace-nowrap text-fg-muted",
                    c.align === "right" ? "text-right" : "text-left",
                    i === 0 && "rounded-l-control",
                    i === columns.length - 1 && "rounded-r-control",
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="transition-colors hover:bg-surface-muted/60">
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      "border-b border-line px-4 py-3.5 align-middle",
                      c.align === "right" && "text-right",
                      c.className,
                    )}
                  >
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* < md: stacked cards */}
      <ul className="flex flex-col gap-2.5 md:hidden" aria-label={caption}>
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-inner bg-surface-muted p-4">
            <div className="mb-3 font-semibold">{cardTitle(row)}</div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {columns
                .filter((c) => !c.hideOnCard)
                .map((c) => (
                  <div key={c.key} className="min-w-0">
                    <dt className="text-xs text-fg-muted">{c.header}</dt>
                    <dd className="truncate">{c.cell(row)}</dd>
                  </div>
                ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
