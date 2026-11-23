"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Camera, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { CalibrationPhoto } from "@/data/calibrationData";
import { cn } from "@/lib/utils";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";

export function LabPhotoGallery({
  photos,
  title = "Laboratory Photo Evidence — INA219 Session (22 Nov 2026)",
  subtitle = "Unedited physical bench photographs captured during the 235-sample INA219 calibration run. Click any photo to inspect full resolution.",
}: {
  photos: CalibrationPhoto[];
  title?: string;
  subtitle?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(
    () => setActiveIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length)),
    [photos.length],
  );
  const next = useCallback(
    () => setActiveIndex((i) => (i === null ? null : (i + 1) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, prev, next]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section
      aria-labelledby="lab-photo-gallery"
      className="rounded-card bg-surface p-card shadow-1"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted">
            <Camera aria-hidden className="size-5" strokeWidth={1.6} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 id="lab-photo-gallery" className="text-lg font-bold tracking-tight">
                {title}
              </h3>
              <EvidenceBadge kind="completed" label={`${photos.length} Real Lab Photos`} />
            </div>
            <p className="mt-1 text-xs text-fg-muted">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Responsive 3-column bento gallery */}
      <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        {photos.map((photo, idx) => {
          const isFeatured = Boolean(photo.featured);
          return (
            <li
              key={photo.id}
              className={cn(
                isFeatured ? "md:col-span-2 lg:col-span-6" : "md:col-span-1 lg:col-span-3",
              )}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Inspect ${photo.title} in full resolution`}
                className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface-muted/40 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-2 focus-visible:ring-2 focus-visible:ring-focus"
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden bg-ink",
                    isFeatured
                      ? "aspect-[16/10] lg:aspect-[16/11]"
                      : "aspect-[4/3] lg:aspect-[4/5]",
                  )}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={
                      isFeatured
                        ? "(min-width: 1024px) 46vw, 100vw"
                        : "(min-width: 1024px) 23vw, (min-width: 768px) 48vw, 100vw"
                    }
                    className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent"
                  />
                  <span className="absolute top-3 left-3 rounded-pill bg-lime px-2.5 py-1 text-[11px] font-bold text-on-lime shadow-1">
                    {photo.tag}
                  </span>
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-pill border border-white/15 bg-ink/75 px-2.5 py-1 text-[11px] font-semibold text-on-ink backdrop-blur-md transition-colors group-hover:bg-lime group-hover:text-on-lime">
                    <Expand aria-hidden className="size-3" />
                    Inspect
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-sm leading-snug font-bold tracking-tight text-fg">
                    {photo.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{photo.caption}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={close}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-card border border-white/15 bg-ink text-on-ink shadow-2"
            >
              {/* Lightbox Header */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 rounded-pill bg-lime px-2.5 py-0.5 text-[11px] font-bold text-on-lime">
                    {activePhoto.tag}
                  </span>
                  <span className="num text-xs text-on-ink-muted">
                    {activeIndex + 1} / {photos.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous lab photo"
                    className="grid size-9 place-items-center rounded-full bg-ink-muted text-on-ink transition-colors hover:bg-on-ink/15"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next lab photo"
                    className="grid size-9 place-items-center rounded-full bg-ink-muted text-on-ink transition-colors hover:bg-on-ink/15"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close photo lightbox"
                    className="ml-1 grid size-9 place-items-center rounded-full bg-lime text-on-lime transition-transform hover:scale-105"
                  >
                    <X className="size-4" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              {/* Full-resolution image frame */}
              <div className="relative flex min-h-[260px] flex-1 items-center justify-center bg-black/50 p-3 sm:p-5">
                <div className="relative h-[55dvh] w-full sm:h-[62dvh]">
                  <Image
                    src={activePhoto.src}
                    alt={activePhoto.alt}
                    fill
                    sizes="95vw"
                    className="object-contain"
                    priority
                  />
                </div>
              </div>

              {/* Technical caption footer */}
              <div className="border-t border-white/10 bg-ink-card px-4 py-3.5 sm:px-6">
                <p className="text-sm font-bold text-on-ink">{activePhoto.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-on-ink-muted">
                  {activePhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
