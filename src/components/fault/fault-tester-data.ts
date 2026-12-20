/**
 * Types + loaders for the Fault-ID Tester. Every value comes from static JSON written by
 * scripts/export_fault_traces.py, which runs our own SystemV3 model on held-out runs.
 */

export type Outcome = "DETECTED+CORRECT" | "DETECTED+WRONG" | "MISSED" | "NO ALARM" | "FALSE ALARM";

export type Sensor = "V" | "I" | "T";

export interface CaseSummary {
  id: string;
  title: string;
  type: "SAM" | "ARTS";
  fault: string;
  sensor: Sensor | null;
  magnitude: number | null;
  unit: string | null;
  cell: string;
  run_id: string;
  fold: number;
  row: number;
  outcome: Outcome;
  delay_s: number | null;
}

export interface CaseIndex {
  version: string;
  source: { script: string; bpm_commit: string; data: string };
  cases: CaseSummary[];
}

export interface FaultEvent {
  k: number;
  t_s: number;
  by: "STAGE0" | "RESIDUAL_V" | "RESIDUAL_T" | "RESIDUAL_Q";
  sensor: string;
  by_text: string;
}

type Series = (number | null)[];

export interface CaseData {
  id: string;
  title: string;
  type: "SAM" | "ARTS";
  cell: string;
  run_id: string;
  fold: number;
  readings: number;
  dt_s: number;
  residual_option: "OPEN" | "EKF";
  residual_note: string;
  cusum_k: number;
  channels: { V: { h: number }; T?: { h: number }; Q?: { h: number } };
  plot_channel: "V" | "T";
  truth: {
    sensor: Sensor;
    form: string;
    size: number | null;
    unit: string | null;
    text: string;
    onset_k: number;
    onset_s: number;
    qualifies: boolean;
  } | null;
  events: FaultEvent[];
  stage0: { k: number; cls: string }[];
  rest_checks: { k: number; t_s: number; zQ: number }[];
  outcome: { label: Outcome; first_alarm: FaultEvent | null; delay_s: number | null };
  downsample: { factor: number; n_raw: number; n_out: number; rule: string };
  checks: {
    process_equals_trace: boolean;
    matches_matlab_expected: boolean;
    ms_per_reading_laptop: number;
  };
  source: {
    script: string;
    model_file: string;
    data_file: string;
    row: number;
    bpm_commit: string;
    dataset: string;
    licence: string;
  };
  trace: {
    k: number[];
    t_s: number[];
    V: Series;
    I: Series;
    V_model: Series;
    rV: Series;
    zV: Series;
    gV_pos: Series;
    gV_neg: Series;
    T?: Series;
    rT?: Series;
    zT?: Series;
    gT_pos?: Series;
    gT_neg?: Series;
  };
}

interface Val {
  raw: number | null;
  sig3: number | null;
}

export interface Summary {
  targets: { detection: number; false_alarm_runs: number; isolation: number; margin: number };
  success: Record<
    "SAM" | "ARTS" | "CAT",
    {
      detection_qual: Val;
      iso_ba_strict_qual: Val;
      fa_runs: Val;
      margin_over_best_comparator: Val;
      pass_detection: Val;
      pass_isolation: Val;
      pass_false_alarms: Val;
      pass_margin: Val;
    }
  >;
  methods: Record<"SAM" | "ARTS", Record<string, Record<string, Val>>>;
  confusion: Record<"SAM" | "ARTS", { cols: string[]; rows: { true: string; counts: number[] }[] }>;
  pi5_bench: {
    file: string;
    rows: {
      label: string;
      system_file: string;
      residual_option: string;
      ms_per_reading_chain: Val;
      ms_isolation_at_alarm: Val;
      worst_case_ms_new_reading_plus_isolation: Val;
    }[];
  } | null;
  source: { script: string; bpm_commit: string; files: string[]; targets: string };
}

const BASE = "/data/fault-tester";

async function getJson<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}/${path}`);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return (await r.json()) as T;
}

export const loadIndex = () => getJson<CaseIndex>("index.json");
export const loadSummary = () => getJson<Summary>("summary.json");
export const loadCase = (id: string) => getJson<CaseData>(`${encodeURIComponent(id)}.json`);

export const SENSOR_WORD: Record<string, string> = {
  V: "voltage",
  I: "current",
  T: "temperature",
  UNKNOWN: "unknown (not sure)",
};

export const TYPE_NAME: Record<"SAM" | "ARTS", string> = {
  SAM: "Samsung 25R",
  ARTS: "Samsung 30Q",
};

export const OUTCOME_TEXT: Record<Outcome, string> = {
  "DETECTED+CORRECT": "Correct",
  "DETECTED+WRONG": "Wrong sensor",
  MISSED: "Missed",
  "NO ALARM": "No alarm, correct",
  "FALSE ALARM": "False alarm",
};

export const outcomeGood = (o: Outcome) => o === "DETECTED+CORRECT" || o === "NO ALARM";
