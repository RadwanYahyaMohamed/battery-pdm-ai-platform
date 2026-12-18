"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { REFERENCES } from "@/data/project";
import { cn } from "@/lib/utils";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "@/components/landing/scroll-motion";
import { BigStat, Chapter, Disclosure } from "@/components/shared/chapter";
import { PageScrollProgress } from "@/components/shared/page-motion";
import { ValidationRigor } from "@/components/shared/validation-rigor";

const EASE = [0.22, 1, 0.36, 1] as const;

const refUrl = (n: number) => REFERENCES.find((r) => r.n === n)?.url;

/** The 11 public datasets from slide 44, with the number of cells each one has. */
const DATASETS = [
  { name: "NASA PCoE", cells: "5 cells", n: 5, use: "Life" },
  { name: "NASA Random Walk", cells: "28 cells", n: 28, use: "Life" },
  { name: "XJTU", cells: "55 cells", n: 55, use: "Life" },
  { name: "Tongji / KIT", cells: "66–76 cells", n: 76, use: "Life" },
  { name: "RWTH Aachen", cells: "48 cells", n: 48, use: "Life" },
  { name: "Samsung 25R", cells: "28 cells", n: 28, use: "Life + faults" },
  { name: "ARTS Samsung 30Q", cells: "6 cells", n: 6, use: "Faults" },
  { name: "Catenaro NCR18650B", cells: "6 cells", n: 6, use: "Faults" },
  { name: "Cui et al. NCM811", cells: "49 cells", n: 49, use: "Soft shorts" },
  { name: "LG HG2 · PTB safety", cells: "replay + safety", n: 0, use: "Replay" },
] as const;

const HARD_RULES = [
  {
    title: "Test cells are never seen in training",
    line: "We hold out a whole battery (or a whole lab), never random rows of one battery.",
  },
  {
    title: "Copies stay with their battery",
    line: "All 24,988 fault versions of a cell stay in that cell's group.",
  },
  {
    title: "Settings learned on training data only",
    line: "Scaling, thresholds and tuning never touch the test cell.",
  },
  {
    title: "Tests designed to fail, written first",
    line: "Shuffle the answers and test on a new lab. If the model still looks good, it is cheating.",
  },
] as const;

const LIFE_METRICS = [
  { name: "MAE", line: "Average size of the error, in cycles. Lower is better." },
  { name: "RMSE", line: "Like MAE, but big misses count extra." },
  {
    name: "Bias",
    line: "Positive = predicts too much life = late warning. The dangerous side.",
  },
  { name: "R²", line: "How much of the real pattern the model explains. 1.00 is perfect." },
  { name: "p-value", line: "Chance that our win is just luck. Ours: 7.45 × 10⁻⁹." },
  { name: "EOL error", line: "How far off the predicted end-of-life date is, in %." },
] as const;

const FAULT_METRICS = [
  { name: "Detection", line: "Of all real faults, how many raised an alarm." },
  { name: "False alarms", line: "Of all healthy runs, how many raised an alarm anyway." },
  {
    name: "Balanced accuracy",
    line: "Average accuracy per fault type, so rare faults count as much as common ones.",
  },
  { name: "Macro-F1", line: "Balances missed faults and wrong names, per class." },
  { name: "Confusion matrix", line: "A table of true fault vs. what the model called it." },
  { name: "Latency", line: "Time to process one reading on the Pi." },
] as const;

const SOURCES = [
  {
    name: "Samsung INR18650-25R (Jeong 2025)",
    line: "28 cells, same lab, same usage. Our main life-prediction test.",
    image: IMAGES.curatedSamsung25r,
    href: refUrl(2),
    contain: true,
  },
  {
    name: "NASA PCoE battery ageing",
    line: "All 34 cells checked; 5 match our test conditions.",
    image: { src: "/images/v4/nasa-ames-testbed.webp", alt: "NASA Ames battery test bed" },
    href: refUrl(1),
    contain: false,
  },
  {
    name: "Cross-lab pool (XJTU, Tongji/KIT, RWTH, NASA RW)",
    line: "146 cells from four labs, used to test whether learning transfers.",
    image: IMAGES.curatedBatteryCabinets,
    href: refUrl(3),
    contain: false,
  },
  {
    name: "Our own bench station",
    line: "929 steady calibration readings from our three sensors, logged on the Pi.",
    image: IMAGES.curatedRpi5,
    href: undefined,
    contain: true,
  },
] as const;

export function DatasetsView() {
  return (
    <div className="flex flex-col">
      <PageScrollProgress />

      {/* 1 · The data (slide 44) */}
      <Chapter
        kicker="The data"
        title="11 public datasets, plus our own bench."
        lead="Every model was tested on batteries it never saw, from labs all over the world."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <div className="grid grid-cols-1 gap-12 xl:grid-cols-12">
          <DatasetBars className="xl:col-span-7" />
          <dl className="flex flex-col gap-10 xl:col-span-5">
            <BigStat
              value={<AnimatedCounter to={146} />}
              label="Cells in the cross-lab life pool"
              tone="olive"
            />
            <BigStat
              value={<AnimatedCounter to={24988} />}
              label="Fault trajectories for fault diagnosis"
            />
            <BigStat value="+1" size="md" label="Our own calibrated bench station" />
          </dl>
        </div>
        <p className="mt-10 text-sm text-paper-subtle">
          Our paper, Table IV. The Samsung 25R data set is on IEEE DataPort and Mendeley Data.
        </p>
      </Chapter>

      {/* 2 · Four hard rules (slide 45) */}
      <Chapter tone="alt" kicker="Fair testing" title="No peeking: four hard rules.">
        <div className="grid grid-cols-1 gap-14 xl:grid-cols-12">
          <ol className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 xl:col-span-7">
            {HARD_RULES.map((r, idx) => (
              <ScrollReveal key={r.title} as="li" delay={0.08 * idx}>
                <div className="border-t border-paper-line-strong pt-5">
                  <span className="num text-sm text-paper-subtle">0{idx + 1}</span>
                  <h3 className="mt-2 font-serif text-2xl font-normal text-paper-ink">{r.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-paper-muted">{r.line}</p>
                </div>
              </ScrollReveal>
            ))}
          </ol>
          <div className="xl:col-span-5">
            <LeaveOneOut />
          </div>
        </div>
        <p className="mt-10 text-sm text-paper-subtle">
          Our paper, Section V-D. LOBO / LOCO / LODO = leave one battery / cell / dataset out.
        </p>
      </Chapter>

      {/* 3 · Metrics (slides 46–47) */}
      <Chapter
        kicker="How we scored"
        title="What each number means."
        lead="An UNKNOWN answer from the fault model is always counted as an error."
      >
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-2">
          <MetricList title="Life prediction" items={LIFE_METRICS} />
          <MetricList title="Fault diagnosis" items={FAULT_METRICS} />
        </div>
        <p className="mt-10 text-sm text-paper-subtle">
          Our paper, Eqs. (12) and (13). p-value: exact two-sided Wilcoxon signed-rank test across
          28 paired cells.
        </p>
      </Chapter>

      {/* 4 · Where the data comes from */}
      <Chapter tone="alt" kicker="Sources" title="Where the data comes from.">
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {SOURCES.map((s, idx) => (
            <ScrollReveal key={s.name} as="li" delay={0.08 * idx}>
              <figure>
                <ImageReveal>
                  <div
                    className={cn(
                      "relative aspect-[4/3] overflow-hidden rounded-2xl",
                      s.contain ? "bg-white ring-1 ring-paper-line" : "",
                    )}
                  >
                    <Image
                      src={s.image.src}
                      alt={s.image.alt}
                      fill
                      sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
                      className={cn(
                        "transition-transform duration-700 ease-out-soft hover:scale-[1.03] motion-reduce:transform-none",
                        s.contain ? "object-contain p-6" : "object-cover",
                      )}
                    />
                  </div>
                </ImageReveal>
                <figcaption className="mt-4">
                  <p className="font-serif text-xl text-paper-ink">{s.name}</p>
                  <p className="mt-1.5 text-base leading-relaxed text-paper-muted">{s.line}</p>
                  {s.href && (
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-olive underline-offset-4 hover:underline"
                    >
                      Open the source
                      <ArrowUpRight aria-hidden className="size-3.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </ul>
        <div className="mt-12">
          <Disclosure title="Full validation checklist" hint="Every rule the models had to pass">
            <ValidationRigor contained={false} />
          </Disclosure>
        </div>
      </Chapter>
    </div>
  );
}

/** One bar per dataset, sized by its number of cells. */
function DatasetBars({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const max = Math.max(...DATASETS.map((d) => d.n));
  return (
    <ul
      ref={ref}
      className={cn("flex flex-col gap-3.5", className)}
      aria-label="Public datasets and their cells"
    >
      {DATASETS.map((d, idx) => (
        <li
          key={d.name}
          className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-4 sm:grid-cols-[13rem_1fr]"
        >
          <span className="text-base text-paper-ink">{d.name}</span>
          <div className="flex items-center gap-3">
            {d.n > 0 && (
              <motion.span
                className={cn(
                  "block h-5 rounded-r-md",
                  d.use === "Life"
                    ? "bg-olive"
                    : d.use === "Replay"
                      ? "bg-paper-subtle"
                      : "bg-terracotta/70",
                )}
                style={{ width: `${(d.n / max) * 62}%`, transformOrigin: "left" }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={inView || reduce ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.7, delay: 0.05 * idx, ease: EASE }}
              />
            )}
            <span className="shrink-0 text-sm text-paper-muted">{d.cells}</span>
          </div>
        </li>
      ))}
      <li className="mt-3 flex flex-wrap gap-5 text-sm text-paper-muted">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm bg-olive" />
          Life prediction
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm bg-terracotta/70" />
          Fault diagnosis
        </span>
      </li>
    </ul>
  );
}

/** 28 cells; the test cell moves one step each second, like the 28 rounds of leave-one-cell-out. */
function LeaveOneOut() {
  const reduce = useReducedMotion();
  const [test, setTest] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setTest((v) => (v + 1) % 28), 1100);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <figure className="mx-auto max-w-md rounded-2xl bg-paper-card p-6 ring-1 ring-paper-line sm:p-8">
      <div className="grid grid-cols-7 gap-2.5" aria-hidden>
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "relative grid aspect-square place-items-center rounded-full text-[10px] font-semibold",
              i === test ? "bg-terracotta text-white" : "bg-olive/80",
            )}
          >
            {i === test && (
              <motion.span
                layoutId="loo-test"
                className="absolute -inset-1 rounded-full ring-2 ring-terracotta"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            {i === test ? "TEST" : ""}
          </span>
        ))}
      </div>
      <figcaption className="mt-6 grid grid-cols-2 gap-6">
        <div>
          <p className="stat-display text-3xl font-bold text-olive">27 cells</p>
          <p className="mt-1 text-sm text-paper-muted">to train</p>
        </div>
        <div>
          <p className="stat-display text-3xl font-bold text-paper-ink">× 28 rounds</p>
          <p className="mt-1 text-sm text-paper-muted">every cell is tested once</p>
        </div>
      </figcaption>
    </figure>
  );
}

function MetricList({
  title,
  items,
}: {
  title: string;
  items: readonly { name: string; line: string }[];
}) {
  return (
    <div>
      <h3 className="font-serif text-3xl font-normal text-paper-ink">{title}</h3>
      <dl className="mt-6 flex flex-col divide-y divide-paper-line border-t border-paper-line-strong">
        {items.map((m, idx) => (
          <ScrollReveal key={m.name} delay={0.04 * idx}>
            <div className="grid grid-cols-[9rem_1fr] gap-4 py-4 sm:grid-cols-[11rem_1fr]">
              <dt className="text-lg font-semibold text-paper-ink">{m.name}</dt>
              <dd className="text-base leading-relaxed text-paper-muted">{m.line}</dd>
            </div>
          </ScrollReveal>
        ))}
      </dl>
    </div>
  );
}
