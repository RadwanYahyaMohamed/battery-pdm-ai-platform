/**
 * VERIFIED OFFLINE RUL & SOH BENCHMARK RESULTS
 * Pre-registered leave-one-cell-out (LOCO / LOBO) and leave-one-dataset-out (LODO)
 * studies across NASA PCoE, multi-dataset pools, and Samsung INR18650-25R (Jeong 2025).
 */

export const OFFLINE_NASA_LABEL = "Verified Offline · NASA PCoE (LOBO)";
export const OFFLINE_25R_LABEL = "Verified Offline · Samsung 25R (28-Cell LOCO)";

/** End-of-life definition: persistent h = Q / Q_ref <= 0.80 (NASA 1.6 Ah; legacy subset 1.4 Ah). */
export const EOL_THRESHOLDS_AH = [1.6, 2.0] as const;

export interface Samsung25rRow {
  model: string;
  kind: "Learned" | "Baseline";
  maeEfc: number;
  biasEfc: number;
  r2: number | null;
  modelSize: string;
  desktopLatencyMs: string;
  note: string;
  highlight?: boolean;
}

/**
 * Samsung INR18650-25R Dataset 3 (Jeong 2025, Mendeley DOI 10.17632/npjy7vdgky.1).
 * 28 cells, leave-one-cell-out (same lab, same usage), 1,849 rows where all systems answer.
 * All 4 learned models beat baseline on 28/28 cells (Wilcoxon p = 3.8e-6).
 */
export const SAMSUNG_25R_RESULTS: Samsung25rRow[] = [
  {
    model: "ANN (MLP)",
    kind: "Learned",
    maeEfc: 23.1,
    biasEfc: -6.5,
    r2: 0.89,
    modelSize: "4 kB",
    desktopLatencyMs: "0.013 ms",
    note: "Lowest MAE & smallest edge footprint",
    highlight: true,
  },
  {
    model: "Ensemble (RF+SVR+ANN)",
    kind: "Learned",
    maeEfc: 23.2,
    biasEfc: -8.3,
    r2: 0.9,
    modelSize: "3.7 MB",
    desktopLatencyMs: "1.87 ms",
    note: "Highest R² (0.90), balanced variance",
  },
  {
    model: "Random Forest (RF)",
    kind: "Learned",
    maeEfc: 24.6,
    biasEfc: -9.9,
    r2: 0.88,
    modelSize: "3.6 MB",
    desktopLatencyMs: "1.81 ms",
    note: "Conservative negative bias (-9.9 EFC)",
  },
  {
    model: "SVR (RBF)",
    kind: "Learned",
    maeEfc: 28.0,
    biasEfc: -8.5,
    r2: 0.86,
    modelSize: "87 kB",
    desktopLatencyMs: "0.043 ms",
    note: "Compact kernel regressor",
  },
  {
    model: "Linear Baseline (BASE)",
    kind: "Baseline",
    maeEfc: 90.3,
    biasEfc: 51.0,
    r2: null,
    modelSize: "< 1 kB",
    desktopLatencyMs: "< 0.01 ms",
    note: "Dangerous +51.0 EFC optimistic bias",
  },
  {
    model: "TREND-W (W = 10 EFC)",
    kind: "Baseline",
    maeEfc: 127.9,
    biasEfc: -119.1,
    r2: null,
    modelSize: "< 1 kB",
    desktopLatencyMs: "1.60 ms",
    note: "Own-trend trailing window (deployed fallback for cross-lab safety)",
  },
];

export const SAMSUNG_25R_META = {
  dataset: "Samsung INR18650-25R (Mendeley Dataset 3, Jeong 2025)",
  doi: "10.17632/npjy7vdgky.1",
  cells: 28,
  rowsEvaluated: 1849,
  winRate: "28 / 28 cells beat baseline",
  pValue: "p = 3.8 × 10⁻⁶ (Wilcoxon signed-rank)",
  limits: [
    "Same-lab, same-protocol validation only — not a live test on our physical test-station cell.",
    "Learned models still over-predict remaining life on certain cells (worst over-prediction: +49.5 EFC).",
    "Prediction errors are larger early in a cell's life before degradation slope stabilizes.",
    "74-cell multi-group ML (18.9 vs 107.9 EFC) was intentionally NOT deployed because its label-shuffle control test failed (ratio 0.844 vs required ≥ 1.10).",
    "Raspberry Pi 5 hardware timing was measured on 2026-11-25 (TREND-W 1.165 ms/discharge; ANN 0.016 ms, SVR 0.066 ms, RF 2.771 ms), while validation on physical rig discharges remains pending.",
  ],
} as const;

export interface DirectRow {
  cell: string;
  cycles: number | null;
  baselineMae: number;
  rfMae: number;
  rfRmse: number;
  rfR2: number;
  rfBias: number | null;
  biasText?: string;
}

/** Earlier NASA PCoE direct RUL study (EOL 1.4 Ah, 3 cells, 6 V/I/T features, LOBO). */
export const RUL_DIRECT_NASA: { rows: DirectRow[]; mean: DirectRow } = {
  rows: [
    {
      cell: "B0005",
      cycles: 125,
      baselineMae: 17.2,
      rfMae: 8.5,
      rfRmse: 11.4,
      rfR2: 0.9,
      rfBias: -7.7,
    },
    {
      cell: "B0006",
      cycles: 109,
      baselineMae: 12.5,
      rfMae: 10.2,
      rfRmse: 11.9,
      rfR2: 0.86,
      rfBias: 2.9,
    },
    {
      cell: "B0018",
      cycles: 97,
      baselineMae: 8.1,
      rfMae: 7.5,
      rfRmse: 9.0,
      rfR2: 0.9,
      rfBias: 4.6,
    },
  ],
  mean: {
    cell: "Mean",
    cycles: null,
    baselineMae: 12.6,
    rfMae: 8.7,
    rfRmse: 10.8,
    rfR2: 0.89,
    rfBias: null,
    biasText: "≈ 0",
  },
};

/** NASA PCoE RF RUL error at EOL 1.6 Ah (80% SOH), showing cross-campaign failure on B0036. */
export const RUL_NASA_EOL16 = [
  { cell: "B0005", mae: 6.3, bias: -2.1, otherCampaign: false },
  { cell: "B0006", mae: 17.5, bias: 17.5, otherCampaign: false },
  { cell: "B0007", mae: 10.1, bias: -5.5, otherCampaign: false },
  { cell: "B0018", mae: 10.7, bias: -6.6, otherCampaign: false },
  { cell: "B0036", mae: 77.7, bias: -77.6, otherCampaign: true },
] as const;

/** SOH (capacity health) estimation from relative voltage-timing features on unseen cells (NASA EOL 1.6 Ah). */
export const HEALTH_TRANSFER = {
  unit: "percentage points",
  similar: { rf: 0.5, linear: 0.73 },
  otherCampaign: { cell: "B0036", rf: 0.97, linear: 0.9 },
} as const;

/** Cross-lab LODO & Deployed Edge RUL findings. */
export const CROSS_LAB_FINDINGS = [
  {
    title: "Health transfers across labs; ageing pace does not",
    metric: "0.50 pp SOH vs 6× fade-rate spread",
    text: "Across NASA cells at the same ~93% SOH, true remaining life ranged from 20 to 92 cycles because fade rates vary up to 6×. Relative voltage-timing features read SOH within 0.50 pp (0.97 pp even on unseen campaign B0036), but direct RUL fails on B0036 (−77.6 cycles).",
  },
  {
    title: "Cross-lab ML RUL failed; deployed edge RUL is TREND-W",
    metric: "151.8 vs 73.2 EFC (cross-lab RF) → 15.8 vs 46.3 EFC (TREND-W)",
    text: "When trained on 146 pool cells (XJTU, Tongji/KIT, NASA RW, RWTH) and tested on NASA, RF degraded to 151.8 EFC vs 73.2 EFC baseline. The deployed edge forecaster therefore uses TREND-W (W = 10 EFC trailing own-capacity window: 15.8 vs 46.3 EFC on NASA, 1.60 ms desktop latency) with explicit refusal codes.",
  },
  {
    title: "Matched-cohort ML works when cell type & protocol align",
    metric: "23.1 EFC ANN vs 90.3 EFC Baseline (28/28 cells)",
    text: "Inside the 28-cell Samsung INR18650-25R cohort, all four learned models decisively beat the linear baseline (p = 3.8×10⁻⁶). Meanwhile, a 74-cell multi-group ML run (18.9 vs 107.9 EFC) was rejected because its shuffle control test failed (0.844 vs ≥ 1.10).",
  },
] as const;

export const REFUSAL_CODES = [
  {
    code: "HISTORY",
    meaning:
      "Insufficient usable discharge cycles to establish reference capacity or trend window.",
  },
  {
    code: "TREND",
    meaning:
      "Capacity is not declining with 90% confidence (expected behavior on a fresh or lightly cycled cell).",
  },
  {
    code: "TEMP",
    meaning: "Ambient or cell temperature lies outside the validated operating/training envelope.",
  },
  {
    code: "RANGE",
    meaning:
      "Extracted voltage-timing or operating features fall outside training distribution bounds.",
  },
] as const;

export const RISK_LEVELS = [
  {
    level: "OK",
    range: "SOH ≥ 90%",
    tone: "ok" as const,
    action: "Normal operation; continue periodic logging.",
  },
  {
    level: "WATCH",
    range: "85% ≤ SOH < 90%",
    tone: "warn" as const,
    action: "Monitor fade slope and schedule inspection.",
  },
  {
    level: "REPLACE-SOON",
    range: "SOH < 85%",
    tone: "fault" as const,
    action: "Approaching 80% EOL threshold; plan cell replacement.",
  },
] as const;

export const EDGE_BENCHMARKS = [
  {
    metric: "MATLAB-to-NumPy Numerical Parity",
    rul: "≤ 1.14 × 10⁻¹² (verified)",
    fault: "≤ 1.14 × 10⁻¹² (verified)",
  },
  {
    metric: "Serialized Model Size (Desktop)",
    rul: "ANN 4 kB · SVR 87 kB · RF 3.6 MB",
    fault: "Pending final rig calibration",
  },
  {
    metric: "Desktop Inference Latency / Row",
    rul: "ANN 0.013 ms · SVR 0.043 ms · RF 1.81 ms · TREND-W 1.60 ms",
    fault: "Pending final rig calibration",
  },
  {
    metric: "Raspberry Pi 5 Runtime Latency",
    rul: "TREND-W 1.165 ms/discharge · ANN 0.016 ms · SVR 0.066 ms · RF 2.771 ms (2026-11-25)",
    fault:
      "v3/v4 chain 0.30–0.93 ms/reading · isolation 22.5–30.4 ms (failed criterion; limitation)",
  },
  {
    metric: "Raspberry Pi 5 Peak RSS Memory",
    rul: "ANN 29.9 MB · RF 35.2 MB · SVR 67.9 MB",
    fault: "0.38–1.44 MB peak Python memory",
  },
] as const;
