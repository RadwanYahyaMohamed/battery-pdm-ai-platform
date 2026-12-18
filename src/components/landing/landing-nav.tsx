import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const LINKS = [
  { href: "#incidents", label: "Incidents" },
  { href: "#scale", label: "Scale" },
  { href: "#why-pdm", label: "Why PdM" },
  { href: "#workflow", label: "Workflow" },
  { href: "#solution", label: "Solution" },
  { href: "#paper", label: "Paper" },
  { href: "#faq", label: "Q&A" },
];

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-paper-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-gutter">
        <Brand tone="light" />
        <nav aria-label="Sections" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-pill px-3 py-1.5 text-sm font-medium whitespace-nowrap text-paper-muted transition-colors hover:bg-paper-alt hover:text-paper-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle className="shadow-none" />
          <Link
            href="/calibration"
            className="hidden h-10 items-center rounded-pill border border-paper-line bg-paper-alt px-4 text-sm font-medium whitespace-nowrap text-paper-ink transition-colors hover:bg-paper-card sm:inline-flex"
          >
            Calibration Lab
          </Link>
          <Link
            href="/dashboard"
            aria-label="Explore dashboard"
            className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-pill bg-charcoal px-3 text-sm font-semibold whitespace-nowrap text-on-charcoal transition-transform hover:scale-[1.02] active:scale-[0.98] min-[400px]:px-5 dark:bg-paper-ink dark:text-paper"
          >
            <span className="hidden sm:inline">Explore Dashboard</span>
            <span className="hidden min-[400px]:inline sm:hidden">Dashboard</span>
            <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </header>
  );
}
