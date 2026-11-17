import { FlaskConical, GitBranch, Layers, TreePine } from "lucide-react";
import { DATA_PREPARATION, MODEL_SPEC, TRAINING_STEPS } from "@/data/project";
import { cn } from "@/lib/utils";
import { Cite } from "./cite";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Methods() {
  return (
    <section
      id="methods"
      aria-labelledby="methods-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="methods-title"
          kicker="05 · Methods & procedures"
          title="From raw aging data to a leakage-safe test."
          lead="The RUL track was built and tested offline in MATLAB. Fault-diagnosis data are prepared separately, so the two models never share data, labels or metrics."
        />
      </Reveal>

      {/* Data preparation: 4-step flow */}
      <h3 className="mt-12 text-xl font-bold tracking-tight">Data preparation</h3>
      <ol className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {DATA_PREPARATION.map((s, i) => (
          <Reveal
            as="li"
            key={s.step}
            delay={i * 0.05}
            className={cn(
              "relative flex flex-col rounded-card p-card shadow-1",
              i === 0 ? "bg-lime text-on-lime" : "bg-surface",
            )}
          >
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  "num grid size-10 place-items-center rounded-full text-sm font-bold",
                  i === 0 ? "bg-ink text-on-ink" : "bg-surface-muted",
                )}
              >
                {s.step}
              </span>
              {i < DATA_PREPARATION.length - 1 && (
                <span aria-hidden className="hidden text-xl opacity-40 xl:block">
                  →
                </span>
              )}
            </div>
            <h4 className="mt-4 text-lg font-bold tracking-tight">{s.title}</h4>
            <p className={cn("mt-2 text-sm", i === 0 ? "text-on-lime/80" : "text-fg-muted")}>
              {s.text}
              {"refs" in s && (
                <Cite refs={s.refs} className={i === 0 ? "[&_a]:text-on-lime" : ""} />
              )}
            </p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {s.chips.map((c) => (
                <li
                  key={c}
                  className={cn(
                    "num rounded-pill px-2.5 py-1 text-xs",
                    i === 0 ? "bg-ink/10" : "bg-surface-muted",
                  )}
                >
                  {c}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ol>

      {/* Training & evaluation */}
      <h3 className="mt-14 text-xl font-bold tracking-tight">Training & evaluation</h3>
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ol className="flex flex-col gap-3 lg:col-span-7">
          {TRAINING_STEPS.map((s, i) => (
            <Reveal
              as="li"
              key={s.step}
              delay={i * 0.05}
              className="flex gap-4 rounded-card bg-surface p-5 shadow-1"
            >
              <span className="num grid size-10 shrink-0 place-items-center rounded-full bg-lime text-sm font-bold text-on-lime">
                {s.step}
              </span>
              <div>
                <h4 className="font-semibold">
                  Step {s.step} · {s.title}
                </h4>
                <p className="mt-1 text-sm text-fg-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <Reveal className="flex flex-col rounded-card bg-ink-card p-card text-on-ink shadow-2">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-ink-muted">
                <TreePine aria-hidden className="size-[18px]" strokeWidth={1.5} />
              </span>
              <p className="font-semibold">{MODEL_SPEC.name}</p>
            </div>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {MODEL_SPEC.details.map((d) => (
                <li key={d} className="rounded-pill bg-ink-muted px-2.5 py-1 text-xs">
                  {d}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-2 text-xs text-on-ink-muted">
              <GitBranch aria-hidden className="size-4" strokeWidth={1.5} />
              Leave-one-battery-out
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-2.5">
              {MODEL_SPEC.folds.map((f) => (
                <div key={f.eol} className="rounded-inner bg-ink-muted p-3">
                  <dt className="text-xs text-on-ink-muted">{f.eol}</dt>
                  <dd className="num mt-1 text-2xl font-light">
                    {f.folds} <span className="text-sm text-on-ink-muted">folds</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal
            delay={0.05}
            className="flex gap-4 rounded-card border-2 border-dashed border-line-strong p-card"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted">
              <FlaskConical aria-hidden className="size-[18px]" strokeWidth={1.5} />
            </span>
            <div>
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                Fault model
                <span className="rounded-pill bg-surface-muted px-2 py-0.5 text-[11px] font-semibold text-fg-muted uppercase">
                  Planned
                </span>
              </p>
              <p className="mt-1 text-sm text-fg-muted">
                Same protocol with a run-wise split; confusion matrix, macro-F1, balanced accuracy.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-fg-muted">
        <Layers aria-hidden className="size-3.5" strokeWidth={1.5} />
        Cycle index, capacity and impedance are never used as inputs, so the model cannot read the
        answer from the data.
      </p>
    </section>
  );
}
