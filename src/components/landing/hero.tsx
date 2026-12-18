import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, Cpu, Gauge } from "lucide-react";
import { Reveal } from "./reveal";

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

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto w-full max-w-[1280px] px-gutter pt-6 pb-20 lg:pt-10 lg:pb-28"
    >
      <div className="relative overflow-hidden rounded-shell bg-ink p-7 text-on-ink shadow-2 sm:p-12 lg:p-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgb(217_242_107/0.14),transparent_70%)] blur-2xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <Reveal>
              <p className="inline-flex flex-wrap items-center gap-2 rounded-pill bg-ink-muted px-3.5 py-1.5 text-xs font-semibold tracking-wide text-on-ink">
                <span className="inline-block size-2 rounded-full bg-lime" aria-hidden />
                ISEF 2027 · Assiut STEM School · Group 14335
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <h1
                id="hero-title"
                className="mt-6 font-serif text-[clamp(2.65rem,1.6rem+3.8vw,4.75rem)] leading-[0.98] font-medium tracking-[-0.025em] text-balance"
              >
                Batteries That Warn You First.
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-on-ink-muted sm:text-lg">
                A <span className="num font-semibold text-on-ink">$94</span> (
                <span className="num">4,678 EGP</span>) calibration-audited Raspberry Pi 5 edge node
                that predicts remaining battery life and isolates faults at{" "}
                <span className="num font-semibold text-on-ink">1 Hz</span> — completely offline.
              </p>
            </Reveal>

            <Reveal delay={0.16}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 items-center gap-2 rounded-pill bg-lime px-6 text-sm font-semibold text-on-lime transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Explore Live Dashboard
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
                <Link
                  href="/models"
                  className="inline-flex h-11 items-center rounded-pill bg-ink-muted px-5 text-sm font-semibold text-on-ink transition-colors hover:bg-on-ink/15"
                >
                  Try 28-Cell Model Explorer
                </Link>
                <Link
                  href="/calibration"
                  className="inline-flex h-11 items-center rounded-pill border border-on-ink/20 px-5 text-sm font-semibold text-on-ink transition-colors hover:border-on-ink/40 hover:bg-on-ink/5"
                >
                  View Calibration Lab
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="relative overflow-hidden rounded-card bg-ink-card p-2 ring-1 ring-on-ink/10">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-inner">
                  <Image
                    src="/images/v4/bench-station-color.webp"
                    alt="Full-color Raspberry Pi 5 battery predictive maintenance bench station with INA219, DS18B20, and DHT11 sensors"
                    fill
                    priority
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>

                <div className="mt-2 flex items-center justify-between gap-3 rounded-inner bg-ink/80 px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-ink-muted">
                      <Image
                        src="/images/curated/samsung-inr18650-25r.webp"
                        alt="Samsung INR18650-25R reference lithium-ion cell"
                        fill
                        quality={75}
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-on-ink">
                        Samsung INR18650-25R
                      </p>
                      <p className="truncate text-[11px] text-on-ink-muted">
                        Reference Cell · RPi 5 Edge Station
                      </p>
                    </div>
                  </div>
                  <span className="num shrink-0 rounded-pill bg-lime/15 px-2.5 py-1 text-[11px] font-semibold text-lime">
                    1 Hz Edge
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delay={0.2}>
          <div className="relative mt-10 border-t border-on-ink/10 pt-8">
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {CORE_QUESTIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.question} className="min-w-0">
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
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
