"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageReveal, ScrollReveal } from "@/components/landing/scroll-motion";
import { PageScrollProgress } from "@/components/shared/page-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

interface Block {
  id: string;
  title: string;
  question: string;
  stat: string;
  statLabel: string;
  items: string[];
  image: { src: string; alt: string; contain?: boolean };
}

/**
 * The nine blocks of the business model canvas (deck v4, slide 66),
 * in the order a canvas is usually told: customers first, money last.
 */
const BLOCKS: Block[] = [
  {
    id: "customers",
    title: "Customer segments",
    question: "Who pays?",
    stat: "$100,000+",
    statLabel: "what one data-center outage can cost",
    items: [
      "Data centers & hospitals",
      "Telecom towers",
      "Solar + storage plants",
      "Factories with AGVs",
      "E-mobility fleets",
    ],
    image: {
      src: "/images/curated/datacenter-white-aisle.webp",
      alt: "A bright data-center aisle lined with server and backup power cabinets",
    },
  },
  {
    id: "value",
    title: "Value proposition",
    question: "Why do they pay?",
    stat: "$94",
    statLabel: "per node, and it works offline",
    items: [
      "Know remaining life before failure",
      "Know exactly which part failed",
      "$94 per node, works offline",
      "Honest, verified accuracy",
    ],
    image: {
      src: "/images/v4/station-angle.webp",
      alt: "Our test station with the Raspberry Pi 5 and the 18650 cell holder",
    },
  },
  {
    id: "channels",
    title: "Channels",
    question: "How do we reach them?",
    stat: "Live demo",
    statLabel: "the station itself is the sales pitch",
    items: ["Direct B2B sales", "UPS / storage integrators", "Exhibitions and live demo"],
    image: {
      src: "/images/v4/bench-station-color.webp",
      alt: "Our bench station set up for a demonstration",
    },
  },
  {
    id: "relationships",
    title: "Customer relationships",
    question: "How do we keep them?",
    stat: "3 months",
    statLabel: "free dashboard in every pilot",
    items: ["Pilot programs", "Dashboard alerts", "Technical support"],
    image: {
      src: "/images/v4/telecom-tower.webp",
      alt: "A telecom tower with its battery backup cabinet",
    },
  },
  {
    id: "revenue",
    title: "Revenue streams",
    question: "How do we earn?",
    stat: "$2",
    statLabel: "per cell per month for the dashboard (≈ 100 EGP)",
    items: [
      "Node and pack sales",
      "Monthly dashboard subscription",
      "Installation and calibration service",
    ],
    image: {
      src: "/images/v4/raspberry-pi-5-render.webp",
      alt: "Raspberry Pi 5 board",
      contain: true,
    },
  },
  {
    id: "resources",
    title: "Key resources",
    question: "What do we own?",
    stat: "11",
    statLabel: "public datasets behind every model",
    items: ["Calibrated node design", "TREND-W + Fault-ID software", "11-dataset validation"],
    image: {
      src: "/images/v4/station-cad-3d.webp",
      alt: "3D design of our monitoring station",
      contain: true,
    },
  },
  {
    id: "activities",
    title: "Key activities",
    question: "What do we do every day?",
    stat: "−89.3%",
    statLabel: "voltage error after our calibration",
    items: ["Build and calibrate nodes", "Update models", "Run field pilots"],
    image: {
      src: "/images/lab/ds18b20-1.webp",
      alt: "Calibrating the DS18B20 temperature sensor in the lab",
    },
  },
  {
    id: "partners",
    title: "Key partners",
    question: "Who helps us?",
    stat: "5",
    statLabel: "kinds of partners, from labs to the cloud",
    items: [
      "Universities (calibration labs)",
      "UPS and battery suppliers",
      "Telecom operators",
      "Solar + storage developers",
      "Cloud provider (Appwrite)",
    ],
    image: {
      src: "/images/curated/ups-pdu-rack.webp",
      alt: "UPS and power distribution racks in a server room",
    },
  },
  {
    id: "costs",
    title: "Cost structure",
    question: "What do we spend on?",
    stat: "$94 → < $30",
    statLabel: "per node once we move to our own board",
    items: ["Sensors, Pi → custom PCB", "Cloud hosting", "R&D, calibration, certification"],
    image: {
      src: "/images/v4/station-top.webp",
      alt: "Our station from above: power supply, breadboard, sensors, Pi and cell holder",
    },
  },
];

export function BmcView() {
  return (
    <div className="flex flex-col">
      <PageScrollProgress />
      <CanvasIndex />
      {BLOCKS.map((b, i) => (
        <BlockSection key={b.id} block={b} index={i} />
      ))}
      <Closing />
    </div>
  );
}

/** The whole canvas as nine small tiles; each one jumps to its full-screen section. */
function CanvasIndex() {
  return (
    <section className="flex min-h-[70vh] items-center py-20 lg:py-28">
      <div className="w-full">
        <ScrollReveal>
          <p className="text-xs font-medium tracking-widest text-terracotta uppercase">
            Business model canvas
          </p>
          <h2 className="mt-5 max-w-3xl font-serif text-[clamp(2.5rem,1.5rem+3.5vw,4.75rem)] leading-[1.05] font-normal text-balance text-paper-ink">
            Nine questions. One business.
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper-muted">
            Scroll through each block, or jump straight to one. A proposed model: no customers or
            revenue yet.
          </p>
        </ScrollReveal>
        <ol className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
          {BLOCKS.map((b, i) => (
            <ScrollReveal key={b.id} as="li" delay={0.04 * i}>
              <a
                href={`#${b.id}`}
                className={cn(
                  "flex h-full flex-col justify-between gap-6 rounded-xl p-4 transition-colors",
                  b.id === "value"
                    ? "bg-charcoal text-on-charcoal hover:bg-charcoal/90"
                    : "bg-paper-card text-paper-ink ring-1 ring-paper-line hover:bg-paper-alt",
                )}
              >
                <span
                  className={cn(
                    "num text-sm",
                    b.id === "value" ? "text-olive-mid" : "text-paper-subtle",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-base leading-snug font-medium">{b.title}</span>
              </a>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function BlockSection({ block, index }: { block: Block; index: number }) {
  const reduce = useReducedMotion();
  const imageFirst = index % 2 === 1;
  const isValue = block.id === "value";
  return (
    <section
      id={block.id}
      aria-labelledby={`${block.id}-title`}
      className={cn(
        "relative -mx-gutter flex min-h-[90vh] scroll-mt-6 items-center px-gutter py-24 lg:py-32",
        isValue
          ? "bg-charcoal text-on-charcoal"
          : cn("border-t border-paper-line", index % 2 === 0 ? "bg-paper-alt" : "bg-paper"),
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className={cn("min-w-0 lg:col-span-6", imageFirst && "lg:order-2")}>
          <ScrollReveal>
            <p
              className={cn(
                "text-xs font-medium tracking-widest uppercase",
                isValue ? "text-olive-mid" : "text-terracotta",
              )}
            >
              {String(index + 1).padStart(2, "0")} · {block.title}
            </p>
            <h2
              id={`${block.id}-title`}
              className="mt-5 font-serif text-[clamp(2.75rem,1.75rem+4vw,5.5rem)] leading-[1.02] font-normal text-balance"
            >
              {block.question}
            </h2>
            <p
              className={cn(
                "stat-display mt-8 text-5xl leading-none font-bold sm:text-6xl",
                isValue ? "text-olive-mid" : "text-olive",
              )}
            >
              {block.stat}
            </p>
            <p
              className={cn(
                "mt-3 text-base sm:text-lg",
                isValue ? "text-on-charcoal-muted" : "text-paper-muted",
              )}
            >
              {block.statLabel}
            </p>
          </ScrollReveal>
          <ul
            className={cn(
              "mt-10 border-t",
              isValue ? "border-white/15" : "border-paper-line-strong",
            )}
          >
            {block.items.map((it, j) => (
              <motion.li
                key={it}
                initial={reduce ? false : { opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.5, delay: 0.08 * j, ease: EASE }}
                className={cn(
                  "flex items-baseline gap-4 border-b py-4 font-serif text-2xl leading-snug sm:text-[1.75rem]",
                  isValue ? "border-white/10" : "border-paper-line",
                )}
              >
                <span
                  className={cn(
                    "num shrink-0 font-sans text-sm",
                    isValue ? "text-on-charcoal-muted" : "text-paper-subtle",
                  )}
                >
                  {j + 1}
                </span>
                {it}
              </motion.li>
            ))}
          </ul>
        </div>

        <div className={cn("min-w-0 lg:col-span-6", imageFirst && "lg:order-1")}>
          <ImageReveal>
            <div
              className={cn(
                "group rounded-2xl p-2.5 shadow-editorial ring-1",
                isValue ? "bg-white/5 ring-white/10" : "bg-paper-card ring-paper-line",
              )}
            >
              <div
                className={cn(
                  "relative aspect-[4/5] w-full overflow-hidden rounded-2xl sm:aspect-[4/3] lg:aspect-[4/5]",
                  block.image.contain ? "bg-white" : "bg-paper-alt",
                )}
              >
                <Image
                  src={block.image.src}
                  alt={block.image.alt}
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className={cn(
                    "rounded-2xl transition-transform duration-700 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none",
                    block.image.contain ? "object-contain p-8" : "object-cover",
                  )}
                />
              </div>
            </div>
          </ImageReveal>
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="flex min-h-[60vh] items-center border-t border-paper-line py-24">
      <ScrollReveal className="w-full">
        <p className="text-xs font-medium tracking-widest text-terracotta uppercase">In one line</p>
        <h2 className="mt-5 max-w-4xl font-serif text-[clamp(2.5rem,1.5rem+3.5vw,4.75rem)] leading-[1.05] font-normal text-balance text-paper-ink">
          Hardware gets them in. The subscription keeps them.
        </h2>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/business-model"
            className="inline-flex items-center gap-2 rounded-pill bg-charcoal px-5 py-3 text-sm font-semibold text-on-charcoal transition-transform hover:scale-[1.02]"
          >
            See the market, prices and roadmap <ArrowRight aria-hidden className="size-4" />
          </Link>
          <a
            href="#customers"
            className="inline-flex items-center gap-2 rounded-pill px-5 py-3 text-sm font-semibold text-paper-ink ring-1 ring-paper-line-strong transition-colors hover:bg-paper-alt"
          >
            Back to the first block
          </a>
        </div>
        <p className="mt-10 text-sm text-paper-subtle">
          From our ISEF presentation (v4), slide 66.
        </p>
      </ScrollReveal>
    </section>
  );
}
