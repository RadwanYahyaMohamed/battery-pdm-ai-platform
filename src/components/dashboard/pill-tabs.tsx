"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export interface PillTab<T extends string> {
  value: T;
  label: string;
}

/**
 * Pill navigation tabs (Reference A): the active tab is a solid pill.
 * Accessible as a radio group (arrow keys move between options).
 */
export function PillTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  tone = "light",
  className,
}: {
  tabs: PillTab<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const id = useId();
  const dark = tone === "dark";

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    onChange(tabs[next].value);
    const el = document.getElementById(`${id}-${next}`);
    el?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "flex max-w-full scrollbar-none items-center gap-1 overflow-x-auto rounded-pill p-1",
        dark ? "bg-ink-muted" : "bg-surface-muted",
        className,
      )}
    >
      {tabs.map((tab, i) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            id={`${id}-${i}`}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "relative shrink-0 rounded-pill px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-150",
              active
                ? dark
                  ? "text-on-lime"
                  : "text-on-indigo"
                : dark
                  ? "text-on-ink-muted hover:text-on-ink"
                  : "text-fg-muted hover:text-fg",
            )}
          >
            {active && (
              <motion.span
                layoutId={`pill-${id}`}
                aria-hidden
                className={cn("absolute inset-0 rounded-pill", dark ? "bg-lime" : "bg-indigo")}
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
