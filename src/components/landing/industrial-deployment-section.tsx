import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "./scroll-motion";

const COST_TIERS = [
  {
    price: "$5K–50K",
    name: "Battery Cycler",
    role: "Laboratory cell tester",
    detail: "High-precision reference cycling equipment confined to climate-controlled labs.",
    highlight: false,
  },
  {
    price: "$10K–70K+",
    name: "EIS Workstation",
    role: "Lab impedance analyzer",
    detail: "Bench electrochemical impedance analyzer — unsuitable for permanent per-rack rollout.",
    highlight: false,
  },
  {
    price: "$94",
    badge: "4,678 EGP · IN THE FIELD",
    name: "Our Calibrated Edge Node",
    role: "Per-battery continuous monitor",
    detail:
      "Not a replacement for lab equipment: an audited monitor cheap enough to sit beside every critical battery.",
    highlight: true,
  },
] as const;

const FACTORY_STEPS = [
  {
    step: "01",
    verb: "Mount",
    line: "Attach a node to each critical UPS string, tower bank, or storage rack.",
  },
  {
    step: "02",
    verb: "Calibrate Once",
    line: "Run a single pre-deployment inverse OLS fit against a reference meter.",
  },
  {
    step: "03",
    verb: "Monitor 1 Hz",
    line: "Continuous telemetry and fault check in under 1 ms on the device.",
  },
  {
    step: "04",
    verb: "Predict",
    line: "Remaining useful life (RUL) updates automatically after every discharge.",
  },
  {
    step: "05",
    verb: "Act",
    line: "Dashboard alert turns actionable — replace at the next planned stop.",
  },
] as const;

const ROADMAP_PHASES = [
  {
    phase: "Phase I",
    title: "Solder the bus",
    line: "Eliminate breadboard upstream resistance with Kelvin-sensed soldered power rails.",
  },
  {
    phase: "Phase II",
    title: "Per-cell alarm intervals",
    line: "Tighten CUSUM false-alarm thresholds on ≥ 14 clean rig cycles with calibrated RUL bounds.",
  },
  {
    phase: "Phase III",
    title: "Custom PCB (< $30)",
    line: "Migrate from breadboard + Pi 5 to an integrated Raspberry Pi Zero 2 W custom carrier PCB.",
  },
  {
    phase: "Phase IV",
    title: "4S–12S pack monitoring",
    line: "Multiplexed module sensing (~$6.7 compute/cell across 12S packs).",
  },
  {
    phase: "Phase V",
    title: "Certified abuse & desert pilots",
    line: "Validate safety tiers in certified facilities and launch hot-climate pilots in Benban & Abydos.",
  },
] as const;

export function IndustrialDeploymentSection() {
  return (
    <section
      id="deployment"
      aria-labelledby="cost-comparison-title"
      className="scroll-mt-16 border-t border-paper-line bg-paper py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-gutter">
        {/* Part 1: Cost Comparison & ROI (Slides 68 & 70) */}
        <ScrollReveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill border border-paper-line bg-paper-alt px-3.5 py-1 text-xs font-medium tracking-widest text-olive uppercase">
              Economics &amp; Scale Path
            </p>
            <h2
              id="cost-comparison-title"
              className="mt-4 font-serif text-[clamp(2rem,1.4rem+2.3vw,3.35rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-paper-ink"
            >
              Lab-Grade Ideas at a Fraction of the Price.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-pretty text-paper-muted sm:text-lg">
              Source: LabX lithium-ion test equipment price review; Paper Table II (bench power
              supplies excluded).
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {COST_TIERS.map((tier, idx) => (
            <ScrollReveal key={tier.name} delay={idx * 0.06} className="min-w-0">
              <div
                className={
                  tier.highlight
                    ? "flex h-full flex-col justify-between rounded-2xl bg-paper-card p-7 shadow-editorial ring-1 ring-olive/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgb(20_20_18/0.18)]"
                    : "flex h-full flex-col justify-between rounded-2xl bg-paper-alt/70 p-7 ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-1 hover:bg-paper-card hover:shadow-editorial"
                }
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={
                        tier.highlight
                          ? "rounded-pill bg-olive-soft px-3 py-0.5 text-[11px] font-bold text-olive"
                          : "rounded-pill bg-paper-card px-3 py-0.5 text-[11px] font-semibold text-paper-muted ring-1 ring-paper-line"
                      }
                    >
                      {tier.highlight && "badge" in tier ? tier.badge : tier.role}
                    </span>
                  </div>
                  <p className="stat-display mt-5 text-4xl font-bold text-paper-ink sm:text-5xl">
                    {tier.price}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-paper-ink">{tier.name}</p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-paper-muted">{tier.detail}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* ROI Highlight Callout (Slide 70) */}
        <ScrollReveal delay={0.14}>
          <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl bg-paper-alt p-6 ring-1 ring-paper-line sm:flex-row sm:items-center sm:p-8">
            <div className="min-w-0">
              <p className="stat-display text-2xl font-bold text-paper-ink sm:text-3xl">
                One avoided $100K+ outage pays for 1,000+ nodes.
              </p>
              <p className="mt-1.5 text-sm text-paper-muted">
                54% of data-center outages cost over $100,000 (Uptime Institute 2025) ÷ $94 per edge
                node — giving existing racks a warning voice.
              </p>
            </div>
            <Link
              href="/business-model"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-charcoal px-5 text-sm font-semibold whitespace-nowrap text-on-charcoal transition-transform hover:scale-[1.02] dark:bg-paper-ink dark:text-paper"
            >
              Unit Economics &amp; Canvas
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </ScrollReveal>

        {/* Part 2: How a Factory Uses It (Slide 65) + 5-Phase Roadmap Preview (Slide 78) */}
        <div className="mt-20 grid grid-cols-1 gap-12 border-t border-paper-line pt-16 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <ScrollReveal>
              <p className="text-xs font-medium tracking-widest text-olive uppercase">
                In a Real Plant · Operational Workflow
              </p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-paper-ink">
                How a Facility Uses It.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-paper-muted">
                No new AI skills needed on site: the maintenance crew reads clear thresholds and RUL
                windows directly on the dashboard.
              </p>
            </ScrollReveal>

            <ol className="mt-8 space-y-3">
              {FACTORY_STEPS.map((item, idx) => (
                <ScrollReveal key={item.step} as="li" delay={idx * 0.05}>
                  <div className="flex items-start gap-4 rounded-2xl bg-paper-card p-4 shadow-editorial ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-0.5 hover:ring-paper-line-strong">
                    <span className="num inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-olive-soft text-xs font-bold text-olive">
                      {item.step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-paper-ink">{item.verb}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-paper-muted">{item.line}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </ol>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <ScrollReveal>
              <p className="text-xs font-medium tracking-widest text-olive uppercase">
                Five-Phase Scale Path · Section VIII-C
              </p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-paper-ink">
                From Bench Prototype to Industry.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-paper-muted">
                Honest milestone progression from today&apos;s $94 Raspberry Pi 5 single-cell rig to
                sub-$30 custom PCBs and utility storage pilots.
              </p>
            </ScrollReveal>

            <div className="mt-8 space-y-3">
              {ROADMAP_PHASES.map((p, idx) => (
                <ScrollReveal key={p.phase} delay={idx * 0.05}>
                  <div className="rounded-2xl bg-paper-alt/80 p-4 ring-1 ring-paper-line transition-all duration-300 hover:-translate-y-0.5 hover:bg-paper-card hover:shadow-editorial">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="num text-xs font-bold tracking-wide text-olive uppercase">
                        {p.phase}
                      </span>
                      <span className="text-sm font-semibold text-paper-ink">{p.title}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-paper-muted">{p.line}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
