import { Check, Minus } from "lucide-react";
import { Reveal } from "./reveal";

const BMS_LIMITS = [
  "Fixed voltage, current, and temperature cutoffs",
  "Trips only after the problem happens",
  "Cannot tell a faulty sensor from a faulty cell",
  "Provides no remaining useful life estimate",
] as const;

const EDGE_ADVANTAGES = [
  "Calibrated sensors backed by a formal GUM uncertainty budget",
  "Remaining useful life (RUL) for planned replacement",
  "Names the failed channel: V, I, T, or soft short",
  "Runs completely on-device and works offline",
] as const;

const MAINTENANCE_MODES = [
  {
    name: "Reactive",
    timing: "TODAY",
    line: "Wait until it breaks — most expensive and most dangerous.",
    highlight: false,
  },
  {
    name: "Preventive",
    timing: "TODAY",
    line: "Replace on a fixed date — throws away healthy cells or acts too late.",
    highlight: false,
  },
  {
    name: "Predictive",
    timing: "OURS",
    line: "Act on real measured condition — right cell, right time.",
    highlight: true,
  },
] as const;

const INDUSTRY_IMPACT = [
  { value: "70–75%", label: "fewer breakdowns" },
  { value: "35–45%", label: "less downtime" },
  { value: "25–30%", label: "lower maintenance cost" },
  { value: "10×", label: "return on investment" },
] as const;

const RESEARCH_GAP = [
  { value: "65.6%", label: "use weak or unclear validation" },
  { value: "26.6%", label: "report inference latency" },
  { value: "0%", label: "achieve real field validation" },
] as const;

export function WhyPdmSection() {
  return (
    <section id="why-pdm" aria-labelledby="why-pdm-title" className="bg-bg py-20 lg:py-28">
      <div className="mx-auto w-full max-w-[1280px] px-gutter">
        <Reveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill bg-surface px-3.5 py-1 text-xs font-semibold tracking-wide text-fg uppercase shadow-1">
              02–03 · Why Predictive Maintenance
            </p>
            <h2
              id="why-pdm-title"
              className="mt-4 font-serif text-[clamp(2.1rem,1.4rem+2.5vw,3.4rem)] leading-[1.04] font-medium tracking-[-0.02em] text-balance text-fg"
            >
              Same Model. Same Lab. Over 2× Difference in Life.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-pretty text-fg-muted sm:text-lg">
              Two identical cells never age identically — which is why fixed schedules waste healthy
              batteries and reactive BMS cutoffs come too late.
            </p>
          </div>
        </Reveal>

        {/* 3A: Cohort Spread Visual */}
        <Reveal delay={0.05}>
          <div className="mt-12 rounded-card bg-surface p-7 shadow-1 sm:p-10 lg:p-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                  28 Identical Samsung INR18650-25R Cells · Paper Fig. 4(a)
                </p>
                <p className="num mt-3 text-[clamp(2.25rem,1.6rem+2.4vw,3.6rem)] leading-none font-bold tracking-tight text-fg">
                  210 → 475 EFC
                </p>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-fg-muted">
                Equivalent full cycles to end-of-life (<span className="num">h = 0.80</span>).
                Replacing on a 210-cycle schedule throws away up to{" "}
                <span className="num font-semibold text-fg">265 EFC (56%)</span> of healthy life.
              </p>
            </div>

            <div className="mt-8">
              <svg
                viewBox="0 0 800 112"
                role="img"
                aria-label="Cycle life spread across 28 identical Samsung 25R cells from 210 EFC to 475 EFC"
                className="h-auto w-full"
              >
                <line
                  x1="40"
                  y1="52"
                  x2="760"
                  y2="52"
                  stroke="var(--line-strong)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Highlighted 210 -> 475 range */}
                <line
                  x1="316"
                  y1="52"
                  x2="716"
                  y2="52"
                  stroke="var(--ok)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* 0 EFC */}
                <circle cx="40" cy="52" r="5" fill="var(--fg-subtle)" />
                <text
                  x="40"
                  y="86"
                  fill="var(--fg-subtle)"
                  fontSize="12"
                  fontFamily="var(--font-mono)"
                >
                  0 EFC
                </text>
                {/* 210 EFC */}
                <circle cx="316" cy="52" r="8" fill="var(--warn)" />
                <text
                  x="316"
                  y="26"
                  textAnchor="middle"
                  fill="var(--warn-text)"
                  fontSize="13"
                  fontWeight="600"
                  fontFamily="var(--font-mono)"
                >
                  210 EFC (earliest failure)
                </text>
                {/* 475 EFC */}
                <circle cx="716" cy="52" r="8" fill="var(--ok)" />
                <text
                  x="716"
                  y="26"
                  textAnchor="end"
                  fill="var(--ok-text)"
                  fontSize="13"
                  fontWeight="600"
                  fontFamily="var(--font-mono)"
                >
                  475 EFC (longest life)
                </text>
                {/* Wasted gap */}
                <text
                  x="516"
                  y="90"
                  textAnchor="middle"
                  fill="var(--fg-muted)"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="var(--font-mono)"
                >
                  265 EFC (+126% spread)
                </text>
              </svg>
            </div>
          </div>
        </Reveal>

        {/* 3B: A BMS Reacts. We Predict. */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-card bg-surface-muted p-7 sm:p-9">
              <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                Conventional BMS
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-fg sm:text-3xl">
                A BMS Reacts.
              </h3>
              <ul className="mt-6 space-y-3.5">
                {BMS_LIMITS.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm text-fg-muted">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-fg-subtle">
                      <Minus aria-hidden className="size-3.5" />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="h-full rounded-card bg-surface p-7 shadow-1 ring-1 ring-line-strong sm:p-9">
              <p className="text-xs font-semibold tracking-wide text-ok-text uppercase">
                Our Calibrated Edge Node
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-fg sm:text-3xl">
                We Predict.
              </h3>
              <ul className="mt-6 space-y-3.5">
                {EDGE_ADVANTAGES.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm font-medium text-fg">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok-text">
                      <Check aria-hidden className="size-3.5" strokeWidth={2.25} />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* 3C: Reactive vs Preventive vs Predictive + P-F Interval */}
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {MAINTENANCE_MODES.map((mode, idx) => (
            <Reveal key={mode.name} delay={idx * 0.04} className="min-w-0">
              <div
                className={
                  mode.highlight
                    ? "flex h-full flex-col justify-between rounded-card bg-ink p-6 text-on-ink shadow-1"
                    : "flex h-full flex-col justify-between rounded-card bg-surface p-6 shadow-1"
                }
              >
                <div>
                  <span
                    className={
                      mode.highlight
                        ? "inline-flex rounded-pill bg-lime px-2.5 py-0.5 text-[11px] font-bold text-on-lime"
                        : "inline-flex rounded-pill bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold text-fg-muted"
                    }
                  >
                    {mode.timing}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold">{mode.name}</h3>
                </div>
                <p
                  className={
                    mode.highlight
                      ? "mt-3 text-sm leading-relaxed text-on-ink-muted"
                      : "mt-3 text-sm leading-relaxed text-fg-muted"
                  }
                >
                  {mode.line}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* P–F Interval Diagram */}
        <Reveal delay={0.08}>
          <div className="mt-8 rounded-card bg-surface p-6 shadow-1 sm:p-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                  The P–F Interval
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-fg sm:text-3xl">
                  Every failure gives a warning window. Predictive maintenance lives inside it.
                </h3>
              </div>
            </div>

            <div className="mt-6">
              <svg
                viewBox="0 0 860 220"
                role="img"
                aria-label="P-F Interval curve showing Point P potential failure, the RUL planning window, and Point F functional failure"
                className="h-auto w-full"
              >
                {/* Axes */}
                <line
                  x1="56"
                  y1="24"
                  x2="56"
                  y2="180"
                  stroke="var(--line-strong)"
                  strokeWidth="2"
                />
                <line
                  x1="56"
                  y1="180"
                  x2="824"
                  y2="180"
                  stroke="var(--line-strong)"
                  strokeWidth="2"
                />
                {/* Shaded P-F RUL window */}
                <rect x="340" y="34" width="350" height="146" fill="var(--ok-soft)" rx="8" />
                {/* Degradation curve */}
                <path
                  d="M 64 44 C 210 44, 280 54, 340 72 C 470 108, 600 132, 690 156 C 735 168, 765 174, 800 177"
                  fill="none"
                  stroke="var(--fg)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Vertical guide lines for P and F */}
                <line
                  x1="340"
                  y1="34"
                  x2="340"
                  y2="180"
                  stroke="var(--ok)"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
                <line
                  x1="690"
                  y1="34"
                  x2="690"
                  y2="180"
                  stroke="var(--fault)"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
                {/* Points P and F */}
                <circle cx="340" cy="72" r="8" fill="var(--ok)" />
                <circle cx="690" cy="156" r="8" fill="var(--fault)" />
                {/* Labels */}
                <text
                  x="340"
                  y="24"
                  textAnchor="middle"
                  fill="var(--ok-text)"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  P · Potential Failure
                </text>
                <text
                  x="690"
                  y="24"
                  textAnchor="middle"
                  fill="var(--fault-text)"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  F · Functional Failure
                </text>
                <text
                  x="515"
                  y="92"
                  textAnchor="middle"
                  fill="var(--ok-text)"
                  fontSize="15"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  RUL Planning Window
                </text>
                <text x="515" y="112" textAnchor="middle" fill="var(--fg-muted)" fontSize="12">
                  Time to plan, order, and replace safely
                </text>
                <text
                  x="22"
                  y="105"
                  textAnchor="middle"
                  fill="var(--fg-subtle)"
                  fontSize="12"
                  transform="rotate(-90 22 105)"
                >
                  Battery Health
                </text>
                <text x="820" y="202" textAnchor="end" fill="var(--fg-subtle)" fontSize="12">
                  Time / Cycles →
                </text>
              </svg>
            </div>

            {/* Industry Impact 4-Stat Strip */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-8 lg:grid-cols-4">
              {INDUSTRY_IMPACT.map((item) => (
                <div key={item.label} className="min-w-0">
                  <p className="num text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-sm text-fg-muted">{item.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-fg-subtle">
              Sources: US DOE FEMP O&amp;M Best Practices Guide (Release 3.0, p. 5.4); Deloitte
              Predictive Maintenance.
            </p>
          </div>
        </Reveal>

        {/* Planned vs Unplanned */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Reveal>
            <div className="rounded-card bg-surface p-6 shadow-1 sm:p-8">
              <span className="inline-flex rounded-pill bg-ok-soft px-3 py-1 text-xs font-semibold text-ok-text">
                PLANNED
              </span>
              <p className="mt-3 text-base font-medium text-fg">
                Friday morning. The plant is already stopped. Thirty minutes.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="rounded-card bg-surface p-6 shadow-1 sm:p-8">
              <span className="inline-flex rounded-pill bg-fault-soft px-3 py-1 text-xs font-semibold text-fault-text">
                UNPLANNED
              </span>
              <p className="mt-3 text-base font-medium text-fg">
                Tuesday, 2 PM. The line is at full speed. Workers idle, materials spoiling.
              </p>
            </div>
          </Reveal>
        </div>

        {/* 3D: Research Gap Callout */}
        <Reveal delay={0.1}>
          <div className="mt-12 rounded-shell bg-ink p-8 text-on-ink shadow-2 sm:p-12">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wide text-lime uppercase">
                The Research Gap · Henao Villa et al., Information (May 2026)
              </p>
              <h3 className="mt-3 font-serif text-2xl font-medium tracking-tight text-balance sm:text-3xl">
                Across 64 industrial predictive-maintenance AI studies:
              </h3>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {RESEARCH_GAP.map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-0 rounded-inner bg-ink-card p-6 ring-1 ring-on-ink/10"
                >
                  <p className="num text-4xl font-bold tracking-tight text-lime">{stat.value}</p>
                  <p className="mt-2 text-sm text-on-ink-muted">{stat.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-on-ink-muted">
              Accurate AI lives offline in labs. Cheap IoT monitors skip calibration. We bridge the
              two.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
