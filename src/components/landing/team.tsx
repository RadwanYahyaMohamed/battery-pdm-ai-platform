import Image from "next/image";
import { IMAGES } from "@/lib/images";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const MEMBERS = ["Team member 1", "Team member 2", "Team member 3", "Team member 4"];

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
              kicker="05 · Team"
              title="The people behind the rig."
              lead="Grade 12 STEM Capstone team. Names, roles and photos will be added before the exhibition."
            />
          </Reveal>
          <ul className="mt-8 grid grid-cols-2 gap-3">
            {MEMBERS.map((m, i) => (
              <Reveal
                as="li"
                key={m}
                delay={i * 0.05}
                className="flex items-center gap-3 rounded-pill bg-surface p-2 pr-4 shadow-1"
              >
                <Image
                  src={IMAGES.avatarPlaceholder.src}
                  alt={IMAGES.avatarPlaceholder.alt}
                  width={48}
                  height={48}
                  unoptimized
                  className="size-12 shrink-0 rounded-full"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{m}</span>
                  <span className="block truncate text-xs text-fg-muted">Role TBD</span>
                </span>
              </Reveal>
            ))}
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
