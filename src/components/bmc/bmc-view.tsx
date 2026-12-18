"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "@/components/landing/scroll-motion";
import { Chapter } from "@/components/shared/chapter";
import { PageScrollProgress } from "@/components/shared/page-motion";

type BlockId =
  | "partners"
  | "activities"
  | "resources"
  | "value"
  | "relationships"
  | "channels"
  | "segments"
  | "costs"
  | "revenue";

interface Block {
  id: BlockId;
  title: string;
  question: string;
  items: string[];
  /** Grid placement on wide screens (10 columns, 3 rows). */
  area: string;
}

/** Slide 66 of the v4 deck, block for block. */
const BLOCKS: Block[] = [
  {
    id: "partners",
    title: "Key partners",
    question: "Who helps us?",
    items: [
      "Universities (calibration labs)",
      "UPS and battery suppliers",
      "Telecom operators",
      "Solar + storage developers",
      "Cloud provider (Appwrite)",
    ],
    area: "xl:col-span-2 xl:row-span-2",
  },
  {
    id: "activities",
    title: "Key activities",
    question: "What do we do?",
    items: ["Build and calibrate nodes", "Update models", "Run field pilots"],
    area: "xl:col-span-2",
  },
  {
    id: "value",
    title: "Value proposition",
    question: "Why do customers pay?",
    items: [
      "Know remaining life before failure",
      "Know exactly which part failed",
      "$94 per node, works offline",
      "Honest, verified accuracy",
    ],
    area: "xl:col-span-2 xl:row-span-2",
  },
  {
    id: "relationships",
    title: "Relationships",
    question: "How do we keep them?",
    items: ["Pilot programs", "Dashboard alerts", "Technical support"],
    area: "xl:col-span-2",
  },
  {
    id: "segments",
    title: "Customer segments",
    question: "Who pays?",
    items: [
      "Data centers & hospitals",
      "Telecom towers",
      "Solar + storage plants",
      "Factories with AGVs",
      "E-mobility fleets",
    ],
    area: "xl:col-span-2 xl:row-span-2",
  },
  {
    id: "resources",
    title: "Key resources",
    question: "What do we own?",
    items: ["Calibrated node design", "TREND-W + Fault-ID software", "11-dataset validation"],
    area: "xl:col-span-2",
  },
  {
    id: "channels",
    title: "Channels",
    question: "How do we reach them?",
    items: ["Direct B2B sales", "UPS / storage integrators", "Exhibitions and live demo"],
    area: "xl:col-span-2",
  },
  {
    id: "costs",
    title: "Cost structure",
    question: "What do we spend on?",
    items: ["Sensors, Pi → custom PCB", "Cloud hosting", "R&D, calibration, certification"],
    area: "xl:col-span-5",
  },
  {
    id: "revenue",
    title: "Revenue streams",
    question: "How do we earn?",
    items: [
      "Node and pack sales",
      "Monthly dashboard subscription",
      "Installation and calibration service",
    ],
    area: "xl:col-span-5",
  },
];

/** Blocks that belong together, so hovering one shows its side of the canvas. */
const SIDE: Record<BlockId, "build" | "value" | "market" | "money"> = {
  partners: "build",
  activities: "build",
  resources: "build",
  value: "value",
  relationships: "market",
  channels: "market",
  segments: "market",
  costs: "money",
  revenue: "money",
};

const SIDES = [
  { id: "build", label: "How we build it", blocks: "Partners, activities, resources" },
  { id: "value", label: "What we promise", blocks: "Value proposition" },
  { id: "market", label: "Who we sell to", blocks: "Customers, channels, relationships" },
  { id: "money", label: "How the money works", blocks: "Costs and revenue" },
] as const;

export function BmcView() {
  const reduce = useReducedMotion();
  const [side, setSide] = useState<(typeof SIDES)[number]["id"] | null>(null);

  return (
    <div className="flex flex-col">
      <PageScrollProgress />

      <Chapter
        kicker="Business model canvas"
        title="How the business works, on one page."
        lead="Nine questions every business has to answer. The left side is how we build it, the right side is who pays, and the middle is why."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <div
          role="group"
          aria-label="Highlight one side of the canvas"
          className="mb-8 flex flex-wrap gap-2"
        >
          {SIDES.map((s) => {
            const active = side === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSide(active ? null : s.id)}
                className={cn(
                  "rounded-pill px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-charcoal text-on-charcoal"
                    : "text-paper-ink ring-1 ring-paper-line-strong hover:bg-paper-alt",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-10 xl:grid-rows-[auto_auto_auto]">
          {BLOCKS.map((b, idx) => {
            const isValue = b.id === "value";
            const dimmed = side !== null && SIDE[b.id] !== side;
            return (
              <motion.li
                key={b.id}
                className={cn(
                  b.area,
                  isValue && "sm:col-span-2 xl:col-span-2",
                  (b.id === "costs" || b.id === "revenue") && "sm:col-span-1",
                )}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: dimmed ? 0.35 : 1, y: 0 }}
                animate={{ opacity: dimmed ? 0.35 : 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: reduce ? 0 : 0.05 * idx }}
              >
                <article
                  className={cn(
                    "flex h-full flex-col rounded-2xl p-6",
                    isValue
                      ? "bg-charcoal text-on-charcoal"
                      : "bg-paper-card text-paper-ink ring-1 ring-paper-line",
                  )}
                >
                  <p className={cn("text-sm", isValue ? "text-olive-mid" : "text-paper-muted")}>
                    {b.question}
                  </p>
                  <h2
                    className={cn("mt-1 font-serif font-normal", isValue ? "text-3xl" : "text-2xl")}
                  >
                    {b.title}
                  </h2>
                  <ul
                    className={cn(
                      "mt-5 flex flex-col gap-3 border-t pt-5",
                      isValue ? "border-white/10" : "border-paper-line",
                    )}
                  >
                    {b.items.map((it) => (
                      <li
                        key={it}
                        className={cn(
                          "flex gap-3 text-base leading-snug",
                          isValue ? "text-on-charcoal" : "text-paper-ink",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "mt-2 size-1.5 shrink-0 rounded-full",
                            isValue ? "bg-olive-mid" : "bg-olive",
                          )}
                        />
                        {it}
                      </li>
                    ))}
                  </ul>
                </article>
              </motion.li>
            );
          })}
        </ul>
        <p className="mt-8 text-sm text-paper-subtle">
          From our ISEF presentation (v4), slide 66. Proposed model: no customers or revenue yet.
        </p>
      </Chapter>

      <Chapter
        tone="alt"
        kicker="In one line"
        title="Hardware gets them in. The subscription keeps them."
      >
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {[
            { v: "$94", l: "per node today, under $30 on our own board" },
            { v: "$2", l: "per cell per month for the dashboard (≈ 100 EGP)" },
            { v: "1,000+", l: "nodes paid for by one avoided data-center outage" },
          ].map((s, i) => (
            <ScrollReveal key={s.v} delay={0.08 * i}>
              <div className="border-t border-paper-line-strong pt-5">
                <p className="stat-display text-6xl leading-none font-bold text-olive">{s.v}</p>
                <p className="mt-3 text-base text-paper-muted">{s.l}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
        <Link
          href="/business-model"
          className="mt-12 inline-flex items-center gap-2 rounded-pill bg-charcoal px-5 py-3 text-sm font-semibold text-on-charcoal transition-transform hover:scale-[1.02]"
        >
          See the market, prices and roadmap <ArrowRight aria-hidden className="size-4" />
        </Link>
      </Chapter>
    </div>
  );
}
