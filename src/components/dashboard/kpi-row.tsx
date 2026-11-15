import type { LucideIcon } from "lucide-react";
import type { DataSource } from "@/types";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoBadge } from "./demo-badge";

export interface KpiItem {
  key: string;
  label: string;
  icon: LucideIcon;
  value: string;
  unit: string;
  badge?: React.ReactNode;
  hint?: string;
}

/**
 * Reference A KPI row: one wide rounded container split into equal cells by thin dividers.
 * Reflows 4 → 2 → 1 columns.
 */
export function KpiRow({
  items,
  source,
  loading,
  className,
}: {
  items: KpiItem[];
  source?: DataSource;
  loading?: boolean;
  className?: string;
}) {
  return (
    <section
      aria-label="Key sensor readings"
      className={cn("relative rounded-card bg-surface shadow-1", className)}
    >
      <DemoBadge source={source} className="absolute -top-2.5 right-5 z-10 shadow-1" />
      <dl className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
        {items.map((item, i) => (
          <div
            key={item.key}
            className={cn(
              "flex min-w-0 flex-col gap-4 p-card",
              // vertical dividers between cells, horizontal between rows at 2-col
              "sm:border-line",
              i % 2 === 1 && "sm:border-l",
              i >= 2 && "sm:border-t lg:border-t-0",
              i > 0 && "lg:border-l",
            )}
          >
            <dt className="flex items-center gap-2 text-sm text-fg-muted">
              <item.icon aria-hidden className="size-[18px] text-fg" strokeWidth={1.5} />
              {item.label}
            </dt>
            <dd className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
              {loading ? (
                <Skeleton className="h-10 w-28 rounded-control" />
              ) : (
                <span className="flex items-baseline gap-1.5">
                  <span className="num text-metric leading-none font-light tracking-tight">
                    {item.value}
                  </span>
                  <span className="text-sm text-fg-muted">{item.unit}</span>
                </span>
              )}
              {!loading && item.badge}
            </dd>
            {item.hint && <p className="-mt-2 text-xs text-fg-muted">{item.hint}</p>}
          </div>
        ))}
      </dl>
    </section>
  );
}
