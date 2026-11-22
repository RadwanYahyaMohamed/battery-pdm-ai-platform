"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, ChevronDown, ExternalLink } from "lucide-react";
import { REFERENCES } from "@/data/project";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function References() {
  const [open, setOpen] = useState(false);

  return (
    <section
      id="references"
      aria-labelledby="references-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <div className="overflow-hidden rounded-card bg-surface shadow-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="references-drawer"
            onClick={() => setOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-4 p-card text-left transition-colors hover:bg-surface-muted/60"
          >
            <div className="flex items-center gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-muted">
                <BookOpen aria-hidden className="size-5" strokeWidth={1.6} />
              </span>
              <div>
                <h2 id="references-title" className="text-lg font-bold tracking-tight">
                  Technical References &amp; Datasheets
                </h2>
                <p className="text-xs text-fg-muted">
                  {REFERENCES.length} curated sources — NASA PCoE, Jeong 2025 Samsung 25R, XJTU,
                  Tongji/KIT, RWTH ISEA, Cui et al. 2023, TI INA219 SBOS448G &amp; DS18B20.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-surface-muted px-3.5 py-2 text-xs font-semibold">
              {open ? "Hide" : "Expand"}
              <ChevronDown
                aria-hidden
                className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id="references-drawer"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-t border-line"
              >
                <ol className="grid grid-cols-1 gap-x-8 p-card pt-4 lg:grid-cols-2">
                  {REFERENCES.map((r) => (
                    <li
                      key={r.n}
                      id={`ref-${r.n}`}
                      className="flex scroll-mt-28 gap-3 border-b border-line py-3 text-xs leading-relaxed"
                    >
                      <span className="num w-6 shrink-0 font-semibold text-fg-muted">[{r.n}]</span>
                      <div className="min-w-0 flex-1">
                        <span className="mr-2 inline-flex rounded-pill bg-surface-muted px-2 py-0.5 text-[10px] font-semibold tracking-wide text-fg-muted uppercase">
                          {r.category}
                        </span>
                        <span>{r.text}</span>{" "}
                        {r.url && (
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold break-all text-indigo underline-offset-4 hover:underline"
                          >
                            Source
                            <ExternalLink aria-hidden className="size-3 shrink-0" />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}
