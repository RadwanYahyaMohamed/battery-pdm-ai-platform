import Image from "next/image";
import { ArrowRight, Hourglass, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { IMAGES } from "@/lib/images";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const TRACKS = [
  {
    href: "/fault-diagnosis",
    icon: ShieldAlert,
    kicker: "Track 1 · Classification",
    title: "Fault diagnosis",
    text: "Identifies the battery's condition (normal, overheating, overcharge, over-discharge, internal short, sensor fault) from live voltage, current and temperature.",
    io: ["In: V, A, °C cell, °C ambient", "Out: fault class + confidence"],
  },
  {
    href: "/rul",
    icon: Hourglass,
    kicker: "Track 2 · Regression",
    title: "Remaining useful life",
    text: "Estimates how many charge/discharge cycles remain before end of life, trained on the NASA Li-ion Battery Aging Dataset.",
    io: ["In: capacity-fade features", "Out: remaining cycles"],
  },
];

export function Solution() {
  return (
    <section
      id="solution"
      aria-labelledby="solution-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="solution-title"
          kicker="02 · Our solution"
          title="Two separate AI tracks, running at the edge."
          lead="Random Forest, SVM and ANN models are trained and compared for each track. The best models run on the Raspberry Pi 5, next to the battery, so diagnosis does not depend on the network."
        />
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {TRACKS.map((t, i) => (
          <Reveal key={t.title} delay={i * 0.06} className="lg:col-span-4">
            <Link
              href={t.href}
              className="group flex h-full flex-col rounded-card bg-surface p-card shadow-1 transition-shadow duration-200 hover:shadow-2"
            >
              <span className="grid size-12 place-items-center rounded-full bg-surface-muted">
                <t.icon aria-hidden className="size-5" strokeWidth={1.5} />
              </span>
              <p className="mt-6 text-xs font-semibold text-fg-muted">{t.kicker}</p>
              <h3 className="mt-1 text-2xl font-bold tracking-tight">{t.title}</h3>
              <p className="mt-3 text-sm text-fg-muted">{t.text}</p>
              <ul className="mt-5 flex flex-col gap-1.5">
                {t.io.map((x) => (
                  <li key={x} className="rounded-pill bg-surface-muted px-3 py-1.5 text-xs">
                    {x}
                  </li>
                ))}
              </ul>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
                Open page
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </span>
            </Link>
          </Reveal>
        ))}
        <Reveal delay={0.12} className="lg:col-span-4">
          <div className="relative flex h-full min-h-80 flex-col justify-end overflow-hidden rounded-card bg-ink p-card text-on-ink">
            <Image
              src={IMAGES.heroEnergy.src}
              alt={IMAGES.heroEnergy.alt}
              fill
              sizes="(min-width: 1024px) 30vw, 100vw"
              className="object-cover opacity-70"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent"
            />
            <div className="relative">
              <p className="text-xs font-semibold text-lime">Why the edge?</p>
              <p className="mt-2 text-2xl leading-tight font-bold tracking-tight">
                Inference next to the cell: faster response, works offline.
              </p>
              <p className="mt-3 text-sm text-on-ink-muted">
                The cloud stores history and powers this dashboard. Decisions happen on the device.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
