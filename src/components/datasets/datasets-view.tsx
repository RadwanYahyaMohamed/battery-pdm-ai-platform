import Image from "next/image";
import { ArrowUpRight, ClipboardList, Database } from "lucide-react";
import { IMAGES, type SiteImage } from "@/lib/images";
import { ACCURACY_REQUIREMENT, RESPONSE_TIME_TARGET_S } from "@/lib/config";
import { REFERENCES } from "@/data/project";
import { Panel } from "@/components/dashboard/panel";
import { StatusPill, type PillTone } from "@/components/dashboard/status-pill";
import { EvidenceBadge, type EvidenceKind } from "@/components/dashboard/evidence-badge";
import { ValidationRigor } from "@/components/shared/validation-rigor";

interface DatasetInfo {
  name: string;
  track: "RUL" | "Fault" | "Calibration";
  image: SiteImage;
  source: { label: string; href?: string };
  description: string;
  variables: string[];
  size: string;
  use: string;
  status: { kind: EvidenceKind; label: string };
}

const TRACK_TONE: Record<DatasetInfo["track"], PillTone> = {
  RUL: "info",
  Fault: "warn",
  Calibration: "neutral",
};

const refUrl = (n: number) => REFERENCES.find((r) => r.n === n)?.url;

const DATASETS: DatasetInfo[] = [
  {
    name: "Samsung INR18650-25R Dataset 3 (Jeong 2025)",
    track: "RUL",
    image: IMAGES.curatedSamsung25r,
    source: { label: "Mendeley Data · DOI 10.17632/npjy7vdgky.1", href: refUrl(2) },
    description:
      "28 Samsung SDI INR18650-25R cells (2.5 Ah, 25 °C chamber, CC-CV mixed protocols, 1C discharge). Basis of our matched-cohort LOCO proof (1,849 rows) and Fault v1–v4 cohort.",
    variables: ["28 cells", "1,849 LOCO rows", "Voltage / Current / Capacity", "EFC"],
    size: "28 cells · CC BY 4.0",
    use: "Matched-cohort RUL (5-seed ANN 21.91 ± 0.83 / 23.08 single-run vs. 90.31 BASE, 28/28, p = 7.45×10⁻⁹, EOL 8.16% → 3.68%)",
    status: { kind: "offline", label: "Verified Offline · LOCO Passed" },
  },
  {
    name: "NASA PCoE Li-ion Battery Aging Dataset",
    track: "RUL",
    image: IMAGES.curatedSolarBess,
    source: { label: "NASA Prognostics Data Repository", href: refUrl(1) },
    description:
      "All 34 cells inspected; 5 cells at 24 °C / 2 A CC discharge (B0005, B0006, B0007, B0018, B0036) used to validate unseen-cell SOH transfer (0.50 pp RF) and TREND-W own-trend RUL.",
    variables: ["B0005–B0018", "B0036", "TREND-W −65.9%", "1,387/1,387 parity"],
    size: "5 of 34 cells used",
    use: "SOH transfer proof, TREND-W validation (46.27 → 15.76 EFC, −65.9%), offline replay",
    status: { kind: "offline", label: "Verified Offline · Replay Active" },
  },
  {
    name: "Multi-Lab LODO Aging Pool (XJTU · Tongji/KIT · RWTH)",
    track: "RUL",
    image: IMAGES.curatedBatteryCabinets,
    source: { label: "Zenodo / RWTH ISEA Public Repositories", href: refUrl(3) },
    description:
      "146 cross-lab 18650 cells pooled across XJTU (55 cells), Tongji/KIT, RWTH ISEA (48 cells), and NASA Randomized Usage to audit cross-lab transferability and Scenario A shuffle controls.",
    variables: ["146 pool cells", "RF collapse 151.8 EFC", "Shuffle 0.844 < 1.10"],
    size: "146 cells across 4 labs",
    use: "Proved cross-lab ML RUL collapses (151.8 vs. 73.2 EFC), justifying deployed TREND-W",
    status: { kind: "offline", label: "Verified Offline · LODO Audit" },
  },
  {
    name: "Fault Diagnosis v1–v4 Cohorts & E-CUI Emulated Short",
    track: "Fault",
    image: IMAGES.curatedDatacenterHall,
    source: { label: "SAM 25R · CAT NCR · ARTS 30Q + Cui et al. (2023)", href: refUrl(6) },
    description:
      "Held-out fault twins across SAM 25R (99.3% 2-class), ARTS 30Q (89.7% 3-class), and CAT NCR (85.1% 3-class), plus Cui et al. (70 NCM cells, 10–1000 Ω) soft-short study (92.9–98.0% at 10–100 Ω, credible < 200 Ω).",
    variables: ["99.3% / 89.7% / 85.1%", "0.302–0.913 ms", "FA 6.9–27.8%", "E-CUI < 200 Ω"],
    size: "40 cells + 70 E-CUI cells",
    use: "Stage-0 A1 guards + 1-RC/thermal residuals + CUSUM + RF (≤ 1.42 MB heap on RPi 5)",
    status: { kind: "partially-evidenced", label: "Pi 5 Profiled · CUSUM Tuning Next" },
  },
  {
    name: "3-Sensor Physical Lab Calibration Suite (22–23 Nov 2026)",
    track: "Calibration",
    image: IMAGES.labDs18b20_1,
    source: { label: "Raspberry Pi 5 (4,678 L.E. BOM) · INA219 + DS18B20 + DHT11" },
    description:
      "n = 929 steady readings (1,022 logged): INA219 V −89.3% (28.6 mV) / I −63.1% (1.42 mA), DS18B20 −71.1% (0.175 °C, τ = 38.5 s), DHT11 −79.6% (0.177 °C, 7 gated). GUM U95 = 0.21–0.26 V (TUR < 1), R_up ≈ 1.86 ± 0.36 Ω.",
    variables: ["n = 929 steady", "63.1–89.3% drop", "U95 0.21–0.26 V", "R_up 1.86 Ω"],
    size: "929 steady · 1,022 logged",
    use: "Inline inverse OLS calibration on Raspberry Pi 5 prior to feature extraction",
    status: { kind: "completed", label: "3 / 3 Sensors Calibrated" },
  },
  {
    name: "Single-Cell 18650 Edge Station Logs (Samsung 25R)",
    track: "RUL",
    image: IMAGES.curatedRpi5,
    source: { label: "Raspberry Pi 5 (4 GB, ARM64) · Appwrite sensor_readings" },
    description:
      "4,678 L.E. (≈ US$94) active station (4,898 L.E. w/ 2 spares) streaming calibrated 1 Hz/5 s telemetry into Appwrite Cloud. Next milestone: log ≥ 14 clean Samsung 25R endurance cycles for on-cell CUSUM tuning.",
    variables: ["INA219 I²C 0x40", "DS18B20 GPIO4", "DHT11 GPIO22", "4 A fuse + interlock"],
    size: "Live Streaming · Cycling next",
    use: "Live SOH tracking, refusal-code verification & on-cell CUSUM calibration",
    status: { kind: "in-progress", label: "Live Telemetry · Cycling Pending" },
  },
];

const PROTOCOL: {
  criterion: string;
  metric: string;
  target: string;
  track: "Fault" | "RUL" | "Both";
}[] = [
  {
    criterion: "Zero row-level leakage",
    metric:
      "Strict leave-one-cell-out (LOCO/LOBO) and leave-one-dataset-out (LODO) splits; test cells never enter training",
    target: "Enforced",
    track: "Both",
  },
  {
    criterion: "Pre-registered baselines & controls",
    metric:
      "Every model benchmarked against linear BASE & TREND-W plus label-shuffle controls (74-cell run rejected at 0.844 < 1.10)",
    target: "Enforced",
    track: "RUL",
  },
  {
    criterion: "RUL error & safety bias",
    metric:
      "MAE, R², bias, median EOL error (8.16% → 3.68%), exact Wilcoxon p = 7.45×10⁻⁹, and explicit refusal codes",
    target: "21.91 ± 0.83 EFC",
    track: "RUL",
  },
  {
    criterion: "Forbidden-feature hygiene",
    metric:
      "Cycle index, elapsed EFC, raw capacity, absolute ambient T, impedance excluded; coulomb-counted h = Q/Q_ref permitted",
    target: "Enforced",
    track: "RUL",
  },
  {
    criterion: "Fault isolation & false-alarm ceiling",
    metric:
      "Stage-0 clean alarm rate, detection rate, isolation balanced accuracy (0.851–0.993), and ≤ 5% false-alarm ceiling",
    target: `≥ ${ACCURACY_REQUIREMENT * 100}% / ≤ 5% FA`,
    track: "Fault",
  },
  {
    criterion: "Cross-ISA MATLAB-to-ARM64 parity",
    metric:
      "Exact numerical verification across 1,387/1,387 records between MATLAB reference and Raspberry Pi 5 NumPy runtime",
    target: "1.14×10⁻¹² EFC",
    track: "Both",
  },
  {
    criterion: "On-device Raspberry Pi 5 latency & heap",
    metric:
      "TREND-W 1.17 ms/discharge (735 B); Fault-ID v4 0.302–0.913 ms/reading, ≤ 1.42 MB heap (30.9 ms worst-case alarm+RF)",
    target: `Measured (≪ ${RESPONSE_TIME_TARGET_S} s)`,
    track: "Both",
  },
];

export function DatasetsView() {
  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="ds" className="flex flex-col gap-5">
        <h2 id="ds" className="sr-only">
          Datasets
        </h2>
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {DATASETS.map((d) => (
            <li key={d.name}>
              <article className="group flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-1 transition-shadow duration-200 hover:shadow-2">
                <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
                  <Image
                    src={d.image.src}
                    alt={d.image.alt}
                    fill
                    sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
                  />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <StatusPill tone={TRACK_TONE[d.track]} className="bg-surface text-fg shadow-1">
                      {d.track} track
                    </StatusPill>
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-4 p-card">
                  <div className="flex flex-col items-start gap-2">
                    <EvidenceBadge kind={d.status.kind} label={d.status.label} />
                    <h3 className="text-lg leading-snug font-semibold tracking-tight">{d.name}</h3>
                  </div>
                  <p className="text-sm text-fg-muted">{d.description}</p>
                  <ul className="flex flex-wrap gap-1.5" aria-label="Variables">
                    {d.variables.map((v) => (
                      <li key={v} className="num rounded-pill bg-surface-muted px-2.5 py-1 text-xs">
                        {v}
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-auto grid gap-2 text-sm">
                    <Row label="Scale" value={d.size} />
                    <Row label="Role" value={d.use} />
                    <Row
                      label="Source"
                      value={
                        d.source.href ? (
                          <a
                            href={d.source.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium underline decoration-line-strong underline-offset-4 hover:decoration-fg"
                          >
                            {d.source.label}
                            <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        ) : (
                          d.source.label
                        )
                      }
                    />
                  </dl>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="protocol" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 rounded-card bg-ink-card p-card text-on-ink shadow-2 lg:col-span-4">
          <div>
            <span className="grid size-10 place-items-center rounded-full bg-ink-muted">
              <ClipboardList aria-hidden className="size-[18px]" strokeWidth={1.5} />
            </span>
            <h2 id="protocol" className="mt-5 text-3xl font-bold tracking-tight">
              Validation Protocol &amp; Controls
            </h2>
            <p className="mt-3 text-sm text-on-ink-muted">
              Track 1 (Fault Diagnosis) and Track 2 (SOH / RUL) maintain completely separate data
              splits, labels, metrics, and pre-registered acceptance gates.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-inner bg-lime p-4 text-on-lime">
              <p className="text-xs font-semibold">Cross-ISA Parity</p>
              <p className="num mt-1 text-lg font-bold">1,387/1,387</p>
            </div>
            <div className="rounded-inner bg-ink-muted p-4">
              <p className="text-xs font-semibold text-on-ink-muted">Pi 5 TREND-W</p>
              <p className="num mt-1 text-lg font-bold">1.17 ms</p>
            </div>
          </div>
        </div>
        <Panel title="Pre-Registered Rules" icon={Database} className="lg:col-span-8" menu={false}>
          <ol className="flex flex-col divide-y divide-line">
            {PROTOCOL.map((r, i) => (
              <li key={r.criterion} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-bold">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-medium">{r.criterion}</p>
                  <p className="text-sm text-fg-muted">{r.metric}</p>
                </div>
                <StatusPill
                  tone={r.track === "Fault" ? "warn" : r.track === "RUL" ? "info" : "neutral"}
                >
                  {r.track}
                </StatusPill>
                <span className="num shrink-0 text-right text-xs font-semibold">{r.target}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </section>

      <ValidationRigor contained={false} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[4rem_1fr] gap-2">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}
