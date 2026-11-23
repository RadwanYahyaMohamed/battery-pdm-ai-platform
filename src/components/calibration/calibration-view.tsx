"use client";

import { useState } from "react";
import {
  Activity,
  BarChart3,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  FlaskConical,
  Info,
  Loader,
  Ruler,
  ShieldCheck,
  Thermometer,
  ThermometerSun,
  Zap,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  INA219_CALIBRATION,
  INA219_LAB_PHOTOS,
  THERMAL_SENSORS,
  type Ina219Plateau,
  type ThermalSensorCalibration,
} from "@/data/calibrationData";
import { fmtSigned } from "@/lib/format";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { PairedBarChart } from "@/components/charts/paired-bar-chart";
import { PillTabs } from "@/components/dashboard/pill-tabs";
import { LabPhotoGallery } from "./lab-photo-gallery";

type CurveMode = "voltage" | "current";

const CURVE_TABS: { value: CurveMode; label: string }[] = [
  { value: "voltage", label: "Bus Voltage (V)" },
  { value: "current", label: "Load Current (mA)" },
];

const plateauColumns: Column<Ina219Plateau>[] = [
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
        {p.rawV.toFixed(3)} ± {p.sdV.toFixed(3)} V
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
        <span className="text-fg-muted">
          {fmtSigned(p.errIMa, 2)} mA
          {p.errIPct !== null ? ` (${fmtSigned(p.errIPct, 2)}%)` : " *"}
        </span>{" "}
        → <strong className="text-fg">{fmtSigned(p.resIMa, 2)} mA</strong>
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

export function CalibrationView() {
  const [curveMode, setCurveMode] = useState<CurveMode>("voltage");
  const { plateaus, voltageFit, currentFit, ohmsLawAudit, bench } = INA219_CALIBRATION;

  const curveData = plateaus.map((p) =>
    curveMode === "voltage"
      ? {
          plateau: p.id,
          ref: p.refV,
          raw: p.rawV,
          corrected: p.corrV,
        }
      : {
          plateau: p.id,
          ref: p.refIMa,
          raw: p.rawIMa,
          corrected: p.corrIMa,
        },
  );

  return (
    <div className="flex flex-col gap-6">
      {/* INA219 Verified Lab Hero Banner */}
      <section
        aria-labelledby="ina219-banner"
        className="relative overflow-hidden rounded-shell bg-ink p-6 text-on-ink shadow-2 sm:p-8"
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_90%_12%,rgb(217_242_107/0.18),transparent_48%)]"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <EvidenceBadge kind="completed" label={INA219_CALIBRATION.statusLabel} tone="dark" />
              <span className="num rounded-pill bg-ink-muted px-3 py-1 text-xs font-semibold text-lime">
                n = {INA219_CALIBRATION.totalSamples} Samples · {INA219_CALIBRATION.manualSnapshots}{" "}
                CAL_PT Snapshots · {INA219_CALIBRATION.plateauCount} Plateaus
              </span>
            </div>
            <h2
              id="ina219-banner"
              className="mt-4 text-2xl leading-tight font-bold tracking-tight sm:text-3xl"
            >
              INA219 Bus Voltage &amp; Load Current Calibration
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-on-ink-muted">
              Executed on {bench.host} over {bench.bus}, using {bench.shunt} across a {bench.load}{" "}
              driven by a {bench.reference}.
            </p>
          </div>

          <dl className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-inner bg-lime p-4 text-on-lime">
              <dt className="text-[11px] font-semibold text-on-lime/75">Voltage OLS R²</dt>
              <dd className="num mt-1 text-2xl leading-none font-bold">
                {voltageFit.rSquared.toFixed(5)}
              </dd>
            </div>
            <div className="rounded-inner bg-ink-muted p-4">
              <dt className="text-[11px] font-semibold text-on-ink-muted">Current OLS R²</dt>
              <dd className="num mt-1 text-2xl leading-none font-bold text-lime">
                {currentFit.rSquared.toFixed(5)}
              </dd>
            </div>
            <div className="col-span-2 rounded-inner bg-ink-muted p-4 sm:col-span-1">
              <dt className="text-[11px] font-semibold text-on-ink-muted">Ohm&apos;s Law R_eff</dt>
              <dd className="num mt-1 text-2xl leading-none font-bold">
                {ohmsLawAudit.rEffMeanOhm} Ω
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Real Lab Photo Evidence — INA219 Session (22 Nov 2026) with Lightbox */}
      <LabPhotoGallery photos={INA219_LAB_PHOTOS} />

      {/* OLS Fit & Software Correction Cards (Voltage + Current) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <OlsEquationCard
          icon={Zap}
          title="Bus Voltage OLS Calibration"
          fit={voltageFit}
          highlightMetric="MAE 266.6 mV → 28.6 mV"
        />
        <OlsEquationCard
          icon={Activity}
          title="Load Current OLS Calibration"
          fit={currentFit}
          highlightMetric="Post-Correction MAE 1.42 mA"
        />
      </div>

      {/* Interactive Calibration Curves + Before/After Residual Error Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel
          title="Interactive Calibration Curve (Reference vs. Raw vs. Corrected)"
          icon={Ruler}
          menu={false}
          badge={<EvidenceBadge kind="completed" label="n = 235 Verified" />}
          action={
            <PillTabs
              tabs={CURVE_TABS}
              value={curveMode}
              onChange={setCurveMode}
              label="Calibration channel curve"
              className="hidden sm:flex"
            />
          }
          className="lg:col-span-7"
        >
          <PillTabs
            tabs={CURVE_TABS}
            value={curveMode}
            onChange={setCurveMode}
            label="Calibration channel curve"
            className="mb-3 self-start sm:hidden"
          />

          <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 border-t-2 border-dashed border-fg-muted" />
              Ideal 1:1 Reference
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-lavender" />
              Raw INA219 Mean
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-indigo" />
              Software-Corrected Output
            </span>
          </div>

          <div className="h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={curveData} margin={{ top: 12, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="ref"
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => (curveMode === "voltage" ? `${v} V` : `${v} mA`)}
                />
                <YAxis
                  tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tickFormatter={(v: number) => (curveMode === "voltage" ? `${v} V` : `${v}`)}
                />
                <Tooltip
                  formatter={(value, name) => {
                    const numVal = typeof value === "number" ? value : Number(value);
                    const suffix = curveMode === "voltage" ? " V" : " mA";
                    const digits = curveMode === "voltage" ? 3 : 2;
                    return [`${numVal.toFixed(digits)}${suffix}`, String(name)];
                  }}
                  labelFormatter={(label) =>
                    `Reference: ${label} ${curveMode === "voltage" ? "V" : "mA"}`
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
                  type="monotone"
                  dataKey="ref"
                  name="Reference (Ideal)"
                  stroke="var(--fg-subtle)"
                  strokeDasharray="5 5"
                  strokeWidth={1.75}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="raw"
                  name="Raw INA219"
                  stroke="var(--lavender)"
                  strokeWidth={2.5}
                  dot={{ r: 4.5, fill: "var(--lavender)" }}
                />
                <Line
                  type="monotone"
                  dataKey="corrected"
                  name="Corrected (OLS)"
                  stroke="var(--indigo)"
                  strokeWidth={2.5}
                  dot={{ r: 4.5, fill: "var(--indigo)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            {curveMode === "voltage"
              ? `Linear software correction (${voltageFit.correctionEquation}) brings all 5 plateaus onto the 1:1 reference line, cutting MAE from 266.6 mV to 28.6 mV.`
              : `Linear software correction (${currentFit.correctionEquation}) aligns all 5 plateaus to 1.42 mA MAE (Max |R| = 4.71 mA).`}
          </p>
        </Panel>

        {/* Before vs After Residual Bar Chart */}
        <Panel
          tone="dark"
          title={
            curveMode === "voltage"
              ? "Voltage |Error| Before vs. After (mV)"
              : "Current |Error| Before vs. After (mA)"
          }
          icon={BarChart3}
          menu={false}
          className="lg:col-span-5"
        >
          <PairedBarChart
            ariaLabel={
              curveMode === "voltage"
                ? "Bus voltage absolute error before and after software correction across plateaus P1 to P5 in millivolts"
                : "Load current absolute error before and after software correction across plateaus P1 to P5 in milliamps"
            }
            unit={curveMode === "voltage" ? "mV" : "mA"}
            digits={curveMode === "voltage" ? 1 : 2}
            aLabel="Raw |error| (before)"
            bLabel="Corrected |residual| (after)"
            height={235}
            bars={plateaus.map((p) => ({
              key: p.id,
              label: p.id,
              a: Math.abs(curveMode === "voltage" ? p.errVMv : p.errIMa),
              b: Math.abs(curveMode === "voltage" ? p.resVMv : p.resIMa),
            }))}
          />
          <p className="mt-4 text-xs text-on-ink-muted">
            Switch between Bus Voltage and Load Current using the tabs on the calibration curve
            panel to inspect per-plateau before/after residuals.
          </p>
        </Panel>
      </div>

      {/* Exact 5-Plateau Summary Table */}
      <Panel
        title="INA219 5-Plateau Laboratory Summary Table"
        icon={ClipboardCheck}
        menu={false}
        badge={<EvidenceBadge kind="completed" label="22 Nov 2026 · n = 235" />}
      >
        <DataTable
          columns={plateauColumns}
          rows={plateaus}
          rowKey={(p) => p.id}
          cardTitle={(p) => (
            <span className="num">
              {p.id} · n={p.samples} ({p.refV} V / {p.refIMa} mA)
            </span>
          )}
          caption="Exact 5-plateau INA219 laboratory calibration results across 235 samples"
        />
        <p className="mt-3 text-xs text-fg-muted">
          * At P1 (30 mA) and P2 (73 mA), the bench PSU displays current in coarse 10 mA (0.01 A)
          steps; see the Ohm&apos;s law consistency audit below.
        </p>
      </Panel>

      {/* Ohm's Law Independent Consistency Audit Callout */}
      <section
        aria-labelledby="ohms-audit"
        className="rounded-card border border-line-strong bg-surface p-card shadow-1"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="grid size-9 place-items-center rounded-full bg-ok-soft text-ok-text">
                <ShieldCheck aria-hidden className="size-5" />
              </span>
              <h3 id="ohms-audit" className="text-lg font-bold tracking-tight">
                Ohm&apos;s Law Independent Consistency Audit
              </h3>
              <EvidenceBadge kind="completed" label="Within 47 Ω ± 5% Tolerance" />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              Across all five steady-state plateaus, the independent ratio{" "}
              <strong className="num font-semibold text-fg">
                R_eff = V_raw / I_raw = {ohmsLawAudit.rEffMeanOhm} ± {ohmsLawAudit.rEffSdOhm} Ω
              </strong>{" "}
              (<span className="num font-semibold text-fg">CV = {ohmsLawAudit.cvPct}%</span>) lands
              squarely inside the ceramic resistor&apos;s{" "}
              <span className="num font-semibold text-fg">{ohmsLawAudit.nominalBand}</span>{" "}
              tolerance band—independently confirming INA219 linearity and diagnosing both
              laboratory artifacts:
            </p>
          </div>

          <div className="shrink-0 rounded-inner bg-ink px-5 py-4 text-on-ink">
            <p className="text-[11px] font-semibold text-on-ink-muted uppercase">
              Effective Load Resistance
            </p>
            <p className="num mt-1 text-2xl font-bold text-lime">
              {ohmsLawAudit.rEffMeanOhm} ± {ohmsLawAudit.rEffSdOhm} Ω
            </p>
            <p className="num mt-1 text-xs text-on-ink-muted">CV = {ohmsLawAudit.cvPct}%</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {ohmsLawAudit.artifacts.map((a, idx) => (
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

      {/* Thermal Sensors: DS18B20 (In Progress) & DHT11 (Pending) — Zero Fake Numbers */}
      <section aria-labelledby="thermal-cal" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="thermal-cal" className="text-xl font-bold tracking-tight">
              Thermal Sensors — Scheduled Calibration Slots
            </h2>
            <p className="text-xs text-fg-muted">
              Structured in{" "}
              <code className="rounded bg-surface-muted px-1.5 py-0.5">
                src/data/calibrationData.ts
              </code>{" "}
              so verified lab exports populate automatically without UI changes. Zero placeholder
              numbers shown.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {THERMAL_SENSORS.map((sensor) => (
            <ThermalSensorCard key={sensor.key} sensor={sensor} />
          ))}
        </div>
      </section>
    </div>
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
  fit: (typeof INA219_CALIBRATION)["voltageFit"];
  highlightMetric: string;
}) {
  return (
    <article className="flex flex-col rounded-card bg-surface p-card shadow-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-surface-muted">
            <Icon aria-hidden className="size-5" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-bold tracking-tight">{title}</h3>
            <p className="num text-xs text-fg-muted">OLS across all {fit.samples} samples</p>
          </div>
        </div>
        <span className="num rounded-pill bg-lime px-3 py-1 text-xs font-bold text-on-lime">
          {highlightMetric}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-inner bg-surface-muted p-3.5">
          <p className="text-[11px] font-semibold text-fg-muted uppercase">Raw Sensor Fit</p>
          <p className="num mt-1 text-sm font-semibold">{fit.rawFitEquation}</p>
          <p className="num mt-1 text-xs text-indigo">R² = {fit.rSquared.toFixed(5)}</p>
        </div>
        <div className="rounded-inner bg-ink p-3.5 text-on-ink">
          <p className="text-[11px] font-semibold text-on-ink-muted uppercase">
            Software Correction (Pi 5)
          </p>
          <p className="num mt-1 text-sm font-bold text-lime">{fit.correctionEquation}</p>
          <p className="num mt-1 text-xs text-on-ink-muted">
            Applied inline before feature extraction
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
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

function ThermalSensorCard({ sensor }: { sensor: ThermalSensorCalibration }) {
  const Icon = sensor.key === "ds18b20" ? Thermometer : ThermometerSun;
  const StatusIcon = sensor.status === "in-progress" ? Loader : Clock;

  return (
    <article className="flex flex-col rounded-card border-2 border-dashed border-line-strong bg-surface p-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-muted">
            <Icon aria-hidden className="size-5" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-lg font-bold tracking-tight">{sensor.sensor}</h3>
            <p className="text-xs text-fg-muted">{sensor.role}</p>
          </div>
        </div>
        <EvidenceBadge
          kind={sensor.status === "in-progress" ? "in-progress" : "pending"}
          label={sensor.statusLabel}
        />
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
        <div className="rounded-inner bg-surface-muted p-3">
          <dt className="text-fg-muted">Interface / Pin</dt>
          <dd className="num mt-1 font-semibold">
            {sensor.bus} · {sensor.pin}
          </dd>
        </div>
        <div className="rounded-inner bg-surface-muted p-3">
          <dt className="text-fg-muted">Hardware Status</dt>
          <dd className="num mt-1 font-semibold">
            {sensor.deviceAddress ? `ROM ${sensor.deviceAddress}` : "Wired · Awaiting DS18B20"}
          </dd>
        </div>
      </dl>

      <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-fg-muted">
        <Cpu aria-hidden className="mt-0.5 size-4 shrink-0 text-fg" />
        <span>{sensor.hardwareVerification}</span>
      </p>

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold">Verified Metrology Protocol</p>
        <ol className="flex flex-col gap-1.5 text-xs text-fg-muted">
          {sensor.protocol.map((step, i) => (
            <li key={step} className="flex items-start gap-2">
              <span className="num mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-surface-muted text-[10px] font-bold text-fg">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Clean ready-to-populate data + photo slots (zero fake calibration numbers) */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-inner border border-dashed border-line-strong bg-surface-muted/50 px-4 py-5 text-center">
          <span className="grid size-9 place-items-center rounded-full bg-surface shadow-1">
            {sensor.points.length > 0 ? (
              <CheckCircle2 className="size-4 text-ok" />
            ) : (
              <StatusIcon className="size-4 text-fg-muted" />
            )}
          </span>
          <p className="mt-2.5 text-xs font-semibold">Calibration Data Slot</p>
          <p className="mt-1 text-[11px] text-fg-muted">
            0 lab points logged yet · Zero placeholder values shown
          </p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-pill bg-surface px-2.5 py-0.5 text-[10px] font-medium text-fg-muted shadow-1">
            <FlaskConical aria-hidden className="size-3" />
            {sensor.key === "ds18b20" ? "DS18B20_CALIBRATION" : "DHT11_CALIBRATION"}
          </span>
        </div>

        <div className="flex flex-col items-center justify-center rounded-inner border border-dashed border-line-strong bg-surface-muted/50 px-4 py-5 text-center">
          <span className="grid size-9 place-items-center rounded-full bg-surface shadow-1">
            <Camera aria-hidden className="size-4 text-fg-muted" />
          </span>
          <p className="mt-2.5 text-xs font-semibold">Upload Tomorrow&apos;s Lab Photos</p>
          <p className="mt-1 text-[11px] text-fg-muted">
            {sensor.key === "ds18b20"
              ? "Drop 0.0 °C ice-bath & water-bath photos into public/images/calibration/"
              : "Drop dry-air side-by-side comparison photos into public/images/calibration/"}
          </p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-pill bg-surface px-2.5 py-0.5 text-[10px] font-medium text-fg-muted shadow-1">
            Ready for lightbox gallery
          </span>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-fg-subtle">
        <Info aria-hidden className="size-3.5 shrink-0" />
        Drop exported readings into{" "}
        <code className="rounded bg-surface-muted px-1 py-0.5">
          {sensor.key === "ds18b20" ? "DS18B20_CALIBRATION.points" : "DHT11_CALIBRATION.points"}
        </code>{" "}
        to render live charts.
      </p>
    </article>
  );
}
