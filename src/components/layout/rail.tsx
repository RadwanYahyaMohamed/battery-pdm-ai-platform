"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState } from "react";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BrandMark } from "./brand";
import { ThemeToggle } from "./theme-toggle";

/** Tablet (768–1279px) icon rail, Reference A. Expands to show labels. */
export function Rail() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      aria-label="Compact navigation"
      className="sticky top-0 z-40 hidden h-dvh w-rail shrink-0 md:block xl:hidden"
    >
      <div
        className={cn(
          "flex h-full flex-col gap-3 py-6 transition-[width,background-color,box-shadow] duration-200 ease-out-soft",
          expanded ? "w-64 rounded-r-shell bg-bg px-4 shadow-2" : "w-rail items-center px-0",
        )}
      >
        <Link
          href="/"
          aria-label="Battery PdM: home"
          className={cn("mb-4 flex items-center gap-2.5", expanded ? "px-1.5" : "")}
        >
          <BrandMark className="size-10" />
          {expanded && <span className="font-bold tracking-tight">Battery PdM</span>}
        </Link>

        <nav className="flex flex-1 flex-col">
          <ul className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              const link = (
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  aria-label={expanded ? undefined : item.label}
                  onClick={() => setExpanded(false)}
                  className={cn(
                    "relative flex h-12 items-center rounded-pill transition-[background-color,box-shadow,color] duration-150",
                    expanded ? "gap-3 px-3.5" : "w-12 justify-center",
                    active
                      ? "bg-surface text-fg shadow-2"
                      : "bg-surface/55 text-fg-muted hover:bg-surface hover:text-fg",
                  )}
                >
                  <item.icon aria-hidden className="size-5 shrink-0" strokeWidth={1.5} />
                  {expanded && <span className="truncate text-sm font-medium">{item.label}</span>}
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "num grid size-[18px] place-items-center rounded-full bg-lime text-[10px] font-bold text-on-lime",
                        expanded ? "ml-auto" : "absolute -top-0.5 -right-0.5",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
              return (
                <li key={item.href}>
                  {expanded ? (
                    link
                  ) : (
                    <Tooltip>
                      <TooltipTrigger asChild>{link}</TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={cn("flex flex-col gap-3", expanded ? "items-start" : "items-center")}>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? "Collapse navigation" : "Expand navigation"}
            className="grid size-11 place-items-center rounded-full bg-surface text-fg shadow-1 transition-shadow hover:shadow-2"
          >
            {expanded ? (
              <PanelLeftClose className="size-[18px]" strokeWidth={1.5} />
            ) : (
              <PanelLeftOpen className="size-[18px]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
