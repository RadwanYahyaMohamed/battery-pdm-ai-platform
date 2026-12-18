"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Award, BookOpen, ExternalLink, Maximize2, ShieldCheck, X } from "lucide-react";
import { ImageReveal, ScrollReveal } from "./scroll-motion";

const GOOGLE_SCHOLAR_URL =
  "https://scholar.google.com/citations?hl=en&user=WgCImDcAAAAJ&view_op=list_works&sortby=pubdate";
const RESEARCHGATE_URL = "https://www.researchgate.net/profile/Ahmed-Okilly";

const CREDENTIALS = [
  "B.Sc. (Honors) 2012 & M.Sc. 2017, Assiut University",
  "Ph.D. 2022 & Postdoctoral Researcher, KOREATECH (South Korea)",
  "Electrical Engineering Dept., Assiut University (verified aun.edu.eg)",
] as const;

const RESEARCH_AREAS = [
  "Power Electronics",
  "Power Systems",
  "Machine Learning",
  "Semiconductor Reliability",
] as const;

const SCHOLAR_METRICS = [
  { value: "189", label: "Total Citations (182 since 2021)" },
  { value: "9", label: "h-index (Google Scholar)" },
  { value: "9", label: "i10-index" },
] as const;

const RECENT_PUBLICATIONS = [
  {
    title:
      "Thermal-Stress-Induced Degradation Monitoring and Deep-Neural-Network-Driven Lifetime Prediction of IGBT Modules in a Two-Level SVPWM Inverter",
    venue: "Electronics, vol. 15, no. 8, Art. 1678 · 2026",
  },
  {
    title:
      "Estimation of Peak Junction Hotspot Temperature in Three-Level TNPC-IGBT Modules for Traction Inverters Through Chip-Level Modeling and Experimental Validation",
    venue: "Energies, vol. 18, no. 14, Art. 3829 · 2025",
  },
  {
    title:
      "Experimental Implementation of a 3-Level TNPC-IGBT Inverter for Uniform Stress Distribution and THD Mitigation: MPC-Driven Switching Optimization",
    venue: "IEEE Access · 2025",
  },
] as const;

export function AcademicSupervision() {
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  return (
    <section
      id="supervision"
      aria-labelledby="supervision-title"
      className="scroll-mt-16 border-t border-paper-line bg-paper py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-gutter">
        <ScrollReveal>
          <div className="max-w-3xl">
            <p className="inline-flex rounded-pill border border-paper-line bg-paper-alt px-3.5 py-1 text-xs font-medium tracking-widest text-olive uppercase">
              Academic Supervision
            </p>
            <h2
              id="supervision-title"
              className="mt-4 font-serif text-[clamp(2rem,1.4rem+2.3vw,3.35rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-paper-ink"
            >
              Guided by Reliability Engineering Research.
            </h2>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Supervisor Profile & Verified Scholarly Record */}
          <ScrollReveal className="lg:col-span-7">
            <div className="rounded-2xl bg-paper-card p-7 shadow-editorial ring-1 ring-paper-line sm:p-9">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <ImageReveal className="relative aspect-[9/10] w-40 shrink-0 overflow-hidden rounded-2xl bg-paper-alt ring-1 ring-paper-line sm:w-44">
                  <Image
                    src="/images/v4/supervisor-okilly.webp"
                    alt="Portrait of Dr. Ahmed H. Okilly, Assistant Professor of Electrical Engineering at Assiut University"
                    fill
                    quality={85}
                    sizes="180px"
                    className="rounded-2xl object-cover object-top"
                  />
                </ImageReveal>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-olive-soft px-3 py-1 text-xs font-semibold text-olive">
                    <Award aria-hidden className="size-3.5" />
                    Faculty Advisor
                  </span>
                  <h3 className="mt-3 font-serif text-2xl font-normal tracking-tight text-paper-ink sm:text-3xl">
                    Dr. Ahmed H. Okilly
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-paper-muted">
                    Assistant Professor of Electrical Engineering, Assiut University
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm text-paper-muted">
                    {CREDENTIALS.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {RESEARCH_AREAS.map((area) => (
                      <span
                        key={area}
                        className="rounded-pill border border-paper-line bg-paper-alt px-2.5 py-0.5 text-[11px] font-medium text-paper-ink"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Verified Google Scholar Metrics Strip */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {SCHOLAR_METRICS.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl bg-paper-alt px-4 py-3 ring-1 ring-paper-line"
                  >
                    <p className="stat-display text-2xl font-bold text-paper-ink">{m.value}</p>
                    <p className="mt-0.5 text-xs text-paper-muted">{m.label}</p>
                  </div>
                ))}
              </div>

              {/* Featured IEEE JESTPE Paper */}
              <div className="mt-5 rounded-xl bg-paper-alt p-5 ring-1 ring-olive/35 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-wide text-olive uppercase">
                    Featured IEEE Paper · IEEE JESTPE (2026)
                  </p>
                  <a
                    href="https://doi.org/10.1109/JESTPE.2026.3683721"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="num inline-flex items-center gap-1 text-[11px] font-semibold text-paper-muted underline-offset-2 hover:text-paper-ink hover:underline"
                  >
                    DOI: 10.1109/JESTPE.2026.3683721
                    <ExternalLink aria-hidden className="size-3" />
                  </a>
                </div>
                <p className="mt-2 text-base leading-snug font-semibold text-paper-ink">
                  Development of an Accelerated Thermal Cycling Test Setup and
                  Machine-Learning-Based Lifetime Prediction of IGBT Modules in Inverter Operation
                </p>
                <p className="mt-2 text-sm leading-relaxed text-paper-muted">
                  Random Forest RUL with{" "}
                  <span className="stat-display font-bold text-paper-ink">&lt; 4%</span> lifetime
                  error from only{" "}
                  <span className="stat-display font-semibold text-paper-ink">20–60%</span> of life
                  data — the same predictive-maintenance paradigm applied to power electronics.
                </p>
              </div>

              {/* Selected Peer-Reviewed Publications */}
              <div className="mt-5 border-t border-paper-line pt-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-paper-muted uppercase">
                  <BookOpen aria-hidden className="size-3.5 text-olive" />
                  Selected Recent Publications
                </p>
                <ul className="mt-3 space-y-2.5">
                  {RECENT_PUBLICATIONS.map((pub) => (
                    <li
                      key={pub.title}
                      className="rounded-xl border border-paper-line bg-paper-card px-4 py-3"
                    >
                      <p className="text-xs leading-snug font-semibold text-paper-ink">
                        {pub.title}
                      </p>
                      <p className="mt-1 text-[11px] text-paper-muted">{pub.venue}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Official Profile Buttons */}
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={GOOGLE_SCHOLAR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-pill bg-charcoal px-4 text-xs font-semibold text-on-charcoal transition-transform hover:scale-[1.02] dark:bg-paper-ink dark:text-paper"
                >
                  Google Scholar
                  <ExternalLink aria-hidden className="size-3.5" />
                </a>
                <a
                  href={RESEARCHGATE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-pill border border-paper-line-strong bg-paper-card px-4 text-xs font-semibold text-paper-ink transition-colors hover:bg-paper-alt"
                >
                  ResearchGate
                  <ExternalLink aria-hidden className="size-3.5 text-paper-muted" />
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Signed & Stamped Approval Form */}
          <ScrollReveal delay={0.08} className="lg:col-span-5">
            <div className="rounded-2xl bg-paper-card p-6 shadow-editorial ring-1 ring-paper-line">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-olive">
                  <ShieldCheck aria-hidden className="size-4" />
                  Signed &amp; Stamped Approval Form
                </p>
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-paper-alt px-3.5 py-1.5 text-xs font-semibold text-paper-ink ring-1 ring-paper-line transition-colors hover:bg-paper-card"
                >
                  <Maximize2 aria-hidden className="size-3.5" />
                  Inspect Signed Form
                </button>
              </div>

              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Inspect signed Assiut STEM School and ISEF academic supervision approval form"
                className="group relative mt-4 block aspect-[14/18] w-full overflow-hidden rounded-2xl bg-paper-alt ring-1 ring-paper-line transition-transform hover:scale-[1.01]"
              >
                <Image
                  src="/images/v4/supervision-approval-form.webp"
                  alt="Signed and stamped Assiut STEM School ISEF Academic Supervision Approval Form by Dr. Ahmed Hassan Hamed Okilly"
                  fill
                  quality={85}
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="rounded-2xl object-cover object-top"
                />
              </button>

              <p className="mt-3 text-xs leading-relaxed text-paper-muted">
                Signed &amp; stamped 16 Nov 2026 (Assiut STEM School &amp; Assiut University).
                Personal telephone number redacted for privacy.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Lightbox Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Signed Academic Supervision Approval Form"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-2xl overflow-auto rounded-2xl bg-paper-card p-3 shadow-editorial"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between px-2">
              <p className="text-xs font-semibold text-paper-ink">
                Academic Supervision Approval Form (Telephone Redacted)
              </p>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close modal"
                className="inline-flex size-10 items-center justify-center rounded-full bg-paper-alt text-paper-ink transition-colors hover:bg-paper-line"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="relative aspect-[1400/2304] w-full overflow-hidden rounded-xl bg-paper-alt">
              <Image
                src="/images/v4/supervision-approval-form.webp"
                alt="Full-size signed and stamped Academic Supervision Approval Form with personal phone redacted"
                fill
                quality={85}
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
