import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, Cpu, Gauge } from "lucide-react";
import { PAPER_TITLE } from "@/lib/seo";
import { ImageReveal, ScrollReveal } from "./scroll-motion";

const CORE_QUESTIONS = [
  {
    question: "How much life is left?",
    answer: "Remaining Useful Life (RUL)",
    href: "/rul",
    icon: Gauge,
  },
  {
    question: "Is something wrong right now?",
    answer: "1 Hz Fault Detection",
    href: "/fault-diagnosis",
    icon: Activity,
  },
  {
    question: "What exactly failed?",
    answer: "Sensor vs. Cell vs. Soft Short",
    href: "/models",
    icon: Cpu,
  },
] as const;

const HARDWARE_THUMBS = [
  {
    src: "/images/v4/station-cad-3d.webp",
    alt: "Isometric 3D CAD assembly of the Raspberry Pi 5 battery monitoring station",
    label: "3D CAD Assembly",
  },
  {
    src: "/images/v4/samsung-25r-studio.webp",
    alt: "Samsung INR18650-25R reference lithium-ion cells",
    label: "Samsung 25R",
  },
  {
    src: "/images/v4/raspberry-pi-5-render.webp",
    alt: "Raspberry Pi 5 ARM64 single-board edge compute node",
    label: "RPi 5 ARM64",
  },
] as const;

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto flex min-h-[88vh] w-full max-w-7xl items-center px-gutter py-8 lg:py-12"
    >
      <div className="relative w-full overflow-hidden rounded-shell bg-ink p-7 text-on-ink shadow-2 sm:p-12 lg:p-14 xl:p-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 right-0 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgb(217_242_107/0.15),transparent_70%)] blur-2xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <ScrollReveal>
              <p className="inline-flex flex-wrap items-center gap-2 rounded-pill bg-ink-muted px-3.5 py-1.5 text-xs font-semibold tracking-wide text-on-ink">
                <span className="inline-block size-2 rounded-full bg-lime" aria-hidden />
                ISEF 2027 · Assiut STEM School · Group 14335 · &ldquo;Batteries That Warn You
                First&rdquo;
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.06}>
              <h1
                id="hero-title"
                className="mt-6 font-serif text-[clamp(1.95rem,1.25rem+2.25vw,3.3rem)] leading-[1.08] font-medium tracking-[-0.022em] text-balance"
              >
                {PAPER_TITLE}
              </h1>
            </ScrollReveal>

            <ScrollReveal delay={0.12}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-on-ink-muted sm:text-lg">
                A <span className="stat-display font-bold text-on-ink">$94</span> (
                <span className="stat-display font-semibold">4,678 EGP</span>) Raspberry Pi 5 edge
                node that predicts remaining battery life and isolates faults at{" "}
                <span className="stat-display font-bold text-on-ink">1 Hz</span> — completely
                offline.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center gap-3 lg:flex-nowrap">
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-lime px-5 text-sm font-semibold whitespace-nowrap text-on-lime transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Explore Live Dashboard
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
                <Link
                  href="/models"
                  className="inline-flex h-11 shrink-0 items-center rounded-pill bg-ink-muted px-5 text-sm font-semibold whitespace-nowrap text-on-ink transition-colors hover:bg-on-ink/15"
                >
                  28-Cell Model Explorer
                </Link>
                <Link
                  href="/calibration"
                  className="inline-flex h-11 shrink-0 items-center rounded-pill border border-on-ink/20 px-5 text-sm font-semibold whitespace-nowrap text-on-ink transition-colors hover:border-on-ink/40 hover:bg-on-ink/5"
                >
                  Calibration Lab
                </Link>
              </div>
            </ScrollReveal>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <ImageReveal delay={0.1}>
              <div className="overflow-hidden rounded-card bg-ink-card p-2.5 ring-1 ring-on-ink/10">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-inner">
                  <Image
                    src="/images/v4/bench-station-color.webp"
                    alt="Full-color Raspberry Pi 5 battery predictive maintenance bench station with INA219, DS18B20, and DHT11 sensors"
                    fill
                    priority
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover"
                  />
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {HARDWARE_THUMBS.map((thumb) => (
                    <div
                      key={thumb.label}
                      className="overflow-hidden rounded-inner bg-ink/80 p-1.5 ring-1 ring-on-ink/10"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-sunken">
                        <Image
                          src={thumb.src}
                          alt={thumb.alt}
                          fill
                          quality={80}
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>
                      <p className="mt-1.5 truncate text-center text-[11px] font-medium text-on-ink-muted">
                        {thumb.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </ImageReveal>
          </div>
        </div>

        <div className="relative mt-10 border-t border-on-ink/10 pt-8">
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CORE_QUESTIONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal
                  key={item.question}
                  as="li"
                  delay={0.15 + idx * 0.06}
                  className="min-w-0"
                >
                  <Link
                    href={item.href}
                    className="group flex h-full min-w-0 items-start gap-4 rounded-inner bg-ink-card/90 p-5 ring-1 ring-on-ink/10 transition-all hover:-translate-y-0.5 hover:ring-lime/40"
                  >
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime">
                      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-on-ink-muted">{item.question}</p>
                      <p className="mt-1 text-base leading-snug font-semibold text-on-ink group-hover:text-lime">
                        {item.answer}
                      </p>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
