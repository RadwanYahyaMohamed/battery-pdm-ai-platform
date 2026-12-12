import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const LINKS = [
  { href: "#paper", label: "Paper" },
  { href: "#challenge", label: "Challenge" },
  { href: "#architecture", label: "Architecture" },
  { href: "#benchmarks", label: "Benchmarks" },
  { href: "#applications", label: "Applications" },
  { href: "#references", label: "References" },
];

export function LandingNav() {
  return (
    <header className="sticky top-3 z-40 mx-auto flex w-full max-w-[1440px] items-center gap-3 px-gutter">
      <div className="flex w-full items-center gap-3 rounded-pill bg-surface/85 p-2 pl-4 shadow-1 backdrop-blur-md">
        <Brand tone="light" />
        <nav aria-label="Sections" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-pill px-4 py-2 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg"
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
            className="hidden h-11 items-center rounded-pill bg-surface-muted px-4 text-sm font-semibold text-fg transition-colors hover:bg-surface-sunken sm:inline-flex"
          >
            Calibration Lab
          </Link>
          <Link
            href="/dashboard"
            aria-label="Explore dashboard"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill bg-fg px-3 text-sm font-semibold text-surface transition-transform hover:scale-[1.02] active:scale-[0.98] min-[400px]:px-5"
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
