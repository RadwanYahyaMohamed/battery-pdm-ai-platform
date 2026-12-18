"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Quote,
  Sparkles,
  X,
} from "lucide-react";
import {
  PAPER_DOI,
  PAPER_DOI_URL,
  PAPER_PDF_PATH,
  PAPER_TITLE,
  SITE_URL,
  TEAM_AFFILIATION,
} from "@/lib/seo";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

type CitationFormat = "ieee" | "bibtex";

const TOTAL_PAGES = 25;

const QUICK_JUMP_PAGES = [
  { page: 1, label: "p.1 Abstract" },
  { page: 4, label: "p.4 Architecture" },
  { page: 7, label: "p.7 Calibration" },
  { page: 14, label: "p.14 Results" },
  { page: 17, label: "p.17 RPi 5" },
  { page: 22, label: "p.22 Conclusion" },
] as const;

function pageImageSrc(page: number) {
  return `/paper/pages/page-${String(page).padStart(2, "0")}.webp`;
}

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

  const [page, setPage] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goToPage = useCallback(
    (target: number) => {
      const clamped = Math.max(1, Math.min(TOTAL_PAGES, target));
      if (clamped === page) return;
      setDirection(clamped > page ? 1 : -1);
      setPage(clamped);
    },
    [page],
  );

  const prevPage = useCallback(() => goToPage(page - 1), [goToPage, page]);
  const nextPage = useCallback(() => goToPage(page + 1), [goToPage, page]);

  // Preload adjacent pages silently for instant flipping
  useEffect(() => {
    const neighbors = [page - 1, page + 1].filter((p) => p >= 1 && p <= TOTAL_PAGES);
    neighbors.forEach((p) => {
      const img = new window.Image();
      img.src = pageImageSrc(p);
    });
  }, [page]);

  // Keyboard navigation while zoom modal is open
  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      else if (e.key === "ArrowLeft") prevPage();
      else if (e.key === "ArrowRight") nextPage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen, prevPage, nextPage]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 36) return;
    if (delta < 0) nextPage();
    else prevPage();
  }

  function handleFlipperKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevPage();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      nextPage();
    }
  }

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

  const progressPct = (page / TOTAL_PAGES) * 100;

  return (
    <section
      id="paper"
      aria-labelledby="paper-showcase-title"
      className="mx-auto w-full max-w-7xl scroll-mt-16 px-gutter"
    >
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-paper-line bg-paper-card shadow-editorial">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Publication Details, 4 Metric Pills & Actions */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-pill bg-charcoal px-3.5 py-1.5 text-xs font-semibold text-on-charcoal">
                    <Sparkles aria-hidden className="size-3.5 text-olive-mid" strokeWidth={1.8} />
                    IEEE-Format Preprint · ResearchGate DOI
                  </span>
                  <a
                    href={PAPER_DOI_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="num inline-flex items-center gap-1.5 rounded-pill border border-paper-line bg-paper-alt px-3 py-1 text-xs font-medium text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink"
                  >
                    DOI: {PAPER_DOI}
                    <ExternalLink aria-hidden className="size-3" />
                  </a>
                </div>

                <h2
                  id="paper-showcase-title"
                  className="mt-5 font-serif text-2xl leading-[1.18] font-normal text-balance text-paper-ink sm:text-3xl"
                >
                  {PAPER_TITLE}
                </h2>

                <p className="mt-3 max-w-prose text-sm leading-relaxed text-paper-muted">
                  <strong className="font-semibold text-paper-ink">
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
                      className="flex flex-col justify-between rounded-xl border border-paper-line bg-paper-alt/80 px-4 py-3"
                    >
                      <span className="num text-sm font-bold tracking-tight text-paper-ink sm:text-[0.95rem]">
                        {item.value}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-paper-muted">
                        {item.label}
                      </span>
                      <span className="num mt-0.5 text-[11px] text-paper-subtle">
                        {item.detail}
                      </span>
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
                    className="inline-flex h-11 items-center gap-2 rounded-pill bg-charcoal px-5 text-sm font-semibold text-on-charcoal transition-transform hover:scale-[1.02] active:scale-[0.98] dark:bg-paper-ink dark:text-paper"
                  >
                    <FileText aria-hidden className="size-4 text-olive-mid" strokeWidth={1.8} />
                    Read Paper (PDF)
                  </a>
                  <a
                    href={PAPER_PDF_PATH}
                    download="calibration-audited-edge-battery-diagnostics.pdf"
                    aria-label="Download research paper PDF"
                    title="Download PDF (4.0 MB)"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-paper-line-strong bg-paper-alt text-paper-ink transition-colors hover:bg-olive-soft hover:text-olive"
                  >
                    <Download aria-hidden className="size-4" strokeWidth={1.8} />
                  </a>
                </div>

                <a
                  href={PAPER_DOI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-pill border border-paper-line-strong bg-paper-card px-5 text-sm font-semibold text-paper-ink transition-colors hover:bg-paper-alt"
                >
                  View on ResearchGate (DOI)
                  <ExternalLink
                    aria-hidden
                    className="size-4 text-paper-muted"
                    strokeWidth={1.75}
                  />
                </a>

                <button
                  type="button"
                  aria-expanded={citeOpen}
                  aria-controls="paper-citation-panel"
                  onClick={() => setCiteOpen((v) => !v)}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-pill px-5 text-sm font-semibold transition-colors",
                    citeOpen
                      ? "bg-olive-soft text-olive"
                      : "bg-paper-alt text-paper-ink hover:bg-paper-line",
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

            {/* Right Column: Interactive 25-Page Manuscript Page Flipper */}
            <aside
              aria-label="Interactive manuscript page flipper"
              tabIndex={0}
              onKeyDown={handleFlipperKeyDown}
              className="flex flex-col justify-between gap-4 border-t border-paper-line bg-paper-alt/70 p-5 focus-visible:outline-none sm:p-6 lg:col-span-5 lg:border-t-0 lg:border-l"
            >
              {/* Flipper Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-paper-ink uppercase">
                  <BookOpen aria-hidden className="size-4 text-olive" strokeWidth={1.8} />
                  Browse Manuscript
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="num rounded-pill bg-paper-card px-3 py-1 text-xs font-semibold text-paper-ink ring-1 ring-paper-line">
                    Page {page} / {TOTAL_PAGES}
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Expand manuscript page"
                    title="Expand / Zoom Page"
                    className="inline-flex h-10 items-center gap-1 rounded-pill border border-paper-line-strong bg-paper-card px-3 text-xs font-semibold text-paper-ink transition-colors hover:bg-charcoal hover:text-on-charcoal sm:h-8 sm:px-2.5"
                  >
                    <Maximize2 aria-hidden className="size-3.5 sm:size-3" />
                    <span>Zoom</span>
                  </button>
                </div>
              </div>

              {/* Paper Stage with Swipe & Prev/Next Arrows */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative mx-auto flex w-full max-w-[360px] items-center justify-center py-1"
              >
                {/* Left Arrow */}
                <button
                  type="button"
                  onClick={prevPage}
                  disabled={page <= 1}
                  aria-label="Previous page"
                  className="absolute -left-2 z-20 grid size-10 place-items-center rounded-full border border-paper-line-strong bg-paper-card/95 text-paper-ink shadow-editorial backdrop-blur transition-all hover:scale-105 hover:bg-charcoal hover:text-on-charcoal disabled:pointer-events-none disabled:opacity-30 sm:-left-3"
                >
                  <ChevronLeft aria-hidden className="size-4" strokeWidth={2.2} />
                </button>

                {/* Framed Paper Sheet */}
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label={`Zoom page ${page} of ${TOTAL_PAGES}`}
                  className="group relative aspect-[860/1112] w-full overflow-hidden rounded-xl border border-paper-line bg-white shadow-editorial transition-transform duration-200 hover:scale-[1.008]"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={page}
                      src={pageImageSrc(page)}
                      alt={`Research paper page ${page} of ${TOTAL_PAGES}`}
                      loading={page === 1 ? "eager" : "lazy"}
                      decoding="async"
                      initial={{ opacity: 0, x: direction * 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction * -18 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full w-full object-contain select-none"
                      draggable={false}
                    />
                  </AnimatePresence>
                  <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-pill bg-charcoal/85 px-2.5 py-1 text-[10px] font-semibold text-on-charcoal opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                    <Maximize2 aria-hidden className="size-3 text-olive-mid" />
                    Click to zoom
                  </span>
                </button>

                {/* Right Arrow */}
                <button
                  type="button"
                  onClick={nextPage}
                  disabled={page >= TOTAL_PAGES}
                  aria-label="Next page"
                  className="absolute -right-2 z-20 grid size-10 place-items-center rounded-full border border-paper-line-strong bg-paper-card/95 text-paper-ink shadow-editorial backdrop-blur transition-all hover:scale-105 hover:bg-charcoal hover:text-on-charcoal disabled:pointer-events-none disabled:opacity-30 sm:-right-3"
                >
                  <ChevronRight aria-hidden className="size-4" strokeWidth={2.2} />
                </button>
              </div>

              {/* Progress Bar + Quick-Jump Section Pills */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-paper-line">
                    <div
                      className="h-full rounded-pill bg-olive transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="num text-[11px] font-medium text-paper-muted">
                    ← / → or swipe
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_JUMP_PAGES.map((item) => {
                    const active = page === item.page;
                    return (
                      <button
                        key={item.page}
                        type="button"
                        onClick={() => goToPage(item.page)}
                        className={cn(
                          "num min-h-10 rounded-pill px-3 py-2 text-[11px] font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1",
                          active
                            ? "bg-charcoal text-on-charcoal dark:bg-olive-soft dark:text-olive"
                            : "border border-paper-line bg-paper-card text-paper-muted hover:border-paper-line-strong hover:text-paper-ink",
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </Reveal>

      {/* Expand / Zoom Lightbox Modal */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Manuscript reader — Page ${page} of ${TOTAL_PAGES}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between gap-3 bg-ink/90 p-3 backdrop-blur-md sm:p-6"
          >
            {/* Modal Top Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-4xl flex-wrap items-center justify-between gap-2 rounded-pill border border-on-ink/15 bg-ink-card/95 px-4 py-2 text-on-ink shadow-2"
            >
              <div className="flex items-center gap-2.5">
                <span className="num rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
                  Page {page} / {TOTAL_PAGES}
                </span>
                <span className="hidden text-xs text-on-ink-muted sm:inline">
                  Use ← / → keys or swipe to turn pages
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`${PAPER_PDF_PATH}#page=${page}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-ink-muted px-3 text-xs font-semibold text-on-ink transition-colors hover:bg-on-ink/15"
                >
                  <FileText aria-hidden className="size-3.5 text-lime" />
                  Open Full PDF
                </a>
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  aria-label="Close zoom reader"
                  className="grid size-8 place-items-center rounded-full bg-ink-muted text-on-ink transition-colors hover:bg-on-ink/20"
                >
                  <X aria-hidden className="size-4" />
                </button>
              </div>
            </div>

            {/* Modal Paper Viewport */}
            <div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative flex min-h-0 flex-1 items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={prevPage}
                disabled={page <= 1}
                aria-label="Previous page"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-on-ink/15 bg-ink-card text-on-ink shadow-2 transition-colors hover:bg-lime hover:text-on-lime disabled:opacity-30"
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>

              <div className="relative flex max-h-[76dvh] items-center justify-center overflow-hidden rounded-inner bg-white shadow-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pageImageSrc(page)}
                  alt={`Research paper page ${page} of ${TOTAL_PAGES}`}
                  className="max-h-[76dvh] w-auto max-w-[82vw] object-contain select-none"
                  draggable={false}
                />
              </div>

              <button
                type="button"
                onClick={nextPage}
                disabled={page >= TOTAL_PAGES}
                aria-label="Next page"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-on-ink/15 bg-ink-card text-on-ink shadow-2 transition-colors hover:bg-lime hover:text-on-lime disabled:opacity-30"
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>

            {/* Modal Quick-Jump Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-wrap justify-center gap-1.5"
            >
              {QUICK_JUMP_PAGES.map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => goToPage(item.page)}
                  className={cn(
                    "num rounded-pill px-3 py-1 text-xs font-semibold transition-colors",
                    page === item.page
                      ? "bg-lime text-on-lime"
                      : "bg-ink-card/90 text-on-ink-muted hover:text-on-ink",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
