import Image from "next/image";
import { GraduationCap } from "lucide-react";
import { PROJECT } from "@/data/project";
import { IMAGES } from "@/lib/images";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Team() {
  return (
    <section
      id="team"
      aria-labelledby="team-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              id="team-title"
              kicker="14 · Team"
              title="The people behind the rig."
              lead={`${PROJECT.fair} research project ${PROJECT.code}. Photos of the team and the test rig will be added.`}
            />
          </Reveal>
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PROJECT.team.map((m, i) => (
              <Reveal
                as="li"
                key={m}
                delay={i * 0.05}
                className="flex items-center gap-3 rounded-pill bg-surface p-2 pr-4 shadow-1"
              >
                <Image
                  src={IMAGES.avatarPlaceholder.src}
                  alt=""
                  width={48}
                  height={48}
                  unoptimized
                  className="size-12 shrink-0 rounded-full"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{m}</span>
                  <span className="block truncate text-xs text-fg-muted">Researcher</span>
                </span>
              </Reveal>
            ))}
            <Reveal
              as="li"
              delay={0.1}
              className="flex items-center gap-3 rounded-pill bg-ink-card p-2 pr-4 text-on-ink shadow-1 sm:col-span-2"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-lime text-on-lime">
                <GraduationCap aria-hidden className="size-5" strokeWidth={1.5} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">
                  Academic supervision · {PROJECT.supervision.institution}
                </span>
                <span className="block truncate text-xs text-on-ink-muted">
                  {PROJECT.supervision.supervisor ?? "Supervisor name to be added"}
                </span>
              </span>
            </Reveal>
          </ul>
        </div>
        <Reveal delay={0.05} className="lg:col-span-7">
          <figure className="relative aspect-[3/2] overflow-hidden rounded-card shadow-1">
            <Image
              src={IMAGES.rigPlaceholder.src}
              alt={IMAGES.rigPlaceholder.alt}
              fill
              unoptimized
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
