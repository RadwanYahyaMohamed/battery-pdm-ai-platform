import Image from "next/image";
import { Flame, TrendingDown, Wrench } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const POINTS = [
  {
    icon: Flame,
    title: "Thermal faults",
    text: "Overheating, overcharge and internal shorts can escalate quickly, and they are often noticed only after damage is done.",
  },
  {
    icon: TrendingDown,
    title: "Silent capacity fade",
    text: "Cells lose capacity cycle after cycle. Without tracking, end of life arrives as a surprise.",
  },
  {
    icon: Wrench,
    title: "Reactive maintenance",
    text: "Fixed-schedule or run-to-failure maintenance wastes healthy cells and misses failing ones.",
  },
];

export function Problem() {
  return (
    <section
      id="problem"
      aria-labelledby="problem-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <Reveal>
            <SectionHeading
              id="problem-title"
              kicker="01 · The problem"
              title="Industrial batteries fail quietly, then all at once."
              lead="Battery energy storage systems power factories, data centres and the grid. When a cell degrades or develops a fault unnoticed, the result can be downtime, damage or safety incidents."
            />
          </Reveal>
          <ul className="mt-10 flex flex-col gap-3">
            {POINTS.map((p, i) => (
              <Reveal
                as="li"
                key={p.title}
                delay={i * 0.06}
                className="flex gap-4 rounded-card bg-surface p-5 shadow-1"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-muted">
                  <p.icon aria-hidden className="size-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="font-semibold">{p.title}</h3>
                  <p className="mt-1 text-sm text-fg-muted">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-6 lg:gap-5">
          <Reveal className="col-span-2">
            <figure className="relative aspect-[16/9] overflow-hidden rounded-card shadow-1">
              <Image
                src={IMAGES.bess.src}
                alt={IMAGES.bess.alt}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-4 left-4 rounded-pill bg-surface/90 px-3.5 py-1.5 text-xs font-semibold text-fg backdrop-blur">
                Grid-scale battery energy storage
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.05}>
            <figure className="relative aspect-square overflow-hidden rounded-card shadow-1">
              <Image
                src={IMAGES.factory.src}
                alt={IMAGES.factory.alt}
                fill
                sizes="(min-width: 1024px) 22vw, 50vw"
                className="object-cover"
              />
            </figure>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex aspect-square flex-col justify-between rounded-card bg-lime p-5 text-on-lime">
              <span className="text-xs font-semibold tracking-wide uppercase">Goal</span>
              <p className="text-[clamp(1.1rem,0.8rem+1vw,1.6rem)] leading-tight font-bold tracking-tight">
                Detect faults early and predict end of life before it arrives.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
