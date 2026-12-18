"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface LabCertificate {
  id: string;
  sensor: string;
  pageLabel: string;
  reviewer: string;
  date: string;
  src: string;
  alt: string;
  summary: string;
}

const LAB_CERTIFICATES: LabCertificate[] = [
  {
    id: "ina219-p1",
    sensor: "INA219",
    pageLabel: "Page 1 · Protocol & Setup",
    reviewer: "Assiut STEM School",
    date: "22–25 Nov 2026",
    src: "/images/v4/cert-ina219-p1.webp",
    alt: "INA219 signed school calibration certificate — page 1 showing scope and methodology",
    summary: "235 steady voltage & current readings against GPD-3303D and resistor bank.",
  },
  {
    id: "ina219-signed",
    sensor: "INA219",
    pageLabel: "Signed & Stamped Sign-Off",
    reviewer: "Girgis Nasrallah Ayoub",
    date: "25 Nov 2026",
    src: "/images/v4/cert-ina219-signed.webp",
    alt: "INA219 laboratory verification sign-off signed by Girgis Nasrallah Ayoub with school stamp",
    summary: "R² = 0.99995 (V) / 0.99958 (I) · Voltage MAE reduced 266.6 → 28.6 mV (−89.3%).",
  },
  {
    id: "ds18b20-p1",
    sensor: "DS18B20",
    pageLabel: "Page 1 · Two-Point Bath",
    reviewer: "Assiut STEM School",
    date: "24–25 Nov 2026",
    src: "/images/v4/cert-ds18b20-p1.webp",
    alt: "DS18B20 signed school calibration certificate — page 1 showing ice and boiling bath protocol",
    summary: "409 samples (323 steady-state) across ice-point 0 °C and boiling 99.65 °C.",
  },
  {
    id: "ds18b20-signed",
    sensor: "DS18B20",
    pageLabel: "Signed & Stamped Sign-Off",
    reviewer: "Emad Fawzy",
    date: "25 Nov 2026",
    src: "/images/v4/cert-ds18b20-signed.webp",
    alt: "DS18B20 laboratory verification sign-off signed by Emad Fawzy with school stamp",
    summary: "R² = 0.999974 · Steady MAE reduced 0.607 → 0.175 °C (−71.1%) inside ±0.5 °C goal.",
  },
  {
    id: "dht11-p1",
    sensor: "DHT11",
    pageLabel: "Page 1 · Dry-Air Enclosure",
    reviewer: "Assiut STEM School",
    date: "24–25 Nov 2026",
    src: "/images/v4/cert-dht11-p1.webp",
    alt: "DHT11 signed school calibration certificate — page 1 showing cross-sensor protocol",
    summary:
      "378 paired captures (371 valid, 7 zero dropouts gated) referenced to calibrated DS18B20.",
  },
  {
    id: "dht11-signed",
    sensor: "DHT11",
    pageLabel: "Signed & Stamped Sign-Off",
    reviewer: "Emad Fawzy",
    date: "25 Nov 2026",
    src: "/images/v4/cert-dht11-signed.webp",
    alt: "DHT11 laboratory verification sign-off signed by Emad Fawzy with school stamp",
    summary: "Fixed-offset correction (−0.87 °C) reduced ambient MAE 0.867 → 0.177 °C (−79.6%).",
  },
];

export function CertificateGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(
    () =>
      setActiveIndex((i) =>
        i === null ? null : (i - 1 + LAB_CERTIFICATES.length) % LAB_CERTIFICATES.length,
      ),
    [],
  );
  const next = useCallback(
    () => setActiveIndex((i) => (i === null ? null : (i + 1) % LAB_CERTIFICATES.length)),
    [],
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

  const active = activeIndex !== null ? LAB_CERTIFICATES[activeIndex] : null;

  return (
    <div>
      <p className="mb-6 text-sm text-paper-muted">Click a page to zoom in.</p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LAB_CERTIFICATES.map((cert, idx) => {
          const isSigned = cert.id.endsWith("-signed");
          return (
            <li key={cert.id}>
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Inspect ${cert.sensor} ${cert.pageLabel}`}
                className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-paper-line bg-paper text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-paper-line-strong hover:shadow-editorial focus-visible:ring-2 focus-visible:ring-focus"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-alt">
                  <Image
                    src={cert.src}
                    alt={cert.alt}
                    fill
                    sizes="(min-width: 1024px) 28vw, (min-width: 640px) 46vw, 100vw"
                    className="object-cover object-top transition-transform duration-500 ease-out-soft group-hover:scale-[1.02] motion-reduce:transform-none"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-transparent"
                  />
                  <span
                    className={cn(
                      "absolute top-3 left-3 rounded-pill px-2.5 py-1 text-[11px] font-semibold",
                      isSigned
                        ? "bg-charcoal text-on-charcoal"
                        : "border border-paper-line bg-paper-card/95 text-paper-ink backdrop-blur-sm",
                    )}
                  >
                    {cert.sensor} · {isSigned ? "Signed Sign-Off" : "Page 1"}
                  </span>
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-pill border border-white/20 bg-charcoal/80 px-2.5 py-1 text-[11px] font-semibold text-on-charcoal backdrop-blur-sm transition-colors group-hover:bg-paper-card group-hover:text-paper-ink">
                    <Expand aria-hidden className="size-3" />
                    Zoom
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-paper-ink">{cert.reviewer}</span>
                    <span className="num text-[11px] text-paper-subtle">{cert.date}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-paper-muted">{cert.summary}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {active && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${active.sensor} ${active.pageLabel}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={close}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-card border border-white/15 bg-charcoal text-on-charcoal shadow-2"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 rounded-pill bg-olive px-3 py-0.5 text-[11px] font-semibold text-white">
                    {active.sensor}
                  </span>
                  <span className="truncate text-xs font-medium text-on-charcoal">
                    {active.pageLabel}
                  </span>
                  <span className="num text-xs text-on-charcoal-muted">
                    {activeIndex + 1} / {LAB_CERTIFICATES.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous certificate page"
                    className="grid size-9 place-items-center rounded-full bg-charcoal-card text-on-charcoal transition-colors hover:bg-white/15"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next certificate page"
                    className="grid size-9 place-items-center rounded-full bg-charcoal-card text-on-charcoal transition-colors hover:bg-white/15"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close certificate lightbox"
                    className="ml-1 grid size-9 place-items-center rounded-full bg-paper text-paper-ink transition-transform hover:scale-105"
                  >
                    <X className="size-4" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <div className="relative flex min-h-[260px] flex-1 items-center justify-center bg-black/50 p-3 sm:p-5">
                <div className="relative h-[58dvh] w-full sm:h-[66dvh]">
                  <Image
                    src={active.src}
                    alt={active.alt}
                    fill
                    sizes="95vw"
                    className="object-contain"
                    priority
                  />
                </div>
              </div>

              <div className="border-t border-white/10 bg-charcoal-card px-4 py-3.5 sm:px-6">
                <p className="text-sm font-semibold text-on-charcoal">
                  {active.sensor} — {active.reviewer} ({active.date})
                </p>
                <p className="mt-1 text-xs leading-relaxed text-on-charcoal-muted">
                  {active.summary}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
