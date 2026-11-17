import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const COPY: Record<string, string> = {
  "/dashboard":
    "Voltage, current and temperature with device status. Shows a clearly labelled demo stream until the rig uploads real readings.",
  "/fault-diagnosis":
    "The fault-diagnosis pipeline, the 6 candidate classes and the safety rules. The classifier is not trained yet.",
  "/rul": "End-of-life thresholds (1.4 Ah and 1.6 Ah) and how RUL will be reported as a range.",
  "/models":
    "Offline RUL results on NASA data: Random Forest vs. trend baseline, health transfer, and pending edge tests.",
  "/datasets": "The datasets behind each model, and our evaluation protocol and metrics.",
  "/calibration":
    "Completed calibration of the INA219, DS18B20 and DHT11: error before and residual after correction.",
  "/business-model": "Our proposed Business Model Canvas, from prototype validation to pilots.",
};

export function Features() {
  const items = NAV_ITEMS.filter((n) => COPY[n.href]);
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="features-title"
          kicker="13 · The platform"
          title="Every result and its evidence, in one place."
        />
      </Reveal>
      <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => {
          const feature = i === 0;
          /** The last card closes the bento grid as a wide banner with a photo. */
          const banner = i === items.length - 1;
          /** The card before the banner fills the row next to it. */
          const beforeBanner = i === items.length - 2;
          return (
            <Reveal
              as="li"
              key={item.href}
              delay={(i % 3) * 0.05}
              className={cn(
                feature && "sm:col-span-2 lg:col-span-1 lg:row-span-2",
                banner && "sm:col-span-2 lg:col-span-2",
                beforeBanner && "sm:col-span-2 lg:col-span-1",
              )}
            >
              <Link
                href={item.href}
                className={cn(
                  "group relative flex h-full min-h-56 flex-col overflow-hidden rounded-card p-card shadow-1 transition-shadow duration-200 hover:shadow-2",
                  feature ? "bg-ink-card text-on-ink" : "bg-surface",
                  banner && "sm:pr-[calc(45%+var(--card-pad))]",
                )}
              >
                {banner && (
                  <div className="relative -mx-card -mt-card mb-6 aspect-[16/9] sm:absolute sm:inset-y-0 sm:right-0 sm:m-0 sm:aspect-auto sm:w-[45%]">
                    <Image
                      src={IMAGES.labBench.src}
                      alt={IMAGES.labBench.alt}
                      fill
                      sizes="(min-width: 640px) 45vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                {feature && (
                  <div className="relative -mx-card -mt-card mb-6 aspect-[16/10] lg:aspect-auto lg:flex-1">
                    <Image
                      src={IMAGES.bms.src}
                      alt={IMAGES.bms.alt}
                      fill
                      sizes="(min-width: 1024px) 33vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-full",
                      feature ? "bg-lime text-on-lime" : "bg-surface-muted",
                    )}
                  >
                    <item.icon aria-hidden className="size-5" strokeWidth={1.5} />
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-5 opacity-50 transition-[opacity,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="mt-5 text-xl font-bold tracking-tight">{item.label}</h3>
                <p className={cn("mt-2 text-sm", feature ? "text-on-ink-muted" : "text-fg-muted")}>
                  {COPY[item.href]}
                </p>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
