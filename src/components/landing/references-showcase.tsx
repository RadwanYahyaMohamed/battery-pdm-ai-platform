"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Check, ChevronDown, Copy, ExternalLink, Search } from "lucide-react";
import {
  BENCHMARK_COHORT_COUNT,
  INCIDENT_AND_MARKET_SOURCES,
  MANUSCRIPT_REFERENCES,
  OUR_PREPRINT_CITATIONS,
} from "@/data/paper-references";
import { PAPER_DOI } from "@/lib/seo";
import { cn } from "@/lib/utils";

type FilterTab = "all" | "paper" | "datasets" | "incidents";
type CitationFormat = "ieee" | "bibtex";

export function ReferencesShowcase() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<FilterTab>("all");
  const [query, setQuery] = useState("");
  const [citeFormat, setCiteFormat] = useState<CitationFormat>("ieee");
  const [copied, setCopied] = useState<CitationFormat | null>(null);

  const totalCount = MANUSCRIPT_REFERENCES.length + INCIDENT_AND_MARKET_SOURCES.length;

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPaper = useMemo(() => {
    if (tab === "incidents") return [];
    return MANUSCRIPT_REFERENCES.filter((r) => {
      if (tab === "datasets" && r.category !== "Dataset") return false;
      if (!normalizedQuery) return true;
      const hay =
        `[${r.n}] ${r.authors} ${r.title} ${r.venue} ${r.benchmarkCohort ?? ""}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [tab, normalizedQuery]);

  const filteredIncidents = useMemo(() => {
    if (tab === "paper" || tab === "datasets") return [];
    return INCIDENT_AND_MARKET_SOURCES.filter((s) => {
      if (!normalizedQuery) return true;
      const hay = `${s.code} ${s.title} ${s.source} ${s.detail}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [tab, normalizedQuery]);

  async function handleCopy(fmt: CitationFormat) {
    try {
      await navigator.clipboard.writeText(OUR_PREPRINT_CITATIONS[fmt]);
      setCopied(fmt);
      window.setTimeout(() => {
        setCopied((prev) => (prev === fmt ? null : prev));
      }, 2200);
    } catch {
      // Clipboard unavailable in restricted browser contexts.
    }
  }

  return (
    <div id="references" className="mt-16 scroll-mt-20">
      <div className="overflow-hidden rounded-3xl bg-paper-card shadow-editorial ring-1 ring-paper-line-strong transition-colors hover:ring-olive/45">
        {/* Prominent Collapsible Header Toggle */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="references-hub-panel"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full flex-col justify-between gap-5 p-6 text-left transition-colors hover:bg-paper-alt/40 sm:flex-row sm:items-center sm:p-9"
        >
          <div className="flex items-start gap-4 sm:items-center">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-olive-soft text-olive">
              <BookOpen aria-hidden className="size-6" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-2xl font-normal text-paper-ink sm:text-3xl">
                  Sources, References &amp; Citations
                </h3>
                <span className="num rounded-pill bg-paper-alt px-3 py-0.5 text-xs font-semibold text-olive ring-1 ring-paper-line">
                  {totalCount} Verified Sources · [1]–[{MANUSCRIPT_REFERENCES.length}] Paper +{" "}
                  {INCIDENT_AND_MARKET_SOURCES.length} Reports
                </span>
              </div>
              <p className="mt-1.5 text-sm text-paper-muted">
                Click to expand all 76 IEEE manuscript references, {BENCHMARK_COHORT_COUNT} public
                battery benchmark datasets, real-world incident sources, and IEEE / BibTeX citation
                export.
              </p>
            </div>
          </div>

          <span className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-pill border border-paper-line-strong bg-paper-alt px-5 text-xs font-semibold whitespace-nowrap text-paper-ink transition-colors hover:bg-charcoal hover:text-on-charcoal dark:hover:bg-paper-ink dark:hover:text-paper">
            {open ? "Collapse References" : "Expand References"}
            <ChevronDown
              aria-hidden
              className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
            />
          </span>
        </button>

        {/* Expandable Interactive Reference Hub */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="references-hub-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-paper-line"
            >
              <div className="space-y-6 p-6 sm:p-9">
                {/* Preprint Citation Copy Bar */}
                <div className="rounded-2xl bg-paper-alt p-5 ring-1 ring-paper-line">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-olive uppercase">
                        Cite Our Preprint · DOI {PAPER_DOI}
                      </p>
                      <p className="mt-1 text-xs text-paper-muted">
                        Amr Mousa Abdel-Haii, Radwan Yahia Mohamed, Abdalrhman Mohamed Adel — Assiut
                        STEM School (2026)
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        role="tablist"
                        aria-label="Citation format"
                        className="inline-flex rounded-pill border border-paper-line bg-paper-card p-1"
                      >
                        {(["ieee", "bibtex"] as const).map((fmt) => (
                          <button
                            key={fmt}
                            type="button"
                            role="tab"
                            aria-selected={citeFormat === fmt}
                            onClick={() => setCiteFormat(fmt)}
                            className={cn(
                              "rounded-pill px-3 py-1 text-xs font-semibold uppercase transition-colors",
                              citeFormat === fmt
                                ? "bg-charcoal text-on-charcoal dark:bg-paper-ink dark:text-paper"
                                : "text-paper-muted hover:text-paper-ink",
                            )}
                          >
                            {fmt}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy(citeFormat)}
                        className={cn(
                          "inline-flex h-9 items-center gap-1.5 rounded-pill px-4 text-xs font-semibold transition-colors",
                          copied === citeFormat
                            ? "bg-olive text-white dark:text-charcoal"
                            : "bg-olive-soft text-olive hover:bg-olive hover:text-white dark:hover:text-charcoal",
                        )}
                      >
                        {copied === citeFormat ? (
                          <>
                            <Check aria-hidden className="size-3.5" />
                            Copied {citeFormat.toUpperCase()}!
                          </>
                        ) : (
                          <>
                            <Copy aria-hidden className="size-3.5" />
                            Copy {citeFormat.toUpperCase()} Citation
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-xl border border-paper-line bg-paper-card p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-paper-ink">
                    {OUR_PREPRINT_CITATIONS[citeFormat]}
                  </pre>
                </div>

                {/* Category Filter Tabs & Search */}
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div
                    role="tablist"
                    aria-label="Filter references by category"
                    className="flex flex-wrap gap-2"
                  >
                    {(
                      [
                        { id: "all", label: `All (${totalCount})` },
                        {
                          id: "paper",
                          label: `IEEE Paper References (${MANUSCRIPT_REFERENCES.length})`,
                        },
                        {
                          id: "datasets",
                          label: `Benchmark Datasets (${BENCHMARK_COHORT_COUNT})`,
                        },
                        {
                          id: "incidents",
                          label: `Incident & Market Reports (${INCIDENT_AND_MARKET_SOURCES.length})`,
                        },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={tab === item.id}
                        onClick={() => setTab(item.id)}
                        className={cn(
                          "rounded-pill px-4 py-2 text-xs font-semibold transition-colors",
                          tab === item.id
                            ? "bg-charcoal text-on-charcoal dark:bg-paper-ink dark:text-paper"
                            : "border border-paper-line bg-paper-alt text-paper-muted hover:text-paper-ink",
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <label className="relative flex w-full items-center lg:w-72">
                    <Search
                      aria-hidden
                      className="pointer-events-none absolute left-3.5 size-4 text-paper-subtle"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Filter author, dataset, or [number]..."
                      aria-label="Filter references"
                      className="h-10 w-full rounded-pill border border-paper-line-strong bg-paper-alt pr-4 pl-10 text-xs text-paper-ink placeholder:text-paper-subtle focus:border-olive focus:outline-none"
                    />
                  </label>
                </div>

                {/* Filtered IEEE Manuscript References ([1] - [76]) */}
                {filteredPaper.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-semibold tracking-wider text-paper-muted uppercase">
                      {tab === "datasets"
                        ? `Benchmark Dataset Literature & Archives (${filteredPaper.length} entries spanning ${BENCHMARK_COHORT_COUNT} cohorts)`
                        : `IEEE Manuscript Bibliography (${filteredPaper.length} entries)`}
                    </p>
                    <ol className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                      {filteredPaper.map((r) => (
                        <li
                          key={r.id}
                          className="flex items-start gap-3 rounded-2xl border border-paper-line bg-paper-alt/65 p-4 text-xs leading-relaxed"
                        >
                          <span className="num w-9 shrink-0 font-bold text-olive">[{r.n}]</span>
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex flex-wrap items-center gap-1.5">
                              <span className="rounded-pill bg-paper-card px-2 py-0.5 text-[10px] font-semibold tracking-wide text-paper-muted uppercase ring-1 ring-paper-line">
                                {r.category}
                              </span>
                              {r.benchmarkCohort && (
                                <span className="rounded-pill bg-olive-soft px-2 py-0.5 text-[10px] font-semibold text-olive">
                                  {r.benchmarkCohort}
                                </span>
                              )}
                            </div>
                            <p className="text-paper-ink">
                              <span className="font-medium">{r.authors}</span>, &ldquo;{r.title}
                              ,&rdquo; <em className="text-paper-muted">{r.venue}</em>.
                            </p>
                            {r.url && (
                              <a
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1.5 inline-flex items-center gap-1 font-semibold text-olive underline-offset-2 hover:underline"
                              >
                                Open DOI / Source
                                <ExternalLink aria-hidden className="size-3" />
                              </a>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Filtered Incident & Market Sources */}
                {filteredIncidents.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-semibold tracking-wider text-terracotta uppercase">
                      Real-World Incidents &amp; Market Reports ({filteredIncidents.length})
                    </p>
                    <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                      {filteredIncidents.map((s) => (
                        <li
                          key={s.id}
                          className="flex items-start gap-3 rounded-2xl border border-paper-line bg-paper-alt/65 p-4 text-xs leading-relaxed"
                        >
                          <span className="num w-8 shrink-0 font-bold text-terracotta">
                            {s.code}
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="mb-1 inline-block rounded-pill bg-paper-card px-2 py-0.5 text-[10px] font-semibold tracking-wide text-paper-muted uppercase ring-1 ring-paper-line">
                              {s.category}
                            </span>
                            <p className="font-semibold text-paper-ink">{s.title}</p>
                            <p className="mt-0.5 text-paper-muted">{s.detail}</p>
                            <p className="mt-1 text-[11px] text-paper-subtle">{s.source}</p>
                            {s.url && (
                              <a
                                href={s.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 font-semibold text-olive underline-offset-2 hover:underline"
                              >
                                View Report
                                <ExternalLink aria-hidden className="size-3" />
                              </a>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {filteredPaper.length === 0 && filteredIncidents.length === 0 && (
                  <p className="rounded-2xl border border-paper-line bg-paper-alt p-6 text-center text-sm text-paper-muted">
                    No matching references for &ldquo;{query}&rdquo;. Clear search to view all{" "}
                    {totalCount} sources.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
