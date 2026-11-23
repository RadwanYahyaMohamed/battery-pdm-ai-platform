"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  Cloud,
  Cpu,
  Hourglass,
  Radio,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { WORKFLOW_STAGES, type WorkflowStageId } from "@/data/project";
import { IMAGES } from "@/lib/images";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const STAGE_ICONS: Record<WorkflowStageId, typeof Cpu> = {
  station: BatteryCharging,
  sensing: Radio,
  edge: Cpu,
  cloud: Cloud,
};

export function WorkflowDiagram() {
  const [selectedId, setSelectedId] = useState<WorkflowStageId>("edge");
  const activeStage = WORKFLOW_STAGES.find((s) => s.id === selectedId) ?? WORKFLOW_STAGES[0];
  const activeImage = IMAGES[activeStage.imageKey];

  return (
    <section
      id="architecture"
      aria-labelledby="architecture-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="architecture-title"
          kicker="Interactive System Architecture"
          title="From calibrated cell telemetry to isolated Edge AI."
          lead="Select any stage along the hardware-to-cloud pipeline to inspect its visual preview, wiring pins, safety interlocks, and verification status."
        />
      </Reveal>

      <Reveal delay={0.05}>
        <div className="mt-8 rounded-shell bg-ink p-5 text-on-ink shadow-2 sm:p-8">
          {/* Top live telemetry pipeline schematic */}
          <div className="relative">
            {/* Desktop horizontal animated SVG telemetry bus */}
            <svg
              aria-hidden
              viewBox="0 0 1200 44"
              preserveAspectRatio="none"
              className="pointer-events-none mb-2 hidden h-10 w-full lg:block"
            >
              <defs>
                <linearGradient id="bus-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#b8b0f5" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#d9f26b" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#7c7cf0" stopOpacity="0.45" />
                </linearGradient>
                <filter id="pulse-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <line
                x1="130"
                y1="22"
                x2="1070"
                y2="22"
                stroke="url(#bus-grad)"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
              {[150, 450, 750, 1050].map((cx, i) => {
                const isSelected = WORKFLOW_STAGES[i].id === selectedId;
                return (
                  <g key={cx}>
                    {isSelected && <circle cx={cx} cy={22} r="13" fill="#d9f26b" opacity="0.22" />}
                    <circle
                      cx={cx}
                      cy={22}
                      r={isSelected ? "6.5" : "4.5"}
                      fill={isSelected ? "#d9f26b" : "#9b9b96"}
                    />
                  </g>
                );
              })}
              <circle
                r="5"
                cy="22"
                fill="#d9f26b"
                filter="url(#pulse-glow)"
                className="motion-reduce:hidden"
              >
                <animate
                  attributeName="cx"
                  values="150;450;750;1050"
                  dur="3.6s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;1;0"
                  dur="3.6s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle
                r="4"
                cy="22"
                fill="#b8b0f5"
                filter="url(#pulse-glow)"
                className="motion-reduce:hidden"
              >
                <animate
                  attributeName="cx"
                  values="150;450;750;1050"
                  dur="3.6s"
                  begin="1.8s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;1;0"
                  dur="3.6s"
                  begin="1.8s"
                  repeatCount="indefinite"
                />
              </circle>
            </svg>

            {/* 4 interactive stage cards with compact visual thumbnails */}
            <div
              role="tablist"
              aria-label="End-to-end architecture stages"
              className="grid grid-cols-1 gap-3 lg:grid-cols-4 lg:gap-4"
            >
              {WORKFLOW_STAGES.map((stage, idx) => {
                const Icon = STAGE_ICONS[stage.id];
                const thumb = IMAGES[stage.imageKey];
                const active = stage.id === selectedId;
                return (
                  <div key={stage.id} className="relative flex flex-col">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`stage-panel-${stage.id}`}
                      onClick={() => setSelectedId(stage.id)}
                      onMouseEnter={() => setSelectedId(stage.id)}
                      className={cn(
                        "group relative flex h-full w-full flex-col overflow-hidden rounded-card border text-left transition-all duration-200",
                        active
                          ? "border-lime bg-ink-card shadow-2 ring-1 ring-lime/40"
                          : "border-on-ink/10 bg-ink-muted/55 hover:border-on-ink/25 hover:bg-ink-muted",
                      )}
                    >
                      {/* Stage visual header */}
                      <div className="relative aspect-[16/8] w-full overflow-hidden bg-ink">
                        <Image
                          src={thumb.src}
                          alt={thumb.alt}
                          fill
                          sizes="(min-width: 1024px) 22vw, 100vw"
                          className="object-cover opacity-80 transition-transform duration-500 ease-out-soft group-hover:scale-[1.04] motion-reduce:transform-none"
                        />
                        <div
                          aria-hidden
                          className="absolute inset-0 bg-gradient-to-t from-ink-card via-ink/30 to-transparent"
                        />
                        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                          <span
                            className={cn(
                              "grid size-8 place-items-center rounded-full backdrop-blur-md transition-colors",
                              active
                                ? "bg-lime text-on-lime"
                                : "bg-ink/70 text-on-ink group-hover:bg-ink/90",
                            )}
                          >
                            <Icon aria-hidden className="size-4" strokeWidth={1.75} />
                          </span>
                          <span
                            className={cn(
                              "num rounded-pill px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md",
                              active ? "bg-lime text-on-lime" : "bg-ink/70 text-on-ink",
                            )}
                          >
                            Stage {stage.step}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="text-sm font-bold tracking-tight text-on-ink sm:text-base">
                          {stage.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-on-ink-muted">
                          {stage.summary}
                        </p>

                        {stage.id === "edge" && (
                          <div className="mt-3 grid grid-cols-2 gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-control bg-ink px-2 py-1 text-[11px] font-medium text-lavender">
                              <ShieldAlert aria-hidden className="size-3 shrink-0" /> Track 1
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-control bg-ink px-2 py-1 text-[11px] font-medium text-lime">
                              <Hourglass aria-hidden className="size-3 shrink-0" /> Track 2
                            </span>
                          </div>
                        )}

                        <div className="mt-auto pt-3">
                          <EvidenceBadge
                            kind={stage.status}
                            label={stage.statusLabel}
                            tone="dark"
                            className="text-[10px]"
                          />
                        </div>
                      </div>
                    </button>

                    {idx < WORKFLOW_STAGES.length - 1 && (
                      <div
                        aria-hidden
                        className="relative mx-auto my-1 flex h-6 items-center justify-center lg:hidden"
                      >
                        <div className="h-full w-px border-l-2 border-dashed border-lime/40" />
                        <span className="absolute top-0 left-1/2 size-2 -translate-x-1/2 animate-[flow-y_2s_ease-in-out_infinite] rounded-full bg-lime motion-reduce:hidden" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Technical Detail Drawer (Visual Preview + Crisp Specs) */}
          <div className="mt-5 overflow-hidden rounded-card border border-on-ink/10 bg-ink-card">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                id={`stage-panel-${activeStage.id}`}
                role="tabpanel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12"
              >
                {/* Visual Preview Card */}
                <div className="flex flex-col gap-3 lg:col-span-4">
                  <figure className="group relative aspect-[4/3] overflow-hidden rounded-inner border border-on-ink/10 bg-ink">
                    <Image
                      src={activeImage.src}
                      alt={activeImage.alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent"
                    />
                    <figcaption className="absolute right-3 bottom-3 left-3 text-xs font-medium text-on-ink">
                      {activeStage.imageCaption}
                    </figcaption>
                  </figure>

                  <div className="rounded-inner bg-ink p-3.5">
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-on-ink-muted">
                      <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                      <span>{activeStage.safetyOrNote}</span>
                    </p>
                    <Link
                      href={activeStage.href}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-lime underline-offset-4 hover:underline"
                    >
                      {activeStage.hrefLabel}
                      <ArrowRight aria-hidden className="size-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Structured Specs & Key Points */}
                <div className="flex flex-col justify-between gap-4 lg:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="num rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
                        Stage {activeStage.step}
                      </span>
                      <EvidenceBadge
                        kind={activeStage.status}
                        label={activeStage.statusLabel}
                        tone="dark"
                      />
                    </div>
                    <h4 className="mt-2.5 text-xl font-bold tracking-tight text-on-ink sm:text-2xl">
                      {activeStage.title}
                    </h4>

                    <dl className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {activeStage.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="rounded-inner border border-on-ink/8 bg-ink-muted/65 p-3.5"
                        >
                          <dt className="text-[11px] font-medium text-on-ink-muted">
                            {spec.label}
                          </dt>
                          <dd className="num mt-1 text-xs leading-snug font-semibold text-on-ink sm:text-sm">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <ul className="grid grid-cols-1 gap-2 text-xs text-on-ink/85 sm:grid-cols-3">
                    {activeStage.details.map((d) => (
                      <li
                        key={d}
                        className="flex items-start gap-2 rounded-inner bg-ink/70 p-3 leading-relaxed"
                      >
                        <Activity
                          aria-hidden
                          className="mt-0.5 size-3.5 shrink-0 text-lime"
                          strokeWidth={2}
                        />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
