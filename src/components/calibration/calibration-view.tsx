"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  FileDown,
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
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { PillTabs } from "@/components/dashboard/pill-tabs";
import { MathFormula } from "@/components/shared/math-formula";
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
    sublabel: "Bus Voltage & Current",
    samples: "n = 235",
    icon: Zap,
  },
  {
    key: "ds18b20",
    label: "DS18B20",
    sublabel: "Cell Surface Temp",
    samples: "n = 409",
    icon: Thermometer,
  },
  {
    key: "dht11",
    label: "DHT11",
    sublabel: "Ambient Temp & RH",
    samples: "n = 378",
    icon: ThermometerSun,
  },
];

const INA_CHANNEL_TABS: { value: Ina219Channel; label: string }[] = [
  { value: "voltage", label: "Bus Voltage (V)" },
  { value: "current", label: "Load Current (mA)" },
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

export function CalibrationView() {
  const [activeSensor, setActiveSensor] = useState<CalibrationSensorKey>("ina219");
  const [inaChannel, setInaChannel] = useState<Ina219Channel>("voltage");

  const jumpToSensor = (key: CalibrationSensorKey) => {
    setActiveSensor(key);
    document
      .getElementById("sensor-explorer-tabs")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const jumpToGumBudget = () => {
    document.getElementById("gum-budget")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const HERO_ERROR_BARS = [
    {
      label: "INA219 Voltage",
      detail: "266.6 → 28.6 mV",
      drop: "−89.3%",
      pct: 89.3,
      barClass: "bg-lime",
    },
    {
      label: "DS18B20 Surface",
      detail: "0.607 → 0.175 °C",
      drop: "−71.1%",
      pct: 71.1,
      barClass: "bg-lavender",
    },
    {
      label: "DHT11 Ambient",
      detail: "0.867 → 0.177 °C",
      drop: "−79.6%",
      pct: 79.6,
      barClass: "bg-lime/85",
    },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      {/* Top 3 / 3 Verified Laboratory Metrology Hero Banner */}
      <section
        aria-labelledby="calib-overview-banner"
        className="relative overflow-hidden rounded-shell bg-ink p-6 text-on-ink shadow-2 sm:p-8"
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_90%_12%,rgb(217_242_107/0.18),transparent_48%)]"
        />
        <div className="relative flex flex-col gap-6">
          {/* Balanced 2-column top hero area */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left column: badge, title, concise 2-line summary, quick-jump pills */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <EvidenceBadge
                  kind="completed"
                  label={`${CALIBRATION_SUMMARY.calibratedCount} / ${CALIBRATION_SUMMARY.totalSensors} Sensors Calibrated`}
                  tone="dark"
                />
                <span className="num rounded-pill bg-ink-muted px-3 py-1 text-xs font-semibold text-lime">
                  {CALIBRATION_SUMMARY.stationBomActive} Pi 5 Rig
                </span>
              </div>
              <h2
                id="calib-overview-banner"
                className="text-2xl leading-[1.12] font-bold sm:text-3xl lg:text-[2rem]"
              >
                GUM-Audited 3-Sensor Laboratory Calibration &amp; Metrology
              </h2>
              <p className="max-w-prose text-sm text-on-ink/80">
                INA219 voltage/current (I²C 0x40), DS18B20 surface probe (1-Wire GPIO4,{" "}
                <MathFormula tex="\hat{\tau} = 38.5\,\text{s}" />
                ), and DHT11 ambient sensor (GPIO22; GPIO17 reserved for MOSFET)—calibrated with
                inline OLS equations and formal GUM <MathFormula tex="U_{95}" /> uncertainty bounds.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-semibold tracking-wide text-on-ink-muted uppercase">
                  Jump to
                </span>
                {(
                  [
                    { key: "ina219", label: "INA219" },
                    { key: "ds18b20", label: "DS18B20" },
                    { key: "dht11", label: "DHT11" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => jumpToSensor(item.key)}
                    className={cn(
                      "min-h-10 rounded-pill px-3.5 py-2 text-xs font-semibold transition-colors sm:min-h-8 sm:px-3 sm:py-1.5",
                      activeSensor === item.key
                        ? "bg-lime text-on-lime"
                        : "bg-ink-muted text-on-ink hover:bg-on-ink/15",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={jumpToGumBudget}
                  className="min-h-10 rounded-pill border border-on-ink/15 bg-ink-card px-3.5 py-2 text-xs font-semibold text-on-ink transition-colors hover:border-lime/50 hover:text-lime sm:min-h-8 sm:px-3 sm:py-1.5"
                >
                  GUM Budget
                </button>
              </div>
            </div>

            {/* Right column: Error-Reduction Visual Summary Panel */}
            <div className="rounded-card border border-on-ink/10 bg-ink-muted/75 p-5 backdrop-blur-sm lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-wide text-on-ink uppercase">
                  Error-Reduction Summary
                </p>
                <span className="num rounded-pill bg-lime/15 px-2.5 py-0.5 text-[11px] font-semibold text-lime">
                  63.1–89.3% MAE Drop
                </span>
              </div>

              <ul className="mt-4 flex flex-col gap-3.5">
                {HERO_ERROR_BARS.map((row) => (
                  <li key={row.label} className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-on-ink">{row.label}</span>
                      <span className="num text-[11px] text-on-ink-muted">
                        {row.detail}{" "}
                        <strong className="ml-1 font-bold text-lime">{row.drop}</strong>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-pill bg-ink">
                      <div
                        className={cn(
                          "h-full rounded-pill transition-all duration-500",
                          row.barClass,
                        )}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-on-ink/10 pt-3.5">
                <span className="num rounded-pill bg-ink px-2.5 py-1 text-[11px] font-medium text-on-ink">
                  n = {CALIBRATION_SUMMARY.steadyReadings} steady /{" "}
                  {CALIBRATION_SUMMARY.totalLoggedReadings.toLocaleString()} logged
                </span>
                <span className="rounded-pill bg-ink px-2.5 py-1 text-[11px] font-medium text-lime">
                  GUM <MathFormula tex="U_{95} = 0.21\text{--}0.26\,\text{V}" />
                </span>
              </div>
            </div>
          </div>

          {/* 4 bottom KPI cards spanning cleanly below the 2-column top hero */}
          <dl className="grid grid-cols-2 gap-3 border-t border-on-ink/10 pt-5 sm:grid-cols-4">
            <div className="min-w-0 overflow-hidden rounded-inner bg-lime p-4 text-on-lime">
              <dt className="text-[11px] font-semibold text-on-lime/75">MAE Reduction</dt>
              <dd className="num mt-1 text-xl leading-none font-bold xl:text-2xl">63.1–89.3%</dd>
              <dd className="num mt-1 text-[11px] font-medium text-on-lime/80">n = 929 Steady</dd>
            </div>
            <div className="min-w-0 overflow-hidden rounded-inner bg-ink-muted p-4">
              <dt className="text-[11px] font-semibold text-on-ink-muted">INA219 V / I</dt>
              <dd className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
                <span className="num text-lg leading-none font-bold text-lime xl:text-xl">
                  28.6 mV
                </span>
                <span className="num text-xs font-semibold text-on-ink/80">/ 1.42 mA</span>
              </dd>
              <dd className="num mt-1 text-[11px] text-on-ink-muted">−89.3% / −63.1% · n=235</dd>
            </div>
            <div className="min-w-0 overflow-hidden rounded-inner bg-ink-muted p-4">
              <dt className="text-[11px] font-semibold text-on-ink-muted">DS18B20 Surface</dt>
              <dd className="num mt-1 text-xl leading-none font-bold text-lime xl:text-2xl">
                0.175 °C
              </dd>
              <dd className="num mt-1 text-[11px] text-on-ink-muted">−71.1% · τ = 38.5 s</dd>
            </div>
            <div className="min-w-0 overflow-hidden rounded-inner bg-ink-muted p-4">
              <dt className="text-[11px] font-semibold text-on-ink-muted">DHT11 Ambient</dt>
              <dd className="num mt-1 text-xl leading-none font-bold text-lime xl:text-2xl">
                0.177 °C
              </dd>
              <dd className="num mt-1 text-[11px] text-on-ink-muted">−79.6% · 7 gated</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Unified 3-Sensor Calibration Summary Table */}
      <Panel
        title="Unified 3-Sensor Calibration Summary"
        icon={ClipboardCheck}
        menu={false}
        badge={
          <EvidenceBadge
            kind="completed"
            label={`${CALIBRATION_SUMMARY.totalLoggedReadings.toLocaleString()} Total Samples`}
          />
        }
      >
        <DataTable
          columns={unifiedColumns}
          rows={UNIFIED_CALIBRATION_TABLE}
          rowKey={(r) => r.id}
          cardTitle={(r) => <span className="font-semibold">{r.channel}</span>}
          caption="Summary of verified laboratory calibration parameters across INA219, DS18B20, and DHT11"
        />

        {/* Formal GUM Uncertainty Budget & Hardware Boundaries */}
        <dl
          id="gum-budget"
          className="mt-5 grid scroll-mt-6 grid-cols-1 gap-3 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="rounded-inner bg-warn-soft p-3.5">
            <dt className="text-[11px] font-semibold text-warn-text uppercase">
              GUM Expanded Uncertainty
            </dt>
            <dd className="mt-1 text-base font-bold text-fg">
              <MathFormula tex="U_{95} = 0.21\text{--}0.26\,\text{V}" />
            </dd>
            <dd className="mt-1 text-xs text-fg-muted">
              {GUM_BUDGET.distribution}; {GUM_BUDGET.turStatus}
            </dd>
          </div>
          <div className="rounded-inner bg-surface-muted p-3.5">
            <dt className="text-[11px] font-semibold text-fg-muted uppercase">
              Breadboard Upstream Bus
            </dt>
            <dd className="mt-1 text-base font-bold text-fg">
              <MathFormula tex="R_{\text{up}} \approx 1.86 \pm 0.36\,\Omega" />
            </dd>
            <dd className="mt-1 text-xs text-fg-muted">
              Quantified jumper &amp; contact drop compensated via inverse OLS
            </dd>
          </div>
          <div className="rounded-inner bg-surface-muted p-3.5">
            <dt className="text-[11px] font-semibold text-fg-muted uppercase">
              Thermal Dynamics &amp; Gating
            </dt>
            <dd className="mt-1 text-base font-bold text-fg">
              <MathFormula tex="\hat{\tau} = 38.5\,\text{s}" />{" "}
              <span className="num text-sm font-semibold">· 7 Gated</span>
            </dd>
            <dd className="mt-1 text-xs text-fg-muted">
              DS18B20 sheath lag <MathFormula tex="\hat{\tau} = 38.5\,\text{s}" />; 7 DHT11 0.0 °C
              dropouts filtered
            </dd>
          </div>
          <div className="rounded-inner bg-ink p-3.5 text-on-ink">
            <dt className="text-[11px] font-semibold text-on-ink-muted uppercase">
              Verified Station BOM
            </dt>
            <dd className="num mt-1 text-base font-bold text-lime">
              {CALIBRATION_SUMMARY.stationBomActive}
            </dd>
            <dd className="num mt-1 text-xs text-on-ink-muted">
              {CALIBRATION_SUMMARY.stationBomWithSpares}
            </dd>
          </div>
        </dl>
      </Panel>

      {/* Sticky 3-Tab Sensor Switcher */}
      <div
        id="sensor-explorer-tabs"
        className="sticky top-2 z-20 scroll-mt-4 rounded-card border border-line-strong bg-surface/95 p-2 shadow-2 backdrop-blur-md"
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
                  "flex items-center justify-between gap-3 rounded-inner px-4 py-3 text-left transition-all duration-200",
                  active
                    ? "bg-ink text-on-ink shadow-1"
                    : "bg-surface-muted/70 text-fg hover:bg-surface-muted",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full",
                      active ? "bg-lime text-on-lime" : "bg-surface text-fg shadow-1",
                    )}
                  >
                    <Icon aria-hidden className="size-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold tracking-tight">{tab.label}</p>
                    <p
                      className={cn(
                        "truncate text-xs",
                        active ? "text-on-ink-muted" : "text-fg-muted",
                      )}
                    >
                      {tab.sublabel}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "num shrink-0 rounded-pill px-2.5 py-1 text-[11px] font-bold",
                    active ? "bg-ink-muted text-lime" : "bg-ok-soft text-ok-text",
                  )}
                >
                  {tab.samples}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Sensor Detail View */}
      <AnimatePresence mode="wait">
        {activeSensor === "ina219" && (
          <motion.div
            key="ina219"
            id="sensor-panel-ina219"
            role="tabpanel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            <Ina219TabContent channel={inaChannel} onChannelChange={setInaChannel} />
          </motion.div>
        )}

        {activeSensor === "ds18b20" && (
          <motion.div
            key="ds18b20"
            id="sensor-panel-ds18b20"
            role="tabpanel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            <Ds18b20TabContent />
          </motion.div>
        )}

        {activeSensor === "dht11" && (
          <motion.div
            key="dht11"
            id="sensor-panel-dht11"
            role="tabpanel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            <Dht11TabContent />
          </motion.div>
        )}
      </AnimatePresence>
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
  const { plateaus, voltageFit, currentFit, ohmsLawAudit, bench } = INA219_CALIBRATION;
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
        title="INA219 Bus Voltage & Load Current Calibration"
        description={`Executed on ${bench.host} over ${bench.bus}, using ${bench.shunt} across a ${bench.load} driven by an ${bench.reference.toLowerCase()}.`}
        reportHref={INA219_CALIBRATION.reportHref}
        reportLabel={INA219_CALIBRATION.reportLabel}
        stats={[
          { label: "Voltage R²", value: voltageFit.rSquared!.toFixed(5), highlight: true },
          { label: "Current R²", value: currentFit.rSquared!.toFixed(5) },
          { label: "Ohm's Law R_eff", value: `${ohmsLawAudit.rEffMeanOhm} Ω` },
        ]}
      />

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

      {/* Regression Curve + Before/After MAE vs Datasheet Tolerance */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel
          title="Interactive Regression Chart (Reading R vs. Reference X)"
          icon={Ruler}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="n = 235 · 5 Plateaus" />}
          action={
            <PillTabs
              tabs={INA_CHANNEL_TABS}
              value={channel}
              onChange={onChannelChange}
              label="INA219 channel selector"
              className="hidden sm:flex"
            />
          }
          className="lg:col-span-7"
        >
          <PillTabs
            tabs={INA_CHANNEL_TABS}
            value={channel}
            onChange={onChannelChange}
            label="INA219 channel selector"
            className="mb-3 self-start sm:hidden"
          />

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
                  stroke="var(--lavender)"
                  strokeDasharray="6 4"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: "var(--lavender)", stroke: "var(--ink)", strokeWidth: 1.5 }}
                />
                <Line
                  type="linear"
                  dataKey="corrected"
                  name="Corrected Output"
                  stroke="var(--indigo)"
                  strokeWidth={2.5}
                  dot={{
                    r: 4.5,
                    fill: "var(--indigo)",
                    stroke: "var(--surface)",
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
        </Panel>

        <ErrorComparisonPanel
          title={
            channel === "voltage"
              ? "Voltage MAE: Before vs. After (mV)"
              : "Current MAE: Before vs. After (mA)"
          }
          data={errorComparisonData}
          unit={activeFit.errorUnit}
          digits={channel === "voltage" ? 1 : 2}
          toleranceValue={activeFit.datasheetToleranceValue}
          toleranceLabel={activeFit.datasheetToleranceLabel}
          footnote={
            channel === "voltage"
              ? "Software OLS correction cuts bus voltage MAE by 89.3% (266.6 → 28.6 mV), while formal GUM analysis bounds U95 = 0.21–0.26 V (TUR < 1 under GPD-3303D)."
              : "Linear correction cuts load current MAE by 63.1% (3.84 → 1.42 mA), well inside the bench PSU's ±5 mA half-step display resolution."
          }
        />
      </div>

      {/* Exact 5-Plateau Table */}
      <Panel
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
      </Panel>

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

      {/* 3 Real Lab Photos */}
      <LabPhotoGallery
        photos={INA219_LAB_PHOTOS}
        title="Laboratory Photo Evidence — INA219 Session (22 Nov 2026)"
        subtitle="Unedited physical bench photographs captured during the 235-sample INA219 calibration run. Click any photo to inspect full resolution."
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
        title="DS18B20 Waterproof Probe — Two-Point Fixed-Point Calibration"
        description={`Executed on ${bench.host} via ${bench.bus} (ROM ${bench.romId}) across ${bench.lowerFixedPoint} and ${bench.upperFixedPoint}.`}
        reportHref={DS18B20_CALIBRATION.reportHref}
        reportLabel={DS18B20_CALIBRATION.reportLabel}
        stats={[
          { label: "Two-Point R²", value: fit.rSquared!.toFixed(6), highlight: true },
          { label: "Post-Corr. MAE", value: `${fit.postCorrMae.toFixed(3)} °C` },
          { label: "CAL_PT MAE", value: `${calPtSummary.postCorrMae.toFixed(3)} °C` },
        ]}
      />

      {/* OLS Equation Card + Fixed-Point Bench Specs */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <OlsEquationCard
            icon={Thermometer}
            title="DS18B20 Two-Point OLS Thermal Correction"
            fit={fit}
            highlightMetric="MAE 0.607 → 0.175 °C"
          />
        </div>
        <article className="flex flex-col justify-between rounded-card bg-surface p-card shadow-1 lg:col-span-5">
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

      {/* Regression Curve + Before/After Error vs Datasheet Spec */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel
          title="DS18B20 Regression Curve (Reading R vs. Fixed-Point Reference X)"
          icon={Ruler}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="n = 323 Equilibrium" />}
          className="lg:col-span-7"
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
                  stroke="var(--lavender)"
                  strokeDasharray="6 4"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: "var(--lavender)", stroke: "var(--ink)", strokeWidth: 1.5 }}
                />
                <Line
                  type="linear"
                  dataKey="corrected"
                  name="Corrected Output"
                  stroke="var(--indigo)"
                  strokeWidth={2.5}
                  dot={{
                    r: 4.5,
                    fill: "var(--indigo)",
                    stroke: "var(--surface)",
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
        </Panel>

        <ErrorComparisonPanel
          title="DS18B20 MAE: Before vs. After (°C)"
          data={errorComparisonData}
          unit="°C"
          digits={3}
          toleranceValue={fit.datasheetToleranceValue}
          toleranceLabel={fit.datasheetToleranceLabel}
          footnote="Two-point OLS cuts steady-state MAE by 71.1% (0.607 → 0.175 °C; τ = 38.5 s probe lag; CAL_PT MAE 0.156 °C)—nearly 3× tighter than the ±0.5 °C datasheet tolerance."
        />
      </div>

      {/* Exact Fixed-Point Results Table */}
      <Panel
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
      </Panel>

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

      {/* 3 Real Lab Photos */}
      <LabPhotoGallery
        photos={DS18B20_LAB_PHOTOS}
        title="Laboratory Photo Evidence — DS18B20 Session (23 Nov 2026)"
        subtitle="Physical 0.0 °C ice-bath, 99.5–99.8 °C boiling-water bath, and PiCalib live telemetry captures. Click any photo to enlarge."
      />
    </>
  );
}

/* ── DHT11 Tab ──────────────────────────────────────────────── */

function Dht11TabContent() {
  const { windows, fit, bench, humidityStats, calPtSummary, physicalNotes } = DHT11_CALIBRATION;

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
        title="DHT11 Ambient Temperature & Relative Humidity Calibration"
        description={`Executed side-by-side in dry laboratory air on ${bench.host} (${bench.bus}) against the ${bench.reference}.`}
        reportHref={DHT11_CALIBRATION.reportHref}
        reportLabel={DHT11_CALIBRATION.reportLabel}
        stats={[
          { label: "Post-Corr. MAE", value: `${fit.postCorrMae.toFixed(3)} °C`, highlight: true },
          { label: "Valid Capture", value: `${DHT11_CALIBRATION.validCaptureRatePct}%` },
          { label: "Dry-Air RH", value: `${humidityStats.meanPct}%` },
        ]}
      />

      {/* Offset Equation Card + Humidity & Dropout Audit */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <OlsEquationCard
            icon={ThermometerSun}
            title="DHT11 Single-Point Ambient Offset Correction"
            fit={fit}
            highlightMetric="MAE 0.867 → 0.177 °C"
          />
        </div>
        <article className="flex flex-col justify-between rounded-card bg-surface p-card shadow-1 lg:col-span-5">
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

      {/* Paired Offset Chart + Before/After MAE vs ±2.0 °C Spec */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel
          title="DHT11 Paired Dry-Air Calibration (Reading R vs. Calibrated DS18B20 X)"
          icon={Ruler}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="n = 371 Valid Paired" />}
          className="lg:col-span-7"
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
                  stroke="var(--lavender)"
                  strokeDasharray="6 4"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: "var(--lavender)", stroke: "var(--ink)", strokeWidth: 1.5 }}
                />
                <Line
                  type="linear"
                  dataKey="corrected"
                  name="Corrected (T_raw − 0.87 °C)"
                  stroke="var(--indigo)"
                  strokeWidth={2.5}
                  dot={{
                    r: 4.5,
                    fill: "var(--indigo)",
                    stroke: "var(--surface)",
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
        </Panel>

        <ErrorComparisonPanel
          title="DHT11 MAE: Before vs. After (°C)"
          data={errorComparisonData}
          unit="°C"
          digits={3}
          toleranceValue={fit.datasheetToleranceValue}
          toleranceLabel={fit.datasheetToleranceLabel}
          footnote="Single-point offset correction reduces MAE by 79.6% (0.867 °C → 0.177 °C; CAL_PT MAE 0.151 °C), more than 11× tighter than the ±2.0 °C datasheet tolerance."
        />
      </div>

      {/* Exact Paired Ambient Session Table */}
      <Panel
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
      </Panel>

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

      {/* 3 Real Lab Photos */}
      <LabPhotoGallery
        photos={DHT11_LAB_PHOTOS}
        title="Laboratory Photo Evidence — DHT11 Session (23 Nov 2026)"
        subtitle="Co-located dry-air bench photos and live PiCalib paired telemetry captures (DS18B20 27.50 °C vs DHT11 27.9 °C, 39.0% RH). Click any photo to enlarge."
      />
    </>
  );
}

/* ── Shared Calibration Sub-Components ──────────────────────── */

function SensorHeaderBanner({
  badge,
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
    <section className="rounded-card border border-line-strong bg-surface p-6 shadow-1">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <EvidenceBadge kind="completed" label={badge} />
            <span className="num rounded-pill bg-surface-muted px-3 py-1 text-xs font-semibold text-fg">
              {sampleTag}
            </span>
          </div>
          <h3 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={reportHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-pill bg-ink px-4 text-xs font-semibold text-on-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <FileDown aria-hidden className="size-4 text-lime" />
              {reportLabel}
            </a>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ok-text">
              <CheckCircle2 aria-hidden className="size-4" />
              6-page metrological record (PDF)
            </span>
          </div>
        </div>

        <dl className="grid shrink-0 grid-cols-1 gap-2.5 sm:min-w-[320px] sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className={cn(
                "rounded-inner p-3.5",
                s.highlight ? "bg-lime text-on-lime" : "bg-surface-muted text-fg",
              )}
            >
              <dt
                className={cn(
                  "text-[11px] font-semibold",
                  s.highlight ? "text-on-lime/75" : "text-fg-muted",
                )}
              >
                {s.label}
              </dt>
              <dd className="num mt-1 text-lg leading-none font-bold sm:text-xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function RegressionLegend() {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 border-t-2 border-dashed border-fg-subtle" />
        Ideal 1:1 (R = X)
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 border-t-2 border-dashed border-lavender" />
        Raw Sensor Fit
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-indigo" />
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
    <div className="mt-4 flex flex-col gap-2.5 rounded-inner bg-surface-muted p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="katex-display-wrap flex flex-wrap items-center gap-2 text-fg">
          <span className="font-semibold text-fg-muted">Fit:</span>
          <span className="rounded bg-surface px-2 py-1">
            <MathFormula tex={rawTex} />
          </span>
          {rSquared !== null && (
            <span className="font-semibold text-indigo">
              <MathFormula tex={`R^2 = ${rSquared.toFixed(rSquared > 0.99996 ? 6 : 5)}`} />
            </span>
          )}
        </div>
        <div className="katex-display-wrap rounded-pill bg-ink px-3.5 py-1.5 text-lime">
          <MathFormula tex={corrTex} />
        </div>
      </div>
      {note && <p className="text-fg-muted">{note}</p>}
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
  return (
    <Panel tone="dark" title={title} icon={BarChart3} menu={false} className="lg:col-span-5">
      <div className="mb-2 flex items-center justify-between text-[11px] text-on-ink-muted">
        <span>Before vs. After MAE</span>
        <span className="num font-semibold text-lime">{toleranceLabel}</span>
      </div>

      <div className="h-[260px] w-full min-w-0">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 16, right: 16, bottom: 24, left: 6 }}>
            <CartesianGrid stroke="rgb(255 255 255 / 0.1)" vertical={false} />
            <XAxis
              dataKey="stage"
              tick={{ fill: "#b8b8b3", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tick={{ fill: "#b8b8b3", fontSize: 11 }}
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
                style={{ fill: "#b8b8b3", fontSize: 11, textAnchor: "middle" }}
              />
            </YAxis>
            <Tooltip
              formatter={(value) => {
                const n = typeof value === "number" ? value : Number(value);
                return [`${n.toFixed(digits)} ${unit}`, "Error / Spec"];
              }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid rgb(255 255 255 / 0.15)",
                backgroundColor: "#1a1a1a",
                color: "#f5f5f3",
                fontSize: "12px",
              }}
            />
            <ReferenceLine
              y={toleranceValue}
              stroke="#d9f26b"
              strokeDasharray="5 5"
              strokeWidth={1.75}
            />
            <Bar dataKey="mae" fill="#b8b0f5" radius={[8, 8, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-on-ink-muted">{footnote}</p>
    </Panel>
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
    <article className="flex h-full flex-col rounded-card bg-surface p-card shadow-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-surface-muted">
            <Icon aria-hidden className="size-5" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-bold tracking-tight">{title}</h3>
            <p className="num text-xs text-fg-muted">n = {fit.samples} verified samples</p>
          </div>
        </div>
        <span className="num rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
          {highlightMetric}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-inner bg-surface-muted p-3.5">
          <p className="text-[11px] font-semibold text-fg-muted uppercase">Raw Sensor Fit</p>
          <MathFormula tex={fit.rawFitTex} display className="mt-1 text-sm text-fg" />
          <p className="mt-1 text-xs font-semibold text-indigo">
            {fit.rSquared !== null ? (
              <MathFormula tex={`R^2 = ${fit.rSquared.toFixed(fit.rSquared > 0.99996 ? 6 : 5)}`} />
            ) : (
              "Fixed slope a = 1 (offset model)"
            )}
          </p>
        </div>
        <div className="rounded-inner bg-ink p-3.5 text-on-ink">
          <p className="text-[11px] font-semibold text-on-ink-muted uppercase">
            Software Correction (Pi 5)
          </p>
          <MathFormula tex={fit.correctionTex} display className="mt-1 text-sm text-lime" />
          <p className="mt-1 text-xs text-on-ink-muted">Applied inline before feature extraction</p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
        <div className="rounded-inner border border-line p-3">
          <dt className="text-fg-muted">Post-Corr. MAE</dt>
          <dd className="num mt-1 text-base font-bold">
            {fit.postCorrMae} {fit.errorUnit}
          </dd>
        </div>
        <div className="rounded-inner border border-line p-3">
          <dt className="text-fg-muted">Post-Corr. RMSE</dt>
          <dd className="num mt-1 text-base font-bold">
            {fit.postCorrRmse} {fit.errorUnit}
          </dd>
        </div>
        <div className="rounded-inner border border-line p-3">
          <dt className="text-fg-muted">Max |Residual|</dt>
          <dd className="num mt-1 text-base font-bold">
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
      className="rounded-card border border-line-strong bg-surface p-card shadow-1"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-ok-soft text-ok-text">
              <ShieldCheck aria-hidden className="size-5" />
            </span>
            <h3 id={id} className="text-lg font-bold tracking-tight">
              {title}
            </h3>
            <EvidenceBadge kind="completed" label={badgeLabel} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">{summary}</p>
        </div>

        <div className="shrink-0 rounded-inner bg-ink px-5 py-4 text-on-ink">
          <p className="text-[11px] font-semibold text-on-ink-muted uppercase">{highlightLabel}</p>
          <p className="num mt-1 text-2xl font-bold text-lime">{highlightValue}</p>
          <p className="num mt-1 text-xs text-on-ink-muted">{highlightSub}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {notes.map((a, idx) => (
          <div key={a.title} className="rounded-inner bg-surface-muted p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-lime">
                {idx + 1}
              </span>
              {a.title}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-fg-muted">{a.explanation}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
