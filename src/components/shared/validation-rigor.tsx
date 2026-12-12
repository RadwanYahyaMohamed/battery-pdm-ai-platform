import { AlertTriangle, FlaskConical, ShieldAlert } from "lucide-react";
import { MathFormula } from "@/components/shared/math-formula";
import { cn } from "@/lib/utils";

interface RigorItem {
  title: string;
  metric: string;
  metricTex?: string;
  badge: string;
  detail: string;
}

const NEGATIVE_CONTROLS: RigorItem[] = [
  {
    title: "Scenario A Cross-Cell Label Shuffle",
    metric: "Ratio 0.844 < 1.10",
    badge: "Rejected",
    detail:
      "74-cell multi-group RUL model failed its pre-registered shuffle control and was intentionally withheld from deployment.",
  },
  {
    title: "146-Cell Cross-Lab LODO RF Collapse",
    metric: "151.8 vs. 73.2 EFC",
    badge: "Withheld",
    detail:
      "Cross-lab Random Forest degraded worse than linear baseline across unseen protocols, justifying own-trend TREND-W (46.27 → 15.76 EFC, −65.9% on NASA).",
  },
  {
    title: "E-CUI High-Resistance Credibility Bound",
    metric: "< 200 Ω · ≥ 400 Ω CE flip",
    metricTex: "R_{\\text{short}} < 200\\,\\Omega \\;\\cdot\\; \\ge 400\\,\\Omega\\text{ CE flip}",
    badge: "Audited",
    detail:
      "Emulated soft-short detection achieves 92.9–98.0% at 10–100 Ω; apparent separability at ≥ 400 Ω reflects a wrong-sign Coulombic-efficiency artifact.",
  },
];

const OPEN_BOUNDARIES: RigorItem[] = [
  {
    title: "Bench Supply Uncertainty (TUR < 1)",
    metric: "U95 = 0.21–0.26 V",
    metricTex: "U_{95} = 0.21\\text{--}0.26\\,\\text{V} \\quad (\\text{TUR} < 1)",
    badge: "GUM Budget",
    detail:
      "Exact rectangular–Gaussian uncertainty under GW Instek GPD-3303D display quantization yields TUR < 1; higher-grade reference calibration is planned for Stage S2.",
  },
  {
    title: "Breadboard Upstream Bus Resistance",
    metric: "R_up ≈ 1.86 ± 0.36 Ω",
    metricTex: "R_{\\text{up}} \\approx 1.86 \\pm 0.36\\,\\Omega",
    badge: "Hardware Bound",
    detail:
      "Upstream jumper and contact resistance explains the raw voltage droop compensated by inverse OLS; soldered Kelvin sensing is targeted for pilot enclosures.",
  },
  {
    title: "Cross-Cell CUSUM Clean-Run False Alarms",
    metric: "6.9–27.8% FA",
    badge: "Pre-Deployment",
    detail:
      "Cross-cell clean-run false alarms (6.9% on Samsung 25R) stay above the ≤ 5% target ceiling until per-cell CUSUM thresholds are tuned on ≥ 14 clean rig runs.",
  },
];

export function ValidationRigor({
  contained = true,
  className,
}: {
  contained?: boolean;
  className?: string;
}) {
  return (
    <section
      id="validation-rigor"
      aria-labelledby="validation-rigor-title"
      className={cn(contained && "mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter", className)}
    >
      <div className="rounded-shell border border-line-strong bg-surface p-6 shadow-1 sm:p-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-pill bg-warn-soft px-3.5 py-1 text-xs font-semibold text-warn-text">
              <FlaskConical aria-hidden className="size-3.5" strokeWidth={1.8} />
              Scientific Candor &amp; Pre-Registered Controls
            </span>
            <h2
              id="validation-rigor-title"
              className="mt-3 text-2xl leading-tight font-bold tracking-tight text-fg sm:text-3xl"
            >
              Validation Rigor &amp; Honest Boundaries
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Negative controls that failed pre-registered gates and physical hardware limits are
              published alongside headline benchmarks so deployment scope stays transparent.
            </p>
          </div>
          <span className="num self-start rounded-pill bg-ink px-3.5 py-1.5 text-xs font-semibold text-lime lg:self-auto">
            Zero Cherry-Picked Splits
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Negative Controls */}
          <div className="flex flex-col gap-3 rounded-card bg-ink-card p-5 text-on-ink shadow-2">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-muted text-lime">
                <ShieldAlert aria-hidden className="size-4" strokeWidth={1.8} />
              </span>
              <div>
                <h3 className="text-base font-bold tracking-tight">
                  Pre-Registered Negative Controls
                </h3>
                <p className="text-xs text-on-ink-muted">
                  Models &amp; regimes audited and withheld when controls failed
                </p>
              </div>
            </div>
            <ul className="mt-1 flex flex-col gap-2.5">
              {NEGATIVE_CONTROLS.map((item) => (
                <li key={item.title} className="rounded-inner bg-ink-muted/85 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-on-ink">{item.title}</p>
                    <span className="num rounded-pill bg-warn/20 px-2.5 py-0.5 text-[11px] font-bold text-warn">
                      {item.badge}
                    </span>
                  </div>
                  <p className="num mt-1 text-xs font-semibold text-lime">
                    {item.metricTex ? <MathFormula tex={item.metricTex} /> : item.metric}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-on-ink-muted">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Open Engineering Boundaries */}
          <div className="flex flex-col gap-3 rounded-card border border-line bg-surface-muted/65 p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-warn-soft text-warn-text">
                <AlertTriangle aria-hidden className="size-4" strokeWidth={1.8} />
              </span>
              <div>
                <h3 className="text-base font-bold tracking-tight text-fg">
                  Open Engineering &amp; Metrology Boundaries
                </h3>
                <p className="text-xs text-fg-muted">
                  Explicitly quantified hardware and calibration limits in Stage S1
                </p>
              </div>
            </div>
            <ul className="mt-1 flex flex-col gap-2.5">
              {OPEN_BOUNDARIES.map((item) => (
                <li
                  key={item.title}
                  className="rounded-inner border border-line bg-surface p-3.5 shadow-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-fg">{item.title}</p>
                    <span className="num rounded-pill bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold text-fg-muted">
                      {item.badge}
                    </span>
                  </div>
                  <p className="num mt-1 text-xs font-semibold text-indigo">
                    {item.metricTex ? <MathFormula tex={item.metricTex} /> : item.metric}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
