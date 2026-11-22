import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Cpu, Ruler, ShieldCheck, Thermometer, Zap } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { HERO_KPIS, PROJECT } from "@/data/project";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative mx-auto w-full max-w-[1440px] px-gutter pt-4"
    >
      <div className="relative overflow-hidden rounded-shell bg-ink text-on-ink shadow-2">
        {/* Ambient radial highlights + subtle technical dot grid */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgb(184_176_245/0.22),transparent_44%),radial-gradient(circle_at_12%_92%,rgb(217_242_107/0.14),transparent_42%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_88%)] [background-size:22px_22px]"
        />

        <div className="relative p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-pill bg-ink-muted px-3.5 py-1.5 text-xs font-semibold text-on-ink">
                  <ShieldCheck aria-hidden className="size-3.5 text-lime" strokeWidth={1.75} />
                  Industrial Battery Predictive Maintenance · Edge AI Platform
                </span>
              </Reveal>

              <Reveal delay={0.05}>
                <h1
                  id="hero-title"
                  className="mt-5 text-[clamp(2.1rem,1.4rem+2.7vw,3.75rem)] leading-[1.01] font-bold tracking-[-0.04em] text-balance"
                >
                  Calibrated edge diagnostics &amp; RUL prognostics for{" "}
                  <span className="relative mx-[0.04em] inline-block">
                    <span className="relative z-10 text-on-lime">industrial Li-ion</span>
                    <span
                      aria-hidden
                      className="absolute inset-x-[-0.06em] inset-y-[0.08em] -z-0 -rotate-1 rounded-[0.22em] bg-lime"
                    />
                  </span>{" "}
                  assets.
                </h1>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-on-ink-muted sm:text-lg">
                  {PROJECT.subtitle} Built for UPS backup rooms, data centers, and autonomous
                  warehouse fleets—keeping fault isolation, health estimation, and hardware
                  protection strictly decoupled.
                </p>
              </Reveal>

              <Reveal delay={0.14}>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-12 items-center gap-2 rounded-pill bg-lime px-6 text-sm font-semibold text-on-lime transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Explore Dashboard
                    <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
                  </Link>
                  <Link
                    href="/calibration"
                    className="inline-flex h-12 items-center gap-2 rounded-pill bg-ink-muted px-6 text-sm font-semibold text-on-ink transition-colors hover:bg-on-ink/15"
                  >
                    <Ruler aria-hidden className="size-4 text-lime" strokeWidth={1.75} />
                    View Calibration Lab
                  </Link>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.08} className="relative lg:col-span-5">
              <div className="relative aspect-[16/11] overflow-hidden rounded-card sm:aspect-[16/10] lg:aspect-[5/4]">
                <Image
                  src={IMAGES.heroCells.src}
                  alt={IMAGES.heroCells.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent"
                />
                <ul className="absolute inset-x-3 bottom-3 flex flex-wrap gap-2 sm:inset-x-4 sm:bottom-4">
                  {[
                    { icon: Zap, label: "INA219 · I²C 0x40" },
                    { icon: Thermometer, label: "DS18B20 · GPIO4" },
                    { icon: Cpu, label: "Raspberry Pi 5" },
                  ].map((c) => (
                    <li
                      key={c.label}
                      className="inline-flex items-center gap-1.5 rounded-pill bg-surface/92 px-3 py-1.5 text-xs font-semibold text-fg shadow-2 backdrop-blur"
                    >
                      <c.icon aria-hidden className="size-3.5" strokeWidth={1.75} />
                      {c.label}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Compact Verified KPI Strip (4 crisp cards, verified numbers only) */}
          <Reveal delay={0.18}>
            <div className="mt-8 border-t border-on-ink/10 pt-6">
              <p className="mb-3 text-[11px] font-semibold tracking-wider text-on-ink-muted uppercase">
                Verified Engineering Metrics · November 2026
              </p>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {HERO_KPIS.map((kpi) => (
                  <li key={kpi.label}>
                    <Link
                      href={kpi.href}
                      className={cn(
                        "group flex h-full flex-col justify-between rounded-inner p-4 transition-transform duration-200 hover:-translate-y-0.5",
                        kpi.accent === "lime"
                          ? "bg-lime text-on-lime"
                          : "bg-ink-muted/90 text-on-ink hover:bg-ink-muted",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="num text-2xl leading-none font-bold tracking-tight sm:text-[1.7rem]">
                          {kpi.value}
                        </span>
                        <ArrowUpRight
                          aria-hidden
                          className={cn(
                            "size-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100",
                            kpi.accent === "lime" ? "text-on-lime" : "text-lime",
                          )}
                        />
                      </div>
                      <div className="mt-3">
                        <p className="text-sm leading-snug font-semibold">{kpi.label}</p>
                        <p
                          className={cn(
                            "mt-0.5 text-xs",
                            kpi.accent === "lime" ? "text-on-lime/75" : "text-on-ink-muted",
                          )}
                        >
                          {kpi.sublabel}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
