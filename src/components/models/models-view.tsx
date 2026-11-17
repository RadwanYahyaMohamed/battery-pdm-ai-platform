import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Cpu,
  FlaskConical,
  HeartPulse,
  Lightbulb,
  ListChecks,
  Sigma,
  Target,
  Timer,
} from "lucide-react";
import {
  EDGE_TESTS,
  EVIDENCE,
  HEALTH_TRANSFER,
  OFFLINE_SOURCE_LABEL,
  RUL_DIRECT,
  RUL_EOL16,
  RUL_SUMMARY,
  type DirectRow,
} from "@/data/rul-results";
import { FAULT_EVALUATION } from "@/data/fault-plan";
import { RESPONSE_TIME_TARGET_S } from "@/lib/config";
import { fmtSigned } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/dashboard/panel";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { EvidenceBadge } from "@/components/dashboard/evidence-badge";
import { PairedBarChart } from "@/components/charts/paired-bar-chart";
import { Cite } from "@/components/landing/cite";
import { DivergingBars } from "./diverging-bars";

const offline = <EvidenceBadge kind="offline" label={OFFLINE_SOURCE_LABEL} />;
const offlineDark = <EvidenceBadge kind="offline" label={OFFLINE_SOURCE_LABEL} tone="dark" />;

const directColumns: Column<DirectRow>[] = [
  {
    key: "cell",
    header: "Held-out cell",
    hideOnCard: true,
    cell: (r) => <span className="num font-semibold">{r.cell}</span>,
  },
  {
    key: "cycles",
    header: "Cycles",
    align: "right",
    cell: (r) => <span className="num">{r.cycles ?? "—"}</span>,
  },
  {
    key: "base",
    header: "Baseline MAE",
    align: "right",
    cell: (r) => <span className="num">{r.baselineMae.toFixed(1)}</span>,
  },
  {
    key: "mae",
    header: "RF MAE",
    align: "right",
    cell: (r) => <span className="num font-semibold">{r.rfMae.toFixed(1)}</span>,
  },
  {
    key: "rmse",
    header: "RF RMSE",
    align: "right",
    cell: (r) => <span className="num">{r.rfRmse.toFixed(1)}</span>,
  },
  {
    key: "r2",
    header: "RF R²",
    align: "right",
    cell: (r) => <span className="num">{r.rfR2.toFixed(2)}</span>,
  },
  {
    key: "bias",
    header: "RF bias",
    align: "right",
    cell: (r) => <span className="num">{r.biasText ?? fmtSigned(r.rfBias ?? 0, 1)}</span>,
  },
];

export function ModelsView() {
  const directRows = [...RUL_DIRECT.rows, RUL_DIRECT.mean];

  return (
    <div className="flex flex-col gap-10">
      {/* Headline result */}
      <section aria-labelledby="headline" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative flex flex-col overflow-hidden rounded-card bg-lime p-card text-on-lime shadow-1 lg:col-span-4">
          <div className="flex flex-wrap items-center gap-2">
            <Sigma aria-hidden className="size-5" strokeWidth={1.5} />
            <h2 id="headline" className="font-semibold">
              RUL error, Random Forest
            </h2>
          </div>
          <p className="mt-6 flex items-baseline gap-2">
            <span className="num text-hero-metric leading-[0.85] font-extralight tracking-tighter">
              8.7
            </span>
            <span className="text-xl">cycles</span>
          </p>
          <p className="mt-4 max-w-xs text-sm text-on-lime/80">
            Mean absolute error over 3 held-out cells (EOL 1.4 Ah), versus{" "}
            <strong className="font-semibold">12.6 cycles</strong> for a linear trend baseline.
          </p>
          <p className="mt-auto pt-5">
            <span className="inline-flex rounded-pill bg-ink px-3.5 py-2 text-xs font-semibold text-on-ink">
              {OFFLINE_SOURCE_LABEL}
            </span>
          </p>
        </div>

        <Panel
          title="RUL metrics summary"
          icon={ListChecks}
          badge={offline}
          menu={false}
          className="lg:col-span-8"
        >
          <p className="-mt-1 mb-4 text-sm text-fg-muted">
            Mean of 3 leave-one-battery-out folds, EOL 1.4 Ah, 6 features.
          </p>
          <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {RUL_SUMMARY.map((m) => (
              <div key={m.metric} className="rounded-inner bg-surface-muted p-4">
                <dt className="text-xs text-fg-muted">{m.metric}</dt>
                <dd className="mt-1">
                  <span className="num text-xl font-semibold tracking-tight">{m.rf}</span>
                  {m.baseline && (
                    <span className="num ml-2 text-sm text-fg-muted">baseline {m.baseline}</span>
                  )}
                  {"note" in m && (
                    <span className="mt-1 block text-xs text-fg-muted">{m.note}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      </section>

      {/* A. Direct estimation */}
      <section aria-labelledby="a" className="flex flex-col gap-5">
        <TrackHeading id="a" kicker="RUL · A" title="Direct estimation (EOL 1.4 Ah)" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Panel
            title="Per held-out cell"
            icon={Sigma}
            badge={offline}
            menu={false}
            className="lg:col-span-7"
          >
            <DataTable
              columns={directColumns}
              rows={directRows}
              rowKey={(r) => r.cell}
              cardTitle={(r) => <span className="num">{r.cell}</span>}
              caption="RUL direct estimation per held-out cell, EOL 1.4 Ah, 6 features, leave-one-battery-out"
            />
            <p className="mt-4 text-xs text-fg-muted">
              All errors in cycles. Bias = predicted − true. Baseline = linear fit of the test
              cell&apos;s own capacity history, extrapolated to end of life.
            </p>
          </Panel>
          <Panel
            tone="dark"
            title="MAE: baseline vs. Random Forest"
            icon={BarChart3}
            badge={offlineDark}
            menu={false}
            className="lg:col-span-5"
          >
            <PairedBarChart
              ariaLabel="Mean absolute error in cycles per held-out cell: trend baseline versus Random Forest"
              unit="cycles"
              digits={1}
              aLabel="Baseline MAE"
              bLabel="RF MAE"
              height={220}
              bars={directRows.map((r) => ({
                key: r.cell,
                label: r.cell,
                a: r.baselineMae,
                b: r.rfMae,
              }))}
            />
          </Panel>
        </div>
      </section>

      {/* B. Health & transfer */}
      <section aria-labelledby="b" className="flex flex-col gap-5">
        <TrackHeading id="b" kicker="RUL · B" title="Health & transfer (EOL 1.6 Ah)" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Panel
            tone="dark"
            title="RF RUL error per held-out cell"
            icon={BarChart3}
            badge={offlineDark}
            menu={false}
            className="lg:col-span-7"
          >
            <DivergingBars
              rows={RUL_EOL16.map((r) => ({
                key: r.cell,
                label: r.otherCampaign ? `${r.cell}*` : r.cell,
                mae: r.mae,
                bias: r.bias,
              }))}
              limit={100}
            />
            <p className="mt-4 text-xs text-on-ink-muted">
              MAE and bias (pred − true) in cycles, 5 leave-one-battery-out folds. *B0036 comes from
              another test campaign.
            </p>
          </Panel>

          <Panel
            title="Health estimated from V/I/T features"
            icon={HeartPulse}
            badge={offline}
            menu={false}
            className="lg:col-span-5"
          >
            <p className="-mt-1 mb-4 text-sm text-fg-muted">
              Mean absolute health (capacity) error for unseen cells, in {HEALTH_TRANSFER.unit}.
            </p>
            <dl className="grid grid-cols-2 gap-2.5">
              <HealthStat label="Random Forest" value={HEALTH_TRANSFER.similar.rf} highlight />
              <HealthStat label="Linear model" value={HEALTH_TRANSFER.similar.linear} />
            </dl>
            <p className="mt-5 text-xs font-semibold text-fg-muted">
              {HEALTH_TRANSFER.otherCampaign.cell}, from another test campaign
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-2.5">
              <HealthStat label="Random Forest" value={HEALTH_TRANSFER.otherCampaign.rf} />
              <HealthStat label="Linear model" value={HEALTH_TRANSFER.otherCampaign.linear} />
            </dl>
          </Panel>

          <Panel
            title="What the evidence shows"
            icon={Lightbulb}
            menu={false}
            className="lg:col-span-12"
          >
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {EVIDENCE.map((e) => (
                <li key={e.title} className="rounded-inner bg-surface-muted p-4">
                  <p className="font-semibold">{e.title}</p>
                  <p className="mt-1 text-sm text-fg-muted">
                    {e.text}
                    {"refs" in e && <Cite refs={e.refs} />}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              Consequence: RUL will be reported as a range from the cell&apos;s own trend.{" "}
              <Link href="/rul" className="font-semibold underline underline-offset-4">
                See RUL estimation
              </Link>
              .
            </p>
          </Panel>
        </div>
      </section>

      {/* C. Fault model: planned, no numbers */}
      <section aria-labelledby="c" className="flex flex-col gap-5">
        <TrackHeading id="c" kicker="Fault model" title="Planned evaluation" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-4 rounded-card border-2 border-dashed border-line-strong p-card lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-surface-muted">
                <FlaskConical aria-hidden className="size-[18px]" strokeWidth={1.5} />
              </span>
              <p className="font-semibold">{FAULT_EVALUATION.status}</p>
              <EvidenceBadge kind="planned" />
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="Planned metrics">
              {FAULT_EVALUATION.metrics.map((m) => (
                <li key={m} className="rounded-pill bg-surface px-3 py-1.5 text-sm shadow-1">
                  {m}
                </li>
              ))}
              <li className="rounded-pill bg-surface px-3 py-1.5 text-sm shadow-1">
                {FAULT_EVALUATION.split}
              </li>
            </ul>
            <Link
              href="/fault-diagnosis"
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold"
            >
              Fault-diagnosis pipeline and candidate classes
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-card bg-ink-card p-card text-on-ink shadow-2 lg:col-span-4">
            <Target aria-hidden className="size-6 text-lime" strokeWidth={1.5} />
            <div>
              <p className="text-xs text-on-ink-muted">Target from the research question</p>
              <p className="num mt-1 text-metric leading-none font-light">
                {FAULT_EVALUATION.target}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* D. Edge tests */}
      <section aria-labelledby="d" className="flex flex-col gap-5">
        <TrackHeading id="d" kicker="Edge" title="Metrics & edge tests on the Raspberry Pi 5" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Panel title="Edge tests" icon={Cpu} menu={false} className="lg:col-span-8">
            <div className="hidden md:block">
              <table className="w-full border-separate border-spacing-0 text-sm">
                <caption className="sr-only">Edge test metrics for both models</caption>
                <thead>
                  <tr>
                    {["Metric", "RUL model (Random Forest)", "Fault model"].map((h, i) => (
                      <th
                        key={h}
                        scope="col"
                        className={cn(
                          "bg-surface-sunken px-4 py-3 text-left text-xs font-medium text-fg-muted",
                          i === 0 && "rounded-l-control",
                          i === 2 && "rounded-r-control",
                        )}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {EDGE_TESTS.map((e) => (
                    <tr key={e.metric}>
                      <th
                        scope="row"
                        className="border-b border-line px-4 py-3 text-left font-medium"
                      >
                        {e.metric}
                      </th>
                      <td className="border-b border-line px-4 py-3">
                        <EdgeValue value={e.rul} />
                      </td>
                      <td className="border-b border-line px-4 py-3">
                        <EdgeValue value={e.fault} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="flex flex-col gap-2.5 md:hidden" aria-label="Edge test metrics">
              {EDGE_TESTS.map((e) => (
                <li key={e.metric} className="rounded-inner bg-surface-muted p-4">
                  <p className="mb-2 font-semibold">{e.metric}</p>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <dt className="text-xs text-fg-muted">RUL model</dt>
                    <dt className="text-xs text-fg-muted">Fault model</dt>
                    <dd>
                      <EdgeValue value={e.rul} />
                    </dd>
                    <dd>
                      <EdgeValue value={e.fault} />
                    </dd>
                  </dl>
                </li>
              ))}
            </ul>
          </Panel>
          <div className="flex flex-col justify-between gap-6 rounded-card bg-lime p-card text-on-lime shadow-1 lg:col-span-4">
            <div className="flex items-center gap-2">
              <Timer aria-hidden className="size-5" strokeWidth={1.5} />
              <p className="font-semibold">Response-time target</p>
            </div>
            <p className="flex items-baseline gap-2">
              <span className="num text-hero-metric leading-[0.85] font-extralight tracking-tighter">
                ≤{RESPONSE_TIME_TARGET_S}
              </span>
              <span className="text-xl">s</span>
            </p>
            <p className="text-sm text-on-lime/80">
              Each model must return a result within two seconds of a complete data window. Not
              measured yet: pending the Raspberry Pi 5 test.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function TrackHeading({ id, kicker, title }: { id: string; kicker: string; title: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-3">
      <span className="rounded-pill bg-fg px-3 py-1 text-xs font-semibold text-surface">
        {kicker}
      </span>
      <h2 id={id} className="text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}

function HealthStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn("rounded-inner p-4", highlight ? "bg-lime text-on-lime" : "bg-surface-muted")}
    >
      <dt className={cn("text-xs", highlight ? "text-on-lime/75" : "text-fg-muted")}>{label}</dt>
      <dd className="mt-1">
        <span className="num text-metric leading-none font-light">{value.toFixed(2)}</span>{" "}
        <span className="text-xs">pp</span>
      </dd>
    </div>
  );
}

function EdgeValue({ value }: { value: string }) {
  if (value === "Pending") return <EvidenceBadge kind="pending" />;
  const pending = value.startsWith("Pending") || value.startsWith("Not");
  return <span className={cn(pending ? "text-fg-muted" : "font-medium")}>{value}</span>;
}
