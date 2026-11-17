import Image from "next/image";
import {
  BatteryCharging,
  BrainCircuit,
  Cpu,
  Gauge,
  Hourglass,
  LayoutDashboard,
  type LucideIcon,
  Radio,
  ShieldAlert,
  ToggleRight,
  Wand2,
} from "lucide-react";
import { HARDWARE_STEPS, WORKFLOW } from "@/data/project";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const STEP_ICONS: LucideIcon[] = [BatteryCharging, ToggleRight, Gauge, LayoutDashboard];

export function Hardware() {
  return (
    <section
      id="hardware"
      aria-labelledby="hardware-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="hardware-title"
          kicker="06 · Hardware & architecture"
          title="One 18650 cell, three sensors, one edge computer."
          lead="The test station charges and discharges a single cell while the Raspberry Pi 5 reads voltage, current and temperature. Readings and results go to the dashboard; cloud connectivity is optional."
        />
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <figure className="relative h-full min-h-72 overflow-hidden rounded-card shadow-1">
            <Image
              src={IMAGES.raspberryPi.src}
              alt={IMAGES.raspberryPi.alt}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
            <figcaption className="absolute bottom-4 left-4 rounded-pill bg-surface/90 px-3.5 py-1.5 text-xs font-semibold text-fg backdrop-blur">
              Raspberry Pi 5 · edge computer
            </figcaption>
          </figure>
        </Reveal>
        <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
          {HARDWARE_STEPS.map((s, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <Reveal
                as="li"
                key={s.step}
                delay={i * 0.05}
                className={cn(
                  "flex flex-col rounded-card p-card shadow-1",
                  i === 3 ? "bg-ink-card text-on-ink" : "bg-surface",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-full",
                      i === 3 ? "bg-lime text-on-lime" : "bg-surface-muted",
                    )}
                  >
                    <Icon aria-hidden className="size-5" strokeWidth={1.5} />
                  </span>
                  <span className="num text-sm font-semibold opacity-60">0{s.step}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold tracking-tight">{s.title}</h3>
                <p className={cn("mt-1 text-sm", i === 3 ? "text-on-ink-muted" : "text-fg-muted")}>
                  {s.text}
                </p>
              </Reveal>
            );
          })}
        </ol>
      </div>

      <h3 className="mt-14 text-xl font-bold tracking-tight">Model architecture & workflow</h3>
      <Reveal delay={0.05}>
        <ol
          aria-label="Workflow: data acquisition, preprocessing, two separate models, edge inference, dashboard"
          className="mt-5 grid grid-cols-1 items-stretch gap-3 xl:grid-cols-[1fr_auto_1fr_auto_1.25fr_auto_1fr_auto_1fr]"
        >
          <Node icon={Radio} {...WORKFLOW.acquisition} />
          <Arrow />
          <Node icon={Wand2} {...WORKFLOW.preprocessing} />
          <Arrow />
          <li className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <ModelNode icon={ShieldAlert} {...WORKFLOW.fault} />
            <ModelNode icon={Hourglass} {...WORKFLOW.rul} />
          </li>
          <Arrow />
          <Node icon={Cpu} {...WORKFLOW.edge} tone="lime" />
          <Arrow />
          <Node icon={LayoutDashboard} {...WORKFLOW.dashboard} tone="dark" />
        </ol>
      </Reveal>
      <p className="mt-4 flex items-center gap-2 text-xs text-fg-muted">
        <BrainCircuit aria-hidden className="size-3.5" strokeWidth={1.5} />
        The two models are trained separately and never share inputs, labels or metrics.
      </p>
    </section>
  );
}

function Node({
  icon: Icon,
  title,
  text,
  tone = "light",
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  tone?: "light" | "lime" | "dark";
}) {
  return (
    <li
      className={cn(
        "flex flex-col rounded-card p-5 shadow-1",
        tone === "lime" && "bg-lime text-on-lime",
        tone === "dark" && "bg-ink-card text-on-ink",
        tone === "light" && "bg-surface",
      )}
    >
      <span
        className={cn(
          "grid size-10 place-items-center rounded-full",
          tone === "lime"
            ? "bg-ink text-on-ink"
            : tone === "dark"
              ? "bg-ink-muted"
              : "bg-surface-muted",
        )}
      >
        <Icon aria-hidden className="size-[18px]" strokeWidth={1.5} />
      </span>
      <p className="mt-3 font-semibold">{title}</p>
      <p
        className={cn(
          "mt-1 text-xs",
          tone === "dark"
            ? "text-on-ink-muted"
            : tone === "lime"
              ? "text-on-lime/80"
              : "text-fg-muted",
        )}
      >
        {text}
      </p>
    </li>
  );
}

function ModelNode({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex flex-col rounded-card border-2 border-indigo/30 bg-surface p-5 shadow-1">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-full bg-indigo-soft">
          <Icon aria-hidden className="size-4" strokeWidth={1.5} />
        </span>
        <p className="font-semibold">{title}</p>
      </div>
      <p className="mt-2 text-xs text-fg-muted">{text}</p>
    </div>
  );
}

function Arrow() {
  return (
    <li aria-hidden role="presentation" className="relative flex items-center justify-center">
      <div className="h-6 w-px border-l-2 border-dashed border-line-strong xl:h-px xl:w-6 xl:border-t-2 xl:border-l-0" />
      <span className="absolute top-0 left-1/2 size-2 -translate-x-1/2 animate-[flow-y_2.4s_ease-in-out_infinite] rounded-full bg-indigo motion-reduce:hidden xl:top-1/2 xl:left-0 xl:translate-x-0 xl:-translate-y-1/2 xl:animate-[flow-x_2.4s_ease-in-out_infinite]" />
    </li>
  );
}
