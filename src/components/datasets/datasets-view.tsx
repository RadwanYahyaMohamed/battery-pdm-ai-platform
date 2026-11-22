import Image from "next/image";
import { ArrowUpRight, ClipboardList, Database } from "lucide-react";
import { IMAGES, type SiteImage } from "@/lib/images";
import { ACCURACY_REQUIREMENT, RESPONSE_TIME_TARGET_S } from "@/lib/config";
import { REFERENCES } from "@/data/project";
import { Panel } from "@/components/dashboard/panel";
import { StatusPill, type PillTone } from "@/components/dashboard/status-pill";
import { EvidenceBadge, type EvidenceKind } from "@/components/dashboard/evidence-badge";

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
    image: IMAGES.heroCells,
    source: { label: "Mendeley Data · DOI 10.17632/npjy7vdgky.1", href: refUrl(2) },
    description:
      "28 Samsung SDI INR18650-25R cells (2.5 Ah, 25 °C chamber, CC-CV mixed protocols, 1C discharge). Basis of our matched-cohort LOCO proof (1,849 rows) and Fault v1–v4 cohort.",
    variables: ["28 cells", "1,849 LOCO rows", "Voltage / Current / Capacity", "EFC"],
    size: "28 cells · CC BY 4.0",
    use: "Matched-cohort RUL benchmark (ANN 23.1 EFC vs 90.3 baseline) & Fault v1–v4",
    status: { kind: "offline", label: "Verified Offline · LOCO Passed" },
  },
  {
    name: "NASA PCoE Li-ion Battery Aging Dataset",
    track: "RUL",
    image: IMAGES.bess,
    source: { label: "NASA Prognostics Data Repository", href: refUrl(1) },
    description:
      "All 34 cells inspected; 5 cells at 24 °C / 2 A CC discharge (B0005, B0006, B0007, B0018, B0036) used to validate unseen-cell SOH transfer (0.50 pp RF) and cross-campaign RUL limits.",
    variables: ["B0005–B0018", "B0036", "EOL 1.6 Ah / 1.4 Ah", "6 V/I/T features"],
    size: "5 of 34 cells used",
    use: "SOH transfer proof, TREND-W validation (15.8 vs 46.3 EFC), offline replay",
    status: { kind: "offline", label: "Verified Offline · Replay Active" },
  },
  {
    name: "Multi-Lab LODO Aging Pool (XJTU · Tongji/KIT · RWTH)",
    track: "RUL",
    image: IMAGES.circuit,
    source: { label: "Zenodo / RWTH ISEA Public Repositories", href: refUrl(3) },
    description:
      "146 cross-lab 18650 cells pooled across XJTU (55 cells), Tongji/KIT, RWTH ISEA (48 cells), and NASA Randomized Usage to audit cross-lab transferability and shuffle controls.",
    variables: ["146 pool cells", "Leave-one-dataset-out", "Shuffle control"],
    size: "146 cells across 4 labs",
    use: "Proved cross-lab ML RUL fails (151.8 vs 73.2 EFC), justifying deployed TREND-W",
    status: { kind: "offline", label: "Verified Offline · LODO Audit" },
  },
  {
    name: "Fault Diagnosis v1–v4 Cohorts & E-CUI Emulated Short",
    track: "Fault",
    image: IMAGES.bms,
    source: { label: "25R · NCR18650B · 30Q + Cui et al. (2023)", href: refUrl(6) },
    description:
      "24,988 held-out fault twins across Samsung 25R (28), NCR18650B (6), and Samsung 30Q (6), plus Cui et al. (70 NCM cells, 10–1000 Ω external resistors) offline soft-short study.",
    variables: ["24,988 twins", "1-RC + thermal residuals", "CUSUM", "E-CUI 10–100 Ω"],
    size: "40 cells + 70 E-CUI cells",
    use: "Stage-0 rules + physics residual + CUSUM + RF/SVM/ANN isolation (0.851–0.993 BA)",
    status: { kind: "partially-evidenced", label: "Offline v4 Complete · CUSUM Pending" },
  },
  {
    name: "INA219 Physical Lab Calibration Log (22 Nov 2026)",
    track: "Calibration",
    image: IMAGES.labBench,
    source: { label: "Raspberry Pi 5 · I²C 0x40 · 47 Ω / 5 W Bench Load" },
    description:
      "235 continuous 1 Hz samples (22 manual CAL_PT snapshots across 5 steady-state plateaus) audited by Ohm's law (R_eff = 49.04 ± 0.32 Ω, CV = 0.64%).",
    variables: ["n = 235 samples", "V R² = 0.99995", "I R² = 0.99958", "OLS equations"],
    size: "235 samples · 5 plateaus",
    use: "Inline software calibration before Pi 5 feature extraction",
    status: { kind: "completed", label: "Verified Lab Data" },
  },
  {
    name: "Single-Cell 18650 Edge Station Logs (Samsung 25R)",
    track: "RUL",
    image: IMAGES.raspberryPi,
    source: { label: "Raspberry Pi 5 Test Station · Appwrite sensor_readings" },
    description:
      "Calibrated voltage, bidirectional current, surface temp (DS18B20 GPIO4), and ambient temp (DHT11 GPIO17). Target ≥ 14 clean baseline runs to calibrate on-cell CUSUM thresholds.",
    variables: ["INA219 V/I", "DS18B20 GPIO4", "DHT11 GPIO17", "4 A fuse + interlock"],
    size: "Awaiting cycling",
    use: "Live SOH tracking, refusal-code verification & on-cell CUSUM calibration",
    status: { kind: "pending", label: "Pending Thermal Calib. & Cycling" },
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
      "MAE, R², bias (pred − true; positive = dangerous over-prediction), worst-cell over-prediction, and refusal codes",
    target: "23.1 EFC (25R)",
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
    criterion: "MATLAB-to-NumPy parity",
    metric:
      "Exact numerical verification between offline training artifacts and Python/NumPy edge runtime",
    target: "≤ 1.14e-12",
    track: "Both",
  },
  {
    criterion: "On-device Raspberry Pi 5 latency",
    metric: "End-to-end runtime and RSS memory measured directly on Raspberry Pi 5 hardware",
    target: `≤ ${RESPONSE_TIME_TARGET_S} s (Pending)`,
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
              <p className="text-xs font-semibold">NumPy Parity</p>
              <p className="num mt-1 text-xl font-bold">≤ 1.14e-12</p>
            </div>
            <div className="rounded-inner bg-ink-muted p-4">
              <p className="text-xs font-semibold text-on-ink-muted">Pi 5 Target</p>
              <p className="num mt-1 text-xl font-bold">≤ {RESPONSE_TIME_TARGET_S} s</p>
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
