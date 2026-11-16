import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { PLATFORM_NAV_ITEMS } from "@/lib/nav";

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1440px] px-gutter pb-8">
      <div className="rounded-shell bg-ink p-6 text-on-ink sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-[clamp(1.75rem,1.2rem+2vw,3rem)] leading-[1.04] font-bold tracking-[-0.04em] text-balance">
              See the battery&apos;s health live.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-pill bg-lime px-6 font-semibold text-on-lime transition-transform hover:scale-[1.03]"
            >
              Open the dashboard <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <nav aria-label="Platform pages">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
              {PLATFORM_NAV_ITEMS.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className="text-on-ink-muted transition-colors hover:text-on-ink"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-on-ink/10 pt-6 text-xs text-on-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <Brand />
          <p>
            Grade 12 STEM Capstone · Photos: free-license (CC0 / PD / CC BY), see{" "}
            <Link href="/settings" className="underline underline-offset-2 hover:text-on-ink">
              image credits
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
