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

const ref = (n: number) => REFERENCES.find((r) => r.n === n)?.url;

const DATASETS: DatasetInfo[] = [
  {
    name: "NASA PCoE Li-ion battery aging data",
    track: "RUL",
    image: IMAGES.heroCells,
    source: { label: "NASA Prognostics Data Repository [2]", href: ref(2) },
    description:
      "All 34 cells inspected; 5 match the rig conditions (24 °C, 2 A constant-current discharge). One row per discharge cycle; 3 capacity outliers removed.",
    variables: ["B0005", "B0006", "B0007", "B0018", "B0036", "6 V/I/T features"],
    size: "5 of 34 cells used",
    use: "Training and testing the RUL and health models offline (leave-one-battery-out)",
    status: { kind: "offline", label: "In use · offline results" },
  },
  {
    name: "Public fault datasets",
    track: "Fault",
    image: IMAGES.bms,
    source: { label: "Documented public datasets (screened)" },
    description:
      "Screened to find labelled data for the 6 candidate fault classes. A class is kept only if suitable labelled data exist. The internal-short-circuit class uses published data only.",
    variables: ["Voltage", "Current", "Temperature", "Fault label"],
    size: "Class set in progress",
    use: "Training and testing the fault classifier (run-wise split)",
    status: { kind: "in-progress", label: "Screened · class selection in progress" },
  },
  {
    name: "Sensor calibration sheets",
    track: "Calibration",
    image: IMAGES.labBench,
    source: { label: "School laboratory, reference instruments" },
    description:
      "Reference vs. sensor readings for the INA219 (V, I), DS18B20 and DHT11, with error and residual after correction.",
    variables: ["Reference", "Reading", "Error", "Residual after correction"],
    size: "3 calibration sheets",
    use: "Correcting raw readings before feature extraction",
    status: { kind: "completed", label: "Completed" },
  },
  {
    name: "18650 test-rig measurements",
    track: "RUL",
    image: IMAGES.rigPlaceholder,
    source: { label: "Collected by the team on the Raspberry Pi 5 rig" },
    description:
      "Live voltage, current and temperature from one 18650 cell, to track health against coulomb-counted capacity.",
    variables: [
      "Voltage (INA219)",
      "Current (INA219)",
      "Cell temp. (DS18B20)",
      "Ambient temp. (DHT11)",
    ],
    size: "Not collected yet",
    use: "Live health tracking and on-device validation",
    status: { kind: "planned-verify", label: "Planned / verify" },
  },
  {
    name: "Aalborg University forklift-profile degradation data",
    track: "RUL",
    image: IMAGES.appAgv,
    source: { label: "Mendeley Data, Aalborg University [13]", href: ref(13) },
    description:
      "Independent aging data from a realistic forklift operation profile, a candidate for selecting the RUL forecaster.",
    variables: ["Independent aging data"],
    size: "Not yet obtained",
    use: "Candidate for selecting and testing the RUL forecaster",
    status: { kind: "planned", label: "Candidate · not yet obtained" },
  },
];

const PROTOCOL: {
  criterion: string;
  metric: string;
  target: string;
  track: "Fault" | "RUL" | "Both";
}[] = [
  {
    criterion: "Leakage-safe split",
    metric: "Leave-one-battery-out: each cell held out once; no cycle of the test cell in training",
    target: "Applied",
    track: "RUL",
  },
  {
    criterion: "Baseline first",
    metric: "Linear fit of the test cell's own capacity history, extrapolated to EOL",
    target: "Applied",
    track: "RUL",
  },
  {
    criterion: "RUL error",
    metric: "MAE, RMSE, R², bias (pred − true), MAE in early / mid / late life",
    target: "Quantified",
    track: "RUL",
  },
  {
    criterion: "No feature leakage",
    metric: "Cycle index, capacity and impedance excluded; feature sets fixed before each test",
    target: "Applied",
    track: "RUL",
  },
  {
    criterion: "Classification accuracy",
    metric: "Accuracy on a run-wise held-out test set",
    target: `≥ ${ACCURACY_REQUIREMENT * 100}%`,
    track: "Fault",
  },
  {
    criterion: "Per-class performance",
    metric: "Macro-F1, balanced accuracy, confusion matrix",
    target: "Planned",
    track: "Fault",
  },
  {
    criterion: "Response time",
    metric: "Result after a complete data window, measured on the Raspberry Pi 5",
    target: `≤ ${RESPONSE_TIME_TARGET_S} s`,
    track: "Both",
  },
  {
    criterion: "Edge footprint",
    metric: "Latency, throughput and memory on the Raspberry Pi 5",
    target: "Pending",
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
                    unoptimized={d.image.src.endsWith(".svg")}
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
                    <Row label="Size" value={d.size} />
                    <Row label="Use" value={d.use} />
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
                            <ArrowUpRight aria-hidden className="size-3.5" />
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
              Evaluation protocol & metrics
            </h2>
            <p className="mt-3 text-sm text-on-ink-muted">
              How both models are tested. Each model has its own data, labels and metrics, and the
              test cell or run is never seen in training.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-inner bg-lime p-4 text-on-lime">
              <p className="text-xs font-semibold">Fault accuracy</p>
              <p className="mt-1 text-2xl font-bold">≥ {ACCURACY_REQUIREMENT * 100}%</p>
            </div>
            <div className="rounded-inner bg-ink-muted p-4">
              <p className="text-xs font-semibold text-on-ink-muted">Response time</p>
              <p className="mt-1 text-2xl font-bold">≤ {RESPONSE_TIME_TARGET_S} s</p>
            </div>
          </div>
        </div>
        <Panel title="Protocol" icon={Database} className="lg:col-span-8" menu={false}>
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
                <span className="w-24 shrink-0 text-right text-sm font-semibold">{r.target}</span>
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
    <div className="grid grid-cols-[4.5rem_1fr] gap-2">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}
