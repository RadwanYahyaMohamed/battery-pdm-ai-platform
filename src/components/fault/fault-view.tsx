"use client";

import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CloudUpload,
  Cpu,
  Database,
  FlaskConical,
  HardDrive,
  MonitorSmartphone,
} from "lucide-react";
import { faultLabel, type FaultPrediction } from "@/types";
import { getFaultPredictions } from "@/lib/services";
import { useService } from "@/hooks/use-service";
import { fmtDateTime, fmtPercent, PLACEHOLDER } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CANDIDATE_CLASSES,
  ECUI_CASE_STUDY,
  FAULT_PIPELINE,
  FAULT_PROGRESSION,
  SAFETY_NOTE,
  STAGE0_RULES,
} from "@/data/fault-plan";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { StatusPill } from "@/components/dashboard/status-pill";
import { ErrorNote } from "@/components/dashboard/error-note";
import { MathFormula } from "@/components/shared/math-formula";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "@/components/landing/scroll-motion";
import { BigStat, Chapter, Disclosure } from "@/components/shared/chapter";
import { FlowArrow, PageScrollProgress } from "@/components/shared/page-motion";
import { faultMeta } from "./fault-meta";
import {
  ConfusionMatrixExplorer,
  EcuiCredibilityChart,
  Stage0AmendmentChart,
} from "./fault-diagnostics-charts";

const fetchHistory = () => getFaultPredictions(20);

const columns: Column<FaultPrediction>[] = [
  {
    key: "time",
    header: "Time",
    cell: (r) => <span className="num text-paper-muted">{fmtDateTime(r.timestamp)}</span>,
  },
  {
    key: "class",
    header: "Predicted class",
    hideOnCard: true,
    cell: (r) => <ClassCell value={r.predictedClass} />,
  },
  {
    key: "confidence",
    header: "Confidence",
    align: "right",
    cell: (r) => <span className="num">{fmtPercent(r.confidence)}</span>,
  },
  {
    key: "device",
    header: "Device",
    cell: (r) => <span className="num text-paper-muted">{r.deviceId}</span>,
  },
];

const STAGES = [
  {
    code: "Stage 0",
    title: "Physical limits",
    line: "Out of range, frozen signal, sudden jump, missing data. Names the faulty sensor at once.",
  },
  {
    code: "Stage 1",
    title: "Physics model + CUSUM",
    line: "A battery model predicts what voltage and temperature should be. CUSUM adds up small differences until they become an alarm.",
  },
  {
    code: "Stage 2",
    title: "Random Forest",
    line: "200 trees read 29 features at the alarm and name the fault: V, I or T. Under 50% sure? It says UNKNOWN.",
  },
] as const;

const NAMED_FAULTS = [
  {
    code: "V",
    name: "Voltage sensor",
    kinds: "Bias, frozen reading, sudden jump",
    score: "96.9–99.9%",
  },
  {
    code: "I",
    name: "Current sensor",
    kinds: "Gain error, offset, frozen reading",
    score: "81.0–98.6%",
  },
  { code: "T", name: "Temperature sensor", kinds: "Bias, frozen probe, dropout", score: "91.1%" },
  {
    code: "ISC",
    name: "Soft internal short",
    kinds: "A slow leak inside the cell (10–100 Ω)",
    score: "92.9–98.0%",
  },
] as const;

const CLOUD_STEPS = [
  {
    title: "Raspberry Pi 5",
    line: "Thinks on the device. Safety never waits for the internet.",
    icon: Cpu,
  },
  {
    title: "Local queue",
    line: "Every reading is saved first, even with no Wi-Fi.",
    icon: HardDrive,
  },
  { title: "Upload", line: "Every 30 seconds when online.", icon: CloudUpload },
  {
    title: "Appwrite database",
    line: "Unique key per reading: a retry never makes a duplicate.",
    icon: Database,
  },
  {
    title: "Web dashboard",
    line: "Live sensors, RUL trend and alerts, read-only.",
    icon: MonitorSmartphone,
  },
] as const;

const PROTECTION_TIERS = [
  {
    tier: "P1",
    name: "Charger chip",
    hardware: "TP4056",
    line: "Stops charging at 4.22 V by itself, without the Pi.",
  },
  {
    tier: "P2",
    name: "Pi safety cutoff",
    hardware: "IRFZ44N MOSFET + relay",
    line: "Cuts the load below 3.00 V, above 4.18 V, at 55 °C or above 2.6 A.",
  },
  {
    tier: "P3",
    name: "Hardware only",
    hardware: "4 A fuse, 6 A switch, DW01",
    line: "Still protects the cell if the Pi loses power.",
  },
] as const;

export function FaultView() {
  const { data, loading, error, reload } = useService(fetchHistory);

  return (
    <div className="flex flex-col">
      <PageScrollProgress />

      {/* 1 · Three stages (slide 37) */}
      <Chapter
        kicker="Diagnostics, every second"
        title="What is wrong, right now?"
        lead="Three checks run on every reading, from the simplest to the smartest."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <ol className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {STAGES.map((st, idx) => (
            <Fragment key={st.code}>
              <ScrollReveal as="li" delay={0.15 * idx} className="h-full">
                <article
                  className={cn(
                    "flex h-full flex-col rounded-2xl p-6 sm:p-7",
                    idx === 2
                      ? "bg-charcoal text-on-charcoal"
                      : "bg-paper-card text-paper-ink ring-1 ring-paper-line",
                  )}
                >
                  <p
                    className={cn(
                      "text-sm font-medium",
                      idx === 2 ? "text-olive-mid" : "text-olive",
                    )}
                  >
                    {st.code}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-normal">{st.title}</h3>
                  <p
                    className={cn(
                      "mt-3 text-base leading-relaxed",
                      idx === 2 ? "text-on-charcoal-muted" : "text-paper-muted",
                    )}
                  >
                    {st.line}
                  </p>
                </article>
              </ScrollReveal>
              {idx < STAGES.length - 1 && (
                <li aria-hidden className="hidden items-center lg:flex">
                  <FlowArrow delay={0.15 * idx + 0.2} />
                </li>
              )}
            </Fragment>
          ))}
        </ol>
        <ScrollReveal>
          <p className="mt-14 max-w-3xl font-serif text-[clamp(1.5rem,1.2rem+1.1vw,2.25rem)] leading-snug text-paper-ink">
            Alarm + fault name → the safety cutoff and the dashboard.
          </p>
        </ScrollReveal>
        <Link
          href="/fault-diagnosis/tester"
          className="group mt-10 flex max-w-3xl items-center gap-4 rounded-2xl bg-charcoal p-5 text-on-charcoal transition-colors hover:bg-charcoal/90 focus-visible:ring-2 focus-visible:ring-focus sm:p-6"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10 text-olive-mid">
            <FlaskConical aria-hidden className="size-5" strokeWidth={1.6} />
          </span>
          <span className="min-w-0">
            <span className="block font-serif text-xl">
              Test the fault model on a run it never saw
            </span>
            <span className="mt-0.5 block text-sm text-on-charcoal-muted">
              Fault tester: real held-out runs, press Play, honest scores.
            </span>
          </span>
          <ArrowRight
            aria-hidden
            className="ml-auto size-5 shrink-0 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </Chapter>

      {/* 2 · Faults it can name (slide 39) */}
      <Chapter tone="alt" kicker="What it is trained to find" title="The faults it can name.">
        <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          {NAMED_FAULTS.map((f, idx) => (
            <ScrollReveal key={f.code} as="li" delay={0.08 * idx}>
              <div className="border-t border-paper-line-strong pt-6">
                <p
                  className={cn(
                    "stat-display text-6xl leading-none font-bold",
                    f.code === "ISC" ? "text-terracotta" : "text-olive",
                  )}
                >
                  {f.code}
                </p>
                <h3 className="mt-5 font-serif text-2xl font-normal text-paper-ink">{f.name}</h3>
                <p className="mt-1.5 text-base text-paper-muted">{f.kinds}</p>
                <p className="stat-display mt-5 text-3xl font-bold text-paper-ink">{f.score}</p>
                <p className="mt-1 text-sm text-paper-muted">correctly named</p>
              </div>
            </ScrollReveal>
          ))}
        </ul>
        <p className="mt-14 max-w-3xl text-lg leading-relaxed text-paper-ink">
          Sensor faults matter: a lying sensor can make a protection system cut off a healthy
          battery, or miss a sick one.
        </p>
      </Chapter>

      {/* 3 · Watching a fault grow (slide 38) */}
      <Chapter
        id="fault-fig8"
        kicker="In action"
        title="Watching a fault grow."
        lead="Small errors add up second by second until the alarm fires. Then the Random Forest names the sensor."
      >
        <ImageReveal>
          <figure>
            <div className="relative aspect-[1600/637] overflow-hidden rounded-2xl bg-white ring-1 ring-paper-line">
              <Image
                src="/images/v4/fig8-watching-fault-grow.webp"
                alt="Paper Fig. 8: a +0.10 V voltage-sensor fault raises an alarm after 896 s (Random Forest 95% sure), and a +20% current-sensor fault after 909 s (85% sure)"
                fill
                sizes="(min-width: 1280px) 1100px, 100vw"
                className="object-contain p-2"
              />
            </div>
            <figcaption className="mt-3 text-sm text-paper-muted">
              Our paper, Fig. 8 (held-out Samsung 30Q cells, injected sensor faults).
            </figcaption>
          </figure>
        </ImageReveal>
        <dl className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2">
          <BigStat
            value={<AnimatedCounter to={896} suffix=" s" />}
            label="Voltage sensor +0.10 V: alarm, then “voltage fault” (95% sure)"
            tone="olive"
          />
          <BigStat
            value={<AnimatedCounter to={909} suffix=" s" />}
            label="Current sensor +20%: alarm, then “current fault” (85% sure)"
          />
        </dl>
      </Chapter>

      {/* 4 · Isolating the faulty sensor (slide 55) */}
      <Chapter
        id="fault-confusion"
        tone="alt"
        kicker="Results · fault diagnosis"
        title="Isolating the faulty sensor."
        lead="Tested on cells the model never saw, counting only faults it detected."
      >
        <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <BigStat
            value={<AnimatedCounter to={99.3} decimals={1} suffix="%" />}
            label="Balanced accuracy, Samsung 25R (V, I)"
            tone="olive"
          />
          <BigStat
            value={<AnimatedCounter to={89.7} decimals={1} suffix="%" />}
            label="Samsung 30Q (V, I, T)"
          />
          <BigStat
            value={<AnimatedCounter to={85.1} decimals={1} suffix="%" />}
            label="Panasonic NCR18650B (V, I, T)"
          />
        </dl>
        <div className="mt-14 grid grid-cols-1 gap-10 xl:grid-cols-12">
          <ConfusionMatrixExplorer className="xl:col-span-8" />
          <div className="flex flex-col gap-8 xl:col-span-4">
            <div className="border-t border-paper-line-strong pt-5">
              <p className="stat-display text-4xl font-bold text-terracotta">14.8%</p>
              <h3 className="mt-3 text-lg font-medium text-paper-ink">Main confusion</h3>
              <p className="mt-1.5 text-base leading-relaxed text-paper-muted">
                Current faults misread as temperature: high current heats the cell (
                <MathFormula tex="I^2 R" />
                ), so the two look alike.
              </p>
            </div>
            <div className="border-t border-paper-line-strong pt-5">
              <h3 className="text-lg font-medium text-paper-ink">Strict scoring</h3>
              <p className="mt-1.5 text-base leading-relaxed text-paper-muted">
                UNKNOWN counts as an error. The model is never rewarded for refusing to answer.
              </p>
            </div>
          </div>
        </div>
      </Chapter>

      {/* 5 · Hidden short (slide 56) */}
      <Chapter
        id="fault-ecui"
        kicker="Fault diagnosis"
        title="Catching a hidden short."
        lead="A slow leak inside the cell, tested on emulated soft shorts in 49 NCM811 cells (Cui et al.)."
      >
        <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <BigStat value="92.9–98.0%" label="Accuracy from 10 to 100 Ω" tone="olive" />
          <BigStat
            value={<AnimatedCounter to={40} suffix=" mA" />}
            label="The leak at 100 Ω: about 1.6% of a 2.5 Ah cell per hour"
          />
          <BigStat
            value="≈ 100–200 Ω"
            label="Where we stop trusting it, and say so"
            tone="terracotta"
          />
        </dl>
        <div className="mt-14">
          <EcuiCredibilityChart />
        </div>
        <p className="mt-6 max-w-3xl text-sm text-paper-muted">{ECUI_CASE_STUDY.caveat}</p>
      </Chapter>

      {/* 6 · Bench to cloud (slide 40) */}
      <Chapter tone="alt" kicker="Edge + cloud" title="From the bench to the cloud.">
        <ol className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {CLOUD_STEPS.map((st, idx) => {
            const Icon = st.icon;
            return (
              <ScrollReveal key={st.title} as="li" delay={0.08 * idx}>
                <div className="relative border-t border-paper-line-strong pt-5">
                  <span className="grid size-12 place-items-center rounded-full bg-paper-card text-olive ring-1 ring-paper-line">
                    <Icon aria-hidden className="size-5" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-4 text-lg font-medium text-paper-ink">{st.title}</h3>
                  <p className="mt-1.5 text-base leading-relaxed text-paper-muted">{st.line}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </ol>
        <div className="mt-14 grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <p className="font-serif text-[clamp(1.5rem,1.2rem+1.1vw,2.25rem)] leading-snug text-paper-ink lg:col-span-7">
            Live test: a 10-minute Wi-Fi outage during an exhibition.
          </p>
          <dl className="grid grid-cols-2 gap-8 lg:col-span-5">
            <BigStat
              value={<AnimatedCounter to={128} />}
              label="Readings queued, then uploaded"
              tone="olive"
            />
            <BigStat value="0" label="Duplicates" />
          </dl>
        </div>
      </Chapter>

      {/* 7 · Protection tiers */}
      <Chapter
        id="fault-safety-interlocks"
        kicker="Safety"
        title="Three layers of protection."
        lead="Each layer works on its own. The last one needs no software at all."
      >
        <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROTECTION_TIERS.map((p, idx) => (
            <ScrollReveal key={p.tier} as="li" delay={0.1 * idx} className="h-full">
              <article className="flex h-full flex-col rounded-2xl bg-paper-card p-6 ring-1 ring-paper-line sm:p-7">
                <p className="stat-display text-5xl leading-none font-bold text-terracotta">
                  {p.tier}
                </p>
                <h3 className="mt-5 font-serif text-2xl font-normal text-paper-ink">{p.name}</h3>
                <p className="mt-1 text-sm font-medium text-olive">{p.hardware}</p>
                <p className="mt-3 text-base leading-relaxed text-paper-muted">{p.line}</p>
              </article>
            </ScrollReveal>
          ))}
        </ol>
        <p className="mt-10 max-w-3xl text-sm leading-relaxed text-paper-muted">{SAFETY_NOTE}</p>
      </Chapter>

      {/* 8 · Deeper detail, folded */}
      <Chapter
        tone="alt"
        kicker="For reviewers"
        title="The details behind it."
        lead="Equations, the four test rounds, and the live fault log."
      >
        <div className="flex flex-col gap-4">
          <Disclosure title="How the three stages work" hint="Pipeline steps and equations">
            <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {FAULT_PIPELINE.map((s) => (
                <li key={s.step}>
                  <span className="num text-sm text-paper-subtle">0{s.step}</span>
                  <p className="mt-1 text-base font-medium text-paper-ink">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-paper-muted">{s.detail}</p>
                </li>
              ))}
            </ol>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-paper p-4 ring-1 ring-paper-line">
                <p className="text-sm text-paper-muted">Physics residuals (1-RC + thermal)</p>
                <MathFormula
                  tex="r_V(t) = V_{\text{meas}}(t) - \hat{V}_{\text{1-RC}}(t), \quad r_T(t) = T_{\text{cell}}(t) - \hat{T}_{\text{th}}(t)"
                  display
                  className="mt-1 text-sm text-paper-ink"
                />
              </div>
              <div className="rounded-xl bg-charcoal p-4 text-on-charcoal">
                <p className="text-sm text-on-charcoal-muted">Two-sided CUSUM</p>
                <MathFormula
                  tex="S_t^{+} = \max\!\left(0,\; S_{t-1}^{+} + z_t - k\right), \quad S_t^{-} = \max\!\left(0,\; S_{t-1}^{-} - z_t - k\right)"
                  display
                  className="mt-1 text-sm text-olive-mid"
                />
              </div>
            </div>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {STAGE0_RULES.map((rule) => (
                <li key={rule.rule}>
                  <p className="text-base font-medium text-paper-ink">
                    {rule.rule}: <span className="num text-olive">{rule.threshold}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-paper-muted">{rule.action}</p>
                </li>
              ))}
            </ul>
          </Disclosure>

          <Disclosure title="Four test rounds, v1 to v4" hint="Each planned and written down first">
            <ol className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {FAULT_PROGRESSION.map((r) => (
                <li key={r.version}>
                  <p className="stat-display text-2xl font-bold text-olive">{r.version}</p>
                  <p className="mt-1 text-base font-medium text-paper-ink">{r.title}</p>
                  <p className="num mt-1 text-sm text-paper-ink">{r.headlineMetric}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-paper-muted">{r.outcome}</p>
                </li>
              ))}
            </ol>
            <Stage0AmendmentChart />
          </Disclosure>

          <Disclosure title="Every fault class" hint="Including the software-injected test faults">
            <div className="flex flex-col gap-6">
              {CANDIDATE_CLASSES.map((g) => (
                <div key={g.group}>
                  <p className="mb-3 text-sm text-paper-muted">{g.group}</p>
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {g.classes.map((c) => {
                      const m = faultMeta(c.key);
                      return (
                        <li key={c.key} className="flex items-center gap-3">
                          <span
                            className={cn(
                              "grid size-9 shrink-0 place-items-center rounded-full",
                              m.circle,
                            )}
                          >
                            <m.icon aria-hidden className="size-4" strokeWidth={1.6} />
                          </span>
                          <span className="text-base text-paper-ink">
                            {c.label}
                            {c.note && (
                              <span className="block text-sm text-paper-muted">{c.note}</span>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </Disclosure>

          <Disclosure title="Live fault log from the Pi" hint="The latest records in the cloud">
            {error ? (
              <ErrorNote error={error} onRetry={reload} />
            ) : (
              <DataTable
                columns={columns}
                rows={data}
                loading={loading}
                rowKey={(r) => r.id}
                cardTitle={(r) => <ClassCell value={r.predictedClass} />}
                caption="Fault predictions from the Raspberry Pi 5, stored in Appwrite"
                empty="No uploads from the Pi yet. The alarm thresholds need at least 14 healthy runs on our own cell first."
              />
            )}
            <p className="text-sm text-paper-muted">
              Confidence shows {PLACEHOLDER} when a rule names the fault instead of the classifier.
            </p>
          </Disclosure>
        </div>
      </Chapter>
    </div>
  );
}

function ClassCell({ value }: { value: string }) {
  const m = faultMeta(value);
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", m.circle)}>
        <m.icon aria-hidden className="size-3.5" strokeWidth={1.75} />
      </span>
      <StatusPill tone={m.tone}>{faultLabel(value)}</StatusPill>
    </span>
  );
}
