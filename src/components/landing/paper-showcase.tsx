"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Download, ExternalLink, FileText, Quote, Sparkles } from "lucide-react";
import {
  PAPER_DOI,
  PAPER_DOI_URL,
  PAPER_PDF_PATH,
  PAPER_TITLE,
  SITE_URL,
  TEAM_AFFILIATION,
} from "@/lib/seo";
import { cn } from "@/lib/utils";
import { MathFormula } from "@/components/shared/math-formula";
import { Reveal } from "./reveal";

type CitationFormat = "ieee" | "bibtex";

const HIGHLIGHTS = [
  {
    value: "4,678 L.E. (≈ $94)",
    label: "RPi 5 Station",
    detail: "Active BOM (4,898 L.E. w/ 2 spares)",
  },
  {
    value: "63.1–89.3%",
    label: "Calibration MAE Drop",
    detail: "n = 929 steady (1,022 logged)",
  },
  {
    value: "1.17 ms · 1,387/1,387",
    label: "TREND-W & Cross-ISA Parity",
    detail: "735 B footprint · ≤ 1.14×10⁻¹² EFC",
  },
  {
    value: "28/28 LOCO · 99.3%",
    label: "Samsung 25R & Fault Isolation",
    detail: "ANN 21.91 ± 0.83 EFC · p = 7.45×10⁻⁹",
  },
] as const;

const CITATIONS: Record<CitationFormat, string> = {
  ieee: `A. M. Abdel-Haii, R. Y. Mohamed, and A. M. Adel, "${PAPER_TITLE}," ${TEAM_AFFILIATION}, Preprint, 2026. doi: ${PAPER_DOI}. [Online]. Available: ${SITE_URL}`,
  bibtex: `@misc{abdelhaii2026calibration,
  author       = {Abdel-Haii, Amr Mousa and Mohamed, Radwan Yahia and Adel, Abdalrhman Mohamed},
  title        = {${PAPER_TITLE}},
  year         = {2026},
  publisher    = {ResearchGate},
  howpublished = {Preprint, ${TEAM_AFFILIATION}},
  doi          = {${PAPER_DOI}},
  url          = {${SITE_URL}}
}`,
};

export function PaperShowcase() {
  const [citeOpen, setCiteOpen] = useState(false);
  const [format, setFormat] = useState<CitationFormat>("ieee");
  const [copied, setCopied] = useState<CitationFormat | null>(null);

  async function handleCopy(targetFormat: CitationFormat) {
    try {
      await navigator.clipboard.writeText(CITATIONS[targetFormat]);
      setCopied(targetFormat);
      window.setTimeout(() => {
        setCopied((prev) => (prev === targetFormat ? null : prev));
      }, 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts; drawer stays open for manual copy.
    }
  }

  return (
    <section
      id="paper"
      aria-labelledby="paper-showcase-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <div className="relative overflow-hidden rounded-shell border border-line-strong bg-surface shadow-2">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Main Publication Content */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-xs font-semibold text-on-ink">
                    <Sparkles aria-hidden className="size-3.5 text-lime" strokeWidth={1.8} />
                    IEEE-Format Preprint · ResearchGate DOI
                  </span>
                  <a
                    href={PAPER_DOI_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="num inline-flex items-center gap-1.5 rounded-pill border border-line-strong bg-surface-muted px-3 py-1 text-xs font-medium text-fg-muted transition-colors hover:border-fg/30 hover:text-fg"
                  >
                    DOI: {PAPER_DOI}
                    <ExternalLink aria-hidden className="size-3" />
                  </a>
                </div>

                <h2
                  id="paper-showcase-title"
                  className="mt-5 text-2xl leading-[1.12] font-bold tracking-[-0.03em] text-balance text-fg sm:text-3xl"
                >
                  {PAPER_TITLE}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                  <strong className="font-semibold text-fg">
                    Amr Mousa Abdel-Haii, Radwan Yahia Mohamed, Abdalrhman Mohamed Adel
                  </strong>{" "}
                  — {TEAM_AFFILIATION}
                </p>

                {/* 4 Scannable Metric Pills */}
                <ul
                  aria-label="Key paper metrics"
                  className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  {HIGHLIGHTS.map((item) => (
                    <li
                      key={item.label}
                      className="flex flex-col justify-between rounded-inner border border-line bg-surface-muted/75 px-4 py-3"
                    >
                      <span className="num text-sm font-bold tracking-tight text-fg sm:text-[0.95rem]">
                        {item.value}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-fg-muted">{item.label}</span>
                      <span className="num mt-0.5 text-[11px] text-fg-subtle">{item.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1.5">
                  <a
                    href={PAPER_PDF_PATH}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-pill bg-ink px-5 text-sm font-semibold text-on-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <FileText aria-hidden className="size-4 text-lime" strokeWidth={1.8} />
                    Read Paper (PDF)
                  </a>
                  <a
                    href={PAPER_PDF_PATH}
                    download="calibration-audited-edge-battery-diagnostics.pdf"
                    aria-label="Download research paper PDF"
                    title="Download PDF (4.0 MB)"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface-muted text-fg transition-colors hover:bg-lime hover:text-on-lime"
                  >
                    <Download aria-hidden className="size-4" strokeWidth={1.8} />
                  </a>
                </div>

                <a
                  href={PAPER_DOI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-pill border border-line-strong bg-surface px-5 text-sm font-semibold text-fg transition-colors hover:bg-surface-muted"
                >
                  View on ResearchGate (DOI)
                  <ExternalLink aria-hidden className="size-4 text-fg-muted" strokeWidth={1.75} />
                </a>

                <button
                  type="button"
                  aria-expanded={citeOpen}
                  aria-controls="paper-citation-panel"
                  onClick={() => setCiteOpen((v) => !v)}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-pill px-5 text-sm font-semibold transition-colors",
                    citeOpen
                      ? "bg-lime text-on-lime"
                      : "bg-surface-muted text-fg hover:bg-surface-sunken",
                  )}
                >
                  <Quote aria-hidden className="size-4" strokeWidth={1.8} />
                  Copy Citation (IEEE / BibTeX)
                </button>
              </div>

              {/* Interactive Citation Drawer */}
              <AnimatePresence initial={false}>
                {citeOpen && (
                  <motion.div
                    id="paper-citation-panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 rounded-inner border border-line-strong bg-ink p-4 text-on-ink">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div
                          role="tablist"
                          aria-label="Citation format"
                          className="inline-flex rounded-pill bg-ink-muted p-1"
                        >
                          {(
                            [
                              { id: "ieee", label: "IEEE" },
                              { id: "bibtex", label: "BibTeX" },
                            ] as const
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={format === tab.id}
                              onClick={() => setFormat(tab.id)}
                              className={cn(
                                "rounded-pill px-3.5 py-1 text-xs font-semibold transition-colors",
                                format === tab.id
                                  ? "bg-lime text-on-lime"
                                  : "text-on-ink-muted hover:text-on-ink",
                              )}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleCopy(format)}
                          className={cn(
                            "inline-flex h-8 items-center gap-1.5 rounded-pill px-3.5 text-xs font-semibold transition-colors",
                            copied === format
                              ? "bg-ok text-white"
                              : "bg-ink-muted text-on-ink hover:bg-on-ink/15",
                          )}
                        >
                          {copied === format ? (
                            <>
                              <Check aria-hidden className="size-3.5" strokeWidth={2.2} />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy aria-hidden className="size-3.5" strokeWidth={1.8} />
                              Copy {format === "ieee" ? "IEEE" : "BibTeX"}
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="mt-3 overflow-x-auto rounded-control bg-black/35 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-on-ink/90">
                        {CITATIONS[format]}
                      </pre>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Publication Dossier Rail */}
            <aside className="flex flex-col justify-between gap-6 bg-ink-card p-6 text-on-ink sm:p-8 lg:col-span-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-lime uppercase">
                  Manuscript Dossier
                </p>
                <p className="mt-2 text-sm leading-relaxed text-on-ink-muted">
                  Full IEEE-format preprint documenting the GUM uncertainty budget, inverse OLS
                  calibration, Track A SOH/RUL prognostics, Track B 1 Hz Fault-ID v4, E-CUI emulated
                  short boundaries, and pre-registered negative controls.
                </p>
              </div>

              <dl className="flex flex-col divide-y divide-on-ink/10 text-xs">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-on-ink-muted">Target Hardware</dt>
                  <dd className="num text-right font-semibold text-on-ink">RPi 5 (4 GB, ARM64)</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-on-ink-muted">Active Station BOM</dt>
                  <dd className="num text-right font-semibold text-lime">4,678 L.E. (≈ $94)</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-on-ink-muted">Cross-ISA Parity</dt>
                  <dd className="num text-right font-semibold text-on-ink">
                    1,387/1,387 · <MathFormula tex="1.14 \times 10^{-12}" />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-on-ink-muted">Fault-ID Runtime</dt>
                  <dd className="num text-right font-semibold text-on-ink">
                    0.302–0.913 ms · ≤1.42 MB
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-on-ink-muted">Format &amp; Access</dt>
                  <dd className="num text-right font-semibold text-on-ink">
                    PDF (4.0 MB) · Open Access
                  </dd>
                </div>
              </dl>

              <p className="rounded-inner bg-ink-muted/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-on-ink-muted">
                Every figure reported across{" "}
                <span className="num font-semibold text-on-ink">pdm.engineer</span> is synchronized
                directly with this manuscript and its frozen experimental ledger.
              </p>
            </aside>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
