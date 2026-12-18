import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { PLATFORM_NAV_ITEMS } from "@/lib/nav";
import { PAPER_DOI_URL, PAPER_PDF_PATH } from "@/lib/seo";

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1440px] px-gutter pt-12 pb-10">
      <div className="rounded-shell bg-ink p-6 text-on-ink sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-[clamp(1.65rem,1.1rem+1.8vw,2.6rem)] leading-[1.06] font-bold tracking-[-0.035em] text-balance">
              Inspect live Pi 5 telemetry, GUM calibration, &amp; our IEEE preprint.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-pill bg-lime px-5 text-sm font-semibold text-on-lime transition-transform hover:scale-[1.02]"
              >
                Explore Dashboard <ArrowRight aria-hidden className="size-4" />
              </Link>
              <a
                href={PAPER_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-pill bg-ink-muted px-5 text-sm font-semibold text-on-ink transition-colors hover:bg-on-ink/15"
              >
                Read Paper (PDF)
              </a>
              <a
                href={PAPER_DOI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-pill border border-on-ink/15 px-5 text-sm font-semibold text-on-ink-muted transition-colors hover:text-on-ink"
              >
                ResearchGate DOI
              </a>
            </div>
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

        <div className="mt-8 flex flex-col gap-3 border-t border-on-ink/10 pt-5 text-xs text-on-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <Brand />
          <p>
            Industrial Battery Predictive Maintenance &amp; Edge AI Platform · Verified local
            photography:{" "}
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
