import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Coins,
  Gem,
  Handshake,
  HeartHandshake,
  Info,
  type LucideIcon,
  Megaphone,
  Users,
  Wrench,
  Receipt,
} from "lucide-react";
import {
  BMC,
  PROPOSED_NOTE,
  STAGES,
  type BmcBlock,
  type BmcStatus,
  type Stage,
} from "@/data/business-model";
import { IMAGES, type SiteImage } from "@/lib/images";
import { cn } from "@/lib/utils";

const ICONS: Record<BmcBlock["key"], LucideIcon> = {
  partners: Handshake,
  activities: Wrench,
  resources: Boxes,
  value: Gem,
  relationships: HeartHandshake,
  channels: Megaphone,
  segments: Users,
  costs: Receipt,
  revenue: Coins,
};

/**
 * Classic canvas placement from 1400px up (10-column grid); a stacked / two-column flow below.
 * DOM order follows the business story so the page reads well on small screens.
 */
const PLACEMENT: Record<BmcBlock["key"], string> = {
  value: "md:col-span-2 canvas:col-span-2 canvas:col-start-5 canvas:row-span-2 canvas:row-start-1",
  segments: "canvas:col-span-2 canvas:col-start-9 canvas:row-span-2 canvas:row-start-1",
  relationships: "canvas:col-span-2 canvas:col-start-7 canvas:row-start-1",
  channels: "canvas:col-span-2 canvas:col-start-7 canvas:row-start-2",
  activities: "canvas:col-span-2 canvas:col-start-3 canvas:row-start-1",
  resources: "canvas:col-span-2 canvas:col-start-3 canvas:row-start-2",
  partners: "canvas:col-span-2 canvas:col-start-1 canvas:row-span-2 canvas:row-start-1",
  revenue: "md:col-span-2 canvas:col-span-5 canvas:col-start-6 canvas:row-start-3",
  costs: "md:col-span-2 canvas:col-span-5 canvas:col-start-1 canvas:row-start-3",
};

const ORDER: BmcBlock["key"][] = [
  "value",
  "segments",
  "relationships",
  "channels",
  "partners",
  "activities",
  "resources",
  "revenue",
  "costs",
];

const WIDE: BmcBlock["key"][] = ["revenue", "costs"];

const STAGE_TONE: Record<"S1" | "S2" | "S3", string> = {
  S1: "bg-lime text-on-lime",
  S2: "bg-lavender text-on-lime",
  S3: "bg-indigo text-on-indigo",
};

const STATUS_TONE: Record<BmcStatus, string> = {
  Current: "bg-ok-soft text-ok-text",
  Potential: "bg-surface-muted text-fg-muted",
  Proposed: "bg-warn-soft text-warn-text",
  Demonstrated: "bg-indigo-soft text-fg",
  Expected: "bg-lavender-soft text-fg",
};

const USE_CASES: { image: SiteImage; stage: Stage; title: string; text: string }[] = [
  {
    image: IMAGES.curatedUpsPdu,
    stage: "S2",
    title: "Beachhead · UPS & Backup Power",
    text: "Industrial sites with Li-ion UPS or backup power for critical loads, without per-battery analytics.",
  },
  {
    image: IMAGES.curatedTesvoltBess,
    stage: "S2–S3",
    title: "Next · Containerized BESS & O&M",
    text: "Battery energy storage operators and maintenance service providers.",
  },
  {
    image: IMAGES.curatedAgvFleet,
    stage: "S3",
    title: "Future · Warehouse AGVs",
    text: "Li-ion AGV and autonomous industrial forklift fleets.",
  },
  {
    image: IMAGES.curatedDatacenterAisle,
    stage: "S3",
    title: "Future · Data Centres",
    text: "Hyperscale & enterprise data centres (incumbent systems, high entry bar).",
  },
];

export function BusinessModelView() {
  return (
    <div className="flex flex-col gap-5">
      {/* Hero panoramic BESS banner */}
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
          className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/20"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_100%,rgb(217_242_107/0.16),transparent_45%)]"
        />
        <div className="flex min-h-[420px] flex-col justify-between gap-10 p-6 sm:p-10 lg:min-h-[480px] lg:p-12">
          <div className="max-w-2xl">
            <p className="inline-flex rounded-pill bg-ink-muted/80 px-3 py-1 text-xs font-semibold backdrop-blur">
              From prototype to pilots
            </p>
            <h2
              id="bmc-hero"
              className="mt-5 text-[clamp(1.9rem,1.2rem+2.6vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance"
            >
              Condition-based maintenance for industrial batteries.
            </h2>
            <p className="mt-4 max-w-xl text-sm text-on-ink/80 sm:text-base">
              Backup batteries fail without warning or are replaced while still healthy. Our
              proposed model turns the edge prototype into a retrofit monitoring service.
            </p>
          </div>
          <StageTimeline />
        </div>
      </section>

      <p
        role="note"
        className="flex items-start gap-3 rounded-card bg-warn-soft p-4 text-sm font-semibold sm:items-center sm:px-5"
      >
        <Info aria-hidden className="size-5 shrink-0 text-warn-text" strokeWidth={1.75} />
        {PROPOSED_NOTE}
      </p>

      {/* The nine blocks */}
      <section aria-labelledby="bmc-canvas">
        <h2 id="bmc-canvas" className="sr-only">
          The nine building blocks
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 canvas:grid-cols-10">
          {ORDER.map((key) => (
            <BlockCard key={key} block={BMC[key]} className={PLACEMENT[key]} />
          ))}
        </div>
      </section>

      {/* Image band: who it is for */}
      <section aria-labelledby="bmc-segments" className="flex flex-col gap-5 pt-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="bmc-segments" className="text-2xl font-bold tracking-tight sm:text-3xl">
              Who it is for, stage by stage
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Customer segments from the canvas. None of them is a customer yet.
            </p>
          </div>
          <Link
            href="/models"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-pill bg-fg px-5 text-sm font-semibold text-surface transition-transform hover:scale-[1.02] sm:self-auto"
          >
            Offline evidence <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {USE_CASES.map((u) => (
            <li key={u.image.src}>
              <figure className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-card bg-ink text-on-ink shadow-2">
                <Image
                  src={u.image.src}
                  alt={u.image.alt}
                  fill
                  sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04] motion-reduce:transform-none"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent"
                />
                <figcaption className="relative p-5">
                  <span className="flex items-center gap-2">
                    <StagePill stage={u.stage} />
                    <span className="text-xs font-semibold text-on-ink/80">{u.title}</span>
                  </span>
                  <span className="mt-2 block text-base leading-snug font-semibold">{u.text}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing band */}
      <section
        aria-label="Edge inference on site"
        className="relative isolate overflow-hidden rounded-card bg-ink text-on-ink shadow-2"
      >
        <Image
          src={IMAGES.bizMicrochip.src}
          alt=""
          fill
          sizes="(min-width: 1280px) 80vw, 100vw"
          className="-z-10 object-cover opacity-60"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30"
        />
        <div className="flex flex-col gap-4 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-lime">Value proposition</p>
            <p className="mt-2 text-[clamp(1.4rem,1rem+1.4vw,2.2rem)] leading-tight font-bold tracking-tight text-balance">
              Edge inference on site: no continuous cloud link needed.
            </p>
            <p className="mt-2 text-sm text-on-ink/75">
              Retrofit add-on, independent of the battery vendor.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-pill bg-lime px-6 text-sm font-semibold text-on-lime transition-transform hover:scale-[1.02] lg:self-auto"
          >
            Read the research <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

function StageTimeline() {
  return (
    <ol aria-label="Stages" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {STAGES.map((s, i) => (
        <li
          key={s.code}
          className={cn(
            "relative flex items-center gap-3 rounded-pill p-2 pr-4 backdrop-blur",
            s.current ? "bg-lime text-on-lime" : "bg-ink-muted/85 text-on-ink",
          )}
        >
          <span
            className={cn(
              "num grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold",
              s.current ? "bg-ink text-on-ink" : "bg-on-ink/10",
            )}
          >
            {s.code}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{s.title}</span>
            <span
              className={cn("block text-xs", s.current ? "text-on-lime/75" : "text-on-ink-muted")}
            >
              {s.current ? "Current stage" : i === 1 ? "Next" : "Later"}
            </span>
          </span>
          {i < STAGES.length - 1 && (
            <ArrowRight
              aria-hidden
              className="absolute top-1/2 -right-3 z-10 hidden size-4 -translate-y-1/2 text-on-ink sm:block"
            />
          )}
        </li>
      ))}
    </ol>
  );
}

function StagePill({ stage, className }: { stage: Stage; className?: string }) {
  const first = stage.slice(0, 2) as "S1" | "S2" | "S3";
  return (
    <span
      className={cn(
        "num inline-flex shrink-0 items-center rounded-pill px-2 py-0.5 align-middle text-[11px] leading-4 font-bold",
        STAGE_TONE[first],
        className,
      )}
      title={`Stage ${stage}`}
    >
      {stage}
    </span>
  );
}

function StatusBadge({ status, dark }: { status: BmcStatus; dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-pill px-2 py-0.5 text-[10px] leading-4 font-semibold tracking-wide uppercase",
        dark
          ? status === "Demonstrated"
            ? "bg-indigo text-on-indigo"
            : "bg-on-ink/10 text-on-ink"
          : STATUS_TONE[status],
      )}
    >
      {status}
    </span>
  );
}

function BlockCard({ block, className }: { block: BmcBlock; className?: string }) {
  const Icon = ICONS[block.key];
  const dark = block.key === "value";
  const wide = WIDE.includes(block.key);
  return (
    <article
      aria-labelledby={`bmc-${block.key}`}
      className={cn(
        "flex min-w-0 flex-col rounded-card p-card",
        dark ? "bg-ink-card text-on-ink shadow-2" : "bg-surface shadow-1",
        className,
      )}
    >
      <header className="mb-4 flex items-center gap-3">
        <span
          aria-hidden
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full",
            dark ? "bg-lime text-on-lime" : "bg-surface-muted",
          )}
        >
          <Icon className="size-[18px]" strokeWidth={1.5} />
        </span>
        <h3
          id={`bmc-${block.key}`}
          className="text-[1.05rem] leading-snug font-bold tracking-tight"
        >
          {block.title}
        </h3>
      </header>

      <div className="flex flex-col gap-5">
        {block.groups.map((g, gi) => (
          <div
            key={gi}
            className={cn(g.status === "Demonstrated" && dark && "rounded-inner bg-ink-muted p-4")}
          >
            {g.heading && (
              <p className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                {g.status && <StatusBadge status={g.status} dark={dark} />}
                <span className={dark ? "text-on-ink-muted" : "text-fg-muted"}>
                  {g.status ? headingRest(g.heading, g.status) : g.heading}
                </span>
              </p>
            )}
            {g.paragraph && (
              <p
                className={cn(
                  "text-sm",
                  dark ? "text-on-ink/85" : "text-fg-muted",
                  g.status === "Demonstrated" && "text-on-ink",
                )}
              >
                {g.paragraph}
              </p>
            )}
            {g.items && (
              <ul
                className={cn(
                  "flex flex-col gap-2.5 text-sm",
                  g.paragraph && "mt-4",
                  wide && "sm:grid sm:grid-cols-2 sm:gap-x-6",
                )}
              >
                {g.items.map((it) => (
                  <li key={(it.lead ?? "") + it.text} className="flex gap-2.5">
                    <span
                      aria-hidden
                      className={cn(
                        "mt-[0.55em] size-1.5 shrink-0 rounded-full",
                        dark ? "bg-lime" : "bg-fg/50",
                      )}
                    />
                    <span className="min-w-0">
                      {it.lead && <span className="font-semibold">{it.lead}</span>}
                      {it.stage && !it.stageEnd && (
                        <>
                          {it.lead && " "}
                          <StagePill stage={it.stage} />
                        </>
                      )}
                      {it.text && (
                        <span className={dark ? "text-on-ink/80" : "text-fg-muted"}>
                          {it.lead || (it.stage && !it.stageEnd) ? (it.sep ?? ": ") : ""}
                          {it.text}
                        </span>
                      )}
                      {it.stage && it.stageEnd && (
                        <>
                          {" "}
                          <StagePill stage={it.stage} />
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </article>
  );
}

/** "Potential — none confirmed" → "none confirmed" when the status word is shown as a badge. */
function headingRest(heading: string, status: BmcStatus) {
  return heading.startsWith(status)
    ? heading
        .slice(status.length)
        .replace(/^\s*[—-]\s*/, "")
        .trim()
    : heading;
}
