import type { LucideIcon } from "lucide-react";
import type { DataSource } from "@/types";
import { cn } from "@/lib/utils";
import { DemoBadge } from "./demo-badge";
import { PanelMenu } from "./panel-menu";

type Tone = "light" | "dark";

/**
 * The base card of the design system: white (or ink) surface, 26px radius,
 * icon in a muted circle, title, automatic Demo badge and a ⋮ menu.
 */
export function Panel({
  title,
  icon: Icon,
  source,
  action,
  badge,
  tone = "light",
  menu = true,
  className,
  bodyClassName,
  children,
  as: Comp = "section",
}: {
  title?: React.ReactNode;
  icon?: LucideIcon;
  source?: DataSource;
  action?: React.ReactNode;
  /** Extra badge next to the title, e.g. <EvidenceBadge kind="offline" />. */
  badge?: React.ReactNode;
  tone?: Tone;
  menu?: boolean;
  className?: string;
  bodyClassName?: string;
  children?: React.ReactNode;
  as?: "section" | "article" | "div";
}) {
  const dark = tone === "dark";
  return (
    <Comp
      className={cn(
        "flex min-w-0 flex-col rounded-card p-card",
        dark
          ? "border border-white/10 bg-charcoal text-on-charcoal shadow-editorial"
          : "border border-paper-line bg-paper-card text-paper-ink shadow-editorial",
        className,
      )}
    >
      {(title || action) && (
        <header className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {Icon && <IconCircle icon={Icon} tone={tone} />}
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              {title && (
                <h2 className="min-w-0 text-[1.05rem] leading-snug font-semibold tracking-tight">
                  {title}
                </h2>
              )}
              <DemoBadge source={source} tone={tone} />
              {badge}
            </div>
          </div>
          {(action || menu) && (
            <div className="flex max-w-full flex-wrap items-center gap-2">
              {action}
              {menu && <PanelMenu source={source} tone={tone} />}
            </div>
          )}
        </header>
      )}
      <div className={cn("flex min-w-0 flex-1 flex-col", bodyClassName)}>{children}</div>
    </Comp>
  );
}

export function IconCircle({
  icon: Icon,
  tone = "light",
  className,
}: {
  icon: LucideIcon;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full",
        tone === "dark" ? "bg-charcoal-card text-on-charcoal" : "bg-paper-alt text-paper-ink",
        className,
      )}
    >
      <Icon className="size-[18px]" strokeWidth={1.5} />
    </span>
  );
}
