import Image from "next/image";
import { Check, TriangleAlert } from "lucide-react";
import { APPLICATIONS, RELEVANCE } from "@/data/project";
import { IMAGES } from "@/lib/images";
import { Cite } from "./cite";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const CASE_IMAGES = [IMAGES.appBackupPower, IMAGES.appAgv];

export function Applications() {
  return (
    <section
      id="applications"
      aria-labelledby="applications-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="applications-title"
          kicker="08 · Applications"
          title="Where battery loss stops the work."
          lead={APPLICATIONS.intro}
        />
      </Reveal>

      <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        {APPLICATIONS.cases.map((c, i) => {
          const img = CASE_IMAGES[i];
          return (
            <Reveal as="li" key={c.title} delay={i * 0.06}>
              <article className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-card bg-ink text-on-ink shadow-2 sm:aspect-[16/11]">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-transparent"
                />
                <div className="relative p-card">
                  <p className="text-xs font-semibold text-lime">Use case {i + 1}</p>
                  <h3 className="mt-1 text-2xl leading-tight font-bold tracking-tight">
                    {c.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-on-ink/80">
                    {c.text}
                    {"refs" in c && <Cite refs={c.refs} className="[&_a]:text-lavender" />}
                  </p>
                </div>
              </article>
            </Reveal>
          );
        })}
      </ul>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Reveal className="rounded-card bg-surface p-card shadow-1 lg:col-span-7">
          <h3 className="font-semibold">What the approach could support</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            {APPLICATIONS.benefits.map((b) => (
              <li
                key={b}
                className="flex items-center gap-3 rounded-pill bg-surface-muted p-1.5 pr-4"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime text-on-lime">
                  <Check aria-hidden className="size-4" strokeWidth={2} />
                </span>
                <span className="text-sm font-medium">{b}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal
          delay={0.05}
          className="flex flex-col gap-3 rounded-card bg-warn-soft p-card lg:col-span-5"
        >
          <TriangleAlert aria-hidden className="size-6 text-warn-text" strokeWidth={1.5} />
          <h3 className="font-semibold">Scope of the prototype</h3>
          <p className="text-sm">{APPLICATIONS.limitation}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function Relevance() {
  return (
    <section
      id="relevance"
      aria-labelledby="relevance-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="relevance-title"
          kicker="09 · Relevance & SDGs"
          title="Built for Egypt's industrial base."
        />
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Reveal className="flex flex-col justify-between gap-6 rounded-card bg-lime p-card text-on-lime md:col-span-2">
          <p className="text-xs font-semibold tracking-wide uppercase">Egypt Grand Challenge</p>
          <p className="text-[clamp(1.4rem,1rem+1.4vw,2.2rem)] leading-tight font-bold tracking-tight text-balance">
            “{RELEVANCE.grandChallenge}”
            <Cite refs={RELEVANCE.refs} className="[&_a]:text-on-lime" />
          </p>
        </Reveal>
        {RELEVANCE.goals.map((g, i) => (
          <Reveal
            key={g.code}
            delay={(i + 1) * 0.05}
            className="flex flex-col rounded-card bg-surface p-card shadow-1"
          >
            <p className="num text-metric leading-none font-light tracking-tight">{g.code}</p>
            <p className="mt-2 text-xs font-semibold text-fg-muted">{g.title}</p>
            <p className="mt-4 text-sm">{g.text}</p>
          </Reveal>
        ))}
        <Reveal
          delay={0.15}
          className="flex flex-col gap-2 rounded-card bg-ink-card p-card text-on-ink shadow-2 md:col-span-2 xl:col-span-4"
        >
          <p className="text-xs font-semibold text-lime">National agenda</p>
          <p className="text-lg font-semibold tracking-tight">{RELEVANCE.agenda}</p>
          <p className="text-xs text-on-ink-muted">
            Potential contributions, stated as goals of the research. Text only; no official logos
            are used.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
