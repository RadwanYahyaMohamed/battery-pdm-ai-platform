import Image from "next/image";
import { ArrowUpRight, ClipboardList, Database } from "lucide-react";
import { IMAGES, type SiteImage } from "@/lib/images";
import { ACCURACY_REQUIREMENT } from "@/lib/config";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/dashboard/panel";
import { StatusPill, type PillTone } from "@/components/dashboard/status-pill";

interface DatasetInfo {
  name: string;
  track: "RUL" | "Fault" | "Calibration";
  image: SiteImage;
  source: { label: string; href?: string };
  description: string;
  variables: string[];
  size: string;
  use: string;
  status: { label: string; tone: PillTone };
}

const TRACK_TONE: Record<DatasetInfo["track"], PillTone> = {
  RUL: "info",
  Fault: "warn",
  Calibration: "neutral",
};

const DATASETS: DatasetInfo[] = [
  {
    name: "NASA Li-ion Battery Aging Dataset",
    track: "RUL",
    image: IMAGES.heroCells,
    source: {
      label: "NASA PCoE Data Set Repository (#5 Batteries)",
      href: "https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/",
    },
    description:
      "Li-ion cells run through charge, discharge and impedance cycles at different temperatures until end of life. Primary dataset for the RUL model.",
    variables: [
      "Voltage",
      "Current",
      "Temperature",
      "Discharge capacity",
      "Impedance",
      "Cycle index",
    ],
    size: "TBD (cells and cycles used after cleaning)",
    use: "Training and testing RUL regression (RF, SVM, ANN)",
    status: { label: "Primary dataset", tone: "lime" },
  },
  {
    name: "18650 test-rig dataset",
    track: "Fault",
    image: IMAGES.rigPlaceholder,
    source: { label: "Collected by the team on the Raspberry Pi 5 rig" },
    description:
      "Time-series from our single-cell rig with labelled normal and fault conditions, streamed to Appwrite. Used for fault classification and on-device validation.",
    variables: [
      "Voltage (INA219)",
      "Current (INA219)",
      "Cell temp. (DS18B20)",
      "Ambient temp. (DHT11)",
      "Fault label",
    ],
    size: "TBD (samples per class)",
    use: "Training and testing fault classification (RF, SVM, ANN)",
    status: { label: "Collection planned", tone: "neutral" },
  },
  {
    name: "Sensor calibration records",
    track: "Calibration",
    image: IMAGES.labBench,
    source: { label: "Bench measurements against reference instruments" },
    description:
      "Reference vs. measured values for every sensor channel, with error and correction factor. Evidence for the calibration requirement.",
    variables: ["Reference value", "Measured value", "Error", "Correction factor", "Date"],
    size: "TBD (points per channel)",
    use: "Correcting raw readings before inference",
    status: { label: "Placeholder", tone: "neutral" },
  },
];

const RUBRIC = [
  {
    criterion: "Classification accuracy",
    metric: "Accuracy on held-out test set",
    target: `≥ ${ACCURACY_REQUIREMENT * 100}% (official)`,
    track: "Fault",
  },
  {
    criterion: "Per-class performance",
    metric: "Precision, recall, F1 (macro)",
    target: "TBD",
    track: "Fault",
  },
  { criterion: "Error analysis", metric: "Confusion matrix", target: "Documented", track: "Fault" },
  {
    criterion: "RUL prediction error",
    metric: "MAE and RMSE (cycles)",
    target: "TBD",
    track: "RUL",
  },
  { criterion: "RUL goodness of fit", metric: "R²", target: "TBD", track: "RUL" },
  {
    criterion: "Response time",
    metric: "Inference latency on Raspberry Pi 5",
    target: "TBD",
    track: "Both",
  },
  {
    criterion: "Validation method",
    metric: "Train/test split, cross-validation",
    target: "Documented",
    track: "Both",
  },
] as const;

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
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg leading-snug font-semibold tracking-tight">{d.name}</h3>
                    <StatusPill tone={d.status.tone}>{d.status.label}</StatusPill>
                  </div>
                  <p className="text-sm text-fg-muted">{d.description}</p>
                  <ul className="flex flex-wrap gap-1.5" aria-label="Variables">
                    {d.variables.map((v) => (
                      <li key={v} className="rounded-pill bg-surface-muted px-2.5 py-1 text-xs">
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

      <section aria-labelledby="rubric" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 rounded-card bg-ink-card p-card text-on-ink shadow-2 lg:col-span-4">
          <div>
            <span className="grid size-10 place-items-center rounded-full bg-ink-muted">
              <ClipboardList aria-hidden className="size-[18px]" strokeWidth={1.5} />
            </span>
            <h2 id="rubric" className="mt-5 text-3xl font-bold tracking-tight">
              ML evaluation rubric
            </h2>
            <p className="mt-3 text-sm text-on-ink-muted">
              The criteria the judges can use to assess both models. It is shown alongside the
              datasets at the exhibition. Weights will be finalised by the team.
            </p>
          </div>
          <div className="rounded-inner bg-lime p-4 text-on-lime">
            <p className="text-xs font-semibold tracking-wide uppercase">Hard requirement</p>
            <p className="mt-1 text-2xl font-bold">Accuracy ≥ {ACCURACY_REQUIREMENT * 100}%</p>
          </div>
        </div>
        <Panel title="Criteria" icon={Database} className="lg:col-span-8" menu={false}>
          <ol className="flex flex-col divide-y divide-line">
            {RUBRIC.map((r, i) => (
              <li key={r.criterion} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-bold">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-medium">{r.criterion}</p>
                  <p className="text-sm text-fg-muted">{r.metric}</p>
                </div>
                <StatusPill
                  tone={r.track === "Fault" ? "warn" : r.track === "RUL" ? "info" : "neutral"}
                >
                  {r.track}
                </StatusPill>
                <span
                  className={cn(
                    "w-36 shrink-0 text-right text-sm font-semibold",
                    r.target === "TBD" && "text-fg-muted",
                  )}
                >
                  {r.target}
                </span>
                <span className="w-20 shrink-0 text-right text-xs text-fg-muted">Weight: TBD</span>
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
