import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Cpu, Sparkles, Thermometer, Zap } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { ACCURACY_REQUIREMENT } from "@/lib/config";
import { PROJECT } from "@/data/project";
import { Reveal } from "./reveal";

const FACTS = [
  { value: "3", label: "sensors on one 18650 cell" },
  { value: "2", label: "separately trained models" },
  { value: "8.7", label: "cycles RUL error, offline (baseline 12.6)" },
  { value: `≥${ACCURACY_REQUIREMENT * 100}%`, label: "fault-accuracy target" },
];

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative mx-auto w-full max-w-[1440px] px-gutter pt-6"
    >
      <div className="relative overflow-hidden rounded-shell bg-ink text-on-ink">
        {/* soft background glow + dot grid */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgb(184_176_245/0.22),transparent_45%),radial-gradient(circle_at_10%_90%,rgb(217_242_107/0.12),transparent_40%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] [background-size:22px_22px]"
        />

        <div className="relative grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-6 lg:p-14">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-pill bg-ink-muted px-3.5 py-1.5 text-xs font-medium text-on-ink">
                <Sparkles aria-hidden className="size-3.5 text-lime" strokeWidth={1.75} />
                {PROJECT.fair} · {PROJECT.category} · Project {PROJECT.code}
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1
                id="hero-title"
                className="mt-6 text-display leading-[0.98] font-bold tracking-[-0.045em] text-balance"
              >
                Diagnose battery faults and forecast remaining life,{" "}
                <span className="relative mx-[0.08em] inline-block">
                  <span className="relative z-10 text-on-lime">at the edge</span>
                  <span
                    aria-hidden
                    className="absolute inset-x-[-0.06em] inset-y-[0.1em] -z-0 -rotate-1 rounded-[0.25em] bg-lime"
                  />
                </span>
                .
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-xl text-base text-pretty text-on-ink-muted sm:text-lg">
                A research project on predictive maintenance for industrial lithium-ion batteries. A
                single-cell 18650 test station built around a Raspberry Pi 5 measures voltage,
                current and temperature, and runs two separately trained models: fault diagnosis and
                remaining useful life (RUL) estimation.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex h-13 items-center gap-2 rounded-pill bg-lime px-6 font-semibold text-on-lime transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  Open the dashboard
                  <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
                </Link>
                <a
                  href="#abstract"
                  className="inline-flex h-13 items-center rounded-pill bg-ink-muted px-6 font-semibold text-on-ink transition-colors hover:bg-on-ink/15"
                >
                  Read the abstract
                </a>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <dl className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
                {FACTS.map((f) => (
                  <div key={f.label} className="border-l border-on-ink/15 pl-4">
                    <dt className="sr-only">{f.label}</dt>
                    <dd>
                      <span className="num block text-3xl font-light tracking-tight">
                        {f.value}
                      </span>
                      <span className="mt-1 block text-xs text-on-ink-muted">{f.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="relative lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-card sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src={IMAGES.heroCells.src}
                alt={IMAGES.heroCells.alt}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent"
              />
            </div>
            {/* floating chips */}
            <ul className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2 sm:inset-x-5 sm:bottom-5">
              {[
                { icon: Zap, label: "INA219 · V / I" },
                { icon: Thermometer, label: "DS18B20 · cell °C" },
                { icon: Cpu, label: "Raspberry Pi 5" },
              ].map((c) => (
                <li
                  key={c.label}
                  className="inline-flex items-center gap-2 rounded-pill bg-surface/90 px-3.5 py-2 text-xs font-semibold text-fg shadow-2 backdrop-blur"
                >
                  <c.icon aria-hidden className="size-3.5" strokeWidth={1.75} />
                  {c.label}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
