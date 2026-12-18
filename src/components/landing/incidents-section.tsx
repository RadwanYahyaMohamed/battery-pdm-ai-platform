import Image from "next/image";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "./scroll-motion";

export function IncidentsSection() {
  return (
    <div id="incidents" className="scroll-mt-16">
      {/* Chapter 1: Daejeon, South Korea */}
      <section
        aria-labelledby="incident-daejeon-title"
        className="flex min-h-[75vh] items-center border-t border-paper-line bg-paper-alt py-24 lg:py-32"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-6">
            <ScrollReveal>
              <p className="text-xs font-medium tracking-widest text-terracotta uppercase">
                01 · September 2025 · Daejeon, South Korea
              </p>
              <p className="stat-display mt-5 text-7xl leading-none font-bold text-paper-ink lg:text-[6.25rem]">
                <AnimatedCounter to={647} />
              </p>
              <p className="stat-display mt-2 text-2xl font-semibold text-terracotta sm:text-3xl">
                government systems down
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <h2
                id="incident-daejeon-title"
                className="mt-6 font-serif text-3xl leading-[1.15] font-normal text-balance text-paper-ink sm:text-4xl"
              >
                One aging UPS battery passed routine inspection — then exploded.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-paper-muted sm:text-lg">
                At ~11 years old inside Korea&apos;s national government data center, roughly one
                third of all public online systems — including 119 emergency caller location — went
                offline.
              </p>
              <p className="mt-6 text-xs text-paper-subtle">
                Sources: Korea Times (27 Sep 2025); Asia Economy (28 Sep 2025); Yonhap News.
              </p>
            </ScrollReveal>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <ImageReveal delay={0.08}>
              <div className="group rounded-2xl bg-paper-card p-2.5 shadow-editorial ring-1 ring-paper-line">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-paper-alt">
                  <Image
                    src="/images/v4/incident-daejeon.webp"
                    alt="Korean 119 fire trucks and emergency crews responding at night outside the Daejeon national data center"
                    fill
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 620px"
                    className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <p className="mt-2.5 px-1.5 text-xs text-paper-subtle">
                  Korean 119 emergency response outside the National Information Resources Service
                  (NIRS), Daejeon.
                </p>
              </div>
            </ImageReveal>
          </div>
        </div>
      </section>

      {/* Chapter 2: Pangyo / Kakao, South Korea */}
      <section
        aria-labelledby="incident-kakao-title"
        className="flex min-h-[75vh] items-center border-t border-paper-line bg-paper py-24 lg:py-32"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="order-2 min-w-0 lg:order-1 lg:col-span-6">
            <ImageReveal delay={0.08}>
              <div className="rounded-2xl bg-paper-card p-3 shadow-editorial ring-1 ring-paper-line sm:p-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-paper-alt">
                  <Image
                    src="/images/v4/incident-kakao.webp"
                    alt="KakaoTalk 503 service outage dialog shown during the October 2022 Pangyo data center fire"
                    fill
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 580px"
                    className="rounded-2xl object-contain"
                  />
                </div>
              </div>
            </ImageReveal>
          </div>

          <div className="order-1 min-w-0 lg:order-2 lg:col-span-6">
            <ScrollReveal>
              <p className="text-xs font-medium tracking-widest text-terracotta uppercase">
                02 · October 2022 · Pangyo, South Korea
              </p>
              <p className="stat-display mt-5 text-6xl leading-none font-bold text-paper-ink sm:text-7xl lg:text-[5.25rem]">
                <AnimatedCounter to={43} suffix=" Million" />
              </p>
              <p className="stat-display mt-2 text-2xl font-semibold text-terracotta sm:text-3xl">
                people offline · 0 BMS alerts
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <h2
                id="incident-kakao-title"
                className="mt-6 font-serif text-3xl leading-[1.15] font-normal text-balance text-paper-ink sm:text-4xl"
              >
                &ldquo;The battery maker said the BMS gave no alert until the fire started.&rdquo;
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-paper-muted sm:text-lg">
                A backup battery fire inside the Pangyo data center knocked national messaging,
                mobile payments, and taxi-hailing offline for about a day.
              </p>
              <p className="mt-6 text-xs text-paper-subtle">
                Sources: Korea Times (16 Oct 2022); Data Center Knowledge (24 Oct 2022 — BMS
                statement is the manufacturer&apos;s claim).
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Chapter 3: Moss Landing, California (Dual Full-Color Editorial Composition) */}
      <section
        aria-labelledby="incident-moss-title"
        className="flex min-h-[75vh] items-center border-t border-paper-line bg-paper-alt py-24 lg:py-32"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-5">
            <ScrollReveal>
              <p className="text-xs font-medium tracking-widest text-terracotta uppercase">
                03 · January 2025 · Moss Landing, California
              </p>
              <p className="stat-display mt-5 text-5xl leading-none font-bold text-paper-ink sm:text-6xl lg:text-[4.5rem]">
                <AnimatedCounter to={100000} prefix="~" />
              </p>
              <p className="stat-display mt-2 text-2xl font-semibold text-terracotta sm:text-3xl">
                batteries on fire
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <h2
                id="incident-moss-title"
                className="mt-6 font-serif text-3xl leading-[1.15] font-normal text-balance text-paper-ink sm:text-4xl"
              >
                A 300 MW grid storage plant burned and forced local evacuations.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-paper-muted sm:text-lg">
                Approximately 55% of the facility&apos;s battery modules were damaged in a multi-day
                thermal runaway fire.
              </p>
              <p className="mt-6 text-xs text-paper-subtle">
                Sources: US EPA; Fortune (17 Jan 2025). Night shoreline &amp; plant fire
                photography.
              </p>
            </ScrollReveal>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ImageReveal delay={0.06}>
                <div className="group overflow-hidden rounded-2xl bg-paper-card p-2 shadow-editorial ring-1 ring-paper-line">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-paper-alt">
                    <Image
                      src="/images/v4/incident-moss-landing-1.webp"
                      alt="Wide night shoreline view of orange flames and towering smoke plume from the January 2025 Moss Landing 300 MW battery fire"
                      fill
                      quality={85}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                      className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                </div>
              </ImageReveal>

              <ImageReveal delay={0.12}>
                <div className="group overflow-hidden rounded-2xl bg-paper-card p-2 shadow-editorial ring-1 ring-paper-line">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-paper-alt">
                    <Image
                      src="/images/v4/incident-moss-landing-2.webp"
                      alt="Elevated night view of the burning Moss Landing grid battery storage plant beside twin power plant stacks"
                      fill
                      quality={85}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                      className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                </div>
              </ImageReveal>
            </div>
            <p className="mt-3 text-xs text-paper-subtle">
              Night shoreline smoke plume and elevated facility view of the January 2025 Vistra 300
              MW battery storage fire.
            </p>
          </div>
        </div>
      </section>

      {/* Chapter 4: Closer to Home — Egypt */}
      <section
        aria-labelledby="incident-egypt-title"
        className="flex min-h-[75vh] items-center border-t border-paper-line bg-paper py-24 lg:py-32"
      >
        <div className="mx-auto w-full max-w-7xl px-gutter">
          <ScrollReveal>
            <p className="text-xs font-medium tracking-widest text-terracotta uppercase">
              04 · Closer to Home · Egypt
            </p>
            <h2
              id="incident-egypt-title"
              className="mt-4 max-w-3xl font-serif text-[clamp(2rem,1.35rem+2.2vw,3.25rem)] leading-[1.12] font-normal text-balance text-paper-ink"
            >
              Lithium batteries now sit inside our hospitals, homes, and towers.
            </h2>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
            <ScrollReveal delay={0.06} as="article" className="min-w-0">
              <div className="overflow-hidden rounded-2xl bg-paper-card p-3 shadow-editorial ring-1 ring-paper-line">
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl bg-paper-alt">
                  <Image
                    src="/images/v4/incident-al-bagour.webp"
                    alt="Egyptian news report on the September 2026 Al-Bagour Specialized Hospital UPS explosion"
                    fill
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 580px"
                    className="rounded-2xl object-cover object-top"
                  />
                </div>
              </div>
              <div className="mt-5">
                <p className="stat-display text-2xl font-bold text-paper-ink sm:text-3xl">
                  Al-Bagour Specialized Hospital · Sep 2026
                </p>
                <p className="mt-2 text-base leading-relaxed text-paper-muted">
                  A sudden UPS battery explosion cut power to an intensive care unit —{" "}
                  <strong className="font-semibold text-paper-ink">4 ICU patients</strong> had to be
                  transferred to another unit.
                </p>
                <p className="mt-3 text-xs text-paper-subtle">
                  Sources: Youm7 (13 Sep 2026); Egypt Telegraph (14 Sep 2026).
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.14} as="article" className="min-w-0">
              <div className="overflow-hidden rounded-2xl bg-paper-card p-3 shadow-editorial ring-1 ring-paper-line">
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl bg-paper-alt">
                  <Image
                    src="/images/v4/incident-ismailia.webp"
                    alt="Egyptian news report on the January 2026 Ismailia e-scooter battery apartment fire"
                    fill
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 580px"
                    className="rounded-2xl object-cover object-top"
                  />
                </div>
              </div>
              <div className="mt-5">
                <p className="stat-display text-2xl font-bold text-paper-ink sm:text-3xl">
                  Ismailia · Jan 2026
                </p>
                <p className="mt-2 text-base leading-relaxed text-paper-muted">
                  An apartment fire attributed to an e-scooter lithium battery claimed the lives of
                  a mother and her 5-year-old son.
                </p>
                <p className="mt-3 text-xs text-paper-subtle">
                  Source: Copts Today (24 Jan 2026 — cause under investigation).
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Chapter 5: Editorial Anchor #1 — Core Problem Statement */}
      <section
        aria-label="Core Problem Statement"
        className="border-t border-paper-line bg-charcoal py-28 text-on-charcoal lg:py-36"
      >
        <div className="mx-auto max-w-5xl px-gutter text-center">
          <ScrollReveal>
            <h2 className="font-serif text-[clamp(2.25rem,1.35rem+3.2vw,4.25rem)] leading-[1.08] font-normal tracking-[-0.02em] text-balance">
              Batteries will fail. The problem is that{" "}
              <span className="text-olive-mid italic">nobody knows before.</span>
            </h2>
            <p className="mt-6 text-lg text-on-charcoal-muted sm:text-xl">
              The inspection said &ldquo;fine.&rdquo; The BMS said nothing.
            </p>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
