import Image from "next/image";
import { AlertTriangle, Clock, HeartPulse, PackageX, TrendingDown, Wrench } from "lucide-react";
import {
  AnimatedCounter,
  ImageReveal,
  RisingBarChart,
  ScrollReveal,
  SvgArcStat,
} from "./scroll-motion";

const DOWNTIME_RIPPLES = [
  { icon: Clock, title: "Idle workers", line: "Paid, but producing nothing." },
  { icon: PackageX, title: "Spoiled materials", line: "Food and medicine lose cooling." },
  { icon: Wrench, title: "Emergency repairs", line: "Rush parts and night-shift crews." },
  { icon: AlertTriangle, title: "Penalties", line: "Missed delivery contracts." },
  { icon: TrendingDown, title: "Reputation", line: "Customers move to competitors." },
  { icon: HeartPulse, title: "Safety", line: "In a hospital, it can be a life." },
] as const;

export function ScaleEconomicsSection() {
  return (
    <div id="scale" className="scroll-mt-16">
      {/* Chapter A: Global EV Battery Demand */}
      <section
        aria-labelledby="ev-demand-title"
        className="flex min-h-[75vh] items-center border-t border-paper-line bg-paper py-24 lg:py-32"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <ScrollReveal>
              <p className="text-xs font-medium tracking-widest text-olive uppercase">
                The Scale of the Problem · IEA Global EV Outlook
              </p>
              <h2
                id="ev-demand-title"
                className="mt-4 font-serif text-[clamp(2rem,1.35rem+2.2vw,3.25rem)] leading-[1.1] font-normal text-balance text-paper-ink"
              >
                Batteries Are Everywhere.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-paper-muted sm:text-lg">
                Global EV battery deployment rises from{" "}
                <strong className="stat-display font-bold text-paper-ink">1.2 TWh</strong> today to{" "}
                <strong className="stat-display font-bold text-paper-ink">~3 TWh</strong> by 2030
                and <strong className="stat-display font-bold text-paper-ink">4–5 TWh</strong> by
                2035 — where a single month of sales tops all of 2021.
              </p>
            </ScrollReveal>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <RisingBarChart />
          </div>
        </div>
      </section>

      {/* Chapter B: Data Center Outage Impact & One Hour of Downtime (Calm Warm Stone) */}
      <section
        aria-labelledby="outage-cost-title"
        className="relative overflow-hidden border-t border-paper-line bg-paper-alt py-24 text-paper-ink lg:py-32"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Image
            src="/images/v4/server-racks-hall.webp"
            alt=""
            fill
            quality={75}
            sizes="100vw"
            className="object-cover opacity-[0.045] grayscale dark:opacity-[0.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-paper-alt via-paper-alt/85 to-paper-alt" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-gutter">
          <ScrollReveal>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Where Failure Hurts Most · Uptime Institute &amp; Siemens Senseye
            </p>
            <h2
              id="outage-cost-title"
              className="mt-4 max-w-3xl font-serif text-[clamp(2rem,1.35rem+2.3vw,3.35rem)] leading-[1.1] font-normal text-balance text-paper-ink"
            >
              Power Is the #1 Cause of Data Center Outages.
            </h2>
          </ScrollReveal>

          <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <SvgArcStat
              percent={42}
              valueLabel="42%"
              label="of power-related outages are caused by UPS failure"
              note="Uptime Institute Annual Outage Analysis 2025"
              strokeColor="var(--olive)"
              tone="light"
            />
            <SvgArcStat
              percent={54}
              valueLabel="54%"
              label="of data center outages cost more than $100,000"
              note="Uptime Institute 2025"
              strokeColor="var(--amber-muted)"
              tone="light"
              delay={0.1}
            />
            <SvgArcStat
              percent={20}
              valueLabel="20%"
              label="cost more than $1,000,000 per incident"
              note="Data Center Knowledge (May 2025)"
              strokeColor="var(--brick)"
              tone="light"
              delay={0.2}
            />
            <ScrollReveal delay={0.25} className="flex flex-col justify-center">
              <p className="stat-display text-6xl leading-none font-bold text-paper-ink lg:text-7xl">
                $<AnimatedCounter to={1.4} decimals={1} suffix="T" />
              </p>
              <p className="mt-4 text-base leading-snug font-medium text-paper-ink">
                a year: unplanned downtime costs the world&apos;s 500 biggest companies 11% of
                revenue
              </p>
              <p className="mt-2 text-xs text-paper-muted">
                Siemens Senseye (2024) · Large auto plant idle line: $695M/yr
              </p>
            </ScrollReveal>
          </div>

          {/* Slide 12: One Hour of Downtime Is Not One Hour */}
          <div className="mt-20 border-t border-paper-line pt-14">
            <ScrollReveal>
              <p className="font-serif text-2xl font-normal text-paper-ink sm:text-3xl">
                One hour of downtime is never just one hour.
              </p>
            </ScrollReveal>

            <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {DOWNTIME_RIPPLES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal
                    key={item.title}
                    as="li"
                    delay={idx * 0.05}
                    className="flex items-start gap-4"
                  >
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-paper-card text-olive ring-1 ring-paper-line">
                      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="text-base font-semibold text-paper-ink">{item.title}</p>
                      <p className="mt-0.5 text-sm text-paper-muted">{item.line}</p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Chapter C: Telecom Towers Vulnerability */}
      <section
        aria-labelledby="telecom-title"
        className="flex min-h-[75vh] items-center border-t border-paper-line bg-paper py-24 lg:py-32"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-6">
            <ScrollReveal>
              <p className="text-xs font-medium tracking-widest text-olive uppercase">
                Telecom Towers Run on Batteries
              </p>
              <h2
                id="telecom-title"
                className="mt-4 font-serif text-[clamp(2rem,1.35rem+2.2vw,3.25rem)] leading-[1.1] font-normal text-balance text-paper-ink"
              >
                When the grid goes, the battery is all you have.
              </h2>
            </ScrollReveal>

            <div className="mt-10 space-y-8 border-l border-paper-line-strong pl-6">
              <ScrollReveal delay={0.05}>
                <p className="stat-display text-2xl font-bold text-paper-ink sm:text-3xl">
                  Spain · Apr 2025
                </p>
                <p className="mt-1 text-base text-paper-muted">
                  Towers on 4–6 h batteries died 4–8 h into the blackout; over half of subscribers
                  lost service.
                </p>
              </ScrollReveal>

              <ScrollReveal delay={0.1}>
                <p className="stat-display text-2xl font-bold text-paper-ink sm:text-3xl">
                  <AnimatedCounter to={700} suffix="+" /> California Towers
                </p>
                <p className="mt-1 text-base text-paper-muted">
                  Went offline during the Oct 2019 power shutoff — thousands could not reach 911.
                </p>
              </ScrollReveal>

              <ScrollReveal delay={0.15}>
                <p className="stat-display text-2xl font-bold text-paper-ink sm:text-3xl">
                  <AnimatedCounter to={25000} prefix="~" /> Towers in Egypt
                </p>
                <p className="mt-1 text-base text-paper-muted">
                  Backup lasts 2–4 h, and capacity degrades sharply above 25 °C. A battery at 80%
                  health gives only 80% of rated backup time.
                </p>
              </ScrollReveal>
            </div>

            <p className="mt-8 text-xs text-paper-subtle">
              Sources: GSMA (Iberian grid collapse); KTVU / FCC (13 Nov 2019); Al Borsa (25 Jun
              2014). Photo: Danieltarrino, CC BY 4.0.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-4 lg:col-span-6">
            <ImageReveal delay={0.06}>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-paper-card shadow-editorial ring-1 ring-paper-line">
                <Image
                  src="/images/v4/telecom-spain-blackout.webp"
                  alt="Madrid blackout in April 2025 leaving city screens dark"
                  fill
                  quality={80}
                  sizes="(max-width: 1024px) 50vw, 320px"
                  className="object-cover"
                />
              </div>
            </ImageReveal>
            <ImageReveal delay={0.14} className="mt-8">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-paper-card shadow-editorial ring-1 ring-paper-line">
                <Image
                  src="/images/v4/telecom-tower.webp"
                  alt="Telecom cellular tower relying on backup battery strings"
                  fill
                  quality={80}
                  sizes="(max-width: 1024px) 50vw, 320px"
                  className="object-cover"
                />
              </div>
            </ImageReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
