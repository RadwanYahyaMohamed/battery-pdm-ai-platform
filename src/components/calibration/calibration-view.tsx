"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  CloudUpload,
  Cpu,
  Droplets,
  Fan,
  FileDown,
  Gauge,
  Ruler,
  ShieldCheck,
  Thermometer,
  ThermometerSun,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CALIBRATION_SUMMARY,
  DHT11_CALIBRATION,
  DHT11_LAB_PHOTOS,
  DS18B20_CALIBRATION,
  DS18B20_LAB_PHOTOS,
  GUM_BUDGET,
  INA219_CALIBRATION,
  INA219_LAB_PHOTOS,
  UNIFIED_CALIBRATION_TABLE,
  type CalibrationSensorKey,
  type Dht11Window,
  type Ds18b20Point,
  type Ina219Plateau,
  type OlsFitSummary,
  type UnifiedCalibrationRow,
} from "@/data/calibrationData";
import { fmtSigned } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { MathFormula } from "@/components/shared/math-formula";
import { AnimatedCounter, ImageReveal, ScrollReveal } from "@/components/landing/scroll-motion";
import { BigStat, Chapter, ChartCard, Disclosure, Segmented } from "@/components/shared/chapter";
import { FlowArrow, PageScrollProgress, WeakCellGrid } from "@/components/shared/page-motion";
import { CertificateGallery } from "./certificate-gallery";
import { LabPhotoGallery } from "./lab-photo-gallery";

type Ina219Channel = "voltage" | "current";

const SENSOR_TABS: {
  key: CalibrationSensorKey;
  label: string;
  sublabel: string;
  samples: string;
  icon: typeof Zap;
}[] = [
  {
    key: "ina219",
    label: "INA219",
    sublabel: "Voltage and current",
    samples: "n = 235",
    icon: Zap,
  },
  {
    key: "ds18b20",
    label: "DS18B20",
    sublabel: "Cell temperature",
    samples: "n = 409",
    icon: Thermometer,
  },
  {
    key: "dht11",
    label: "DHT11",
    sublabel: "Room temperature",
    samples: "n = 378",
    icon: ThermometerSun,
  },
];

const INA_CHANNEL_TABS: { value: Ina219Channel; label: string }[] = [
  { value: "voltage", label: "Voltage" },
  { value: "current", label: "Current" },
];

const unifiedColumns: Column<UnifiedCalibrationRow>[] = [
  {
    key: "channel",
    header: "Sensor Channel",
    hideOnCard: true,
    cell: (r) => (
      <div>
        <span className="font-semibold text-fg">{r.channel}</span>
        <span className="block text-[11px] text-fg-muted">{r.bus}</span>
      </div>
    ),
  },
  {
    key: "samples",
    header: "Lab Samples",
    cell: (r) => <span className="num text-xs">{r.samplesLabel}</span>,
  },
  {
    key: "equation",
    header: "Inline Pi 5 Correction",
    cell: (r) => <MathFormula tex={r.correctionTex} className="text-xs text-fg" />,
  },
  {
    key: "fit",
    header: "Linearity / Model",
    align: "right",
    cell: (r) => <span className="num text-xs font-semibold text-indigo">{r.fitMetric}</span>,
  },
  {
    key: "mae",
    header: "Raw → Corrected MAE",
    align: "right",
    cell: (r) => <span className="num text-xs font-bold">{r.maeReduction}</span>,
  },
  {
    key: "spec",
    header: "Datasheet Spec",
    align: "right",
    cell: (r) => <span className="num text-xs text-fg-muted">{r.datasheetTolerance}</span>,
  },
  {
    key: "report",
    header: "Report",
    align: "right",
    cell: (r) => (
      <a
        href={r.reportHref}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 rounded-pill bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-fg transition-colors hover:bg-lime hover:text-on-lime"
      >
        <FileDown aria-hidden className="size-3" />
        PDF
      </a>
    ),
  },
];

const inaPlateauColumns: Column<Ina219Plateau>[] = [
  {
    key: "id",
    header: "Plateau (n)",
    hideOnCard: true,
    cell: (p) => (
      <span className="num font-semibold">
        {p.id} <span className="font-normal text-fg-muted">(n={p.samples})</span>
      </span>
    ),
  },
  {
    key: "ref",
    header: "Ref V / I",
    align: "right",
    cell: (p) => (
      <span className="num">
        {p.refV.toFixed(1)} V · {p.refIMa} mA
      </span>
    ),
  },
  {
    key: "rawV",
    header: "INA219 Voltage",
    align: "right",
    cell: (p) => (
      <span className="num">
        {p.rawV.toFixed(4)} ± {(p.sdV * 1000).toFixed(1)} mV
      </span>
    ),
  },
  {
    key: "errV",
    header: "V Error (Raw → Corr.)",
    align: "right",
    cell: (p) => (
      <span className="num">
        <span className="text-fg-muted">
          {fmtSigned(p.errVMv, 1)} mV ({fmtSigned(p.errVPct, 2)}%)
        </span>{" "}
        → <strong className="text-fg">{fmtSigned(p.resVMv, 1)} mV</strong>
      </span>
    ),
  },
  {
    key: "rawI",
    header: "INA219 Current",
    align: "right",
    cell: (p) => (
      <span className="num">
        {p.rawIMa.toFixed(2)} ± {p.sdIMa.toFixed(2)} mA
      </span>
    ),
  },
  {
    key: "errI",
    header: "I Error (Raw → Corr.)",
    align: "right",
    cell: (p) => (
      <span className="num">
        <span className="text-fg-muted">{fmtSigned(p.errIMa, 2)} mA</span> →{" "}
        <strong className="text-fg">{fmtSigned(p.resIMa, 2)} mA</strong>
      </span>
    ),
  },
  {
    key: "reff",
    header: "R_eff (Ω)",
    align: "right",
    cell: (p) => <span className="num font-semibold">{p.rEffOhm.toFixed(2)} Ω</span>,
  },
];

const ds18b20Columns: Column<Ds18b20Point>[] = [
  {
    key: "label",
    header: "Fixed Point (n)",
    hideOnCard: true,
    cell: (p) => <span className="num font-semibold">{p.label}</span>,
  },
  {
    key: "ref",
    header: "Reference (°C)",
    align: "right",
    cell: (p) => <span className="num">{p.refTempC.toFixed(1)} °C</span>,
  },
  {
    key: "raw",
    header: "Raw Mean ± SD (°C)",
    align: "right",
    cell: (p) => (
      <span className="num">
        {p.rawTempC.toFixed(3)} ± {p.sdTempC.toFixed(3)} °C
      </span>
    ),
  },
  {
    key: "err",
    header: "Raw Error (°C)",
    align: "right",
    cell: (p) => <span className="num text-fg-muted">{fmtSigned(p.errTempC, 3)} °C</span>,
  },
  {
    key: "corr",
    header: "Corrected T (°C)",
    align: "right",
    cell: (p) => <span className="num font-semibold">{p.corrTempC.toFixed(3)} °C</span>,
  },
  {
    key: "res",
    header: "Residual (°C)",
    align: "right",
    cell: (p) => <span className="num font-bold text-ok-text">{fmtSigned(p.resTempC, 3)} °C</span>,
  },
];

const dht11Columns: Column<Dht11Window>[] = [
  {
    key: "label",
    header: "Session Window",
    hideOnCard: true,
    cell: (w) => (
      <span className="font-semibold">
        {w.label} <span className="num font-normal text-fg-muted">(n={w.samples})</span>
      </span>
    ),
  },
  {
    key: "ref",
    header: "Cal. DS18B20 Ref (°C)",
    align: "right",
    cell: (w) => <span className="num">{w.refTempC.toFixed(2)} °C</span>,
  },
  {
    key: "raw",
    header: "DHT11 Raw ± SD (°C)",
    align: "right",
    cell: (w) => (
      <span className="num">
        {w.rawTempC.toFixed(3)} ± {w.sdTempC.toFixed(3)} °C
      </span>
    ),
  },
  {
    key: "err",
    header: "Raw Bias (°C)",
    align: "right",
    cell: (w) => <span className="num text-fg-muted">{fmtSigned(w.errTempC, 3)} °C</span>,
  },
  {
    key: "corr",
    header: "Corrected T (°C)",
    align: "right",
    cell: (w) => <span className="num font-semibold">{w.corrTempC.toFixed(2)} °C</span>,
  },
  {
    key: "res",
    header: "Residual (°C)",
    align: "right",
    cell: (w) => <span className="num font-bold text-ok-text">{fmtSigned(w.resTempC, 3)} °C</span>,
  },
];

const STATION_ZONES = [
  {
    zone: "01",
    title: "Power & cooling",
    line: "Ceramic load bank 10 cm from the cell, fan-cooled, so its heat never fools the sensors.",
    icon: Fan,
  },
  {
    zone: "02",
    title: "Calibrated sensing",
    line: "INA219 for voltage and current, DS18B20 on the cell, DHT11 for room temperature.",
    icon: Gauge,
  },
  {
    zone: "03",
    title: "Edge compute",
    line: "Raspberry Pi 5 mounted vertically on its own bracket.",
    icon: Cpu,
  },
] as const;

const SCALE_STEPS = [
  {
    title: "1 cell",
    line: "What our station tests: Samsung 18650, 3.6 V, 2.5 Ah.",
    visual: "cell",
  },
  {
    title: "Module",
    line: "Tens of cells in series and parallel.",
    visual: "module",
  },
  {
    title: "Pack / rack",
    line: "Hundreds to thousands of cells: UPS cabinets, storage plants, electric cars.",
    visual: "pack",
  },
] as const;

const AI_OFF_LAPTOP = [
  {
    verb: "It measures",
    line: "Real voltage, current and temperature, from sensors we calibrated ourselves.",
    icon: Gauge,
  },
  {
    verb: "It thinks",
    line: "Life prediction and fault naming run live on the Pi, in under 1 ms per reading.",
    icon: BrainCircuit,
  },
  {
    verb: "It protects",
    line: "Cuts power by itself: < 3.00 V, > 4.18 V, ≥ 55 °C or > 2.6 A.",
    icon: ShieldCheck,
  },
  {
    verb: "It reports",
    line: "Saves every reading offline, then syncs to the dashboard.",
    icon: CloudUpload,
  },
] as const;

const BENCH_PHOTOS = [
  {
    src: "/images/lab/ina219-2.webp",
    alt: "INA219 calibration bench with the GPD-3303D lab supply as reference",
    caption: "INA219: voltage and current vs. GPD-3303D",
  },
  {
    src: "/images/lab/ds18b20-1.webp",
    alt: "DS18B20 probe calibration in an ice bath",
    caption: "DS18B20: ice bath (0 °C) and boiling water",
  },
  {
    src: "/images/lab/dht11-2.webp",
    alt: "DHT11 room-temperature calibration next to the calibrated DS18B20",
    caption: "DHT11: room-temperature reference",
  },
] as const;

const ERROR_DROPS = [
  { pct: 89.3, sensor: "INA219 voltage", detail: "266.6 → 28.6 mV" },
  { pct: 63.1, sensor: "INA219 current", detail: "3.84 → 1.42 mA" },
  { pct: 71.1, sensor: "DS18B20 cell temp.", detail: "0.607 → 0.175 °C" },
  { pct: 79.6, sensor: "DHT11 room temp.", detail: "0.867 → 0.177 °C" },
] as const;

export function CalibrationView() {
  const [activeSensor, setActiveSensor] = useState<CalibrationSensorKey>("ina219");
  const [inaChannel, setInaChannel] = useState<Ina219Channel>("voltage");

  return (
    <div className="flex flex-col">
      <PageScrollProgress />
      {/* 1 · The station (deck slides 26 and 28) */}
      <Chapter
        kicker="The hardware"
        title="One station. Three zones."
        lead="Everything sits on one 40 × 40 cm board, laid out so the load's heat never reaches the sensors."
        className="border-t-0 pt-10 lg:pt-14"
      >
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <ImageReveal className="xl:col-span-7">
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-paper-line">
                <Image
                  src="/images/v4/bench-station-color.webp"
                  alt="The real benchtop monitoring station on its 40 x 40 cm board"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out-soft hover:scale-[1.03] motion-reduce:transform-none"
                  priority
                />
              </div>
              <figcaption className="mt-3 text-sm text-paper-muted">
                The station on the bench
              </figcaption>
            </figure>
          </ImageReveal>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <ImageReveal delay={0.08}>
              <figure>
                <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-paper-card ring-1 ring-paper-line">
                  <Image
                    src="/images/v4/station-cad-3d.webp"
                    alt="3D model of the station showing the three zones"
                    fill
                    sizes="(min-width: 1024px) 35vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-soft hover:scale-[1.03] motion-reduce:transform-none"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-paper-muted">
                  3D model by the team
                </figcaption>
              </figure>
            </ImageReveal>
            <ImageReveal delay={0.14}>
              <figure>
                <div className="relative aspect-[16/11] overflow-hidden rounded-2xl ring-1 ring-paper-line">
                  <Image
                    src="/images/v4/bench-top-view.webp"
                    alt="Top view of the station wiring and sensors"
                    fill
                    sizes="(min-width: 1024px) 35vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-soft hover:scale-[1.03] motion-reduce:transform-none"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-paper-muted">From above</figcaption>
              </figure>
            </ImageReveal>
          </div>
        </div>

        <ol className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-3">
          {STATION_ZONES.map((z, idx) => {
            const Icon = z.icon;
            return (
              <ScrollReveal key={z.zone} as="li" delay={idx * 0.08} className="min-w-0">
                <div className="border-t border-paper-line-strong pt-6">
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-full bg-olive-soft text-olive">
                      <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                    </span>
                    <span className="num text-sm text-paper-subtle">Zone {z.zone}</span>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-normal text-paper-ink">{z.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-paper-muted">{z.line}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </ol>

        <dl className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <BigStat value="40 × 40 cm" label="One board for the whole station" size="md" />
          <BigStat value="2.5 Ah" label="Samsung INR18650-25R test cell" size="md" />
          <BigStat
            value={<AnimatedCounter to={4678} suffix=" EGP" />}
            size="md"
            label="Cost of one node"
            detail="about $94"
            tone="olive"
          />
        </dl>
      </Chapter>

      {/* 2 · Why one cell (deck slide 27) */}
      <Chapter
        tone="alt"
        kicker="Why one cell"
        title="Every big battery is built from small cells."
        lead="A pack is only as strong as its weakest cell. So we monitor at the cell level, the building block itself."
      >
        <ol className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:gap-4">
          {SCALE_STEPS.map((step, idx) => (
            <Fragment key={step.title}>
              <ScrollReveal as="li" delay={idx * 0.15} className="h-full min-w-0">
                <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-paper-card ring-1 ring-paper-line transition-shadow duration-300 hover:shadow-editorial">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
                    {step.visual === "cell" && (
                      <Image
                        src="/images/curated/samsung-inr18650-25r.webp"
                        alt="Samsung INR18650-25R cell, the cell our station tests"
                        fill
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className="object-contain p-6 transition-transform duration-700 ease-out-soft hover:scale-105"
                      />
                    )}
                    {step.visual === "module" && (
                      <div className="absolute inset-0 grid place-items-center bg-paper-alt">
                        <WeakCellGrid />
                      </div>
                    )}
                    {step.visual === "pack" && (
                      <Image
                        src="/images/v4/datacenter-ups-cabinets.webp"
                        alt="Rows of UPS battery cabinets in a data center"
                        fill
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-out-soft hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <h3 className="font-serif text-2xl font-normal text-paper-ink">{step.title}</h3>
                    <p className="mt-2 text-base leading-relaxed text-paper-muted">{step.line}</p>
                  </div>
                </div>
              </ScrollReveal>
              {idx < SCALE_STEPS.length - 1 && (
                <li aria-hidden className="hidden items-center justify-center md:flex">
                  <FlowArrow delay={0.2 + idx * 0.15} />
                </li>
              )}
            </Fragment>
          ))}
        </ol>
        <ScrollReveal>
          <p className="mt-12 max-w-3xl font-serif text-[clamp(1.35rem,1.1rem+0.9vw,1.85rem)] leading-snug text-paper-ink">
            A Tesla Model S uses this same building block about 7,000 times. Next: one node for 4–12
            cells (Phase IV).
          </p>
        </ScrollReveal>
      </Chapter>

      {/* 3 · AI that leaves the laptop (deck slide 29) */}
      <Chapter
        kicker="Why we built a prototype"
        title="AI that leaves the laptop."
        lead="Most battery AI is only tested on a computer. Our station proves it works next to a real battery."
      >
        <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {AI_OFF_LAPTOP.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.verb} as="li" delay={idx * 0.07} className="min-w-0">
                <div className="border-t border-paper-line-strong pt-6">
                  <span className="grid size-12 place-items-center rounded-full bg-olive-soft text-olive">
                    <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-5 font-serif text-2xl font-normal text-paper-ink">
                    {item.verb}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-paper-muted">{item.line}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </ul>
        <ScrollReveal>
          <p className="mt-14 max-w-3xl font-serif text-[clamp(1.35rem,1.1rem+0.9vw,1.85rem)] leading-snug text-paper-ink">
            It is the product: the same node a plant would mount on each battery.
          </p>
        </ScrollReveal>
      </Chapter>

      {/* 4 · How we calibrated (deck slides 30 and 32) */}
      <Chapter
        tone="alt"
        kicker="Calibration"
        title="Cheap sensors are off. So we corrected them."
        lead="We checked every sensor against a trusted reference, then fixed it with one straight-line correction."
      >
        <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <BigStat
            value={<AnimatedCounter to={929} />}
            label="Steady readings used"
            detail="1,022 logged"
            tone="olive"
          />
          <BigStat value="GPD-3303D" label="Lab bench supply as the reference" size="md" />
          <BigStat
            value="0 / 99.65 °C"
            size="md"
            label="Ice bath and boiling water"
            detail="for the cell-temperature probe"
          />
        </dl>

        <ScrollReveal>
          <div className="mt-14 flex flex-col items-start gap-3 rounded-2xl bg-paper-card px-6 py-7 ring-1 ring-paper-line sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <p className="text-base text-paper-muted">Inverse OLS, fitted for every sensor</p>
            <MathFormula
              tex="\text{corrected} = a \times \text{raw} + b"
              className="text-xl text-paper-ink sm:text-2xl"
            />
          </div>
        </ScrollReveal>

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {BENCH_PHOTOS.map((photo, idx) => (
            <ImageReveal key={photo.src} delay={idx * 0.08}>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-paper-line">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-soft hover:scale-[1.03] motion-reduce:transform-none"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-paper-muted">{photo.caption}</figcaption>
              </figure>
            </ImageReveal>
          ))}
        </div>
      </Chapter>

      {/* 5 · Results (deck slide 31) */}
      <Chapter
        kicker="Calibration results"
        title="Error dropped on every sensor."
        lead="How much the average error shrank after calibration."
      >
        <ul className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          {ERROR_DROPS.map((row, idx) => (
            <ScrollReveal key={row.sensor} as="li" delay={idx * 0.07} className="min-w-0">
              <div className="border-t border-paper-line-strong pt-5">
                <p className="stat-display text-5xl leading-none font-bold text-olive 2xl:text-6xl">
                  −<AnimatedCounter to={row.pct} decimals={1} suffix="%" />
                </p>
                <p className="mt-4 text-base font-medium text-paper-ink">{row.sensor}</p>
                <p className="num mt-1 text-sm text-paper-muted">{row.detail}</p>
                <div className="mt-5 flex flex-col gap-1.5" aria-hidden>
                  <div className="h-2 w-full rounded-pill bg-terracotta/35" />
                  <motion.div
                    className="h-2 rounded-pill bg-olive"
                    initial={{ width: "100%" }}
                    whileInView={{ width: `${100 - row.pct}%` }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            </ScrollReveal>
          ))}
        </ul>
        <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-paper-muted">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="h-2 w-6 rounded-pill bg-terracotta/35" />
            Error before
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="h-2 w-6 rounded-pill bg-olive" />
            Error after
          </span>
        </p>

        <dl className="mt-16 grid grid-cols-1 gap-8 rounded-2xl bg-paper-card p-7 ring-1 ring-paper-line sm:grid-cols-3 sm:p-10">
          <div>
            <dt className="text-base font-medium text-paper-ink">Voltage uncertainty (U95)</dt>
            <dd className="stat-display mt-3 text-4xl font-bold text-paper-ink">0.21–0.26 V</dd>
            <dd className="mt-2 text-sm text-paper-muted">
              Limited by the 0.1 V display of the bench supply (GPD-3303D)
            </dd>
          </div>
          <div>
            <dt className="text-base font-medium text-paper-ink">Voltage calibration fit</dt>
            <dd className="stat-display mt-3 text-4xl font-bold text-paper-ink">R² = 0.99995</dd>
          </div>
          <div>
            <dt className="text-base font-medium text-paper-ink">Cell-probe thermal lag</dt>
            <dd className="stat-display mt-3 text-4xl font-bold text-paper-ink">τ = 38.5 s</dd>
            <dd className="mt-2 text-sm text-paper-muted">Measured</dd>
          </div>
        </dl>
        <p className="mt-5 text-sm text-paper-subtle">
          Source: our paper, Table III (n = 929 steady readings) and Section IV-E (GUM uncertainty
          budget).
        </p>
      </Chapter>

      {/* 6 · Signed school-lab approval (deck slide 33) */}
      <Chapter
        tone="alt"
        kicker="Calibration approval"
        title="Verified by our school labs."
        lead="Each calibration file was reviewed and signed by a laboratory supervisor at Assiut STEM School. Same files, same numbers as in our paper."
      >
        <CertificateGallery />
      </Chapter>

      {/* 7 · Interactive deep dive */}
      <Chapter
        id="sensor-explorer"
        kicker="Explore the data"
        title="Look inside each calibration."
        lead="Pick a sensor to see its readings against the reference, before and after correction."
      >
        <div
          id="sensor-explorer-tabs"
          className="sticky top-2 z-20 scroll-mt-4 rounded-2xl bg-paper-card/95 p-2 shadow-editorial ring-1 ring-paper-line backdrop-blur-md"
        >
          <div
            role="tablist"
            aria-label="Select calibrated sensor"
            className="grid grid-cols-1 gap-2 sm:grid-cols-3"
          >
            {SENSOR_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeSensor === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`sensor-panel-${tab.key}`}
                  onClick={() => setActiveSensor(tab.key)}
                  className={cn(
                    "relative flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors duration-300",
                    active ? "text-on-charcoal" : "text-paper-ink hover:bg-paper-alt",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sensor-tab-indicator"
                      aria-hidden
                      className="absolute inset-0 rounded-xl bg-charcoal"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <Icon
                    aria-hidden
                    className={cn(
                      "relative size-5 shrink-0",
                      active ? "text-olive-mid" : "text-olive",
                    )}
                    strokeWidth={1.7}
                  />
                  <span className="relative min-w-0">
                    <span className="block text-base font-semibold">{tab.label}</span>
                    <span
                      className={cn(
                        "block truncate text-sm",
                        active ? "text-on-charcoal-muted" : "text-paper-muted",
                      )}
                    >
                      {tab.sublabel}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSensor}
              id={`sensor-panel-${activeSensor}`}
              role="tabpanel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-8"
            >
              {activeSensor === "ina219" && (
                <Ina219TabContent channel={inaChannel} onChannelChange={setInaChannel} />
              )}
              {activeSensor === "ds18b20" && <Ds18b20TabContent />}
              {activeSensor === "dht11" && <Dht11TabContent />}
            </motion.div>
          </AnimatePresence>
        </div>

        <Disclosure
          className="mt-12"
          title="All three sensors in one table"
          hint="Corrections, fit quality, error before and after, datasheet spec, and the GUM budget"
        >
          <DataTable
            columns={unifiedColumns}
            rows={UNIFIED_CALIBRATION_TABLE}
            rowKey={(r) => r.id}
            cardTitle={(r) => <span className="font-semibold">{r.channel}</span>}
            caption="Summary of the INA219, DS18B20 and DHT11 calibrations"
          />
          <dl
            id="gum-budget"
            className="grid scroll-mt-6 grid-cols-1 gap-6 border-t border-paper-line pt-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <dt className="text-sm text-paper-muted">GUM expanded uncertainty</dt>
              <dd className="mt-1 text-lg font-semibold text-paper-ink">
                <MathFormula tex="U_{95} = 0.21\text{--}0.26\,\text{V}" />
              </dd>
              <dd className="mt-1 text-sm text-paper-muted">
                {GUM_BUDGET.distribution}; {GUM_BUDGET.turStatus}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-paper-muted">Breadboard lead drop</dt>
              <dd className="mt-1 text-lg font-semibold text-paper-ink">
                <MathFormula tex="R_{\text{up}} \approx 1.86 \pm 0.36\,\Omega" />
              </dd>
              <dd className="mt-1 text-sm text-paper-muted">Removed by the voltage correction</dd>
            </div>
            <div>
              <dt className="text-sm text-paper-muted">Probe lag and dropouts</dt>
              <dd className="mt-1 text-lg font-semibold text-paper-ink">
                <MathFormula tex="\hat{\tau} = 38.5\,\text{s}" />
              </dd>
              <dd className="mt-1 text-sm text-paper-muted">7 DHT11 0.0 °C dropouts filtered</dd>
            </div>
            <div>
              <dt className="text-sm text-paper-muted">Station cost</dt>
              <dd className="num mt-1 text-lg font-semibold text-paper-ink">
                {CALIBRATION_SUMMARY.stationBomActive}
              </dd>
              <dd className="num mt-1 text-sm text-paper-muted">
                {CALIBRATION_SUMMARY.stationBomWithSpares}
              </dd>
            </div>
          </dl>
        </Disclosure>
      </Chapter>
    </div>
  );
}

/* ── INA219 Tab ─────────────────────────────────────────────── */

function Ina219TabContent({
  channel,
  onChannelChange,
}: {
  channel: Ina219Channel;
  onChannelChange: (c: Ina219Channel) => void;
}) {
  const { plateaus, voltageFit, currentFit, ohmsLawAudit } = INA219_CALIBRATION;
  const activeFit = channel === "voltage" ? voltageFit : currentFit;

  const regressionData = plateaus.map((p) =>
    channel === "voltage"
      ? {
          label: p.id,
          ref: p.refV,
          raw: p.rawV,
          corrected: p.corrV,
        }
      : {
          label: p.id,
          ref: p.refIMa,
          raw: p.rawIMa,
          corrected: p.corrIMa,
        },
  );

  const errorComparisonData = [
    {
      stage: "Raw Sensor MAE",
      mae: activeFit.rawMae,
    },
    {
      stage: "Corrected MAE",
      mae: activeFit.postCorrMae,
    },
    {
      stage: "Datasheet / Ref Spec",
      mae: activeFit.datasheetToleranceValue,
    },
  ];

  return (
    <>
      <SensorHeaderBanner
        badge={INA219_CALIBRATION.statusLabel}
        sampleTag={`n = ${INA219_CALIBRATION.totalSamples} Samples · ${INA219_CALIBRATION.manualSnapshots} CAL_PT · ${INA219_CALIBRATION.plateauCount} Plateaus`}
        title="INA219: voltage and current"
        description="Checked at five steady points against the GPD-3303D bench supply, through a 47 Ω load."
        reportHref={INA219_CALIBRATION.reportHref}
        reportLabel={INA219_CALIBRATION.reportLabel}
        stats={[
          { label: "Voltage R²", value: voltageFit.rSquared!.toFixed(5), highlight: true },
          { label: "Current R²", value: currentFit.rSquared!.toFixed(5) },
          { label: "Ohm's Law R_eff", value: `${ohmsLawAudit.rEffMeanOhm} Ω` },
        ]}
      />

      {/* Regression Curve + Before/After MAE vs Datasheet Tolerance */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          title="INA219 reading vs. reference"
          icon={Ruler}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="n = 235 · 5 Plateaus" />}
          action={
            <Segmented
              tabs={INA_CHANNEL_TABS}
              value={channel}
              onChange={onChannelChange}
              label="INA219 channel selector"
            />
          }
          className="xl:col-span-7"
        >
          <RegressionLegend />

          <div className="h-[290px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={290}>
              <LineChart
                data={regressionData}
                margin={{ top: 12, right: 20, bottom: 26, left: 10 }}
              >
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="ref"
                  type="number"
                  domain={["dataMin - 0.5", "dataMax + 0.5"]}
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                  tickFormatter={(v: number) => (channel === "voltage" ? `${v} V` : `${v}`)}
                >
                  <Label
                    value={
                      channel === "voltage"
                        ? "Reference Voltage X (V, Bench PSU)"
                        : "Reference Current X (mA, Bench PSU)"
                    }
                    position="insideBottom"
                    offset={-16}
                    style={{ fill: "var(--fg-muted)", fontSize: 11, fontWeight: 600 }}
                  />
                </XAxis>
                <YAxis
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                  width={58}
                  tickFormatter={(v: number) => (channel === "voltage" ? `${v} V` : `${v}`)}
                >
                  <Label
                    value={channel === "voltage" ? "INA219 Reading R (V)" : "INA219 Reading R (mA)"}
                    angle={-90}
                    position="insideLeft"
                    offset={4}
                    style={{
                      fill: "var(--fg-muted)",
                      fontSize: 11,
                      fontWeight: 600,
                      textAnchor: "middle",
                    }}
                  />
                </YAxis>
                <Tooltip
                  formatter={(value, name) => {
                    const numVal = typeof value === "number" ? value : Number(value);
                    const suffix = channel === "voltage" ? " V" : " mA";
                    const digits = channel === "voltage" ? 4 : 2;
                    return [`${numVal.toFixed(digits)}${suffix}`, String(name)];
                  }}
                  labelFormatter={(label) =>
                    `Reference X = ${label} ${channel === "voltage" ? "V" : "mA"}`
                  }
                  contentStyle={{
                    borderRadius: "14px",
                    border: "1px solid var(--line-strong)",
                    backgroundColor: "var(--surface)",
                    color: "var(--fg)",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="linear"
                  dataKey="ref"
                  name="Ideal 1:1 (R = X)"
                  stroke="var(--fg-subtle)"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="linear"
                  dataKey="raw"
                  name="Raw INA219 (OLS Fit)"
                  stroke="var(--terracotta)"
                  strokeDasharray="6 4"
                  strokeWidth={2.5}
                  dot={{
                    r: 5,
                    fill: "var(--terracotta)",
                    stroke: "var(--paper)",
                    strokeWidth: 1.5,
                  }}
                />
                <Line
                  type="linear"
                  dataKey="corrected"
                  name="Corrected Output"
                  stroke="var(--olive)"
                  strokeWidth={2.5}
                  dot={{
                    r: 4.5,
                    fill: "var(--olive)",
                    stroke: "var(--paper-card)",
                    strokeWidth: 1.5,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <EquationFooter
            rawTex={activeFit.rawFitTex}
            corrTex={activeFit.correctionTex}
            rSquared={activeFit.rSquared}
          />
        </ChartCard>

        <ErrorComparisonPanel
          title={channel === "voltage" ? "Voltage error (mV)" : "Current error (mA)"}
          data={errorComparisonData}
          unit={activeFit.errorUnit}
          digits={channel === "voltage" ? 1 : 2}
          toleranceValue={activeFit.datasheetToleranceValue}
          toleranceLabel={activeFit.datasheetToleranceLabel}
          footnote={
            channel === "voltage"
              ? "Error down 89.3%: 266.6 → 28.6 mV."
              : "Error down 63.1%: 3.84 → 1.42 mA."
          }
        />
      </div>

      <Disclosure
        title="The numbers behind the INA219 correction"
        hint="Equations, the five test plateaus, and an Ohm's-law cross-check"
      >
        {/* OLS Equation Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <OlsEquationCard
            icon={Zap}
            title="Bus Voltage OLS Calibration"
            fit={voltageFit}
            highlightMetric="MAE 266.6 → 28.6 mV"
          />
          <OlsEquationCard
            icon={Activity}
            title="Load Current OLS Calibration"
            fit={currentFit}
            highlightMetric="MAE 3.84 → 1.42 mA"
          />
        </div>

        {/* Exact 5-Plateau Table */}
        <ChartCard
          title="INA219 5-Plateau Experimental Data (n = 235)"
          icon={ClipboardCheck}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="22 Nov 2026" />}
        >
          <DataTable
            columns={inaPlateauColumns}
            rows={plateaus}
            rowKey={(p) => p.id}
            cardTitle={(p) => (
              <span className="num">
                {p.id} · n={p.samples} ({p.refV} V / {p.refIMa} mA)
              </span>
            )}
            caption="Exact 5-plateau INA219 laboratory calibration results across 235 samples"
          />
        </ChartCard>

        {/* Ohm's Law Consistency Audit */}
        <PhysicalAuditSection
          id="ohms-audit"
          title="Ohm's Law Independent Consistency Audit"
          badgeLabel="Within 47 Ω ± 5% Tolerance"
          summary={`Across all five operating points, the ratio R_eff = V_raw / I_raw remained tightly invariant at ${ohmsLawAudit.rEffMeanOhm} ± ${ohmsLawAudit.rEffSdOhm} Ω (CV = ${ohmsLawAudit.cvPct}%), squarely inside the ceramic resistor's ${ohmsLawAudit.nominalBand} tolerance band—confirming intrinsic ADC linearity and isolating external lab artifacts.`}
          highlightLabel="Effective Load Resistance"
          highlightValue={`${ohmsLawAudit.rEffMeanOhm} ± ${ohmsLawAudit.rEffSdOhm} Ω`}
          highlightSub={`CV = ${ohmsLawAudit.cvPct}%`}
          notes={ohmsLawAudit.artifacts}
        />
      </Disclosure>

      {/* 3 Real Lab Photos */}
      <LabPhotoGallery
        photos={INA219_LAB_PHOTOS}
        title="INA219 session photos (22 Nov 2026)"
        subtitle="Unedited bench photos from the 235-sample run. Click a photo to enlarge."
      />
    </>
  );
}

/* ── DS18B20 Tab ────────────────────────────────────────────── */

function Ds18b20TabContent() {
  const { points, fit, bench, calPtSummary, physicalNotes } = DS18B20_CALIBRATION;

  // Steady-state points sorted by reference temperature for clean regression line
  const regressionData = points
    .filter((p) => !p.isCalPtOnly)
    .map((p) => ({
      label: p.id,
      ref: p.refTempC,
      raw: p.rawTempC,
      corrected: p.corrTempC,
    }));

  const errorComparisonData = [
    { stage: "Raw MAE (n=323)", mae: fit.rawMae },
    { stage: "Corrected MAE", mae: fit.postCorrMae },
    { stage: "CAL_PT MAE (n=52)", mae: calPtSummary.postCorrMae },
    { stage: "Datasheet (±0.5 °C)", mae: fit.datasheetToleranceValue },
  ];

  return (
    <>
      <SensorHeaderBanner
        badge={DS18B20_CALIBRATION.statusLabel}
        sampleTag={`n = ${DS18B20_CALIBRATION.totalSamples} Logged (${DS18B20_CALIBRATION.steadyStateSamples} Steady-State · ${DS18B20_CALIBRATION.calPtSnapshots} CAL_PT)`}
        title="DS18B20: cell temperature"
        description="Checked in an ice bath (0 °C) and in boiling water (about 99.65 °C)."
        reportHref={DS18B20_CALIBRATION.reportHref}
        reportLabel={DS18B20_CALIBRATION.reportLabel}
        stats={[
          { label: "Two-Point R²", value: fit.rSquared!.toFixed(6), highlight: true },
          { label: "Post-Corr. MAE", value: `${fit.postCorrMae.toFixed(3)} °C` },
          { label: "CAL_PT MAE", value: `${calPtSummary.postCorrMae.toFixed(3)} °C` },
        ]}
      />

      {/* Regression Curve + Before/After Error vs Datasheet Spec */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          title="DS18B20 reading vs. reference"
          icon={Ruler}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="n = 323 Equilibrium" />}
          className="xl:col-span-7"
        >
          <RegressionLegend />

          <div className="h-[290px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={290}>
              <LineChart
                data={regressionData}
                margin={{ top: 12, right: 20, bottom: 26, left: 10 }}
              >
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="ref"
                  type="number"
                  domain={[-5, 105]}
                  ticks={[0, 25, 50, 75, 100]}
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v} °C`}
                >
                  <Label
                    value="Fixed-Point Reference Temperature X (°C)"
                    position="insideBottom"
                    offset={-16}
                    style={{ fill: "var(--fg-muted)", fontSize: 11, fontWeight: 600 }}
                  />
                </XAxis>
                <YAxis
                  domain={[-5, 105]}
                  ticks={[0, 25, 50, 75, 100]}
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                  width={58}
                  tickFormatter={(v: number) => `${v} °C`}
                >
                  <Label
                    value="DS18B20 Reading R (°C)"
                    angle={-90}
                    position="insideLeft"
                    offset={4}
                    style={{
                      fill: "var(--fg-muted)",
                      fontSize: 11,
                      fontWeight: 600,
                      textAnchor: "middle",
                    }}
                  />
                </YAxis>
                <Tooltip
                  formatter={(value, name) => {
                    const numVal = typeof value === "number" ? value : Number(value);
                    return [`${numVal.toFixed(3)} °C`, String(name)];
                  }}
                  labelFormatter={(label) => `Reference X = ${Number(label).toFixed(1)} °C`}
                  contentStyle={{
                    borderRadius: "14px",
                    border: "1px solid var(--line-strong)",
                    backgroundColor: "var(--surface)",
                    color: "var(--fg)",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="linear"
                  dataKey="ref"
                  name="Ideal 1:1 (R = X)"
                  stroke="var(--fg-subtle)"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="linear"
                  dataKey="raw"
                  name="Raw DS18B20 (OLS Fit)"
                  stroke="var(--terracotta)"
                  strokeDasharray="6 4"
                  strokeWidth={2.5}
                  dot={{
                    r: 5,
                    fill: "var(--terracotta)",
                    stroke: "var(--paper)",
                    strokeWidth: 1.5,
                  }}
                />
                <Line
                  type="linear"
                  dataKey="corrected"
                  name="Corrected Output"
                  stroke="var(--olive)"
                  strokeWidth={2.5}
                  dot={{
                    r: 4.5,
                    fill: "var(--olive)",
                    stroke: "var(--paper-card)",
                    strokeWidth: 1.5,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <EquationFooter
            rawTex={fit.rawFitTex}
            corrTex={fit.correctionTex}
            rSquared={fit.rSquared}
          />
        </ChartCard>

        <ErrorComparisonPanel
          title="DS18B20 error (°C)"
          data={errorComparisonData}
          unit="°C"
          digits={3}
          toleranceValue={fit.datasheetToleranceValue}
          toleranceLabel={fit.datasheetToleranceLabel}
          footnote="Error down 71.1%: 0.607 → 0.175 °C, about 3× inside the ±0.5 °C datasheet spec."
        />
      </div>

      <Disclosure
        title="The numbers behind the DS18B20 correction"
        hint="Equation, ice-bath and boiling-water points, and error sources"
      >
        {/* OLS Equation Card + Fixed-Point Bench Specs */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <OlsEquationCard
              icon={Thermometer}
              title="DS18B20 Two-Point OLS Thermal Correction"
              fit={fit}
              highlightMetric="MAE 0.607 → 0.175 °C"
            />
          </div>
          <article className="flex flex-col justify-between rounded-card bg-surface p-card shadow-1 xl:col-span-5">
            <div>
              <p className="text-xs font-semibold text-fg-muted uppercase">
                Fixed-Point Hardware Specs
              </p>
              <h3 className="mt-1 text-base font-bold tracking-tight">
                Physical Reference Standards (0.0 °C &amp; 99.5–99.8 °C)
              </h3>
            </div>
            <dl className="mt-4 flex flex-col divide-y divide-line text-xs">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">1-Wire ROM ID</dt>
                <dd className="num font-semibold">{bench.romId.split(" ")[0]}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">Lower Fixed Point</dt>
                <dd className="num text-right font-semibold">0.0 °C ± 0.1 °C (Ice Slurry)</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">Upper Fixed Point</dt>
                <dd className="num text-right font-semibold">99.5 / 99.8 °C (Boiling Bath)</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">Safety Interlock Role</dt>
                <dd className="num text-right font-semibold text-ok-text">Cutoff T_cell ≥ 55 °C</dd>
              </div>
            </dl>
          </article>
        </div>

        {/* Exact Fixed-Point Results Table */}
        <ChartCard
          title="DS18B20 Steady-State Fixed-Point Analysis (n = 323 Equilibrium · 409 Logged)"
          icon={ClipboardCheck}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="23 Nov 2026" />}
        >
          <DataTable
            columns={ds18b20Columns}
            rows={points}
            rowKey={(p) => p.id}
            cardTitle={(p) => <span className="num">{p.label}</span>}
            caption="Exact DS18B20 two-point ice-bath and boiling-water fixed-point calibration metrics"
          />
        </ChartCard>

        {/* Physical Zero & Span Attribution */}
        <PhysicalAuditSection
          id="ds18b20-audit"
          title="Zero-Point & Span Error Attribution"
          badgeLabel="Verified Thermal Reference for DHT11"
          summary="Across 409 continuous samples (78 initial cool-down samples + 323 equilibrium samples + 8 probe-repositioning transients excluded from OLS), the DS18B20 demonstrated 0.057 °C ice-bath repeatability and serves as both the cell surface safety probe and the calibrated dry-air thermal reference for DHT11."
          highlightLabel="Post-Correction MAE"
          highlightValue="0.175 °C"
          highlightSub="RMSE 0.253 °C · Spec ±0.5 °C"
          notes={physicalNotes}
        />
      </Disclosure>

      {/* 3 Real Lab Photos */}
      <LabPhotoGallery
        photos={DS18B20_LAB_PHOTOS}
        title="DS18B20 session photos (23 Nov 2026)"
        subtitle="Ice bath, boiling water, and live readings. Click a photo to enlarge."
      />
    </>
  );
}

/* ── DHT11 Tab ──────────────────────────────────────────────── */

function Dht11TabContent() {
  const { windows, fit, humidityStats, calPtSummary, physicalNotes } = DHT11_CALIBRATION;

  const regressionData = [
    { label: "Low Ref (26.83 °C)", ref: 26.83, raw: 27.7, corrected: 26.83 },
    ...windows.map((w) => ({
      label: w.label,
      ref: w.refTempC,
      raw: w.rawTempC,
      corrected: w.corrTempC,
    })),
    { label: "High Ref (27.33 °C)", ref: 27.33, raw: 28.2, corrected: 27.33 },
  ].sort((a, b) => a.ref - b.ref);

  const errorComparisonData = [
    { stage: "Raw MAE (n=371)", mae: fit.rawMae },
    { stage: "Corrected MAE", mae: fit.postCorrMae },
    { stage: "CAL_PT MAE (n=15)", mae: calPtSummary.postCorrMae },
    { stage: "Datasheet (±2.0 °C)", mae: fit.datasheetToleranceValue },
  ];

  return (
    <>
      <SensorHeaderBanner
        badge={DHT11_CALIBRATION.statusLabel}
        sampleTag={`n = ${DHT11_CALIBRATION.totalSamples} Logged (${DHT11_CALIBRATION.validSamples} Valid Paired · ${DHT11_CALIBRATION.droppedSamples} Dropouts Filtered)`}
        title="DHT11: room temperature and humidity"
        description="Checked side by side with the calibrated DS18B20 in dry room air."
        reportHref={DHT11_CALIBRATION.reportHref}
        reportLabel={DHT11_CALIBRATION.reportLabel}
        stats={[
          { label: "Post-Corr. MAE", value: `${fit.postCorrMae.toFixed(3)} °C`, highlight: true },
          { label: "Valid Capture", value: `${DHT11_CALIBRATION.validCaptureRatePct}%` },
          { label: "Dry-Air RH", value: `${humidityStats.meanPct}%` },
        ]}
      />

      {/* Paired Offset Chart + Before/After MAE vs ±2.0 °C Spec */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          title="DHT11 reading vs. calibrated DS18B20"
          icon={Ruler}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="n = 371 Valid Paired" />}
          className="xl:col-span-7"
        >
          <RegressionLegend />

          <div className="h-[290px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={290}>
              <LineChart
                data={regressionData}
                margin={{ top: 12, right: 20, bottom: 26, left: 10 }}
              >
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="ref"
                  type="number"
                  domain={[26.8, 27.36]}
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v.toFixed(2)} °C`}
                >
                  <Label
                    value="Calibrated DS18B20 Reference Temperature X (°C)"
                    position="insideBottom"
                    offset={-16}
                    style={{ fill: "var(--fg-muted)", fontSize: 11, fontWeight: 600 }}
                  />
                </XAxis>
                <YAxis
                  domain={[26.6, 28.5]}
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--line-strong)" }}
                  tickLine={false}
                  width={60}
                  tickFormatter={(v: number) => `${v.toFixed(1)} °C`}
                >
                  <Label
                    value="DHT11 Temperature R (°C)"
                    angle={-90}
                    position="insideLeft"
                    offset={4}
                    style={{
                      fill: "var(--fg-muted)",
                      fontSize: 11,
                      fontWeight: 600,
                      textAnchor: "middle",
                    }}
                  />
                </YAxis>
                <Tooltip
                  formatter={(value, name) => {
                    const numVal = typeof value === "number" ? value : Number(value);
                    return [`${numVal.toFixed(3)} °C`, String(name)];
                  }}
                  labelFormatter={(label) => `DS18B20 Ref X = ${Number(label).toFixed(2)} °C`}
                  contentStyle={{
                    borderRadius: "14px",
                    border: "1px solid var(--line-strong)",
                    backgroundColor: "var(--surface)",
                    color: "var(--fg)",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="linear"
                  dataKey="ref"
                  name="Ideal 1:1 (R = X)"
                  stroke="var(--fg-subtle)"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="linear"
                  dataKey="raw"
                  name="Raw DHT11 (+0.87 °C Offset)"
                  stroke="var(--terracotta)"
                  strokeDasharray="6 4"
                  strokeWidth={2.5}
                  dot={{
                    r: 5,
                    fill: "var(--terracotta)",
                    stroke: "var(--paper)",
                    strokeWidth: 1.5,
                  }}
                />
                <Line
                  type="linear"
                  dataKey="corrected"
                  name="Corrected (T_raw − 0.87 °C)"
                  stroke="var(--olive)"
                  strokeWidth={2.5}
                  dot={{
                    r: 4.5,
                    fill: "var(--olive)",
                    stroke: "var(--paper-card)",
                    strokeWidth: 1.5,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <EquationFooter
            rawTex={fit.rawFitTex}
            corrTex={fit.correctionTex}
            rSquared={null}
            note={fit.fitNote}
          />
        </ChartCard>

        <ErrorComparisonPanel
          title="DHT11 error (°C)"
          data={errorComparisonData}
          unit="°C"
          digits={3}
          toleranceValue={fit.datasheetToleranceValue}
          toleranceLabel={fit.datasheetToleranceLabel}
          footnote="Error down 79.6%: 0.867 → 0.177 °C, over 11× inside the ±2.0 °C datasheet spec."
        />
      </div>

      <Disclosure
        title="The numbers behind the DHT11 correction"
        hint="Offset equation, humidity check, dropout filter, and session table"
      >
        {/* Offset Equation Card + Humidity & Dropout Audit */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <OlsEquationCard
              icon={ThermometerSun}
              title="DHT11 Single-Point Ambient Offset Correction"
              fit={fit}
              highlightMetric="MAE 0.867 → 0.177 °C"
            />
          </div>
          <article className="flex flex-col justify-between rounded-card bg-surface p-card shadow-1 xl:col-span-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-soft text-indigo">
                <Droplets aria-hidden className="size-5" strokeWidth={1.7} />
              </span>
              <div>
                <p className="text-xs font-semibold text-fg-muted uppercase">
                  Humidity &amp; Dropout Quality Filter
                </p>
                <h3 className="text-base font-bold tracking-tight">
                  {humidityStats.meanPct} ± {humidityStats.sdPct}% RH (Dry-Safe)
                </h3>
              </div>
            </div>
            <dl className="mt-4 flex flex-col divide-y divide-line text-xs">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">Observed RH Range</dt>
                <dd className="num font-semibold">
                  {humidityStats.minPct.toFixed(1)}–{humidityStats.maxPct.toFixed(1)}% RH
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">Condensation Guard</dt>
                <dd className="num font-semibold text-ok-text">
                  RH ≥ {humidityStats.condensationThresholdPct}% (Dry-Air Verified)
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">Dropout Rejection (T &gt; 0 °C)</dt>
                <dd className="num font-semibold">
                  7 / 378 filtered ({DHT11_CALIBRATION.dropoutRatePct}%)
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-fg-muted">Thermal Feature Role</dt>
                <dd className="font-semibold">
                  <MathFormula tex="\Delta T = T_{\text{cell}} - T_{\text{amb}}" />
                </dd>
              </div>
            </dl>
          </article>
        </div>

        {/* Exact Paired Ambient Session Table */}
        <ChartCard
          title="DHT11 Paired Ambient Steady-State Analysis (n = 371 Valid · 378 Logged)"
          icon={ClipboardCheck}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="23 Nov 2026" />}
        >
          <DataTable
            columns={dht11Columns}
            rows={windows}
            rowKey={(w) => w.id}
            cardTitle={(w) => <span className="font-semibold">{w.label}</span>}
            caption="Exact DHT11 side-by-side dry-air calibration metrics against calibrated DS18B20 reference"
          />
        </ChartCard>

        {/* Physical Error Attribution */}
        <PhysicalAuditSection
          id="dht11-audit"
          title="Offset Attribution, Dropout Filtering & Dry-Air RH Audit"
          badgeLabel="98.15% Valid Capture Rate"
          summary="Over an 11 min 12 s dry-air session, the DHT11 maintained consistent repeatability (SD = 0.148 °C across 371 valid readings) and stable ambient humidity tracking (38.0–39.0% RH). Applying T_corr = T_dht_raw − 0.87 °C eliminates systematic warm bias prior to ΔT feature extraction."
          highlightLabel="Post-Correction MAE"
          highlightValue="0.177 °C"
          highlightSub="RMSE 0.196 °C · Spec ±2.0 °C"
          notes={physicalNotes}
        />
      </Disclosure>

      {/* 3 Real Lab Photos */}
      <LabPhotoGallery
        photos={DHT11_LAB_PHOTOS}
        title="DHT11 session photos (23 Nov 2026)"
        subtitle="DHT11 next to the calibrated DS18B20 in room air. Click a photo to enlarge."
      />
    </>
  );
}

/* ── Shared Calibration Sub-Components ──────────────────────── */

function SensorHeaderBanner({
  sampleTag,
  title,
  description,
  reportHref,
  reportLabel,
  stats,
}: {
  badge: string;
  sampleTag: string;
  title: string;
  description: string;
  reportHref: string;
  reportLabel: string;
  stats: { label: string; value: string; highlight?: boolean }[];
}) {
  return (
    <header className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <h3 className="font-serif text-[clamp(1.6rem,1.3rem+1vw,2.25rem)] leading-tight font-normal text-paper-ink">
          {title}
        </h3>
        <p className="mt-3 text-base leading-relaxed text-paper-muted">{description}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href={reportHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-pill bg-charcoal px-5 text-sm font-semibold text-on-charcoal transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <FileDown aria-hidden className="size-4 text-olive-mid" />
            {reportLabel}
          </a>
          <span className="inline-flex items-center gap-1.5 text-sm text-paper-muted">
            <CheckCircle2 aria-hidden className="size-4 text-olive" />
            {sampleTag}
          </span>
        </div>
      </div>

      <dl className="grid shrink-0 grid-cols-3 gap-6 sm:gap-10">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0">
            <dt className="text-sm text-paper-muted">{s.label}</dt>
            <dd
              className={cn(
                "stat-display mt-1.5 text-2xl leading-none font-bold sm:text-3xl",
                s.highlight ? "text-olive" : "text-paper-ink",
              )}
            >
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

function RegressionLegend() {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-paper-muted">
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 border-t-2 border-dashed border-paper-subtle" />
        Ideal 1:1 (R = X)
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 border-t-2 border-dashed border-terracotta" />
        Raw Sensor Fit
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-olive" />
        Software-Corrected Output
      </span>
    </div>
  );
}

function EquationFooter({
  rawTex,
  corrTex,
  rSquared,
  note,
}: {
  rawTex: string;
  corrTex: string;
  rSquared: number | null;
  note?: string;
}) {
  return (
    <div className="mt-4 flex flex-col gap-2.5 rounded-inner border border-paper-line bg-paper p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="katex-display-wrap flex flex-wrap items-center gap-2 text-paper-ink">
          <span className="font-semibold text-paper-muted">Fit:</span>
          <span className="rounded border border-paper-line bg-paper-card px-2 py-1">
            <MathFormula tex={rawTex} />
          </span>
          {rSquared !== null && (
            <span className="font-semibold text-olive">
              <MathFormula tex={`R^2 = ${rSquared.toFixed(rSquared > 0.99996 ? 6 : 5)}`} />
            </span>
          )}
        </div>
        <div className="katex-display-wrap rounded-pill bg-charcoal px-3.5 py-1.5 text-on-charcoal">
          <MathFormula tex={corrTex} />
        </div>
      </div>
      {note && <p className="text-paper-muted">{note}</p>}
    </div>
  );
}

function ErrorComparisonPanel({
  title,
  data,
  unit,
  digits,
  toleranceValue,
  toleranceLabel,
  footnote,
}: {
  title: string;
  data: { stage: string; mae: number }[];
  unit: string;
  digits: number;
  toleranceValue: number;
  toleranceLabel: string;
  footnote: string;
}) {
  // Bar colour tells the story: raw error in terracotta, corrected error in olive, references muted.
  const barColor = (stage: string) =>
    /raw/i.test(stage)
      ? "var(--terracotta)"
      : /corrected|cal_pt/i.test(stage)
        ? "var(--olive)"
        : "var(--paper-subtle)";

  return (
    <ChartCard title={title} icon={BarChart3} menu={false} className="xl:col-span-5">
      <div className="mb-2 flex items-center justify-between text-xs text-paper-muted">
        <span>Average error, before and after</span>
        <span className="num font-semibold text-olive">{toleranceLabel}</span>
      </div>

      <div className="h-[260px] w-full min-w-0">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 16, right: 16, bottom: 24, left: 6 }}>
            <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="stage"
              tick={{ fill: "var(--chart-axis)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={52}
              tickFormatter={(v: number) => `${v}`}
            >
              <Label
                value={`MAE (${unit})`}
                angle={-90}
                position="insideLeft"
                offset={4}
                style={{ fill: "var(--chart-axis)", fontSize: 11, textAnchor: "middle" }}
              />
            </YAxis>
            <Tooltip
              formatter={(value) => {
                const n = typeof value === "number" ? value : Number(value);
                return [`${n.toFixed(digits)} ${unit}`, "Error / spec"];
              }}
              cursor={{ fill: "var(--paper-alt)" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid var(--paper-line-strong)",
                backgroundColor: "var(--paper-card)",
                color: "var(--paper-ink)",
                fontSize: "12px",
              }}
            />
            <ReferenceLine
              y={toleranceValue}
              stroke="var(--olive)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
            />
            <Bar dataKey="mae" radius={[8, 8, 0, 0]} maxBarSize={48}>
              {data.map((d) => (
                <Cell key={d.stage} fill={barColor(d.stage)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-paper-muted">{footnote}</p>
    </ChartCard>
  );
}

function OlsEquationCard({
  icon: Icon,
  title,
  fit,
  highlightMetric,
}: {
  icon: typeof Zap;
  title: string;
  fit: OlsFitSummary;
  highlightMetric: string;
}) {
  return (
    <article className="flex h-full flex-col rounded-card border border-paper-line bg-paper-card p-card shadow-editorial">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-paper-alt text-paper-ink">
            <Icon aria-hidden className="size-5" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-semibold tracking-tight text-paper-ink">{title}</h3>
            <p className="num text-xs text-paper-muted">n = {fit.samples} verified samples</p>
          </div>
        </div>
        <span className="num rounded-pill bg-olive-soft px-3 py-1 text-xs font-bold text-olive">
          {highlightMetric}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-inner border border-paper-line bg-paper p-3.5">
          <p className="text-[11px] font-semibold text-paper-muted uppercase">Raw Sensor Fit</p>
          <MathFormula tex={fit.rawFitTex} display className="mt-1 text-sm text-paper-ink" />
          <p className="mt-1 text-xs font-semibold text-olive">
            {fit.rSquared !== null ? (
              <MathFormula tex={`R^2 = ${fit.rSquared.toFixed(fit.rSquared > 0.99996 ? 6 : 5)}`} />
            ) : (
              "Fixed slope a = 1 (offset model)"
            )}
          </p>
        </div>
        <div className="rounded-inner bg-charcoal p-3.5 text-on-charcoal">
          <p className="text-[11px] font-semibold text-on-charcoal-muted uppercase">
            Software Correction (Pi 5)
          </p>
          <MathFormula tex={fit.correctionTex} display className="mt-1 text-sm text-olive-mid" />
          <p className="mt-1 text-xs text-on-charcoal-muted">
            Applied inline before feature extraction
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
        <div className="rounded-inner border border-paper-line bg-paper p-3">
          <dt className="text-paper-muted">Post-Corr. MAE</dt>
          <dd className="num mt-1 text-base font-bold text-paper-ink">
            {fit.postCorrMae} {fit.errorUnit}
          </dd>
        </div>
        <div className="rounded-inner border border-paper-line bg-paper p-3">
          <dt className="text-paper-muted">Post-Corr. RMSE</dt>
          <dd className="num mt-1 text-base font-bold text-paper-ink">
            {fit.postCorrRmse} {fit.errorUnit}
          </dd>
        </div>
        <div className="rounded-inner border border-paper-line bg-paper p-3">
          <dt className="text-paper-muted">Max |Residual|</dt>
          <dd className="num mt-1 text-base font-bold text-paper-ink">
            {fit.postCorrMaxAbsResidual} {fit.errorUnit}
          </dd>
        </div>
      </dl>
    </article>
  );
}

function PhysicalAuditSection({
  id,
  title,
  badgeLabel,
  summary,
  highlightLabel,
  highlightValue,
  highlightSub,
  notes,
}: {
  id: string;
  title: string;
  badgeLabel: string;
  summary: string;
  highlightLabel: string;
  highlightValue: string;
  highlightSub: string;
  notes: readonly { title: string; explanation: string }[];
}) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-card border border-paper-line bg-paper-card p-card shadow-editorial"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-olive-soft text-olive">
              <ShieldCheck aria-hidden className="size-5" />
            </span>
            <h3 id={id} className="font-serif text-xl font-normal tracking-tight text-paper-ink">
              {title}
            </h3>
            <EvidenceBadge kind="completed" label={badgeLabel} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-paper-muted">{summary}</p>
        </div>

        <div className="shrink-0 rounded-inner bg-charcoal px-5 py-4 text-on-charcoal">
          <p className="text-[11px] font-semibold text-on-charcoal-muted uppercase">
            {highlightLabel}
          </p>
          <p className="num mt-1 text-2xl font-bold text-olive-mid">{highlightValue}</p>
          <p className="num mt-1 text-xs text-on-charcoal-muted">{highlightSub}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {notes.map((a, idx) => (
          <div key={a.title} className="rounded-inner border border-paper-line bg-paper p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-paper-ink">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-charcoal text-xs font-bold text-on-charcoal">
                {idx + 1}
              </span>
              {a.title}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-paper-muted">{a.explanation}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
