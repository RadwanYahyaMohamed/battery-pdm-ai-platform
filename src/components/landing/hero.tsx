import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, Cpu, Gauge } from "lucide-react";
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

const STUDIO_GALLERY = [
  {
    src: "/images/v4/station-cad-3d.webp",
    alt: "Isometric 3D CAD assembly of the Raspberry Pi 5 battery monitoring station",
    label: "3D CAD Assembly",
    colClass: "lg:col-span-3",
    sizes: "(max-width: 1024px) 50vw, 280px",
    imgClass: "rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]",
  },
  {
    src: "/images/curated/samsung-inr18650-25r.webp",
    alt: "Two green Samsung SDI INR18650-25R cylindrical lithium-ion cells",
    label: "Samsung 25R",
    colClass: "lg:col-span-2",
    sizes: "(max-width: 1024px) 50vw, 200px",
    imgClass:
      "rounded-2xl object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]",
  },
  {
    src: "/images/curated/raspberry-pi-5-board.webp",
    alt: "Top-down full-color Raspberry Pi 5 ARM64 single-board edge compute node",
    label: "RPi 5 ARM64",
    colClass: "col-span-2 lg:col-span-2",
    sizes: "(max-width: 1024px) 100vw, 200px",
    imgClass:
      "rounded-2xl object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]",
  },
] as const;

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto w-full max-w-7xl px-gutter pt-7 pb-16 lg:pt-10 lg:pb-24"
    >
      <div className="max-w-5xl">
        <ScrollReveal>
          <p className="inline-flex flex-wrap items-center gap-2 rounded-pill border border-paper-line bg-paper-alt px-3.5 py-1 text-xs font-medium tracking-wide text-paper-muted">
            <span className="inline-block size-2 rounded-full bg-olive" aria-hidden />
            ISEF 2027 · Assiut STEM School · Group 14335 · &ldquo;Batteries That Warn You
            First&rdquo;
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <h1
            id="hero-title"
            className="mt-4 font-serif text-[clamp(1.95rem,3.1vw,3.15rem)] leading-[1.15] font-normal tracking-[-0.02em] text-balance text-paper-ink"
          >
            <span className="rounded-md bg-olive-soft/80 px-1.5 italic">Calibration-Audited</span>{" "}
            Dual-Branch Edge Diagnostics for Lithium-Ion Battery Prognostics and Fault Isolation on{" "}
            <span className="rounded-md bg-sand-soft px-1.5 italic">ARM64 Hardware</span>
          </h1>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-pretty text-paper-muted sm:text-[1.0625rem]">
            A <span className="stat-display font-semibold text-paper-ink">$94</span> (
            <span className="stat-display font-semibold text-paper-ink">4,678 EGP</span>) Raspberry
            Pi 5 edge node that predicts remaining battery life and isolates faults at{" "}
            <span className="stat-display font-semibold text-paper-ink">1 Hz</span> — completely
            offline.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.15}>
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:flex-nowrap">
            <Link
              href="/dashboard"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-charcoal px-5 text-sm font-semibold whitespace-nowrap text-on-charcoal transition-transform hover:scale-[1.02] active:scale-[0.98] dark:bg-paper-ink dark:text-paper"
            >
              Explore Live Dashboard
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              href="/models"
              className="inline-flex h-11 shrink-0 items-center rounded-pill border border-paper-line-strong bg-paper-card px-5 text-sm font-semibold whitespace-nowrap text-paper-ink transition-colors hover:bg-paper-alt"
            >
              28-Cell Model Explorer
            </Link>
            <Link
              href="/calibration"
              className="inline-flex h-11 shrink-0 items-center rounded-pill border border-paper-line-strong px-5 text-sm font-medium whitespace-nowrap text-paper-muted transition-colors hover:bg-paper-alt hover:text-paper-ink"
            >
              Calibration Lab
            </Link>
          </div>
        </ScrollReveal>
      </div>

      {/* Harmonious 4-Photo Full-Color Hardware Gallery Strip */}
      <div className="mt-9 grid grid-cols-2 items-end gap-4 lg:grid-cols-12">
        <ImageReveal delay={0.08} className="col-span-2 lg:col-span-5">
          <div className="group overflow-hidden rounded-2xl bg-paper-card p-2 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] hover:ring-paper-line-strong dark:hover:shadow-[0_20px_40px_-16px_rgb(0_0_0/0.65)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-paper-alt">
              <Image
                src="/images/v4/bench-station-color.webp"
                alt="Full-color Raspberry Pi 5 battery predictive maintenance bench station with INA219, DS18B20, and DHT11 sensors"
                fill
                priority
                quality={85}
                sizes="(max-width: 1024px) 100vw, 520px"
                className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
            <p className="mt-2 px-1.5 text-xs font-medium text-paper-muted">
              Benchtop Monitoring Station
            </p>
          </div>
        </ImageReveal>

        {STUDIO_GALLERY.map((item, idx) => (
          <ImageReveal key={item.label} delay={0.13 + idx * 0.05} className={item.colClass}>
            <div className="group overflow-hidden rounded-2xl bg-paper-card p-2 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] hover:ring-paper-line-strong dark:hover:shadow-[0_20px_40px_-16px_rgb(0_0_0/0.65)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.04]">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  quality={85}
                  sizes={item.sizes}
                  className={item.imgClass}
                />
              </div>
              <p className="mt-2 truncate px-1.5 text-xs font-medium text-paper-muted">
                {item.label}
              </p>
            </div>
          </ImageReveal>
        ))}
      </div>

      {/* 3 Core Question Links */}
      <div className="mt-10 border-t border-paper-line pt-8">
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CORE_QUESTIONS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal
                key={item.question}
                as="li"
                delay={0.12 + idx * 0.05}
                className="min-w-0"
              >
                <Link
                  href={item.href}
                  className="group flex h-full min-w-0 items-start gap-4 rounded-2xl bg-paper-card p-5 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)] hover:ring-paper-line-strong dark:hover:shadow-[0_20px_40px_-16px_rgb(0_0_0/0.65)]"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-olive-soft text-olive transition-transform duration-300 group-hover:scale-105">
                    <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-paper-muted">{item.question}</p>
                    <p className="mt-1 text-base leading-snug font-semibold text-paper-ink group-hover:text-olive">
                      {item.answer}
                    </p>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
