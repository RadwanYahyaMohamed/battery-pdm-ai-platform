import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Hourglass, ShieldAlert } from "lucide-react";
import {
  BACKGROUND,
  QUESTION_TARGETS,
  RESEARCH_PROBLEM,
  RESEARCH_QUESTION,
  TWO_TASKS,
} from "@/data/project";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Cite, CitedParagraph } from "./cite";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const TASK_ICONS = { fault: ShieldAlert, rul: Hourglass } as const;

export function ResearchProblem() {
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
              kicker="02 · Research problem"
              title="Alarms react. They don't explain or forecast."
            />
          </Reveal>
          <Reveal delay={0.05}>
            <CitedParagraph
              parts={RESEARCH_PROBLEM}
              className="mt-4 max-w-2xl text-base text-pretty text-fg-muted sm:text-lg"
            />
          </Reveal>
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TWO_TASKS.map((t, i) => {
              const Icon = TASK_ICONS[t.key];
              return (
                <Reveal as="li" key={t.key} delay={i * 0.06}>
                  <Link
                    href={t.href}
                    className="group flex h-full flex-col rounded-card bg-surface p-5 shadow-1 transition-shadow hover:shadow-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-full bg-surface-muted">
                        <Icon aria-hidden className="size-5" strokeWidth={1.5} />
                      </span>
                      <span className="rounded-pill bg-surface-muted px-2.5 py-1 text-xs font-semibold">
                        {t.kind}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold tracking-tight">{t.title}</h3>
                    <p className="mt-1 text-sm text-fg-muted">{t.question}</p>
                    <p className="mt-3 rounded-inner bg-surface-muted px-3 py-2 text-xs">
                      Output: {t.output}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold">
                      Open page
                      <ArrowRight
                        aria-hidden
                        className="size-4 transition-transform group-hover:translate-x-1"
                        strokeWidth={1.75}
                      />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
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
                Battery energy storage at industrial scale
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
              <span className="text-xs font-semibold tracking-wide uppercase">Why it is hard</span>
              <p className="text-[clamp(1.05rem,0.8rem+0.9vw,1.5rem)] leading-tight font-bold tracking-tight">
                Cells from one batch can age at different rates.
                <Cite refs={[4]} className="[&_a]:text-on-lime" />
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function ResearchQuestion() {
  return (
    <section
      id="question"
      aria-labelledby="question-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <div className="relative overflow-hidden rounded-shell bg-ink p-6 text-on-ink sm:p-10 lg:p-14">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgb(184_176_245/0.2),transparent_45%),radial-gradient(circle_at_5%_95%,rgb(217_242_107/0.12),transparent_40%)]"
          />
          <div className="relative">
            <p className="inline-flex rounded-pill bg-ink-muted px-3 py-1 text-xs font-semibold">
              03 · Research question
            </p>
            <h2 id="question-title" className="sr-only">
              Research question
            </h2>
            <blockquote className="mt-6 max-w-5xl text-[clamp(1.35rem,0.95rem+1.6vw,2.4rem)] leading-[1.18] font-semibold tracking-[-0.02em] text-balance">
              <span aria-hidden className="text-lime">
                “
              </span>
              {RESEARCH_QUESTION}
              <span aria-hidden className="text-lime">
                ”
              </span>
            </blockquote>
            <dl className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {QUESTION_TARGETS.map((t, i) => (
                <div
                  key={t.label}
                  className={cn(
                    "rounded-inner p-4",
                    i === 0 ? "bg-lime text-on-lime" : "bg-ink-muted text-on-ink",
                  )}
                >
                  <dt className={cn("text-xs", i === 0 ? "text-on-lime/75" : "text-on-ink-muted")}>
                    Target · {t.label}
                  </dt>
                  <dd className="num mt-1 text-2xl font-bold tracking-tight">{t.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Background() {
  return (
    <section
      id="background"
      aria-labelledby="background-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="background-title"
          kicker="04 · Background research"
          title="Why battery condition matters for industry."
          lead="Each claim links to its source in the reference list."
        />
      </Reveal>
      <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {BACKGROUND.map((b, i) => (
          <Reveal
            as="li"
            key={b.stat}
            delay={(i % 4) * 0.05}
            className={cn(
              "flex flex-col rounded-card p-card shadow-1",
              i === 0 ? "bg-ink-card text-on-ink" : "bg-surface",
            )}
          >
            <p className="num text-metric leading-none font-light tracking-tight">{b.stat}</p>
            <p
              className={cn("mt-2 text-xs font-semibold", i === 0 ? "text-lime" : "text-fg-muted")}
            >
              {b.statLabel}
            </p>
            <p className={cn("mt-4 text-sm", i === 0 ? "text-on-ink-muted" : "text-fg-muted")}>
              {b.text}
              <Cite refs={b.refs} className={i === 0 ? "[&_a]:text-lavender" : undefined} />
            </p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
