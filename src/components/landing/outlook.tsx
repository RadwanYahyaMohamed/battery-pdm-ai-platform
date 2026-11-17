import Link from "next/link";
import { ArrowRight, Target } from "lucide-react";
import { CONCLUSION, NEXT_STEPS, PROJECT_STATUS, PURPOSE } from "@/data/project";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { cn } from "@/lib/utils";
import { Cite } from "./cite";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function ProjectStatus() {
  return (
    <section
      id="status"
      aria-labelledby="status-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="status-title"
          kicker="10 · Project status"
          title="What is done, and what still has to be verified."
          lead="Every stage carries an honest status. Planned stages show no results."
        />
      </Reveal>
      <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {PROJECT_STATUS.map((s, i) => (
          <Reveal
            as="li"
            key={s.title}
            delay={i * 0.05}
            className={cn(
              "flex flex-col gap-4 rounded-card p-card",
              s.status.startsWith("planned")
                ? "border-2 border-dashed border-line-strong"
                : "bg-surface shadow-1",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="num grid size-10 place-items-center rounded-full bg-surface-muted text-sm font-bold">
                {i + 1}
              </span>
              <EvidenceBadge kind={s.status} label={s.label} />
            </div>
            <h3 className="text-lg leading-snug font-bold tracking-tight">{s.title}</h3>
            <p className="text-sm text-fg-muted">{s.text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

export function FutureDirections() {
  return (
    <section
      id="future"
      aria-labelledby="future-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <SectionHeading
            id="future-title"
            kicker="11 · Future directions"
            title="Report where it works, and where it does not."
          />
          <div className="mt-8 rounded-card bg-ink-card p-card text-on-ink shadow-2">
            <span className="grid size-10 place-items-center rounded-full bg-lime text-on-lime">
              <Target aria-hidden className="size-[18px]" strokeWidth={1.5} />
            </span>
            <p className="mt-4 text-xs font-semibold text-lime">Purpose</p>
            <p className="mt-1 text-lg leading-snug font-semibold tracking-tight">{PURPOSE}</p>
          </div>
        </Reveal>
        <Reveal delay={0.05} className="lg:col-span-7">
          <div className="h-full rounded-card bg-surface p-card shadow-1">
            <h3 className="font-semibold">Next steps</h3>
            <ol className="mt-4 flex flex-col divide-y divide-line">
              {NEXT_STEPS.map((s, i) => (
                <li key={s.text} className="flex gap-4 py-3.5">
                  <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-lime text-xs font-bold text-on-lime">
                    {i + 1}
                  </span>
                  <p className="pt-1 text-sm">
                    {s.text}
                    <Cite refs={s.refs} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const KEY_RESULTS = [
  {
    value: "8.7",
    unit: "cycles",
    label: "RF RUL error (MAE)",
    detail: "vs 12.6 for the trend baseline, 3 cells, EOL 1.4 Ah",
  },
  { value: "0.89", unit: "R²", label: "RF goodness of fit", detail: "vs 0.68 for the baseline" },
  {
    value: "0.50",
    unit: "pp",
    label: "Health error (RF)",
    detail: "mean absolute, unseen cells, EOL 1.6 Ah",
  },
];

export function Conclusion() {
  return (
    <section
      id="conclusion"
      aria-labelledby="conclusion-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="conclusion-title"
          kicker="12 · Conclusion"
          title="Health transfers. Remaining cycles need the cell's own trend."
        />
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Reveal className="rounded-card bg-surface p-card shadow-1 lg:col-span-6">
          <ul className="flex flex-col gap-4">
            {CONCLUSION.map((c) => (
              <li key={c} className="flex gap-3 text-base text-pretty">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-fg" />
                {c}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.05} className="lg:col-span-6">
          <div className="flex h-full flex-col rounded-card bg-ink-card p-card text-on-ink shadow-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">Key offline results</p>
              <EvidenceBadge kind="offline" tone="dark" />
            </div>
            <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {KEY_RESULTS.map((r, i) => (
                <div
                  key={r.label}
                  className={cn(
                    "rounded-inner p-4",
                    i === 0 ? "bg-lime text-on-lime" : "bg-ink-muted",
                  )}
                >
                  <dt className={cn("text-xs", i === 0 ? "text-on-lime/75" : "text-on-ink-muted")}>
                    {r.label}
                  </dt>
                  <dd className="mt-1">
                    <span className="num text-metric leading-none font-light">{r.value}</span>{" "}
                    <span className="text-sm">{r.unit}</span>
                    <span
                      className={cn(
                        "mt-2 block text-xs",
                        i === 0 ? "text-on-lime/75" : "text-on-ink-muted",
                      )}
                    >
                      {r.detail}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-on-ink-muted">
              No fault-model results and no on-device timing exist yet. Industrial performance is
              not claimed.
            </p>
            <Link
              href="/models"
              className="mt-6 inline-flex h-12 items-center justify-center gap-2 self-start rounded-pill bg-lime px-6 text-sm font-semibold text-on-lime transition-transform hover:scale-[1.02]"
            >
              Full model evaluation <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
