"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { PromoIllustration } from "./promo-illustration";

/** Desktop (≥1280px) dark sidebar. */
export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside
      aria-label="Primary"
      className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] w-sidebar shrink-0 flex-col px-3 py-5 text-on-ink xl:flex"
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
                      ? "bg-on-ink text-ink"
                      : "text-on-ink/85 hover:bg-ink-muted hover:text-on-ink",
                  )}
                >
                  <item.icon aria-hidden className="size-5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="num ml-auto grid size-5 place-items-center rounded-full bg-lime text-[11px] font-bold text-on-lime">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Verified engineering status highlight card */}
      <div className="relative mt-4 overflow-hidden rounded-card bg-lime p-5 text-on-lime">
        <p className="text-lg leading-tight font-bold tracking-tight">Verified Benchmarks</p>
        <p className="mt-1.5 text-[13px] leading-snug text-on-lime/80">
          25R RUL 23.1 EFC (ANN) · INA219 R² 0.99995 (n=235) · NumPy parity ≤ 1.14e-12.
        </p>
        <PromoIllustration className="mx-auto my-2 h-24 w-auto" />
        <Link
          href="/calibration"
          className="flex h-11 items-center justify-center gap-1.5 rounded-pill bg-ink text-sm font-semibold text-on-ink transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
        >
          Calibration Lab
          <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
        </Link>
      </div>
    </aside>
  );
}
