"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Award, Maximize2, ShieldCheck, X } from "lucide-react";
import { ImageReveal, ScrollReveal } from "./scroll-motion";

const CREDENTIALS = [
  "B.Sc. (Honors) 2012 & M.Sc. 2017, Assiut University",
  "Ph.D. 2022 & Postdoctoral Researcher, KOREATECH (South Korea)",
  "Research focus: semiconductor reliability & IGBT lifetime estimation",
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
          {/* Supervisor Profile */}
          <ScrollReveal className="lg:col-span-7">
            <div className="rounded-2xl bg-paper-card p-7 shadow-editorial ring-1 ring-paper-line sm:p-9">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <ImageReveal className="relative aspect-[9/10] w-40 shrink-0 overflow-hidden rounded-xl bg-paper-alt ring-1 ring-paper-line sm:w-44">
                  <Image
                    src="/images/v4/supervisor-okilly.webp"
                    alt="Portrait of Dr. Ahmed H. Okilly, Assistant Professor of Electrical Engineering at Assiut University"
                    fill
                    quality={85}
                    sizes="180px"
                    className="object-cover object-top"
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
                  <ul className="mt-4 space-y-1.5 text-sm text-paper-muted">
                    {CREDENTIALS.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 rounded-xl bg-paper-alt p-6 ring-1 ring-paper-line">
                <p className="text-xs font-semibold tracking-wide text-olive uppercase">
                  Published IEEE Paper · IEEE JESTPE, Dec 2026
                </p>
                <p className="mt-2 text-base leading-snug font-semibold text-paper-ink">
                  Machine-learning lifetime prediction of IGBT modules
                </p>
                <p className="mt-2 text-sm leading-relaxed text-paper-muted">
                  Random Forest RUL with{" "}
                  <span className="stat-display font-bold text-paper-ink">&lt; 4%</span> lifetime
                  error from only{" "}
                  <span className="stat-display font-semibold text-paper-ink">20–60%</span> of life
                  data — the same predictive-maintenance paradigm applied to power electronics.
                </p>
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
                className="group relative mt-4 block aspect-[14/18] w-full overflow-hidden rounded-xl bg-paper-alt ring-1 ring-paper-line transition-transform hover:scale-[1.01]"
              >
                <Image
                  src="/images/v4/supervision-approval-form.webp"
                  alt="Signed and stamped Assiut STEM School ISEF Academic Supervision Approval Form by Dr. Ahmed Hassan Hamed Okilly"
                  fill
                  quality={85}
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover object-top"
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
