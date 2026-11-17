import { Award, GraduationCap, Users } from "lucide-react";
import { ABSTRACT, PROJECT } from "@/data/project";
import { CitedParagraph } from "./cite";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Abstract() {
  return (
    <section
      id="abstract"
      aria-labelledby="abstract-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading id="abstract-title" kicker="01 · Abstract" title={PROJECT.title} />
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-8">
          <article className="flex h-full flex-col rounded-card bg-surface p-card shadow-1">
            <CitedParagraph
              parts={ABSTRACT}
              className="text-base leading-relaxed text-pretty sm:text-lg"
            />
            <div className="mt-auto pt-8">
              <p className="text-xs font-semibold text-fg-muted">Keywords</p>
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Keywords">
                {PROJECT.keywords.map((k) => (
                  <li key={k} className="rounded-pill bg-surface-muted px-3 py-1.5 text-xs">
                    {k}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </Reveal>

        <Reveal delay={0.05} className="lg:col-span-4">
          <aside
            aria-label="Project facts"
            className="flex h-full flex-col gap-5 rounded-card bg-ink-card p-card text-on-ink shadow-2"
          >
            <div>
              <p className="text-xs font-semibold text-lime">Project {PROJECT.code}</p>
              <p className="mt-2 text-2xl leading-tight font-bold tracking-tight">
                {PROJECT.fair} · {PROJECT.category}
              </p>
            </div>
            <dl className="flex flex-col gap-3 text-sm">
              <Fact icon={Users} label="Team">
                {PROJECT.team.join(" and ")}
              </Fact>
              <Fact icon={GraduationCap} label="Academic supervision">
                {PROJECT.supervision.institution}
                <span className="block text-on-ink-muted">
                  {PROJECT.supervision.supervisor ?? "Supervisor name to be added"}
                </span>
              </Fact>
              <Fact icon={Award} label="Status">
                Research project, prototype stage. No awards or industrial results are claimed.
              </Fact>
            </dl>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}

function Fact({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Users;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 rounded-inner bg-ink-muted p-3.5">
      <Icon aria-hidden className="mt-0.5 size-[18px] shrink-0 text-lime" strokeWidth={1.5} />
      <div className="min-w-0">
        <dt className="text-xs text-on-ink-muted">{label}</dt>
        <dd className="mt-0.5 font-medium">{children}</dd>
      </div>
    </div>
  );
}
