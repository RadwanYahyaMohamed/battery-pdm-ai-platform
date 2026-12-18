"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "@/components/landing/scroll-motion";

/**
 * One "slide" of an engineering page, in the same grammar as the homepage chapters:
 * generous vertical space, one large serif heading, a one-line lead, then the visual.
 * `tone="alt"` paints a full-bleed warm-stone band so consecutive chapters alternate.
 */
export function Chapter({
  id,
  kicker,
  title,
  lead,
  tone = "paper",
  align = "left",
  aside,
  children,
  className,
}: {
  id?: string;
  kicker?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  tone?: "paper" | "alt";
  align?: "left" | "center";
  aside?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  const headingId = useId();
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "-mx-gutter scroll-mt-20 border-t border-paper-line px-gutter py-20 lg:py-28",
        tone === "alt" ? "bg-paper-alt" : "bg-paper",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-6xl">
        <ScrollReveal>
          <div
            className={cn(
              "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between",
              align === "center" && "items-center text-center lg:flex-col lg:items-center",
            )}
          >
            <div className={cn("max-w-3xl min-w-0", align === "center" && "mx-auto")}>
              {kicker && <p className="text-sm font-medium text-olive">{kicker}</p>}
              <h2
                id={headingId}
                className="mt-3 font-serif text-[clamp(2rem,1.35rem+2.2vw,3.25rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-paper-ink"
              >
                {title}
              </h2>
              {lead && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-paper-muted sm:text-lg">
                  {lead}
                </p>
              )}
            </div>
            {aside && <div className="shrink-0">{aside}</div>}
          </div>
        </ScrollReveal>
        {children && <div className="mt-12 lg:mt-16">{children}</div>}
      </div>
    </section>
  );
}

/** A big, calm statistic: the number carries the slide, the label explains it in one line. */
export function BigStat({
  value,
  label,
  detail,
  tone = "ink",
  size = "lg",
  className,
}: {
  value: React.ReactNode;
  label: React.ReactNode;
  detail?: React.ReactNode;
  tone?: "ink" | "olive" | "terracotta";
  size?: "lg" | "md";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 border-t border-paper-line-strong pt-5", className)}>
      <p
        className={cn(
          "stat-display leading-none font-bold",
          size === "lg" ? "text-5xl lg:text-6xl" : "text-4xl lg:text-5xl",
          tone === "olive" && "text-olive",
          tone === "terracotta" && "text-terracotta",
          tone === "ink" && "text-paper-ink",
        )}
      >
        {value}
      </p>
      <p className="mt-4 text-base leading-snug font-medium text-paper-ink">{label}</p>
      {detail && <p className="num mt-1.5 text-sm text-paper-muted">{detail}</p>}
    </div>
  );
}

/**
 * Keeps the dense evidence (tables, equations, audits) one click away instead of on the slide.
 * Closed by default so the page reads like the presentation; open it to see every number.
 */
export function Disclosure({
  title,
  hint,
  children,
  defaultOpen = false,
  className,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  return (
    <div
      className={cn(
        "rounded-2xl bg-paper-card ring-1 ring-paper-line transition-shadow",
        open && "shadow-editorial",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus-visible:ring-2 focus-visible:ring-focus sm:px-6"
      >
        <span className="min-w-0">
          <span className="block text-base font-semibold text-paper-ink">{title}</span>
          {hint && <span className="mt-0.5 block text-sm text-paper-muted">{hint}</span>}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-paper-line bg-paper px-3.5 py-1.5 text-sm font-medium text-paper-ink">
          {open ? "Hide" : "Show"}
          <ChevronDown
            aria-hidden
            className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-6 border-t border-paper-line px-5 pt-6 pb-6 sm:px-6">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * A calm frame for one chart or table: serif title, optional control on the right, no badges.
 * Accepts the old Panel props (icon, badge, menu) so call sites can switch over unchanged;
 * those decorations are intentionally not drawn.
 */
export function ChartCard({
  title,
  action,
  className,
  children,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  icon?: unknown;
  badge?: React.ReactNode;
  menu?: boolean;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-2xl bg-paper-card p-5 ring-1 ring-paper-line sm:p-7",
        className,
      )}
    >
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h3 className="font-serif text-xl leading-snug font-normal text-paper-ink sm:text-2xl">
              {title}
            </h3>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Two or three choices in one rounded track; the dark pill glides to the chosen one. */
export function Segmented<T extends string>({
  tabs,
  value,
  onChange,
  label,
  className,
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const groupId = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "inline-flex max-w-full [scrollbar-width:none] overflow-x-auto rounded-pill bg-paper-alt p-1 ring-1 ring-paper-line",
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative min-h-9 shrink-0 rounded-pill px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors sm:px-4",
              active ? "text-on-charcoal" : "text-paper-muted hover:text-paper-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${groupId}`}
                aria-hidden
                className="absolute inset-0 rounded-pill bg-charcoal"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
