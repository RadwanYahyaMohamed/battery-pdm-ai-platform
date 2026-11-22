import Image from "next/image";
import { Check } from "lucide-react";
import { INDUSTRIAL_GALLERY } from "@/data/project";
import { IMAGES } from "@/lib/images";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function IndustrialGallery() {
  return (
    <section
      id="applications"
      aria-labelledby="applications-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="applications-title"
          kicker="Industrial Applications & Hardware"
          title="Engineered for critical backup power and autonomous fleets."
          lead="Built on low-cost calibrated sensing and local Raspberry Pi 5 compute. Current hardware validates single-cell 18650 physics; multi-cell pack scaling is a planned pilot phase."
        />
      </Reveal>

      <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {INDUSTRIAL_GALLERY.map((card, i) => {
          const img = IMAGES[card.imageKey];
          return (
            <Reveal as="li" key={card.key} delay={i * 0.05}>
              <article className="group flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-2">
                <div className="relative aspect-[16/11] overflow-hidden bg-ink">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(min-width: 1280px) 24vw, (min-width: 640px) 48vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04] motion-reduce:transform-none"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent"
                  />
                  <span className="absolute bottom-3 left-3 rounded-pill bg-lime px-3 py-1 text-[11px] font-bold text-on-lime shadow-1">
                    {card.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base leading-snug font-bold tracking-tight">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-fg-muted">{card.description}</p>
                  <ul className="mt-auto flex flex-col gap-1.5 pt-4">
                    {card.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2 text-xs font-medium text-fg">
                        <span className="grid size-4 shrink-0 place-items-center rounded-full bg-ok-soft text-ok-text">
                          <Check aria-hidden className="size-2.5" strokeWidth={2.5} />
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
