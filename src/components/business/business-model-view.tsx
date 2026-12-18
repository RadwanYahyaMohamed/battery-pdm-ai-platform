"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Minus } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COST_SCALING_DATA, EGYPT_ROADMAP } from "@/data/business-model";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "@/components/landing/scroll-motion";
import { BigStat, Chapter, Disclosure } from "@/components/shared/chapter";
import { PageScrollProgress } from "@/components/shared/page-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const CUSTOMERS = [
  {
    title: "Data centers & hospitals",
    line: "Their UPS cannot fail. One outage can cost over $100,000.",
    src: IMAGES.curatedDatacenterAisle.src,
    alt: IMAGES.curatedDatacenterAisle.alt,
  },
  {
    title: "Telecom operators",
    line: "Thousands of unattended towers on battery backup during load shedding.",
    src: "/images/v4/telecom-tower.webp",
    alt: "Telecom tower with a battery backup cabinet next to solar panels",
  },
  {
    title: "Solar + storage plants",
    line: "Gigawatt-hours of cells in desert heat (e.g., Benban and Abydos) that shorten life.",
    src: IMAGES.curatedSolarBess.src,
    alt: IMAGES.curatedSolarBess.alt,
  },
  {
    title: "Factories & fleets",
    line: "AGVs, robots and scooters: a dead battery stops the line.",
    src: IMAGES.curatedAgvFleet.src,
    alt: IMAGES.curatedAgvFleet.alt,
  },
] as const;

const PLANT_STEPS = [
  {
    title: "Mount",
    line: "Attach a node to each critical battery: UPS string, tower, storage rack.",
  },
  { title: "Calibrate", line: "Once, against a reference meter." },
  { title: "Monitor", line: "One reading per second, fault check in under 1 ms." },
  { title: "Predict", line: "Remaining life updated after every discharge." },
  { title: "Act", line: "Dashboard alert → replace at the next planned stop." },
] as const;

const OFFERS = [
  {
    name: "Node",
    price: "$94",
    unit: "today",
    line: "Single-battery monitor. Under $30 with our custom board (Phase III).",
  },
  {
    name: "Pack",
    price: "~125 EGP",
    unit: "per cell",
    line: "4 to 12 cells per pack, one compute unit (Phase IV).",
  },
  {
    name: "Cloud",
    price: "$2",
    unit: "per cell / month (≈ 100 EGP)",
    line: "Dashboard, alerts, RUL history and model updates. First 3 months free in pilots.",
  },
] as const;

/** Prices on a log scale, so $94 and $70,000 can sit on one line. */
const PRICE_BARS = [
  { name: "Battery cycler", note: "Lab tester", label: "$5K–50K", high: 50000 },
  { name: "EIS workstation", note: "Lab impedance analyzer", label: "$10K–70K+", high: 70000 },
  { name: "Our station", note: "4,678 EGP, in the field", label: "$94", high: 94 },
] as const;

type Mark = true | false | string;
const COMPARISON: { row: string; cols: [Mark, Mark, Mark, Mark] }[] = [
  { row: "Price per battery", cols: ["$5K–70K", "Built in", "Low", "$94"] },
  { row: "Predicts remaining life", cols: ["Offline only", false, "Rarely", true] },
  { row: "Names the faulty sensor", cols: [false, false, false, true] },
  { row: "Calibrated, with uncertainty", cols: [true, "Not shown", false, true] },
  { row: "Works without internet", cols: [true, true, "Often not", true] },
  { row: "Verified on the device", cols: ["N/A", "N/A", "Rarely", "1,387 / 1,387"] },
];
const COMPARISON_HEADS = ["Lab equipment", "Standard BMS", "Cheap IoT monitor", "Our node"];

const CANVAS = [
  {
    title: "Key partners",
    items: [
      "Universities (calibration labs)",
      "UPS and battery suppliers",
      "Telecom operators",
      "Solar + storage developers",
      "Cloud provider (Appwrite)",
    ],
  },
  {
    title: "Key activities",
    items: ["Build and calibrate nodes", "Update models", "Run field pilots"],
  },
  {
    title: "Key resources",
    items: ["Calibrated node design", "TREND-W + Fault-ID software", "11-dataset validation"],
  },
  {
    title: "Value proposition",
    items: [
      "Know remaining life before failure",
      "Know exactly which part failed",
      "$94 per node, works offline",
      "Honest, verified accuracy",
    ],
  },
  { title: "Relationships", items: ["Pilot programs", "Dashboard alerts", "Technical support"] },
  {
    title: "Channels",
    items: ["Direct B2B sales", "UPS / storage integrators", "Exhibitions and live demo"],
  },
  {
    title: "Customer segments",
    items: [
      "Data centers & hospitals",
      "Telecom towers",
      "Solar + storage plants",
      "Factories with AGVs",
      "E-mobility fleets",
    ],
  },
  {
    title: "Cost structure",
    items: ["Sensors, Pi → custom PCB", "Cloud hosting", "R&D, calibration, certification"],
  },
  {
    title: "Revenue streams",
    items: [
      "Node and pack sales",
      "Monthly dashboard subscription",
      "Installation and calibration service",
    ],
  },
] as const;

export function BusinessModelView() {
  return (
    <div className="flex flex-col">
      <PageScrollProgress />

      {/* 1 · Market (slide 63) */}
      <Chapter
        kicker="The market"
        title="A fast-growing market."
        lead="Egypt's first large battery storage plant (300 MWh, Abydos) came online in July 2025. Two more (1.5 GWh) are due in 2027."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <div className="grid grid-cols-1 items-center gap-12 xl:grid-cols-12">
          <dl className="flex flex-col gap-10 xl:col-span-6">
            <BigStat
              value="$14.2B → $98.1B"
              size="md"
              label="Predictive maintenance market, 2025 → 2033 (27.9% a year)"
              tone="olive"
            />
            <BigStat
              value="$9.1B → $22.0B"
              size="md"
              label="Battery management systems, 2024 → 2029 (19.3% a year)"
            />
            <BigStat
              value={<AnimatedCounter to={25000} prefix="~" />}
              size="md"
              label="Telecom towers in Egypt alone, each with a battery backup"
            />
          </dl>
          <ImageReveal className="xl:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="/images/v4/utility-solar-bess-aerial.webp"
                alt="Aerial view of a utility-scale solar plant with rows of battery storage containers"
                fill
                sizes="(min-width: 1280px) 45vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out-soft hover:scale-[1.03] motion-reduce:transform-none"
              />
            </div>
          </ImageReveal>
        </div>
        <p className="mt-8 text-sm text-paper-subtle">
          Grand View Research; MarketsandMarkets; Energy-Storage.news (15 Jul 2025); Enerdata (15
          Dec 2026); Al Borsa (2014).
        </p>
      </Chapter>

      {/* 2 · Who pays (slide 64) */}
      <Chapter tone="alt" kicker="Applications" title="Who pays, and where this matters.">
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {CUSTOMERS.map((c, idx) => (
            <ScrollReveal key={c.title} as="li" delay={0.08 * idx}>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                  <Image
                    src={c.src}
                    alt={c.alt}
                    fill
                    sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-soft hover:scale-[1.04] motion-reduce:transform-none"
                  />
                </div>
                <figcaption className="mt-4">
                  <p className="font-serif text-2xl text-paper-ink">{c.title}</p>
                  <p className="mt-1.5 text-base leading-relaxed text-paper-muted">{c.line}</p>
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </ul>
        <p className="mt-10 text-sm text-paper-subtle">
          Uptime Institute Annual Outage Analysis 2025; GSMA; Energy-Storage.news.
        </p>
      </Chapter>

      {/* 3 · In a real plant (slide 65) */}
      <Chapter
        kicker="In a real plant"
        title="How a factory would use it."
        lead="No new skills needed on site: the maintenance team only reads the dashboard."
      >
        <ol className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {PLANT_STEPS.map((st, idx) => (
            <ScrollReveal key={st.title} as="li" delay={0.08 * idx}>
              <div className="border-t-2 border-olive/50 pt-5">
                <span className="num text-sm text-paper-subtle">0{idx + 1}</span>
                <h3 className="mt-2 font-serif text-3xl font-normal text-paper-ink">{st.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-paper-muted">{st.line}</p>
              </div>
            </ScrollReveal>
          ))}
        </ol>
      </Chapter>

      {/* 4 · What we sell (slide 67) */}
      <Chapter
        tone="alt"
        kicker="What we sell"
        title="Three ways to buy."
        lead="Hardware gets them in. The subscription keeps them."
      >
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {OFFERS.map((o, idx) => (
            <ScrollReveal key={o.name} as="li" delay={0.1 * idx} className="h-full">
              <article
                className={cn(
                  "flex h-full flex-col rounded-2xl p-6 sm:p-8",
                  idx === 2
                    ? "bg-charcoal text-on-charcoal"
                    : "bg-paper-card text-paper-ink ring-1 ring-paper-line",
                )}
              >
                <h3 className="font-serif text-3xl font-normal">{o.name}</h3>
                <p
                  className={cn(
                    "stat-display mt-6 text-5xl leading-none font-bold",
                    idx === 2 ? "text-olive-mid" : "text-olive",
                  )}
                >
                  {o.price}
                </p>
                <p
                  className={cn(
                    "mt-2 text-sm",
                    idx === 2 ? "text-on-charcoal-muted" : "text-paper-muted",
                  )}
                >
                  {o.unit}
                </p>
                <p
                  className={cn(
                    "mt-6 border-t pt-5 text-base leading-relaxed",
                    idx === 2
                      ? "border-white/10 text-on-charcoal-muted"
                      : "border-paper-line text-paper-muted",
                  )}
                >
                  {o.line}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </ul>
        <div className="mt-10">
          <Disclosure
            title="How the cost per cell drops"
            hint="From one cell on the bench to a 12-cell board"
          >
            <CostChart />
          </Disclosure>
        </div>
      </Chapter>

      {/* 5 · Cost (slide 68) */}
      <Chapter
        kicker="Cost"
        title="Lab-grade ideas at a fraction of the price."
        lead="Not a replacement for lab equipment: a monitor cheap enough to sit next to every battery."
      >
        <PriceBars />
        <p className="mt-8 text-sm text-paper-subtle">
          LabX lithium-ion battery lab equipment price review; our paper, Table II (bench supplies
          excluded). Log scale.
        </p>
      </Chapter>

      {/* 6 · Competition (slide 69) */}
      <Chapter tone="alt" kicker="Competition" title="Why customers would choose us.">
        <ScrollReveal>
          <div className="overflow-x-auto rounded-2xl bg-paper-card ring-1 ring-paper-line">
            <table className="w-full min-w-[680px] border-collapse text-left text-base">
              <thead>
                <tr>
                  <th scope="col" className="px-5 py-4">
                    <span className="sr-only">Feature</span>
                  </th>
                  {COMPARISON_HEADS.map((h, i) => (
                    <th
                      key={h}
                      scope="col"
                      className={cn(
                        "px-5 py-4 text-sm font-medium",
                        i === 3 ? "bg-charcoal text-on-charcoal" : "text-paper-muted",
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((r) => (
                  <tr key={r.row} className="border-t border-paper-line">
                    <th scope="row" className="px-5 py-4 font-medium text-paper-ink">
                      {r.row}
                    </th>
                    {r.cols.map((v, i) => (
                      <td
                        key={i}
                        className={cn(
                          "px-5 py-4",
                          i === 3
                            ? "bg-charcoal font-semibold text-on-charcoal"
                            : "text-paper-muted",
                        )}
                      >
                        <MarkCell value={v} strong={i === 3} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>
        <p className="mt-8 text-sm text-paper-subtle">
          Our paper, Section II and Table I; LabX price review.
        </p>
      </Chapter>

      {/* 7 · One avoided outage (slide 70) */}
      <section className="relative isolate -mx-gutter overflow-hidden bg-charcoal px-gutter py-24 text-on-charcoal lg:py-36">
        <Image
          src="/images/v4/server-racks-hall.webp"
          alt=""
          fill
          sizes="100vw"
          className="-z-10 object-cover opacity-35"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-charcoal via-charcoal/85 to-charcoal/40"
        />
        <ScrollReveal className="mx-auto max-w-6xl">
          <p className="text-sm text-olive-mid">The business case</p>
          <h2 className="mt-3 max-w-3xl font-serif text-[clamp(2.25rem,1.5rem+3vw,4.25rem)] leading-[1.05] font-normal">
            One avoided outage pays for{" "}
            <span className="stat-display font-bold text-olive-mid">
              <AnimatedCounter to={1000} suffix="+" />
            </span>{" "}
            nodes.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-charcoal-muted">
            $100,000+ for one data-center outage ÷ $94 per node. Every UPS room, tower and storage
            plant already has the batteries. We give them a voice.
          </p>
          <p className="mt-8 text-sm text-on-charcoal-muted">
            Uptime Institute 2025 (54% of outages cost over $100,000); our paper, Table II.
          </p>
        </ScrollReveal>
      </section>

      {/* 8 · Roadmap stepper */}
      <Chapter
        kicker="Roadmap"
        title="From the bench to a factory, in five phases."
        lead="Today we are at the start: the bench station works and its three sensors are calibrated. No customers or revenue yet."
        className="border-t-0"
      >
        <RoadmapStepper />
        <div className="mt-10">
          <Disclosure title="Business model canvas" hint="Partners, costs, revenue and more">
            <dl className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {CANVAS.map((b) => (
                <div
                  key={b.title}
                  className={cn(
                    "border-t pt-4",
                    b.title === "Value proposition" ? "border-olive" : "border-paper-line-strong",
                  )}
                >
                  <dt
                    className={cn(
                      "text-base font-medium",
                      b.title === "Value proposition" ? "text-olive" : "text-paper-ink",
                    )}
                  >
                    {b.title}
                  </dt>
                  {b.items.map((it) => (
                    <dd key={it} className="mt-1.5 text-sm text-paper-muted">
                      {it}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </Disclosure>
        </div>
      </Chapter>
    </div>
  );
}

function MarkCell({ value, strong }: { value: Mark; strong?: boolean }) {
  if (value === true)
    return (
      <span className="inline-flex items-center gap-1.5">
        <Check
          aria-hidden
          className={cn("size-5", strong ? "text-olive-mid" : "text-olive")}
          strokeWidth={2.5}
        />
        <span className="sr-only">Yes</span>
      </span>
    );
  if (value === false)
    return (
      <span className="inline-flex items-center">
        <Minus aria-hidden className="size-5 text-paper-subtle" />
        <span className="sr-only">No</span>
      </span>
    );
  return <span className="num">{value}</span>;
}

/** Horizontal price bars on a log scale; ours is the tiny one. */
function PriceBars() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const max = Math.log10(100000);
  const min = Math.log10(10);
  const width = (v: number) => ((Math.log10(v) - min) / (max - min)) * 100;
  return (
    <ul ref={ref} className="flex flex-col gap-8">
      {PRICE_BARS.map((p, idx) => {
        const ours = p.high === 94;
        return (
          <li
            key={p.name}
            className="grid grid-cols-1 gap-3 md:grid-cols-[14rem_1fr] md:items-center"
          >
            <div>
              <p className="font-serif text-2xl text-paper-ink">{p.name}</p>
              <p className="text-sm text-paper-muted">{p.note}</p>
            </div>
            <div className="flex items-center gap-4">
              <motion.span
                className={cn("block h-10 rounded-r-lg", ours ? "bg-olive" : "bg-terracotta/70")}
                style={{ width: `${width(p.high) * 0.8}%`, transformOrigin: "left" }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={inView || reduce ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.9, delay: 0.12 * idx, ease: EASE }}
              />
              <span
                className={cn(
                  "stat-display shrink-0 text-3xl font-bold lg:text-4xl",
                  ours ? "text-olive" : "text-paper-ink",
                )}
              >
                {p.label}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function CostChart() {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-[280px] w-full min-w-0">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={COST_SCALING_DATA} margin={{ top: 28, right: 20, bottom: 12, left: 10 }}>
            <CartesianGrid stroke="var(--paper-line)" vertical={false} />
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: "var(--paper-ink)", fontSize: 12, fontWeight: 600 }}
              axisLine={{ stroke: "var(--paper-line-strong)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--paper-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={(v: number) => `${v.toLocaleString()}`}
            />
            <Tooltip
              cursor={{ fill: "rgb(20 20 20 / 0.04)" }}
              formatter={(val) => [`${Number(val).toLocaleString()} EGP per cell`, "Cost"]}
              contentStyle={{
                borderRadius: "14px",
                border: "1px solid var(--paper-line-strong)",
                backgroundColor: "var(--paper-card)",
                color: "var(--paper-ink)",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="perCellLe" radius={[12, 12, 0, 0]} maxBarSize={96}>
              {COST_SCALING_DATA.map((entry) => (
                <Cell
                  key={entry.id}
                  fill={entry.highlight ? "var(--olive)" : "var(--paper-subtle)"}
                />
              ))}
              <LabelList
                dataKey="perCellLe"
                position="top"
                formatter={(v: unknown) => `${Number(v).toLocaleString()} EGP`}
                style={{ fill: "var(--paper-ink)", fontSize: 12, fontWeight: 700 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {COST_SCALING_DATA.map((row) => (
          <li key={row.id} className="text-sm">
            <p className="font-medium text-paper-ink">
              {row.label} <span className="num text-paper-muted">({row.nodeBomLabel})</span>
            </p>
            <p className="mt-0.5 text-paper-muted">{row.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The five-phase plan: click a phase or use the arrows. */
function RoadmapStepper() {
  const [idx, setIdx] = useState(0);
  const phase = EGYPT_ROADMAP[idx] ?? EGYPT_ROADMAP[0];
  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Roadmap phase"
        className="grid grid-cols-2 gap-2 sm:grid-cols-5"
      >
        {EGYPT_ROADMAP.map((p, i) => {
          const selected = i === idx;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setIdx(i)}
              className={cn(
                "relative flex flex-col items-start gap-1 rounded-xl p-4 text-left transition-colors",
                selected
                  ? "text-on-charcoal"
                  : "bg-paper-card text-paper-ink ring-1 ring-paper-line hover:bg-paper-alt",
              )}
            >
              {selected && (
                <motion.span
                  layoutId="roadmap-indicator"
                  className="absolute inset-0 -z-0 rounded-xl bg-charcoal"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                />
              )}
              <span
                className={cn(
                  "relative text-sm font-medium",
                  selected ? "text-olive-mid" : "text-olive",
                )}
              >
                {p.phase}
              </span>
              <span className="relative line-clamp-2 text-sm leading-snug">{p.title}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={phase.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: EASE }}
          className="rounded-2xl bg-paper-card p-6 ring-1 ring-paper-line sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-paper-muted">{phase.stageLabel}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous phase"
                disabled={idx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="grid size-10 place-items-center rounded-full ring-1 ring-paper-line-strong transition-colors hover:bg-paper-alt disabled:opacity-35"
              >
                <ArrowLeft aria-hidden className="size-4" />
              </button>
              <span className="num text-sm text-paper-muted">
                {idx + 1} / {EGYPT_ROADMAP.length}
              </span>
              <button
                type="button"
                aria-label="Next phase"
                disabled={idx === EGYPT_ROADMAP.length - 1}
                onClick={() => setIdx((i) => Math.min(EGYPT_ROADMAP.length - 1, i + 1))}
                className="grid size-10 place-items-center rounded-full ring-1 ring-paper-line-strong transition-colors hover:bg-paper-alt disabled:opacity-35"
              >
                <ArrowRight aria-hidden className="size-4" />
              </button>
            </div>
          </div>
          <h3 className="mt-4 font-serif text-3xl font-normal text-paper-ink">{phase.title}</h3>
          <dl className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              { k: "Goal", v: phase.objective },
              { k: "What we build", v: phase.deliverable },
              { k: "Done when", v: phase.milestone },
            ].map((row) => (
              <div key={row.k} className="border-t border-paper-line-strong pt-4">
                <dt className="text-sm font-medium text-olive">{row.k}</dt>
                <dd className="mt-2 text-base leading-relaxed text-paper-ink">{row.v}</dd>
              </div>
            ))}
          </dl>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}
