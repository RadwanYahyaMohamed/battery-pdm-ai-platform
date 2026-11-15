"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home, LayoutGrid } from "lucide-react";
import { useState } from "react";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "./theme-toggle";

const circle =
  "grid size-12 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-95";

/** Mobile (<768px) floating circular bottom navigation, Reference C. */
export function BottomNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const primary = NAV_ITEMS.filter((i) => i.primaryMobile);
  const secondary = NAV_ITEMS.filter((i) => !i.primaryMobile);
  const secondaryActive = secondary.some((i) => isActive(pathname, i.href));

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:hidden"
    >
      <div className="flex w-full max-w-[420px] items-center justify-between gap-1 rounded-pill bg-surface-muted/90 p-1.5 shadow-2 backdrop-blur-md">
        {primary.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={cn(circle, active ? "bg-fg text-surface" : "bg-surface text-fg")}
            >
              <item.icon aria-hidden className="size-5" strokeWidth={1.5} />
            </Link>
          );
        })}

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label="More pages"
            className={cn(circle, secondaryActive ? "bg-fg text-surface" : "bg-surface text-fg")}
          >
            <LayoutGrid aria-hidden className="size-5" strokeWidth={1.5} />
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="rounded-t-shell border-0 bg-bg px-4 pt-2 pb-[max(24px,env(safe-area-inset-bottom))]"
          >
            <SheetHeader className="px-1">
              <SheetTitle className="text-xl font-bold tracking-tight">More</SheetTitle>
              <SheetDescription>Other pages of the platform</SheetDescription>
            </SheetHeader>
            <ul className="flex flex-col gap-2.5">
              {[{ href: "/", label: "Project home", short: "Home", icon: Home }, ...secondary].map(
                (item) => {
                  const active = item.href === "/" ? false : isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-pill p-2 pr-4 shadow-1 transition-colors",
                          active ? "bg-fg text-surface" : "bg-surface text-fg",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-11 place-items-center rounded-full",
                            active ? "bg-lime text-on-lime" : "bg-surface-muted",
                          )}
                        >
                          <item.icon aria-hidden className="size-5" strokeWidth={1.5} />
                        </span>
                        <span className="font-medium">{item.label}</span>
                        <ChevronRight aria-hidden className="ml-auto size-4 opacity-60" />
                      </Link>
                    </li>
                  );
                },
              )}
            </ul>
            <div className="mt-2 flex items-center justify-between rounded-pill bg-surface p-2 pl-5 shadow-1">
              <span className="text-sm font-medium">Theme</span>
              <ThemeToggle className="shadow-none" />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
