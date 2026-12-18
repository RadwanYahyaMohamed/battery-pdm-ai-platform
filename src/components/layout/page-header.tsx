import { cn } from "@/lib/utils";
import { DatePill } from "./date-pill";

/** Huge bold page title with muted subtitle and a date pill (Reference B). */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  showDate = true,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  showDate?: boolean;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 border-b border-paper-line pb-6 lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-olive uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif text-[clamp(1.85rem,1.25rem+2.2vw,3rem)] leading-[1.08] font-normal tracking-[-0.025em] text-balance text-paper-ink">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-pretty text-paper-muted">
            {subtitle}
          </p>
        )}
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
