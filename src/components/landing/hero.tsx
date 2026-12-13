import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Cpu, Ruler, ShieldCheck, Thermometer, Zap } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { HERO_KPIS } from "@/data/project";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative mx-auto w-full max-w-[1440px] px-gutter pt-4"
    >
      <div className="relative overflow-hidden rounded-shell bg-ink text-on-ink shadow-2">
        {/* Moody industrial background photo layer with dark gradient mask */}
        <Image
          src={IMAGES.bizHero.src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20 mix-blend-luminosity"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(120deg,rgb(18_18_18/0.96)_15%,rgb(24_24_24/0.82)_60%,rgb(18_18_18/0.92)_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_84%_18%,rgb(184_176_245/0.24),transparent_44%),radial-gradient(circle_at_12%_92%,rgb(217_242_107/0.16),transparent_42%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_88%)] [background-size:22px_22px]"
        />

        <div className="relative p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-6">
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-pill border border-on-ink/10 bg-ink-muted/80 px-3.5 py-1.5 text-xs font-semibold text-on-ink backdrop-blur">
                  <ShieldCheck aria-hidden className="size-3.5 text-lime" strokeWidth={1.75} />
                  Industrial Battery Predictive Maintenance · Edge AI
                </span>
              </Reveal>

              <Reveal delay={0.05}>
                <h1
                  id="hero-title"
                  className="mt-5 text-[clamp(2.15rem,1.4rem+2.7vw,3.75rem)] leading-[1.06] font-medium text-balance"
                >
                  Calibrated edge diagnostics &amp; RUL prognostics for{" "}
                  <span className="relative mx-[0.04em] inline-block italic">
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
                <p className="mt-4 max-w-xl text-base leading-relaxed text-pretty text-on-ink-muted">
                  Local Raspberry Pi 5 inference for UPS battery rooms, data centers, and autonomous
                  AGV fleets—keeping calibrated sensing, fault isolation, and RUL forecasting
                  strictly decoupled.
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
                    className="inline-flex h-12 items-center gap-2 rounded-pill border border-on-ink/15 bg-ink-muted/80 px-6 text-sm font-semibold text-on-ink backdrop-blur transition-colors hover:bg-on-ink/15"
                  >
                    <Ruler aria-hidden className="size-4 text-lime" strokeWidth={1.75} />
                    View Calibration Lab
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Moody high-contrast hardware composition with glassmorphism telemetry overlay */}
            <Reveal delay={0.08} className="relative lg:col-span-6">
              <div className="grid grid-cols-12 gap-3">
                {/* Main focal visual: Samsung INR18650-25R cells + glassmorphism HUD */}
                <div className="group relative col-span-12 aspect-[16/10] overflow-hidden rounded-card border border-on-ink/12 bg-white shadow-2 sm:col-span-8 sm:aspect-[4/3]">
                  <Image
                    src={IMAGES.curatedSamsung25r.src}
                    alt={IMAGES.curatedSamsung25r.alt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 32vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent"
                  />
                  {/* Glassmorphism telemetry badge top-left */}
                  <div className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-pill border border-white/15 bg-ink/80 px-3 py-1.5 text-[11px] font-semibold text-on-ink backdrop-blur-md">
                    <span className="size-2 rounded-full bg-lime" />
                    Samsung INR18650-25R · 2.5 Ah
                  </div>
                  {/* Floating glassmorphism channel pills bottom */}
                  <ul className="absolute inset-x-3 bottom-3 flex flex-wrap gap-1.5">
                    {[
                      { icon: Zap, label: "INA219 · 28.6 mV" },
                      { icon: Thermometer, label: "DS18B20 · 0.175 °C" },
                      { icon: Thermometer, label: "DHT11 · 0.177 °C" },
                    ].map((c) => (
                      <li
                        key={c.label}
                        className="inline-flex items-center gap-1.5 rounded-pill border border-white/15 bg-ink/75 px-2.5 py-1 text-[11px] font-semibold text-on-ink backdrop-blur-md"
                      >
                        <c.icon aria-hidden className="size-3 text-lime" strokeWidth={1.75} />
                        {c.label}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Side stacked visuals: Raspberry Pi 5 + Real Calibrated Lab Bench */}
                <div className="col-span-12 grid grid-cols-2 gap-3 sm:col-span-4 sm:grid-cols-1">
                  <Link
                    href="#architecture"
                    className="group relative aspect-[4/3] overflow-hidden rounded-card border border-on-ink/12 bg-white shadow-2 sm:aspect-auto sm:h-full"
                  >
                    <Image
                      src={IMAGES.curatedRpi5.src}
                      alt={IMAGES.curatedRpi5.alt}
                      fill
                      sizes="(min-width: 1024px) 16vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04] motion-reduce:transform-none"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent"
                    />
                    <span className="absolute right-2.5 bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-pill border border-white/15 bg-ink/75 px-2.5 py-1 text-[11px] font-semibold text-on-ink backdrop-blur-md">
                      <Cpu aria-hidden className="size-3 shrink-0 text-lime" />
                      <span className="truncate">Raspberry Pi 5</span>
                    </span>
                  </Link>

                  <Link
                    href="/calibration"
                    className="group relative aspect-[4/3] overflow-hidden rounded-card border border-lime/30 bg-ink-card shadow-2 sm:aspect-auto sm:h-full"
                  >
                    <Image
                      src={IMAGES.labDht11_2.src}
                      alt={IMAGES.labDht11_2.alt}
                      fill
                      sizes="(min-width: 1024px) 16vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04] motion-reduce:transform-none"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
                    />
                    <span className="absolute right-2.5 bottom-2.5 left-2.5 inline-flex items-center justify-between gap-1 rounded-pill bg-lime px-2.5 py-1 text-[11px] font-bold text-on-lime">
                      <span className="truncate">Live Lab Photos</span>
                      <ArrowUpRight aria-hidden className="size-3 shrink-0" />
                    </span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Compact Verified KPI Strip (4 crisp cards, verified numbers only) */}
          <Reveal delay={0.18}>
            <div className="mt-8 border-t border-on-ink/10 pt-6">
              <p className="mb-3 text-[11px] font-semibold tracking-wider text-on-ink-muted uppercase">
                Verified Engineering Metrics · IEEE-Format Preprint (2026)
              </p>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {HERO_KPIS.map((kpi) => {
                  const [primaryVal, ...restVal] = kpi.value.split(" ± ");
                  const uncertaintySuffix = restVal.length > 0 ? `± ${restVal.join(" ± ")}` : null;
                  return (
                    <li key={kpi.label} className="min-w-0">
                      <Link
                        href={kpi.href}
                        className={cn(
                          "group flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-inner p-4 transition-transform duration-200 hover:-translate-y-0.5",
                          kpi.accent === "lime"
                            ? "bg-lime text-on-lime"
                            : "bg-ink-muted/85 text-on-ink backdrop-blur hover:bg-ink-muted",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                            <span className="num text-2xl leading-none font-bold tracking-tight xl:text-[1.65rem]">
                              {primaryVal}
                            </span>
                            {uncertaintySuffix && (
                              <span
                                className={cn(
                                  "num text-xs font-semibold whitespace-nowrap sm:text-sm",
                                  kpi.accent === "lime" ? "text-on-lime/80" : "text-on-ink-muted",
                                )}
                              >
                                {uncertaintySuffix}
                              </span>
                            )}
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
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
