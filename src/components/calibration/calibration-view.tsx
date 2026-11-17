import {
  Activity,
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  FileSpreadsheet,
  Info,
  Thermometer,
  ThermometerSun,
  Zap,
} from "lucide-react";
import {
  CALIBRATION_NOTES,
  CALIBRATION_POINTS,
  CALIBRATION_RESULTS,
  CALIBRATION_SHEETS,
  CALIBRATION_STATUS_LABEL,
  UNIT_DIGITS,
  type CalibrationPoint,
  type CalibrationResult,
  type CalibrationUnit,
} from "@/data/calibration";
import { fmtSigned } from "@/lib/format";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { PairedBarChart } from "@/components/charts/paired-bar-chart";

const ICONS: Record<CalibrationResult["key"], typeof Zap> = {
  "ina219-v": Zap,
  "ina219-i": Activity,
  ds18b20: Thermometer,
  dht11: ThermometerSun,
};

const byKey = Object.fromEntries(CALIBRATION_RESULTS.map((r) => [r.key, r])) as Record<
  CalibrationResult["key"],
  CalibrationResult
>;

const v = (n: number, unit: CalibrationUnit) => n.toFixed(UNIT_DIGITS[unit]);
const signed = (n: number, unit: CalibrationUnit) => fmtSigned(n, UNIT_DIGITS[unit]);

const resultColumns: Column<CalibrationResult>[] = [
  {
    key: "sensor",
    header: "Sensor (unit)",
    hideOnCard: true,
    cell: (r) => <SensorName r={r} />,
  },
  { key: "ref", header: "Reference", cell: (r) => r.reference },
  {
    key: "pts",
    header: "Points × n",
    align: "right",
    cell: (r) => <span className="num">{`${r.points} × ${r.repeats}`}</span>,
  },
  {
    key: "mean",
    header: "Mean error",
    align: "right",
    cell: (r) => <span className="num">{signed(r.meanError, r.unit)}</span>,
  },
  {
    key: "sd",
    header: "SD",
    align: "right",
    cell: (r) => <span className="num">{v(r.sd, r.unit)}</span>,
  },
  {
    key: "max",
    header: "Max abs. error",
    align: "right",
    cell: (r) => <span className="num">{v(r.maxAbsError, r.unit)}</span>,
  },
  {
    key: "res",
    header: "Max abs. residual after correction",
    align: "right",
    cell: (r) => <span className="num font-semibold">{v(r.maxAbsResidual, r.unit)}</span>,
  },
];

const pointColumns: Column<CalibrationPoint>[] = [
  {
    key: "sensor",
    header: "Sensor",
    hideOnCard: true,
    cell: (p) => <SensorName r={byKey[p.key]} />,
  },
  {
    key: "ref",
    header: "Reference",
    align: "right",
    cell: (p) => <span className="num">{p.reference}</span>,
  },
  {
    key: "read",
    header: "Mean reading",
    align: "right",
    cell: (p) => <span className="num">{p.meanReading}</span>,
  },
  {
    key: "err",
    header: "Mean error",
    align: "right",
    cell: (p) => <span className="num">{p.meanError}</span>,
  },
  {
    key: "res",
    header: "Residual after correction",
    align: "right",
    cell: (p) => <span className="num">{p.residualAfterCorrection ?? "—"}</span>,
  },
];

/** Charts are grouped by unit: mV, mA and °C never share an axis. */
const UNIT_GROUPS: { unit: CalibrationUnit; title: string; keys: CalibrationResult["key"][] }[] = [
  { unit: "mV", title: "INA219 voltage", keys: ["ina219-v"] },
  { unit: "mA", title: "INA219 current", keys: ["ina219-i"] },
  { unit: "°C", title: "Temperature sensors", keys: ["ds18b20", "dht11"] },
];

export function CalibrationView() {
  return (
    <div className="flex flex-col gap-5">
      {/* Completion header */}
      <section
        aria-labelledby="cal-done"
        className="relative overflow-hidden rounded-card bg-ink-card p-card text-on-ink shadow-2"
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgb(217_242_107/0.16),transparent_45%)]"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <EvidenceBadge kind="completed" label={CALIBRATION_STATUS_LABEL} tone="dark" />
            <h2
              id="cal-done"
              className="mt-4 text-[clamp(1.5rem,1.1rem+1.4vw,2.3rem)] leading-tight font-bold tracking-tight text-balance"
            >
              Calibration completed — INA219 (V, I) · DS18B20 · DHT11
            </h2>
            <p className="mt-3 text-sm text-on-ink-muted">
              Calibration measurements were conducted in the school laboratory using reference
              instruments. Procedure and results are recorded in {CALIBRATION_SHEETS} calibration
              sheets.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-inner bg-ink-muted p-4">
            <FileSpreadsheet aria-hidden className="size-8 text-lime" strokeWidth={1.25} />
            <div>
              <p className="num text-metric leading-none font-light">{CALIBRATION_SHEETS}</p>
              <p className="text-xs text-on-ink-muted">calibration sheets</p>
            </div>
          </div>
        </div>
      </section>

      {/* One card per sensor channel */}
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {CALIBRATION_RESULTS.map((r) => {
          const Icon = ICONS[r.key];
          const ratio = r.maxAbsResidual / r.maxAbsError;
          return (
            <li
              key={r.key}
              className="relative flex flex-col gap-4 rounded-card bg-surface p-card shadow-1"
            >
              <EvidenceBadge kind="completed" className="absolute -top-2.5 right-5 shadow-1" />
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-surface-muted">
                  <Icon aria-hidden className="size-[18px]" strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{r.sensor}</p>
                  <p className="text-xs text-fg-muted">
                    {r.quantity} ({r.unit})
                  </p>
                </div>
              </div>

              <div className="rounded-inner bg-surface-muted p-4">
                <p className="text-xs text-fg-muted">Max abs. error → residual after correction</p>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
                  <span className="num text-xl font-light text-fg-muted line-through decoration-1">
                    {v(r.maxAbsError, r.unit)}
                  </span>
                  <ArrowRight aria-hidden className="size-4 self-center text-fg-muted" />
                  <span className="num text-metric leading-none font-light">
                    {v(r.maxAbsResidual, r.unit)}
                  </span>
                  <span className="text-sm text-fg-muted">{r.unit}</span>
                </p>
                <div
                  className="mt-3 h-1.5 overflow-hidden rounded-pill bg-lavender"
                  role="img"
                  aria-label={`Residual after correction is ${v(r.maxAbsResidual, r.unit)} ${r.unit}, compared with a maximum error of ${v(r.maxAbsError, r.unit)} ${r.unit} before correction`}
                >
                  <div
                    className="h-full rounded-pill bg-lime-strong"
                    style={{ width: `${Math.max(3, ratio * 100)}%` }}
                  />
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                <Stat label="Reference" value={r.reference} wide />
                <Stat label="Points × repeats" value={`${r.points} × ${r.repeats}`} />
                <Stat label="Correction" value={r.correction} />
                <Stat label="Mean error" value={`${signed(r.meanError, r.unit)} ${r.unit}`} />
                <Stat label="SD" value={`${v(r.sd, r.unit)} ${r.unit}`} />
              </dl>
            </li>
          );
        })}
      </ul>

      {/* Before / after charts, one per unit */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12">
        {UNIT_GROUPS.map((g, i) => (
          <Panel
            key={g.unit}
            tone="dark"
            title={g.title}
            icon={BarChart3}
            menu={false}
            className={i === 2 ? "md:col-span-2 xl:col-span-6" : "xl:col-span-3"}
          >
            <PairedBarChart
              ariaLabel={`${g.title}: maximum absolute error before correction versus maximum absolute residual after correction, in ${g.unit}`}
              unit={g.unit}
              digits={UNIT_DIGITS[g.unit]}
              aLabel="Max abs. error (before)"
              bLabel="Max abs. residual (after)"
              bars={g.keys.map((k) => ({
                key: k,
                label: byKey[k].sensor === "INA219" ? byKey[k].quantity : byKey[k].sensor,
                a: byKey[k].maxAbsError,
                b: byKey[k].maxAbsResidual,
              }))}
            />
          </Panel>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel
          title="Calibration results"
          icon={ClipboardCheck}
          menu={false}
          badge={<EvidenceBadge kind="completed" />}
          className="lg:col-span-12"
        >
          <DataTable
            columns={resultColumns}
            rows={CALIBRATION_RESULTS}
            rowKey={(r) => r.key}
            cardTitle={(r) => <SensorName r={r} />}
            caption="Sensor calibration results: error statistics before and residual after correction"
          />
        </Panel>
        <Panel title="Notes" icon={Info} menu={false} className="lg:col-span-12">
          <ul className="grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
            {CALIBRATION_NOTES.map((n) => (
              <li key={n} className="flex gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-fg" />
                {n}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Per-point records"
          icon={FileSpreadsheet}
          menu={false}
          badge={<EvidenceBadge kind="pending" label="To be added" />}
          className="lg:col-span-12"
        >
          <DataTable
            columns={pointColumns}
            rows={CALIBRATION_POINTS}
            rowKey={(p) => `${p.key}-${p.reference}`}
            cardTitle={(p) => <SensorName r={byKey[p.key]} />}
            caption="Per-point calibration readings"
            empty="To be added from the calibration sheets."
          />
        </Panel>
      </div>
    </div>
  );
}

function SensorName({ r }: { r: CalibrationResult }) {
  return (
    <span>
      <span className="font-semibold">{r.sensor}</span>{" "}
      <span className="font-normal text-fg-muted">
        · {r.quantity} ({r.unit})
      </span>
    </span>
  );
}

function Stat({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2 min-w-0" : "min-w-0"}>
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="num truncate font-medium" title={value}>
        {value}
      </dd>
    </div>
  );
}
