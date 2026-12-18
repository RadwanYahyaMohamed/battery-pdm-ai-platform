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
    <div id="scale">
      {/* Chapter A: Global EV Battery Demand */}
      <section
        aria-labelledby="ev-demand-title"
        className="flex min-h-[75vh] items-center bg-surface py-24 lg:py-32"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <ScrollReveal>
              <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                The Scale of the Problem · IEA Global EV Outlook
              </p>
              <h2
                id="ev-demand-title"
                className="mt-4 font-serif text-[clamp(2.1rem,1.4rem+2.4vw,3.4rem)] leading-[1.06] font-medium text-balance text-fg"
              >
                Batteries Are Everywhere.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
                Global EV battery deployment rises from{" "}
                <strong className="stat-display font-bold text-fg">1.2 TWh</strong> today to{" "}
                <strong className="stat-display font-bold text-fg">~3 TWh</strong> by 2030 and{" "}
                <strong className="stat-display font-bold text-fg">4–5 TWh</strong> by 2035 — where
                a single month of sales tops all of 2021.
              </p>
            </ScrollReveal>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <RisingBarChart />
          </div>
        </div>
      </section>

      {/* Chapter B: Data Center Outage Impact & One Hour of Downtime */}
      <section
        aria-labelledby="outage-cost-title"
        className="relative overflow-hidden bg-ink py-24 text-on-ink lg:py-32"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Image
            src="/images/v4/server-racks-hall.webp"
            alt=""
            fill
            quality={75}
            sizes="100vw"
            className="object-cover opacity-[0.13]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/85 to-ink" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-gutter">
          <ScrollReveal>
            <p className="text-xs font-semibold tracking-wide text-lime uppercase">
              Where Failure Hurts Most · Uptime Institute &amp; Siemens Senseye
            </p>
            <h2
              id="outage-cost-title"
              className="mt-4 max-w-3xl font-serif text-[clamp(2.1rem,1.4rem+2.5vw,3.5rem)] leading-[1.06] font-medium text-balance"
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
            />
            <SvgArcStat
              percent={54}
              valueLabel="54%"
              label="of data center outages cost more than $100,000"
              note="Uptime Institute 2025"
              strokeColor="var(--warn)"
              delay={0.1}
            />
            <SvgArcStat
              percent={20}
              valueLabel="20%"
              label="cost more than $1,000,000 per incident"
              note="Data Center Knowledge (May 2025)"
              strokeColor="var(--fault)"
              delay={0.2}
            />
            <ScrollReveal delay={0.25} className="flex flex-col justify-center">
              <p className="stat-display text-6xl leading-none font-extrabold text-lime lg:text-7xl">
                $<AnimatedCounter to={1.4} decimals={1} suffix="T" />
              </p>
              <p className="mt-4 text-base leading-snug font-medium text-on-ink">
                a year: unplanned downtime costs the world&apos;s 500 biggest companies 11% of
                revenue
              </p>
              <p className="mt-2 text-xs text-on-ink-muted">
                Siemens Senseye (2024) · Large auto plant idle line: $695M/yr
              </p>
            </ScrollReveal>
          </div>

          {/* Slide 12: One Hour of Downtime Is Not One Hour */}
          <div className="mt-20 border-t border-on-ink/15 pt-14">
            <ScrollReveal>
              <p className="font-serif text-2xl font-medium text-on-ink sm:text-3xl">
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
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-on-ink/10 text-lime">
                      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="text-base font-semibold text-on-ink">{item.title}</p>
                      <p className="mt-0.5 text-sm text-on-ink-muted">{item.line}</p>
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
        className="flex min-h-[75vh] items-center bg-bg py-24 lg:py-32"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-6">
            <ScrollReveal>
              <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                Telecom Towers Run on Batteries
              </p>
              <h2
                id="telecom-title"
                className="mt-4 font-serif text-[clamp(2.1rem,1.4rem+2.4vw,3.4rem)] leading-[1.06] font-medium text-balance text-fg"
              >
                When the grid goes, the battery is all you have.
              </h2>
            </ScrollReveal>

            <div className="mt-10 space-y-8 border-l-2 border-line-strong pl-6">
              <ScrollReveal delay={0.05}>
                <p className="stat-display text-3xl font-extrabold text-fg">Spain · Apr 2025</p>
                <p className="mt-1 text-base text-fg-muted">
                  Towers on 4–6 h batteries died 4–8 h into the blackout; over half of subscribers
                  lost service.
                </p>
              </ScrollReveal>

              <ScrollReveal delay={0.1}>
                <p className="stat-display text-3xl font-extrabold text-fg">
                  <AnimatedCounter to={700} suffix="+" /> California Towers
                </p>
                <p className="mt-1 text-base text-fg-muted">
                  Went offline during the Oct 2019 power shutoff — thousands could not reach 911.
                </p>
              </ScrollReveal>

              <ScrollReveal delay={0.15}>
                <p className="stat-display text-3xl font-extrabold text-fg">
                  <AnimatedCounter to={25000} prefix="~" /> Towers in Egypt
                </p>
                <p className="mt-1 text-base text-fg-muted">
                  Backup lasts 2–4 h, and capacity degrades sharply above 25 °C. A battery at 80%
                  health gives only 80% of rated backup time.
                </p>
              </ScrollReveal>
            </div>

            <p className="mt-8 text-xs text-fg-subtle">
              Sources: GSMA (Iberian grid collapse); KTVU / FCC (13 Nov 2019); Al Borsa (25 Jun
              2014). Photo: Danieltarrino, CC BY 4.0.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-4 lg:col-span-6">
            <ImageReveal delay={0.06}>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-card bg-surface-sunken shadow-2">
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
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-card bg-surface-sunken shadow-2">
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
