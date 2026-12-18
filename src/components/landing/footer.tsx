import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { PLATFORM_NAV_ITEMS } from "@/lib/nav";
import { PAPER_DOI_URL, PAPER_PDF_PATH } from "@/lib/seo";

export function Footer() {
  return (
    <footer className="border-t border-paper-line bg-paper text-paper-ink">
      <div className="mx-auto w-full max-w-7xl px-gutter py-16 lg:py-20">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-serif text-[clamp(1.7rem,1.15rem+1.6vw,2.5rem)] leading-[1.15] font-normal tracking-[-0.02em] text-balance text-paper-ink">
              Inspect live Pi 5 telemetry, GUM calibration, &amp; our IEEE preprint.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-pill bg-charcoal px-5 text-sm font-semibold text-on-charcoal transition-transform hover:scale-[1.02] dark:bg-paper-ink dark:text-paper"
              >
                Explore Dashboard <ArrowRight aria-hidden className="size-4" />
              </Link>
              <a
                href={PAPER_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-pill border border-paper-line-strong bg-paper-card px-5 text-sm font-semibold text-paper-ink transition-colors hover:bg-paper-alt"
              >
                Read Paper (PDF)
              </a>
              <a
                href={PAPER_DOI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-pill border border-paper-line-strong bg-paper-card px-5 text-sm font-medium text-paper-muted transition-colors hover:bg-paper-alt hover:text-paper-ink"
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
                    className="text-paper-muted transition-colors hover:text-paper-ink"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-paper-line pt-6 text-xs text-paper-muted sm:flex-row sm:items-center sm:justify-between">
          <Brand tone="light" />
          <p>
            Industrial Battery Predictive Maintenance &amp; Edge AI Platform · Verified local
            photography:{" "}
            <Link href="/settings" className="underline underline-offset-2 hover:text-paper-ink">
              image credits
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
