import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Coins,
  Compass,
  Gem,
  Handshake,
  HeartHandshake,
  Info,
  type LucideIcon,
  Megaphone,
  Receipt,
  Users,
  Wrench,
} from "lucide-react";
import {
  BMC,
  EGYPT_ROADMAP,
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

const CORE_CANVAS_ORDER: BmcBlock["key"][] = [
  "segments",
  "activities",
  "resources",
  "partners",
  "relationships",
  "channels",
];

const FINANCIAL_CANVAS_ORDER: BmcBlock["key"][] = ["costs", "revenue"];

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
    text: "Utility-scale solar storage (Abydos, Benban) and industrial O&M contractors.",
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
    title: "Future · New Capital Data Centers",
    text: "Mission-critical enterprise & New Capital data-center backup strings.",
  },
];

export function BusinessModelView() {
  return (
    <div className="flex flex-col gap-7">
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
          className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_100%,rgb(217_242_107/0.16),transparent_45%)]"
        />
        <div className="flex min-h-[380px] flex-col justify-between gap-8 p-6 sm:p-10 lg:min-h-[430px] lg:p-12">
          <div className="max-w-2xl">
            <p className="inline-flex rounded-pill bg-ink-muted/85 px-3.5 py-1 text-xs font-semibold backdrop-blur">
              From bench prototype to arid-climate pilots
            </p>
            <h2
              id="bmc-hero"
              className="mt-4 text-[clamp(1.9rem,1.2rem+2.5vw,3.4rem)] leading-[1.06] font-bold text-balance"
            >
              Condition-based maintenance for industrial batteries.
            </h2>
            <p className="mt-4 max-w-prose text-sm text-on-ink/80 sm:text-base">
              Backup batteries fail without warning or are replaced while still healthy. Our
              proposed roadmap turns the calibrated Raspberry Pi 5 edge rig into a vendor-agnostic
              retrofit monitoring service.
            </p>
          </div>

          <StageProgressionBar />
        </div>
      </section>

      <p
        role="note"
        className="flex items-start gap-3 rounded-card bg-warn-soft p-4 text-sm font-semibold sm:items-center sm:px-5"
      >
        <Info aria-hidden className="size-5 shrink-0 text-warn-text" strokeWidth={1.75} />
        {PROPOSED_NOTE}
      </p>

      {/* Bento-Grid Business Model Canvas (max 3 columns wide — never cramped) */}
      <section aria-labelledby="bmc-canvas" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
              Business Model Canvas
            </p>
            <h2 id="bmc-canvas" className="mt-1 text-2xl font-bold sm:text-3xl">
              Nine Building Blocks at a Glance
            </h2>
          </div>
          <p className="max-w-prose text-sm text-fg-muted">
            Structured for fast technical review across Value, Operations, Go-to-Market, and Unit
            Economics.
          </p>
        </div>

        {/* Anchor Bento Card: Value Propositions (spacious internal 2-column split) */}
        <ValuePropositionBento block={BMC.value} />

        {/* Operational & Go-to-Market Grid: max 3 columns wide */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CORE_CANVAS_ORDER.map((key) => (
            <BlockCard key={key} block={BMC[key]} />
          ))}
        </div>

        {/* Financial Bottom Row: 2 spacious columns */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {FINANCIAL_CANVAS_ORDER.map((key) => (
            <BlockCard key={key} block={BMC[key]} />
          ))}
        </div>
      </section>

      {/* 5-Phase Egypt Industrial Roadmap Timeline */}
      <section
        aria-labelledby="egypt-roadmap"
        className="flex flex-col gap-6 rounded-shell bg-surface p-6 shadow-1 sm:p-8"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-indigo uppercase">
              <Compass aria-hidden className="size-3.5" />
              5-Phase Engineering &amp; Pilot Sequence
            </p>
            <h2 id="egypt-roadmap" className="mt-1.5 text-2xl font-bold sm:text-3xl">
              Egypt Industrial Deployment Roadmap
            </h2>
            <p className="mt-1.5 max-w-prose text-sm text-fg-muted">
              From benchtop metrological hardening to arid-climate pilots across Abydos 300 MWh,
              Benban Solar Park, and New Capital Data Centers.
            </p>
          </div>
          <span className="num self-start rounded-pill bg-surface-muted px-3.5 py-1.5 text-xs font-semibold text-fg sm:self-auto">
            Phase I → Phase V
          </span>
        </div>

        <ol className="relative grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {EGYPT_ROADMAP.map((item, idx) => (
            <li
              key={item.step}
              className={cn(
                "relative flex flex-col justify-between gap-4 rounded-card border p-5 transition-shadow hover:shadow-1",
                idx === 0
                  ? "border-lime-strong/60 bg-ink text-on-ink shadow-2"
                  : "border-line bg-surface-muted/55 text-fg",
              )}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "num inline-flex size-9 items-center justify-center rounded-full text-xs font-bold",
                      idx === 0 ? "bg-lime text-on-lime" : "bg-surface text-fg shadow-1",
                    )}
                  >
                    {item.step}
                  </span>
                  <StagePill stage={item.stage} />
                </div>

                <div>
                  <p
                    className={cn(
                      "text-[11px] font-semibold tracking-wide uppercase",
                      idx === 0 ? "text-lime" : "text-fg-muted",
                    )}
                  >
                    {item.phase}
                  </p>
                  <h3 className="mt-1 text-base leading-snug font-bold">{item.title}</h3>
                </div>

                <p
                  className={cn(
                    "text-xs leading-relaxed",
                    idx === 0 ? "text-on-ink/80" : "text-fg-muted",
                  )}
                >
                  {item.summary}
                </p>

                <ul className="flex flex-col gap-1.5 pt-1 text-xs">
                  {item.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <CheckCircle2
                        aria-hidden
                        className={cn(
                          "mt-0.5 size-3.5 shrink-0",
                          idx === 0 ? "text-lime" : "text-ok-text",
                        )}
                      />
                      <span className={idx === 0 ? "text-on-ink/90" : "text-fg"}>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={cn(
                  "num rounded-inner px-3 py-2 text-[11px] font-semibold",
                  idx === 0
                    ? "bg-ink-muted text-lime"
                    : "border border-line bg-surface text-fg-muted",
                )}
              >
                Target: {item.target}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Image band: who it is for */}
      <section aria-labelledby="bmc-segments" className="flex flex-col gap-5 pt-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="bmc-segments" className="text-2xl font-bold sm:text-3xl">
              Target Sectors, Stage by Stage
            </h2>
            <p className="mt-1 max-w-prose text-sm text-fg-muted">
              Customer segments from the canvas. None of them is a commercial customer yet.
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
            <p className="mt-2 text-[clamp(1.4rem,1rem+1.4vw,2.2rem)] leading-tight font-bold text-balance">
              Edge inference on site: no continuous cloud link needed.
            </p>
            <p className="mt-2 max-w-prose text-sm text-on-ink/75">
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

function StageProgressionBar() {
  return (
    <ol aria-label="Commercialization stages" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {STAGES.map((s, i) => (
        <li
          key={s.code}
          className={cn(
            "relative flex items-start gap-3.5 rounded-card p-4 backdrop-blur sm:p-5",
            s.current
              ? "bg-lime text-on-lime shadow-1"
              : "border border-on-ink/10 bg-ink-muted/85 text-on-ink",
          )}
        >
          <span
            className={cn(
              "num grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold",
              s.current ? "bg-ink text-on-ink" : "bg-on-ink/10 text-on-ink",
            )}
          >
            {s.code}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold">{s.title}</span>
              <span
                className={cn(
                  "rounded-pill px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase",
                  s.current ? "bg-ink/15 text-on-lime" : "bg-on-ink/10 text-on-ink-muted",
                )}
              >
                {s.current ? "Active" : i === 1 ? "Next" : "Scale"}
              </span>
            </div>
            <p
              className={cn(
                "mt-1 text-xs leading-relaxed",
                s.current ? "text-on-lime/80" : "text-on-ink-muted",
              )}
            >
              {s.subtitle}
            </p>
          </div>
          {i < STAGES.length - 1 && (
            <ArrowRight
              aria-hidden
              className="absolute top-1/2 -right-3.5 z-10 hidden size-4 -translate-y-1/2 text-on-ink/75 sm:block"
            />
          )}
        </li>
      ))}
    </ol>
  );
}

function ValuePropositionBento({ block }: { block: BmcBlock }) {
  const Icon = ICONS[block.key];
  const coreGroup = block.groups[0];
  const proofGroups = block.groups.slice(1);

  return (
    <article
      aria-labelledby="bmc-value"
      className="rounded-card bg-ink-card p-6 text-on-ink shadow-2 sm:p-7"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <header className="flex items-center gap-3.5">
            <span
              aria-hidden
              className="grid size-11 shrink-0 place-items-center rounded-full bg-lime text-on-lime"
            >
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
            <div>
              <h3 id="bmc-value" className="text-lg leading-snug font-bold">
                {block.title}
              </h3>
              <p className="text-xs text-on-ink-muted">{block.subtitle}</p>
            </div>
          </header>

          {coreGroup?.paragraph && (
            <p className="max-w-prose text-sm text-on-ink/85">{coreGroup.paragraph}</p>
          )}

          {coreGroup?.items && (
            <ul className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              {coreGroup.items.map((it) => (
                <li
                  key={(it.lead ?? "") + it.text}
                  className="flex items-start gap-2.5 rounded-inner bg-ink-muted/70 p-3.5 text-sm"
                >
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-lime" />
                  <span className="min-w-0 leading-snug">
                    {it.lead && <strong className="font-semibold text-on-ink">{it.lead}: </strong>}
                    <span className="text-on-ink/80">{it.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3.5 lg:col-span-5">
          {proofGroups.map((g, gi) => (
            <div
              key={gi}
              className={cn(
                "rounded-inner p-4 sm:p-5",
                g.status === "Demonstrated"
                  ? "border border-lime/25 bg-ink"
                  : "border border-on-ink/10 bg-ink-muted/60",
              )}
            >
              {g.heading && (
                <p className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
                  {g.status && <StatusBadge status={g.status} dark />}
                  <span className="text-on-ink-muted">
                    {g.status ? headingRest(g.heading, g.status) : g.heading}
                  </span>
                </p>
              )}
              {g.paragraph && (
                <p
                  className={cn(
                    "text-sm leading-relaxed",
                    g.status === "Demonstrated" ? "text-on-ink" : "text-on-ink/80",
                  )}
                >
                  {g.paragraph}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </article>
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
            ? "bg-lime text-on-lime"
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
  return (
    <article
      aria-labelledby={`bmc-${block.key}`}
      className={cn("flex min-w-0 flex-col rounded-card bg-surface p-6 shadow-1", className)}
    >
      <header className="mb-4 flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted"
        >
          <Icon className="size-[18px]" strokeWidth={1.6} />
        </span>
        <div className="min-w-0">
          <h3 id={`bmc-${block.key}`} className="text-base leading-snug font-bold">
            {block.title}
          </h3>
          <p className="truncate text-xs text-fg-muted">{block.subtitle}</p>
        </div>
      </header>

      <div className="flex flex-col gap-4">
        {block.groups.map((g, gi) => (
          <div key={gi}>
            {g.heading && (
              <p className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                {g.status && <StatusBadge status={g.status} />}
                <span className="text-fg-muted">
                  {g.status ? headingRest(g.heading, g.status) : g.heading}
                </span>
              </p>
            )}
            {g.items && (
              <ul className="flex flex-col gap-2.5 text-sm">
                {g.items.map((it) => (
                  <li key={(it.lead ?? "") + it.text} className="flex items-start gap-2.5">
                    <span
                      aria-hidden
                      className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-fg/45"
                    />
                    <span className="min-w-0 leading-snug">
                      {it.lead && <strong className="font-semibold text-fg">{it.lead}</strong>}
                      {it.stage && !it.stageEnd && (
                        <>
                          {it.lead && " "}
                          <StagePill stage={it.stage} />
                        </>
                      )}
                      {it.text && (
                        <span className="text-fg-muted">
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
