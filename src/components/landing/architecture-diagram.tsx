import Image from "next/image";
import { Cloud, Cpu, LayoutDashboard, Radio, type LucideIcon } from "lucide-react";
import { IMAGES, type SiteImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

interface Node {
  step: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  items: string[];
  image?: SiteImage;
  tone: "light" | "lime" | "dark";
}

const NODES: Node[] = [
  {
    step: "01",
    icon: Radio,
    title: "Sensors",
    subtitle: "Single 18650 cell test rig",
    items: ["INA219: voltage & current", "DS18B20: cell surface °C", "DHT11: ambient °C"],
    image: IMAGES.circuit,
    tone: "light",
  },
  {
    step: "02",
    icon: Cpu,
    title: "Raspberry Pi 5",
    subtitle: "Edge AI inference",
    items: ["Acquisition & calibration", "Fault classifier", "RUL regressor"],
    image: IMAGES.raspberryPi,
    tone: "lime",
  },
  {
    step: "03",
    icon: Cloud,
    title: "Appwrite cloud",
    subtitle: "Wireless upload (Wi-Fi)",
    items: ["Database: readings & predictions", "Realtime events", "Storage"],
    tone: "dark",
  },
  {
    step: "04",
    icon: LayoutDashboard,
    title: "Dashboard",
    subtitle: "This web platform",
    items: ["Live monitoring", "Fault & RUL views", "Evaluation evidence"],
    tone: "light",
  },
];

/** Connector between nodes: horizontal on desktop, vertical on mobile, with a travelling dot. */
function Connector() {
  return (
    <li aria-hidden role="presentation" className="relative flex items-center justify-center">
      <div className="h-10 w-px border-l-2 border-dashed border-line-strong lg:h-px lg:w-full lg:border-t-2 lg:border-l-0" />
      <span className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 animate-[flow-y_2.4s_ease-in-out_infinite] rounded-full bg-indigo motion-reduce:hidden lg:top-1/2 lg:left-0 lg:translate-x-0 lg:-translate-y-1/2 lg:animate-[flow-x_2.4s_ease-in-out_infinite]" />
    </li>
  );
}

export function ArchitectureDiagram() {
  return (
    <section
      id="architecture"
      aria-labelledby="architecture-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="architecture-title"
          kicker="03 · System architecture"
          title="From the cell to the cloud in four steps."
          lead="Readings and predictions flow one way: sensors, then the edge device, then the cloud database, then this dashboard. Fault and RUL results travel as separate records."
        />
      </Reveal>

      <Reveal delay={0.05}>
        <ol
          className="mt-10 grid grid-cols-1 items-stretch lg:grid-cols-[1fr_48px_1fr_48px_1fr_48px_1fr]"
          aria-label="Data flow: sensors, Raspberry Pi 5, Appwrite cloud, dashboard"
        >
          {NODES.map((n, i) => [
            <li key={n.title} className="flex">
              <article
                className={cn(
                  "flex w-full flex-col overflow-hidden rounded-card shadow-1",
                  n.tone === "lime" && "bg-lime text-on-lime",
                  n.tone === "dark" && "bg-ink-card text-on-ink",
                  n.tone === "light" && "bg-surface",
                )}
              >
                {n.image && (
                  <div className="relative aspect-[16/9] bg-surface-muted">
                    <Image
                      src={n.image.src}
                      alt={n.image.alt}
                      fill
                      sizes="(min-width: 1024px) 22vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "grid size-11 place-items-center rounded-full",
                        n.tone === "lime"
                          ? "bg-ink text-on-ink"
                          : n.tone === "dark"
                            ? "bg-ink-muted"
                            : "bg-surface-muted",
                      )}
                    >
                      <n.icon aria-hidden className="size-5" strokeWidth={1.5} />
                    </span>
                    <span className="num text-sm font-semibold opacity-60">{n.step}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold tracking-tight">{n.title}</h3>
                  <p
                    className={cn(
                      "text-sm",
                      n.tone === "dark" ? "text-on-ink-muted" : "opacity-70",
                    )}
                  >
                    {n.subtitle}
                  </p>
                  <ul className="mt-4 flex flex-col gap-1.5 text-sm">
                    {n.items.map((it) => (
                      <li key={it} className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="size-1.5 shrink-0 rounded-full bg-current opacity-60"
                        />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </li>,
            i < NODES.length - 1 ? <Connector key={`c-${n.title}`} /> : null,
          ])}
        </ol>
      </Reveal>
    </section>
  );
}
