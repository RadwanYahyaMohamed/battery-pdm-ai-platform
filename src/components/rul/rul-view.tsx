"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Gauge,
  HeartPulse,
  Hourglass,
  ShieldCheck,
  Thermometer,
  Timer,
  XCircle,
} from "lucide-react";
import { type EdgeRulRecord, type EdgeSourceLabel } from "@/types";
import { getCapacityFade, getEdgeRulRecords } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmt, fmtDateTime } from "@/lib/format";
import { REFUSAL_CODES, RISK_LEVELS } from "@/data/rul-results";
import { cn } from "@/lib/utils";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill, type PillTone } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { MathFormula } from "@/components/shared/math-formula";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartLegend, SplineChart, paddedDomain } from "@/components/charts/spline-chart";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "@/components/landing/scroll-motion";
import { BigStat, Chapter, Disclosure } from "@/components/shared/chapter";
import { PageScrollProgress } from "@/components/shared/page-motion";
import {
  CellWinsGrid,
  RulConceptDiagram,
  TrendWDiagram,
  VoltageTimingDiagram,
} from "./rul-visuals";

const fetchEdgeRecords = () => getEdgeRulRecords(20);

const SOURCE_TONE: Record<EdgeSourceLabel, PillTone> = {
  RIG: "ok",
  REPLAY: "info",
  DEMO: "warn",
  SYNTHETIC: "warn",
};

function riskTone(risk: string): PillTone {
  if (risk === "OK") return "ok";
  if (risk === "WATCH") return "warn";
  if (risk === "REPLACE-SOON") return "fault";
  return "neutral";
}

const columns: Column<EdgeRulRecord>[] = [
  {
    key: "source",
    header: "Source",
    cell: (r) => <StatusPill tone={SOURCE_TONE[r.sourceLabel]}>{r.sourceLabel}</StatusPill>,
  },
  {
    key: "cell",
    header: "Cell / Cycle",
    cell: (r) => (
      <div>
        <span className="num font-semibold">{r.cellId}</span>
        <p className="num text-[11px] text-paper-muted">
          #{r.dischargeNo} · {r.efc.toFixed(1)} EFC
        </p>
      </div>
    ),
  },
  {
    key: "health",
    header: "Health h",
    align: "right",
    cell: (r) => (
      <span className="num font-semibold">
        {r.sohMeasured !== null ? `${(r.sohMeasured * 100).toFixed(1)}%` : "—"}
      </span>
    ),
  },
  {
    key: "risk",
    header: "Risk",
    cell: (r) => <StatusPill tone={riskTone(r.risk)}>{r.risk}</StatusPill>,
  },
  {
    key: "rul",
    header: "RUL (EFC) / Status",
    cell: (r) =>
      r.status === "OK" && r.rulEfc !== null ? (
        <div>
          <span className="num font-semibold">
            {r.rulIsLowerLimit ? "≥ " : ""}
            {fmt(r.rulEfc, 1)} EFC
          </span>
          {r.rulLoEfc !== null && r.rulHiEfc !== null && (
            <p className="num text-[11px] text-paper-muted">
              5–95% line-fit: {fmt(r.rulLoEfc, 1)}–{fmt(r.rulHiEfc, 1)} EFC
            </p>
          )}
        </div>
      ) : (
        <div>
          <StatusPill tone="info">REFUSAL: {r.status}</StatusPill>
          <p className="mt-1 max-w-xs text-[11px] text-paper-muted">{r.reason}</p>
        </div>
      ),
  },
  {
    key: "model",
    header: "Model & Pi Latency",
    hideOnCard: true,
    cell: (r) => (
      <div>
        <span className="num font-medium">
          {r.modelName} · {r.modelVersion || "frozen"}
        </span>
        <p className="num text-[11px] text-paper-muted">
          {r.piLatencyMs !== null ? `${r.piLatencyMs.toFixed(2)} ms` : "—"}
        </p>
      </div>
    ),
  },
  {
    key: "time",
    header: "Time",
    hideOnCard: true,
    cell: (r) => <span className="num text-paper-muted">{fmtDateTime(r.timestamp)}</span>,
  },
];

const RUL_INGREDIENTS = [
  { n: "01", title: "Training data", line: "How other batteries aged, all the way to failure." },
  { n: "02", title: "Current data", line: "How this battery is aging right now." },
  { n: "03", title: "Failure events", line: "Where those batteries reached end of life." },
] as const;

const THREE_NUMBERS = [
  {
    abbr: "SOH",
    name: "State of health",
    lines: ["Capacity today ÷ capacity when new.", "1.00 = new battery."],
  },
  {
    abbr: "EOL",
    name: "End of life",
    lines: ["When health falls to 0.80.", "The industry's replacement point."],
  },
  {
    abbr: "RUL",
    name: "Remaining useful life",
    lines: ["Cycles left until end of life,", "counted in EFC."],
  },
] as const;

const HEALTH_SIGNALS = [
  {
    name: "Capacity Q",
    line: "Charge delivered in each discharge, counted to a fixed 3.00 V cutoff.",
    icon: BatteryCharging,
  },
  {
    name: "Health h",
    line: "Q ÷ the cell's first capacity. Our end-of-life line is 0.80.",
    icon: HeartPulse,
  },
  {
    name: "Age in EFC",
    line: "How much total charge the cell has delivered.",
    icon: Hourglass,
  },
  {
    name: "Voltage timing",
    line: "How long the voltage takes to fall from 3.8 V to 3.4 V. It shrinks with age.",
    icon: Timer,
  },
  {
    name: "Heating ΔT",
    line: "Cell temperature minus room temperature, and how fast it rises.",
    icon: Thermometer,
  },
  {
    name: "Only what we measure",
    line: "No lab-only impedance tests. Every feature comes from our 3 sensors.",
    icon: ShieldCheck,
  },
] as const;

const LEARNED_MODELS = [
  { name: "ANN", line: "Neural network, 16 neurons" },
  { name: "Random Forest", line: "300 decision trees" },
  { name: "SVR", line: "Support vector regression" },
  { name: "Ensemble", line: "Average of all three" },
] as const;

const REFUSAL_GUARDS = [
  {
    code: "HISTORY",
    line: "Fewer than 5 reference discharges, or before the 10th discharge.",
  },
  { code: "TREND", line: "The health trend is not clearly going down." },
  { code: "TEMP", line: "The discharge started outside 17.1–39.9 °C." },
  { code: "RANGE", line: "The voltage timing is outside anything seen in training." },
] as const;

const NEGATIVE_CONTROLS = [
  {
    metric: "0.844",
    verdict: "Rejected",
    passed: false,
    line: "A mixed-lab model scored well, but shuffling its answers barely hurt it (needed ≥ 1.10). It was memorizing, so we threw it out.",
  },
  {
    metric: "151.8",
    verdict: "Never deployed as-is",
    passed: false,
    line: "A forest trained on 146 cells from other labs failed badly on NASA cells (error in EFC).",
  },
  {
    metric: "2.9–3.8×",
    verdict: "Passed",
    passed: true,
    line: "Our Samsung models got 3× worse with shuffled answers: they learned real aging, not shortcuts.",
  },
] as const;

export function RulView() {
  const estimates = useService(fetchEdgeRecords);
  const fade = useService(getCapacityFade);

  return (
    <div className="flex flex-col">
      <PageScrollProgress />

      {/* 1 · What is RUL? (slide 23) */}
      <Chapter
        kicker="The key idea"
        title="What is remaining useful life?"
        lead="How much useful life this battery has left before it crosses the failure line."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-7">
            <div className="rounded-2xl bg-paper-card p-4 ring-1 ring-paper-line sm:p-6">
              <RulConceptDiagram />
            </div>
          </ScrollReveal>
          <ol className="flex flex-col gap-8 lg:col-span-5">
            {RUL_INGREDIENTS.map((item, idx) => (
              <ScrollReveal key={item.n} as="li" delay={0.1 * idx}>
                <div className="flex gap-5 border-t border-paper-line-strong pt-5">
                  <span className="num pt-1 text-sm text-paper-subtle">{item.n}</span>
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-paper-ink">{item.title}</h3>
                    <p className="mt-1.5 text-base text-paper-muted">{item.line}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </ol>
        </div>
        <ScrollReveal>
          <p className="mt-16 max-w-3xl font-serif text-[clamp(1.5rem,1.2rem+1.1vw,2.25rem)] leading-snug text-paper-ink">
            Like a fuel gauge, but for the battery&apos;s whole life, not one charge.
          </p>
        </ScrollReveal>
      </Chapter>

      {/* 2 · Three numbers (slide 24) */}
      <Chapter tone="alt" kicker="Three numbers we track" title="Health, end of life, and RUL.">
        <ul className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {THREE_NUMBERS.map((item, idx) => (
            <ScrollReveal key={item.abbr} as="li" delay={0.1 * idx}>
              <div className="border-t border-paper-line-strong pt-6">
                <p className="stat-display text-6xl leading-none font-bold text-olive lg:text-7xl">
                  {item.abbr}
                </p>
                <p className="mt-4 text-lg font-medium text-paper-ink">{item.name}</p>
                {item.lines.map((l) => (
                  <p key={l} className="mt-1 text-base text-paper-muted">
                    {l}
                  </p>
                ))}
              </div>
            </ScrollReveal>
          ))}
        </ul>
        <ScrollReveal>
          <p className="mt-12 max-w-3xl rounded-2xl bg-paper-card px-6 py-5 text-base leading-relaxed text-paper-muted ring-1 ring-paper-line">
            <strong className="font-semibold text-paper-ink">EFC = equivalent full cycles.</strong>{" "}
            Two half charges count as one full cycle, so batteries used differently can be compared
            fairly.
          </p>
        </ScrollReveal>
        <ImageReveal className="mt-12">
          <figure>
            <div className="relative aspect-[2148/690] overflow-hidden rounded-2xl bg-white ring-1 ring-paper-line">
              <Image
                src="/images/v4/fig4-health-voltage-timing.webp"
                alt="Paper Fig. 4: (a) health of 28 Samsung 25R cells against equivalent full cycles with the 0.80 end-of-life line; (b) NASA B0005 discharge curves showing the 3.8 to 3.4 V window shrinking with age"
                fill
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="object-contain p-2"
              />
            </div>
            <figcaption className="mt-3 text-sm text-paper-muted">
              Our paper, Fig. 4: 28 Samsung 25R cells (a) and NASA B0005 (b).
            </figcaption>
          </figure>
        </ImageReveal>
      </Chapter>

      {/* 3 · Health signals (slide 34) */}
      <Chapter
        kicker="Data processing"
        title="From raw readings to health signals."
        lead="Six simple signals, all from our own three sensors."
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <ul className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-7">
            {HEALTH_SIGNALS.map((sig, idx) => {
              const Icon = sig.icon;
              return (
                <ScrollReveal key={sig.name} as="li" delay={0.06 * idx}>
                  <div className="border-t border-paper-line-strong pt-5">
                    <span className="grid size-12 place-items-center rounded-full bg-olive-soft text-olive">
                      <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                    </span>
                    <h3 className="mt-4 font-serif text-xl font-normal text-paper-ink">
                      {sig.name}
                    </h3>
                    <p className="mt-1.5 text-base leading-relaxed text-paper-muted">{sig.line}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </ul>
          <ScrollReveal className="lg:col-span-5" delay={0.1}>
            <figure className="rounded-2xl bg-paper-card p-5 ring-1 ring-paper-line sm:p-6">
              <p className="mb-3 text-base font-medium text-paper-ink">
                Voltage timing: new cell vs. aged cell
              </p>
              <VoltageTimingDiagram />
              <figcaption className="mt-3 text-sm text-paper-muted">
                Same 3.8 → 3.4 V window, less time: the cell has aged. Illustration.
              </figcaption>
            </figure>
          </ScrollReveal>
        </div>
      </Chapter>

      {/* 4 · Two ways to predict (slide 35) */}
      <Chapter
        tone="alt"
        kicker="Track A · prognostics"
        title="How much life is left?"
        lead="Two answers: one for any battery, one for a battery type we already know."
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ScrollReveal>
            <article className="flex h-full flex-col rounded-2xl bg-paper-card p-6 ring-1 ring-paper-line sm:p-8">
              <p className="text-sm font-medium text-olive">Default for any battery</p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-paper-ink">TREND-W</h3>
              <TrendWDiagram className="mt-6" />
              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-paper-line pt-5">
                <div>
                  <dd className="stat-display text-2xl font-bold text-paper-ink">Zero</dd>
                  <dt className="mt-1 text-sm text-paper-muted">training</dt>
                </div>
                <div>
                  <dd className="stat-display text-2xl font-bold text-paper-ink">
                    <AnimatedCounter to={735} /> B
                  </dd>
                  <dt className="mt-1 text-sm text-paper-muted">model size</dt>
                </div>
                <div>
                  <dd className="stat-display text-2xl font-bold text-paper-ink">
                    <AnimatedCounter to={1.17} decimals={2} /> ms
                  </dd>
                  <dt className="mt-1 text-sm text-paper-muted">per discharge</dt>
                </div>
              </dl>
            </article>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <article className="flex h-full flex-col rounded-2xl bg-charcoal p-6 text-on-charcoal sm:p-8">
              <p className="text-sm font-medium text-olive-mid">When we know the battery type</p>
              <h3 className="mt-2 font-serif text-3xl font-normal">Learned models</h3>
              <ul className="mt-6 flex flex-1 flex-col divide-y divide-white/10">
                {LEARNED_MODELS.map((m) => (
                  <li key={m.name} className="flex items-baseline justify-between gap-4 py-4">
                    <span className="text-lg font-semibold">{m.name}</span>
                    <span className="text-right text-base text-on-charcoal-muted">{m.line}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-white/10 pt-5 text-base text-on-charcoal-muted">
                Learn from 4 voltage-timing features on 28 Samsung 25R cells.
              </p>
            </article>
          </ScrollReveal>
        </div>
      </Chapter>

      {/* 5 · Refusal guards (slide 36) */}
      <Chapter
        kicker="Safety first"
        title="It knows when not to answer."
        lead="A wrong life estimate is worse than none. TREND-W refuses when:"
      >
        <ol className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {REFUSAL_GUARDS.map((g, idx) => (
            <ScrollReveal key={g.code} as="li" delay={0.08 * idx}>
              <div className="border-t-2 border-terracotta/60 pt-5">
                <span className="num text-sm text-paper-subtle">0{idx + 1}</span>
                <h3 className="mt-2 font-mono text-2xl font-semibold tracking-tight text-paper-ink">
                  {g.code}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-paper-muted">{g.line}</p>
              </div>
            </ScrollReveal>
          ))}
        </ol>
        <p className="mt-10 text-base text-paper-muted">
          Every prediction is also capped at{" "}
          <strong className="font-semibold text-paper-ink">890.73 EFC</strong>.
        </p>
      </Chapter>

      {/* 6 · Comparing the candidates (slide 48) */}
      <Chapter
        tone="alt"
        kicker="Comparing the candidates"
        title="Six ways to predict life."
        lead="Four learned models, TREND-W, and the old capacity-trend baseline, scored on the same rows."
      >
        <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <BigStat
            value={<AnimatedCounter to={0.89} decimals={2} />}
            label="R² of the ANN"
            tone="olive"
          />
          <BigStat
            value="−69% to −74%"
            size="md"
            label="Error vs. baseline, all four learned models"
          />
          <BigStat
            value="All negative"
            size="md"
            label="Bias of all four: they warn early, not late"
          />
        </dl>
        <p className="mt-8 text-sm text-paper-subtle">
          Our paper, Section VI-A (common 1,849-row split; ANN 5-seed mean 21.91 ± 0.83 EFC).
        </p>
      </Chapter>

      {/* 7 · Negative controls (slide 50) */}
      <Chapter
        kicker="Honest testing"
        title="We tried to break our own models."
        lead="Tests we wrote down before running them. Two models failed, so we threw them out."
      >
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {NEGATIVE_CONTROLS.map((nc, idx) => (
            <ScrollReveal key={nc.metric} as="li" delay={0.1 * idx} className="h-full">
              <article
                className={cn(
                  "flex h-full flex-col rounded-2xl p-6 ring-1 sm:p-7",
                  nc.passed ? "bg-olive-soft/60 ring-olive/25" : "bg-paper-card ring-paper-line",
                )}
              >
                <p
                  className={cn(
                    "stat-display text-5xl leading-none font-bold",
                    nc.passed ? "text-olive" : "text-paper-ink",
                  )}
                >
                  {nc.metric}
                </p>
                <p
                  className={cn(
                    "mt-4 inline-flex w-fit items-center gap-1.5 rounded-pill px-3 py-1 text-sm font-semibold",
                    nc.passed ? "bg-olive text-white" : "bg-brick-soft text-brick",
                  )}
                >
                  {nc.passed ? (
                    <CheckCircle2 aria-hidden className="size-4" />
                  ) : (
                    <XCircle aria-hidden className="size-4" />
                  )}
                  {nc.verdict}
                </p>
                <p className="mt-4 text-base leading-relaxed text-paper-muted">{nc.line}</p>
              </article>
            </ScrollReveal>
          ))}
        </ul>
      </Chapter>

      {/* 8 · One unseen cell (slide 52) */}
      <Chapter
        tone="alt"
        kicker="Results · life prediction"
        title="A battery it has never seen."
        lead="Samsung 25R cell S_Fast_01: end of life at 430 EFC. Never used in training."
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <ImageReveal className="lg:col-span-8">
            <figure>
              <div className="relative aspect-[1170/676] overflow-hidden rounded-2xl bg-white ring-1 ring-paper-line">
                <Image
                  src="/images/v4/fig6a-sfast01-rul.webp"
                  alt="Paper Fig. 6(a): true remaining life of cell S_Fast_01 against ANN, Random Forest, SVR and the capacity-trend baseline"
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-contain p-2"
                />
              </div>
              <figcaption className="mt-3 text-sm text-paper-muted">
                Our paper, Fig. 6(a).
              </figcaption>
            </figure>
          </ImageReveal>
          <dl className="flex flex-col gap-8 lg:col-span-4">
            <BigStat
              value={<AnimatedCounter to={18.9} decimals={1} />}
              label="EFC error: ANN"
              tone="olive"
            />
            <BigStat value="23.4 · 29.2" size="md" label="EFC error: Random Forest · SVR" />
            <BigStat
              value={<AnimatedCounter to={115.2} decimals={1} />}
              label="EFC error: old capacity-trend method"
              tone="terracotta"
            />
          </dl>
        </div>
      </Chapter>

      {/* 9 · 28 cells, 28 wins (slide 53) */}
      <Chapter
        kicker="Life prediction across all cells"
        title="28 cells. 28 wins."
        lead="The closer it gets to failure, the more accurate the warning."
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <CellWinsGrid className="max-w-md lg:col-span-6" />
          <dl className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <BigStat
              value="28 / 28"
              label="Unseen cells where the ANN beat the baseline"
              tone="olive"
            />
            <BigStat value="p = 7.45 × 10⁻⁹" size="md" label="Chance this is luck" />
          </dl>
        </div>
        <p className="mt-10 text-sm text-paper-subtle">
          Our paper, Fig. 6(b, c). 28-cell leave-one-cell-out.
        </p>
      </Chapter>

      {/* 10 · TREND-W on NASA (slide 54) */}
      <Chapter
        tone="alt"
        kicker="Life prediction with no training"
        title="Zero training. Still better."
        lead="TREND-W never saw these batteries, yet beat the baseline on NASA cells."
      >
        <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <BigStat
            value={<AnimatedCounter to={65.9} decimals={1} prefix="−" suffix="%" />}
            label="Error on NASA cells"
            tone="olive"
          />
          <BigStat
            value={<AnimatedCounter to={7.7} decimals={1} suffix="×" />}
            label="Less late-warning bias"
          />
          <BigStat
            value={<AnimatedCounter to={1.17} decimals={2} suffix=" ms" />}
            label="Per discharge on the Pi"
          />
        </dl>
        <p className="mt-8 text-sm text-paper-subtle">
          Our paper, Sections VI-A1 and VI-B3 (NASA leave-one-battery-out; Tongji
          leave-one-dataset-out, 67 cells).
        </p>
        <div className="mt-10">
          <Link
            href="/models"
            className="inline-flex h-12 items-center gap-2 rounded-pill bg-charcoal px-6 text-base font-semibold text-on-charcoal transition-transform hover:scale-[1.02]"
          >
            Explore all 28 cells
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </Chapter>

      {/* 11 · What the operator sees */}
      <Chapter
        kicker="On the dashboard"
        title="What the operator sees."
        lead="Every discharge ends in one of three plain risk levels."
      >
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {RISK_LEVELS.map((r, idx) => (
            <ScrollReveal key={r.level} as="li" delay={0.08 * idx}>
              <div className="border-t border-paper-line-strong pt-5">
                <StatusPill tone={r.tone}>{r.level}</StatusPill>
                <p className="stat-display mt-4 text-3xl font-bold text-paper-ink">{r.range}</p>
                <p className="mt-2 text-base text-paper-muted">{r.action}</p>
              </div>
            </ScrollReveal>
          ))}
        </ul>

        <div className="mt-14 flex flex-col gap-4">
          <Disclosure
            title="Live life estimates from the Pi"
            hint="The latest records uploaded to the cloud"
          >
            {estimates.error ? (
              <ErrorNote error={estimates.error} onRetry={estimates.reload} />
            ) : (
              <DataTable
                columns={columns}
                rows={estimates.data}
                loading={estimates.loading}
                rowKey={(r) => r.id}
                cardTitle={(r) => (
                  <span className="num">
                    {r.sourceLabel} · {r.cellId} #{r.dischargeNo}
                  </span>
                )}
                caption="Raspberry Pi 5 life estimates stored in Appwrite"
                empty="No records from the Pi yet. Replay records appear here once uploaded."
              />
            )}
            <p className="text-sm leading-relaxed text-paper-muted">
              <strong className="font-semibold text-paper-ink">Honest scope:</strong> no model has
              finished a full life test on our own rig yet. The TREND-W 5–95% range is a
              straight-line fit range, not a calibrated 90% interval.
            </p>
          </Disclosure>

          <Disclosure title="NASA B0005 replay" hint="Capacity fading over the cell's life">
            <ChartLegend
              series={[{ key: "cap", label: "Capacity (Ah)", color: "var(--olive)" }]}
              reference={{ label: "EOL 1.60 Ah" }}
            />
            {fade.error ? (
              <ErrorNote error={fade.error} onRetry={fade.reload} />
            ) : fade.loading || !fade.data ? (
              <Skeleton className="h-[260px] w-full rounded-xl" />
            ) : (
              <div className="h-[260px] w-full">
                <SplineChart
                  ariaLabel="NASA B0005 capacity over its life with the 1.60 Ah end-of-life line"
                  data={fade.data as unknown as Record<string, number>[]}
                  xKey="cycle"
                  xFormatter={(v) => `${v}`}
                  series={[{ key: "capacityAh", label: "Capacity", color: "var(--olive)" }]}
                  unit="Ah"
                  digits={3}
                  height={260}
                  yDomain={paddedDomain(0.04, 0.15)}
                  reference={{ y: 1.6, label: "EOL 1.60 Ah" }}
                />
              </div>
            )}
          </Disclosure>

          <Disclosure title="What each refusal means" hint="The exact status codes the Pi sends">
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {REFUSAL_CODES.map((rc) => (
                <li key={rc.code}>
                  <span className="font-mono text-base font-semibold text-paper-ink">
                    {rc.code}
                  </span>
                  <p className="mt-1 text-sm text-paper-muted">{rc.meaning}</p>
                </li>
              ))}
            </ul>
            <p className="flex flex-wrap items-center gap-1.5 text-sm text-paper-muted">
              <Gauge aria-hidden className="size-4 text-olive" />
              1,387 / 1,387 Pi results match MATLAB within{" "}
              <MathFormula tex="1.14 \times 10^{-12}\,\text{EFC}" />.
            </p>
          </Disclosure>
        </div>
      </Chapter>
    </div>
  );
}
