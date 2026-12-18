"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";

/** Desktop (≥1280px) dark sidebar. */
export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside
      aria-label="Primary"
      className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] w-sidebar shrink-0 flex-col px-3 py-5 text-on-charcoal xl:flex"
    >
      <Brand className="mb-8 px-3" />
      <nav className="-mx-1 flex-1 scrollbar-none overflow-y-auto px-1">
        <ul className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex h-12 items-center gap-3 rounded-pill px-4 text-[0.95rem] font-medium transition-colors duration-150",
                    active
                      ? "bg-paper text-paper-ink"
                      : "text-on-charcoal/85 hover:bg-charcoal-card hover:text-on-charcoal",
                  )}
                >
                  <item.icon aria-hidden className="size-5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="num ml-auto grid size-5 place-items-center rounded-full bg-olive text-[11px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
