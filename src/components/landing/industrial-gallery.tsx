import Image from "next/image";
import { Check } from "lucide-react";
import { INDUSTRIAL_GALLERY } from "@/data/project";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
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
          kicker="Hardware Stack & Industrial Deployments"
          title="Built on calibrated edge hardware for critical power & mobile fleets."
          lead="Five core pillars—from the Raspberry Pi 5 compute node and 18650 bench instrumentation to UPS racks and warehouse AGVs."
        />
      </Reveal>

      {/* Visual-first 5-pillar Bento Grid (2 wide split cards + 3 visual cards below) */}
      <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-6">
        {INDUSTRIAL_GALLERY.map((card, i) => {
          const img = IMAGES[card.imageKey];
          const isWide = Boolean(card.wide);
          return (
            <Reveal
              as="li"
              key={card.key}
              delay={i * 0.05}
              className={cn(isWide ? "md:col-span-3" : "md:col-span-2")}
            >
              <article className="group flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-2">
                <div
                  className={cn(
                    "relative overflow-hidden bg-ink",
                    isWide ? "aspect-[16/10]" : "aspect-[16/11]",
                  )}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes={
                      isWide ? "(min-width: 768px) 48vw, 100vw" : "(min-width: 768px) 32vw, 100vw"
                    }
                    className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
                  />
                  <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-end justify-between gap-2">
                    <span className="rounded-pill bg-lime px-3 py-1 text-[11px] font-bold text-on-lime shadow-1">
                      {card.category}
                    </span>
                    <span className="num rounded-pill border border-white/15 bg-ink/70 px-2.5 py-1 text-[11px] font-medium text-on-ink backdrop-blur-md">
                      {card.spec}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base leading-snug font-bold tracking-tight sm:text-lg">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{card.description}</p>
                  <ul className="mt-auto flex flex-wrap gap-2 pt-4">
                    {card.highlights.map((h) => (
                      <li
                        key={h}
                        className="inline-flex items-center gap-1.5 rounded-pill bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-fg"
                      >
                        <Check aria-hidden className="size-3 text-ok-text" strokeWidth={2.5} />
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
