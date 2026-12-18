import Image from "next/image";
import { Reveal } from "./reveal";

const INCIDENTS = [
  {
    date: "Sep 2025 · Daejeon, South Korea",
    metric: "647",
    metricUnit: "systems down",
    title: "One aging UPS battery passed inspection — then exploded.",
    detail:
      "At ~11 years old inside Korea's national government data center, a routine check found no issues before roughly a third of online public services went dark.",
    source: "Korea Times (27 Sep 2025); Asia Economy (28 Sep 2025).",
    image: "/images/v4/incident-daejeon.webp",
    alt: "Emergency responders outside the Daejeon national data center following the September 2025 UPS battery fire",
  },
  {
    date: "Oct 2022 · Pangyo, South Korea",
    metric: "43M",
    metricUnit: "offline · 0 BMS alerts",
    title: "Kakao data center fire cut national messaging & payments.",
    detail:
      "Backup batteries ignited and knocked KakaoTalk, mobile payments, and taxi-hailing offline for a day; the battery maker claimed the BMS gave zero alerts beforehand.",
    source: "Korea Times (16 Oct 2022); Data Center Knowledge (24 Oct 2022).",
    image: "/images/v4/incident-kakao.webp",
    alt: "KakaoTalk 503 service outage dialog shown during the October 2022 Pangyo data center fire",
  },
  {
    date: "Jan 2025 · Moss Landing, California",
    metric: "~100,000",
    metricUnit: "batteries on fire",
    title: "A 300 MW grid storage plant burned and forced evacuations.",
    detail:
      "Roughly 55% of the facility's battery modules were damaged in a multi-day thermal runaway fire that triggered nearby resident evacuations.",
    source: "US EPA; Fortune (17 Jan 2025). Photo: Guy Churchward, CC BY 2.0.",
    image: "/images/v4/incident-moss-landing.webp",
    alt: "Smoke plume rising from the January 2025 Moss Landing 300 MW battery energy storage fire",
  },
] as const;

const EV_GROWTH = [
  { year: "2025", value: "1.2 TWh", note: "EV batteries deployed worldwide" },
  { year: "2030", value: "~3 TWh", note: "About 2.5× growth in five years" },
  { year: "2035", value: "4–5 TWh", note: "One month of sales tops all of 2021" },
] as const;

const OUTAGE_COSTS = [
  {
    value: "42%",
    label: "of power-related data center outages stem from UPS failure",
    note: "Uptime Institute 2025",
  },
  {
    value: "54%",
    label: "of data center outages cost more than $100,000",
    note: "Uptime Institute 2025",
  },
  {
    value: "20%",
    label: "cost more than $1,000,000 per incident",
    note: "Data Center Knowledge 2025",
  },
  {
    value: "$1.4T/yr",
    label: "lost annually to unplanned industrial downtime",
    note: "Siemens Senseye 2024",
  },
] as const;

export function IncidentsSection() {
  return (
    <section
      id="incidents"
      aria-labelledby="incidents-title"
      className="border-y border-line bg-surface py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1280px] px-gutter">
        <Reveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill bg-surface-muted px-3.5 py-1 text-xs font-semibold tracking-wide text-fg uppercase">
              01 · The Scale of the Problem
            </p>
            <h2
              id="incidents-title"
              className="mt-4 font-serif text-[clamp(2.1rem,1.4rem+2.5vw,3.4rem)] leading-[1.04] font-medium tracking-[-0.02em] text-balance text-fg"
            >
              Batteries Fail Silently. Until Everything Stops.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-pretty text-fg-muted sm:text-lg">
              Routine inspections said &ldquo;fine.&rdquo; The BMS stayed silent. Then critical
              infrastructure went dark.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {INCIDENTS.map((item, idx) => (
            <Reveal key={item.date} delay={idx * 0.05}>
              <article className="flex h-full flex-col overflow-hidden rounded-card bg-bg shadow-1">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-sunken">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    quality={85}
                    sizes="(max-width: 768px) 100vw, 600px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                      {item.date}
                    </p>
                    <p className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="num text-3xl font-bold tracking-tight text-fg sm:text-4xl">
                        {item.metric}
                      </span>
                      <span className="text-sm font-semibold text-warn-text">
                        {item.metricUnit}
                      </span>
                    </p>
                    <h3 className="mt-3 text-lg leading-snug font-semibold text-fg">
                      {item.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-muted">
                      {item.detail}
                    </p>
                  </div>
                  <p className="mt-5 border-t border-line pt-3 text-[11px] text-fg-subtle">
                    Source: {item.source}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}

          {/* Card 4: Closer to Home — Egypt */}
          <Reveal delay={0.15}>
            <article className="flex h-full flex-col overflow-hidden rounded-card bg-bg shadow-1">
              <div className="grid aspect-[16/10] w-full grid-cols-2 gap-1 bg-surface-sunken">
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src="/images/v4/incident-al-bagour.webp"
                    alt="Egyptian news report on the September 2026 Al-Bagour Specialized Hospital UPS explosion"
                    fill
                    quality={85}
                    sizes="(max-width: 768px) 50vw, 300px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src="/images/v4/incident-ismailia.webp"
                    alt="Egyptian news report on the January 2026 Ismailia e-scooter battery apartment fire"
                    fill
                    quality={85}
                    sizes="(max-width: 768px) 50vw, 300px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                    Closer to Home · Egypt
                  </p>
                  <p className="mt-3 flex flex-wrap items-baseline gap-2">
                    <span className="num text-3xl font-bold tracking-tight text-fg sm:text-4xl">
                      4 ICU
                    </span>
                    <span className="text-sm font-semibold text-warn-text">
                      patients moved · 2026 incidents
                    </span>
                  </p>
                  <h3 className="mt-3 text-lg leading-snug font-semibold text-fg">
                    Al-Bagour Hospital (Sep 2026) &amp; Ismailia (Jan 2026).
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-muted">
                    A hospital UPS explosion forced ICU evacuations, and an e-scooter battery
                    ignited a deadly apartment fire.
                  </p>
                </div>
                <p className="mt-5 border-t border-line pt-3 text-[11px] text-fg-subtle">
                  Sources: Youm7 (13 Sep 2026); Egypt Telegraph (14 Sep 2026); Copts Today (24 Jan
                  2026).
                </p>
              </div>
            </article>
          </Reveal>
        </div>

        {/* Scale & Cost Impact Strip */}
        <div className="mt-16 border-t border-line pt-16">
          <Reveal>
            <div className="rounded-card bg-bg p-6 shadow-1 sm:p-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                    Global Demand Trajectory · IEA Global EV Outlook
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-fg">
                    Deployment is accelerating faster than inspection tools.
                  </h3>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {EV_GROWTH.map((step) => (
                  <div
                    key={step.year}
                    className="min-w-0 rounded-inner bg-surface p-5 ring-1 ring-line"
                  >
                    <p className="num text-xs font-semibold text-fg-muted">{step.year}</p>
                    <p className="num mt-1 text-3xl font-bold tracking-tight text-fg">
                      {step.value}
                    </p>
                    <p className="mt-1.5 text-sm text-fg-muted">{step.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OUTAGE_COSTS.map((stat, idx) => (
              <Reveal key={stat.label} delay={idx * 0.04} className="min-w-0">
                <div className="flex h-full min-w-0 flex-col justify-between rounded-card bg-bg p-6 shadow-1">
                  <div>
                    <p className="num text-3xl font-bold tracking-tight text-fg sm:text-4xl">
                      {stat.value}
                    </p>
                    <p className="mt-3 text-sm leading-snug font-medium text-fg">{stat.label}</p>
                  </div>
                  <p className="mt-4 text-[11px] text-fg-subtle">{stat.note}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Telecom Backup Vulnerability */}
          <Reveal delay={0.1}>
            <div className="mt-6 grid grid-cols-1 items-center gap-6 rounded-card bg-bg p-6 shadow-1 sm:p-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                  Telecom Backup Vulnerability
                </p>
                <h3 className="mt-2 font-serif text-2xl font-medium tracking-tight text-fg sm:text-3xl">
                  When the grid goes, the battery is all you have.
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-fg-muted">
                  <li>
                    <strong className="text-fg">Spain (Apr 2025):</strong> Towers on 4–6 h batteries
                    died 4–8 h into the blackout, leaving over half of subscribers offline.
                  </li>
                  <li>
                    <strong className="text-fg">California (Oct 2019):</strong> 700+ towers went
                    down during a grid shutoff, blocking thousands from reaching 911.
                  </li>
                  <li>
                    <strong className="text-fg">Egypt:</strong> ~25,000 towers rely on 2–4 h backup
                    batteries whose capacity degrades sharply above 25 °C.
                  </li>
                </ul>
                <p className="mt-4 text-[11px] text-fg-subtle">
                  Sources: GSMA; KTVU / FCC (13 Nov 2019); Al Borsa (25 Jun 2014). Photo:
                  Danieltarrino, CC BY 4.0.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                <div className="relative aspect-[3/4] overflow-hidden rounded-inner bg-surface-sunken">
                  <Image
                    src="/images/v4/telecom-spain-blackout.webp"
                    alt="Madrid blackout in April 2025 leaving city screens dark"
                    fill
                    quality={80}
                    sizes="(max-width: 1024px) 50vw, 240px"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[3/4] overflow-hidden rounded-inner bg-surface-sunken">
                  <Image
                    src="/images/v4/telecom-tower.webp"
                    alt="Telecom cellular tower relying on backup battery strings"
                    fill
                    quality={80}
                    sizes="(max-width: 1024px) 50vw, 240px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
