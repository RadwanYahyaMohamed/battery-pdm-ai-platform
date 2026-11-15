import { cn } from "@/lib/utils";
import { DatePill } from "./date-pill";

/** Huge bold page title with muted subtitle and a date pill (Reference B). */
export function PageHeader({
  title,
  subtitle,
  actions,
  showDate = true,
  className,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  showDate?: boolean;
  className?: string;
}) {
  return (
    <header
      className={cn("flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between", className)}
    >
      <div className="min-w-0">
        <h1 className="text-title leading-[1.04] font-bold tracking-[-0.035em] text-balance">
          {title}
        </h1>
        {subtitle && <p className="mt-3 max-w-2xl text-sm text-pretty text-fg-muted">{subtitle}</p>}
      </div>
      {(actions || showDate) && (
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          {showDate && <DatePill />}
          {actions}
        </div>
      )}
    </header>
  );
}
