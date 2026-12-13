"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  Compass,
  Gem,
  Handshake,
  Info,
  Layers,
  Server,
  Target,
} from "lucide-react";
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
import {
  COST_SCALING_DATA,
  COST_SCALING_KPIS,
  EGYPT_ROADMAP,
  MARKET_OVERVIEW_CARDS,
  PROPOSED_NOTE,
  STAGES,
  type MarketOverviewCard,
} from "@/data/business-model";
import { IMAGES, type SiteImage } from "@/lib/images";
import { cn } from "@/lib/utils";

type ViewTab = "roadmap" | "economics" | "market";

const TABS: { id: ViewTab; label: string; icon: typeof Compass }[] = [
  { id: "roadmap", label: "5-Phase Egypt Roadmap", icon: Compass },
  { id: "economics", label: "Cost Scaling & Unit Economics", icon: BarChart3 },
  { id: "market", label: "Market & Value Overview", icon: Layers },
];

const MARKET_ICONS: Record<MarketOverviewCard["key"], typeof Target> = {
  beachhead: Building2,
  value: Gem,
  deployment: Server,
  partners: Handshake,
};

const TARGET_SECTORS: { image: SiteImage; stage: string; title: string; caption: string }[] = [
  {
    image: IMAGES.curatedUpsPdu,
    stage: "Beachhead",
    title: "UPS & Critical Backup",
    caption: "Retrofit health tracking for industrial backup strings.",
  },
  {
    image: IMAGES.curatedTesvoltBess,
    stage: "Egypt BESS",
    title: "Abydos & Benban Storage",
    caption: "Arid-climate thermal & degradation monitoring.",
  },
  {
    image: IMAGES.curatedAgvFleet,
    stage: "Fleets",
    title: "Warehouse AGVs",
    caption: "Condition-based pack swaps without surprise downtime.",
  },
  {
    image: IMAGES.curatedDatacenterAisle,
    stage: "Enterprise",
    title: "New Capital Data Centers",
    caption: "Air-gapped on-site edge diagnostics.",
  },
];

export function BusinessModelView() {
  const [activeTab, setActiveTab] = useState<ViewTab>("roadmap");
  const [phaseIdx, setPhaseIdx] = useState(0);

  const activePhase = EGYPT_ROADMAP[phaseIdx] ?? EGYPT_ROADMAP[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Top Visual Hero + Clean 3-Stage Progress Bar */}
      <section
        aria-labelledby="bmc-hero"
        className="relative isolate overflow-hidden rounded-shell bg-ink text-on-ink shadow-2"
      >
        <Image
          src={IMAGES.curatedDesertBess.src}
          alt={IMAGES.curatedDesertBess.alt}
          fill
          priority
          quality={85}
          sizes="(min-width: 1280px) 80vw, 100vw"
          className="-z-10 object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/88 to-ink/40"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_100%,rgb(217_242_107/0.16),transparent_48%)]"
        />

        <div className="flex flex-col gap-8 p-6 sm:p-10 lg:p-12">
          <div className="max-w-2xl">
            <h2
              id="bmc-hero"
              className="text-[clamp(2rem,1.25rem+2.6vw,3.4rem)] leading-[1.08] font-medium text-balance"
            >
              From calibrated bench rig to <span className="text-lime italic">arid-climate</span>{" "}
              industrial pilots.
            </h2>
            <p className="mt-3 max-w-prose text-sm text-on-ink/80 sm:text-base">
              Turning a 4,678 L.E. Raspberry Pi 5 prototype into a vendor-agnostic retrofit service
              for UPS rooms, solar BESS, and data centers.
            </p>
          </div>

          {/* Clean 3-Stage Progress Bar */}
          <ol
            aria-label="Commercialization stages"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {STAGES.map((s, i) => (
              <li
                key={s.code}
                className={cn(
                  "flex items-center gap-3.5 rounded-card p-4 backdrop-blur-md",
                  s.current
                    ? "bg-lime text-on-lime shadow-1"
                    : "border border-on-ink/12 bg-ink-muted/80 text-on-ink",
                )}
              >
                <span
                  className={cn(
                    "num grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold",
                    s.current ? "bg-ink text-on-ink" : "bg-on-ink/12 text-on-ink",
                  )}
                >
                  {s.code}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-sm font-semibold">{s.title}</span>
                    <span
                      className={cn(
                        "rounded-pill px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                        s.current ? "bg-ink/15 text-on-lime" : "bg-on-ink/10 text-on-ink-muted",
                      )}
                    >
                      {s.current ? "Active" : i === 1 ? "Next" : "Scale"}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "mt-1 text-xs leading-snug",
                      s.current ? "text-on-lime/80" : "text-on-ink-muted",
                    )}
                  >
                    {s.caption}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {/* Single-line status note */}
          <p className="flex items-center gap-2 border-t border-on-ink/12 pt-4 text-xs text-on-ink/80">
            <Info aria-hidden className="size-3.5 shrink-0 text-lime" />
            <span>{PROPOSED_NOTE}</span>
          </p>
        </div>
      </section>

      {/* Interactive 3-Tab Switcher (one calm focused view at a time) */}
      <section aria-label="Commercialization details" className="flex flex-col gap-5">
        <div
          role="tablist"
          aria-label="Business model views"
          className="grid grid-cols-1 gap-2 rounded-card border border-line-strong bg-surface p-2 shadow-1 sm:grid-cols-3"
        >
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`bmc-panel-${t.id}`}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-2 rounded-inner px-3 py-2.5 text-center text-xs leading-snug font-semibold transition-all sm:text-sm",
                  active
                    ? "bg-ink text-on-ink shadow-1"
                    : "text-fg-muted hover:bg-surface-muted hover:text-fg",
                )}
              >
                <Icon aria-hidden className={cn("size-4 shrink-0", active && "text-lime")} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {/* TAB 1: 5-Phase Egypt Roadmap Interactive Stepper */}
          {activeTab === "roadmap" && (
            <motion.div
              key="roadmap"
              id="bmc-panel-roadmap"
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-5 rounded-shell bg-surface p-6 shadow-1 sm:p-8"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                    Interactive Stepper · Phase I to Phase V
                  </p>
                  <h2 className="mt-1 text-2xl font-medium sm:text-3xl">
                    Egypt Industrial Deployment Roadmap
                  </h2>
                </div>
                <div className="flex items-center gap-2 pt-2 sm:pt-0">
                  <button
                    type="button"
                    aria-label="Previous phase"
                    disabled={phaseIdx === 0}
                    onClick={() => setPhaseIdx((i) => Math.max(0, i - 1))}
                    className="grid size-10 place-items-center rounded-full border border-line-strong bg-surface text-fg transition-colors hover:bg-surface-muted disabled:opacity-35"
                  >
                    <ArrowLeft aria-hidden className="size-4" />
                  </button>
                  <span className="num text-xs font-semibold text-fg-muted">
                    {phaseIdx + 1} / {EGYPT_ROADMAP.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next phase"
                    disabled={phaseIdx === EGYPT_ROADMAP.length - 1}
                    onClick={() => setPhaseIdx((i) => Math.min(EGYPT_ROADMAP.length - 1, i + 1))}
                    className="grid size-10 place-items-center rounded-full border border-line-strong bg-surface text-fg transition-colors hover:bg-surface-muted disabled:opacity-35"
                  >
                    <ArrowRight aria-hidden className="size-4" />
                  </button>
                </div>
              </div>

              {/* Horizontal Phase Selector Pills */}
              <div
                role="tablist"
                aria-label="Select roadmap phase"
                className="grid grid-cols-2 gap-2 sm:grid-cols-5"
              >
                {EGYPT_ROADMAP.map((p, idx) => {
                  const selected = idx === phaseIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setPhaseIdx(idx)}
                      className={cn(
                        "flex flex-col items-start gap-1 rounded-inner border p-3.5 text-left transition-all",
                        selected
                          ? "border-ink bg-ink text-on-ink shadow-1"
                          : "border-line bg-surface-muted/60 text-fg hover:bg-surface-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "num text-[11px] font-bold",
                          selected ? "text-lime" : "text-fg-muted",
                        )}
                      >
                        {p.step} · {p.phase}
                      </span>
                      <span className="line-clamp-2 text-xs leading-snug font-semibold">
                        {p.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Single Focused Phase Card (max 3 short lines) */}
              <AnimatePresence mode="wait">
                <motion.article
                  key={activePhase.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-card bg-ink-card p-6 text-on-ink shadow-2 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="num rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
                      {activePhase.phase}
                    </span>
                    <span className="text-xs font-medium text-on-ink-muted">
                      {activePhase.stageLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-semibold sm:text-2xl">{activePhase.title}</h3>

                  <dl className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-inner bg-ink-muted/80 p-4">
                      <dt className="text-[11px] font-semibold tracking-wide text-on-ink-muted uppercase">
                        Objective
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-on-ink">
                        {activePhase.objective}
                      </dd>
                    </div>
                    <div className="rounded-inner bg-ink-muted/80 p-4">
                      <dt className="text-[11px] font-semibold tracking-wide text-on-ink-muted uppercase">
                        Hardware / Algorithm Deliverable
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-on-ink">
                        {activePhase.deliverable}
                      </dd>
                    </div>
                    <div className="rounded-inner border border-lime/25 bg-ink p-4">
                      <dt className="text-[11px] font-semibold tracking-wide text-lime uppercase">
                        Target Milestone
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed font-medium text-on-ink">
                        {activePhase.milestone}
                      </dd>
                    </div>
                  </dl>
                </motion.article>
              </AnimatePresence>
            </motion.div>
          )}

          {/* TAB 2: Cost Scaling & Unit Economics (Visual Chart + 3 KPI Cards) */}
          {activeTab === "economics" && (
            <motion.div
              key="economics"
              id="bmc-panel-economics"
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-5 rounded-shell bg-surface p-6 shadow-1 sm:p-8"
            >
              <div>
                <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                  Hardware Scaling Economics
                </p>
                <h2 className="mt-1 text-2xl font-medium sm:text-3xl">
                  Per-Cell Cost Drops 97.3% From 1S Bench to 12S Custom PCB
                </h2>
              </div>

              {/* 3 Crisp KPI Cards */}
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {COST_SCALING_KPIS.map((kpi) => (
                  <div
                    key={kpi.label}
                    className={cn(
                      "rounded-card p-5",
                      kpi.accent === "lime" && "bg-lime text-on-lime shadow-1",
                      kpi.accent === "dark" && "bg-ink-card text-on-ink shadow-2",
                      kpi.accent === "surface" && "border border-line bg-surface-muted/75 text-fg",
                    )}
                  >
                    <dt
                      className={cn(
                        "text-xs font-semibold",
                        kpi.accent === "lime" && "text-on-lime/75",
                        kpi.accent === "dark" && "text-on-ink-muted",
                        kpi.accent === "surface" && "text-fg-muted",
                      )}
                    >
                      {kpi.label}
                    </dt>
                    <dd
                      className={cn(
                        "num mt-2 text-2xl font-bold sm:text-3xl",
                        kpi.accent === "dark" && "text-lime",
                      )}
                    >
                      {kpi.value}
                    </dd>
                    <dd
                      className={cn(
                        "mt-1 text-xs",
                        kpi.accent === "lime" && "text-on-lime/80",
                        kpi.accent === "dark" && "text-on-ink-muted",
                        kpi.accent === "surface" && "text-fg-muted",
                      )}
                    >
                      {kpi.sub}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Visual Per-Cell Cost Scaling Bar Chart */}
              <div className="rounded-card border border-line bg-surface-muted/45 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-fg">
                    Hardware Cost per Monitored Cell (L.E./cell)
                  </p>
                  <span className="num text-xs text-fg-muted">4,678 → 333 → 125 L.E./cell</span>
                </div>

                <div className="h-[290px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height={290}>
                    <BarChart
                      data={COST_SCALING_DATA}
                      margin={{ top: 28, right: 20, bottom: 12, left: 10 }}
                    >
                      <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                      <XAxis
                        dataKey="shortLabel"
                        tick={{ fill: "var(--fg)", fontSize: 12, fontWeight: 600 }}
                        axisLine={{ stroke: "var(--line-strong)" }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={56}
                        tickFormatter={(v: number) => `${v.toLocaleString()}`}
                      />
                      <Tooltip
                        cursor={{ fill: "rgb(20 20 20 / 0.04)" }}
                        formatter={(val) => [`${Number(val).toLocaleString()} L.E./cell`, "Cost"]}
                        contentStyle={{
                          borderRadius: "14px",
                          border: "1px solid var(--line-strong)",
                          backgroundColor: "var(--surface)",
                          color: "var(--fg)",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="perCellLe" radius={[12, 12, 0, 0]} maxBarSize={96}>
                        {COST_SCALING_DATA.map((entry) => (
                          <Cell
                            key={entry.id}
                            fill={
                              entry.highlight
                                ? "var(--ok)"
                                : entry.id === "rpi5-12s"
                                  ? "var(--indigo)"
                                  : "var(--ink)"
                            }
                          />
                        ))}
                        <LabelList
                          dataKey="perCellLe"
                          position="top"
                          formatter={(v: unknown) => `${Number(v).toLocaleString()} L.E.`}
                          style={{
                            fill: "var(--fg)",
                            fontSize: 12,
                            fontWeight: 700,
                            fontFamily: "var(--font-mono)",
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-3">
                  {COST_SCALING_DATA.map((row) => (
                    <div key={row.id} className="text-xs">
                      <p className="font-semibold text-fg">
                        {row.label} <span className="num text-fg-muted">({row.nodeBomLabel})</span>
                      </p>
                      <p className="mt-0.5 text-fg-muted">{row.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: Market & Value Overview (4 Minimal Airy Cards, max 2 short lines each) */}
          {activeTab === "market" && (
            <motion.div
              key="market"
              id="bmc-panel-market"
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-5 rounded-shell bg-surface p-6 shadow-1 sm:p-8"
            >
              <div>
                <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
                  Commercialization Essentials
                </p>
                <h2 className="mt-1 text-2xl font-medium sm:text-3xl">
                  Market &amp; Value Overview
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {MARKET_OVERVIEW_CARDS.map((card, idx) => {
                  const Icon = MARKET_ICONS[card.key];
                  const isFeatured = idx === 1;
                  return (
                    <article
                      key={card.key}
                      className={cn(
                        "flex flex-col gap-4 rounded-card p-6",
                        isFeatured
                          ? "bg-ink-card text-on-ink shadow-2"
                          : "border border-line bg-surface-muted/55 text-fg",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className={cn(
                            "grid size-10 shrink-0 place-items-center rounded-full",
                            isFeatured ? "bg-lime text-on-lime" : "bg-surface text-fg shadow-1",
                          )}
                        >
                          <Icon className="size-5" strokeWidth={1.6} />
                        </span>
                        <h3 className="text-lg font-semibold">{card.title}</h3>
                      </div>

                      <div className="flex flex-col gap-2 text-sm leading-relaxed">
                        <p className={isFeatured ? "text-on-ink" : "text-fg"}>{card.line1}</p>
                        <p className={isFeatured ? "text-on-ink-muted" : "text-fg-muted"}>
                          {card.line2}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Visual Target Sectors Strip */}
      <section aria-labelledby="bmc-sectors" className="flex flex-col gap-4 pt-1">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="bmc-sectors" className="text-2xl font-medium sm:text-3xl">
              Target Deployment Environments
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Representative sectors for Stage S2–S3 pilots.
            </p>
          </div>
          <Link
            href="/models"
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-pill bg-fg px-5 text-sm font-semibold text-surface transition-transform hover:scale-[1.02] sm:self-auto"
          >
            Inspect Held-Out Models <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {TARGET_SECTORS.map((sector) => (
            <li key={sector.title}>
              <figure className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-card bg-ink text-on-ink shadow-1 sm:aspect-[4/4]">
                <Image
                  src={sector.image.src}
                  alt={sector.image.alt}
                  fill
                  sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04] motion-reduce:transform-none"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-transparent"
                />
                <figcaption className="relative p-4">
                  <span className="inline-flex rounded-pill bg-lime px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-on-lime uppercase">
                    {sector.stage}
                  </span>
                  <p className="mt-2 text-base font-semibold">{sector.title}</p>
                  <p className="mt-0.5 text-xs text-on-ink/80">{sector.caption}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
