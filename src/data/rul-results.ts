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
 * 5-seed ANN achieves 21.91 ± 0.83 EFC (single-run 23.08 EFC) vs. 90.31 EFC BASE,
 * winning 28/28 cells (exact Wilcoxon p = 7.45e-9) and cutting median EOL error 8.16% -> 3.68%.
 */
export const SAMSUNG_25R_RESULTS: Samsung25rRow[] = [
  {
    model: "ANN (MLP · 5-Seed / Single)",
    kind: "Learned",
    maeEfc: 21.91,
    biasEfc: -6.5,
    r2: 0.89,
    modelSize: "4 kB",
    desktopLatencyMs: "0.016 ms (Pi 5)",
    note: "21.91 ± 0.83 EFC (5-seed; 23.08 single-run) · EOL error 8.16% → 3.68%",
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
    maeEfc: 90.31,
    biasEfc: 51.0,
    r2: null,
    modelSize: "< 1 kB",
    desktopLatencyMs: "< 0.01 ms",
    note: "Dangerous +51.0 EFC optimistic bias (median EOL error 8.16%)",
  },
  {
    model: "TREND-W (W = 10 EFC)",
    kind: "Baseline",
    maeEfc: 127.9,
    biasEfc: -119.1,
    r2: null,
    modelSize: "735 B",
    desktopLatencyMs: "1.17 ms (Pi 5)",
    note: "Own-trend trailing window (deployed fallback: 15.76 vs. 46.27 EFC on NASA)",
  },
];

export const SAMSUNG_25R_META = {
  dataset: "Samsung INR18650-25R (Mendeley Dataset 3, Jeong 2025)",
  doi: "10.17632/npjy7vdgky.1",
  cells: 28,
  rowsEvaluated: 1849,
  fiveSeedAnnMae: "21.91 ± 0.83 EFC",
  singleRunAnnMae: "23.08 EFC",
  baselineMae: "90.31 EFC",
  medianEolReduction: "8.16% → 3.68%",
  winRate: "28 / 28 cells beat BASE",
  pValue: "p = 7.45 × 10⁻⁹ (exact Wilcoxon signed-rank)",
  limits: [
    "Same-lab, same-protocol validation only — not yet validated on physical endurance cycles from our test-station cell.",
    "Learned models still over-predict remaining life on certain cells (worst over-prediction: +49.5 EFC) and show larger early-life errors before slope stabilizes.",
    "Pre-registered Scenario A negative control: 74-cell multi-group ML failed the cross-cell label shuffle test (ratio 0.844 < 1.10) and was intentionally withheld.",
    "146-cell cross-lab LODO Random Forest collapsed to 151.8 EFC (vs. 73.2 EFC baseline), confirming why deployed edge RUL stays TREND-W (735 B, 1.17 ms/discharge, 1,387/1,387 exact parity within 1.14×10⁻¹² EFC).",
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
    title: "Cross-lab ML RUL collapsed; deployed edge RUL is TREND-W",
    metric: "151.8 vs 73.2 EFC (cross-lab RF) → 46.27 → 15.76 EFC (−65.9% TREND-W)",
    text: "When trained on 146 pool cells (XJTU, Tongji/KIT, NASA RW, RWTH) and tested on NASA, RF degraded to 151.8 EFC vs. 73.2 EFC baseline. The deployed edge forecaster therefore uses TREND-W (735 B, 1.17 ms/discharge on RPi 5, 1,387/1,387 exact cross-ISA parity within 1.14×10⁻¹² EFC, NASA LOBO MAE 46.27 → 15.76 EFC, −65.9%) with explicit refusal codes.",
  },
  {
    title: "Matched-cohort ML works when cell type & protocol align",
    metric: "21.91 ± 0.83 EFC ANN vs 90.31 EFC BASE (28/28 · p = 7.45×10⁻⁹)",
    text: "Inside the 28-cell Samsung INR18650-25R cohort, 5-seed ANN reaches 21.91 ± 0.83 EFC (23.08 single-run) vs. 90.31 BASE, winning 28/28 cells (exact Wilcoxon p = 7.45×10⁻⁹) and cutting median EOL error from 8.16% to 3.68%. Meanwhile, Scenario A 74-cell ML was rejected because its cross-cell shuffle control failed (0.844 < 1.10).",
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
    metric: "Cross-ISA Numerical Parity (MATLAB → ARM64 NumPy)",
    rul: "1,387 / 1,387 exact · max diff 1.14 × 10⁻¹² EFC",
    fault: "Exact NumPy parity verified (≤ 1.14 × 10⁻¹²)",
  },
  {
    metric: "Serialized Edge Model Footprint",
    rul: "TREND-W 735 B · ANN 4 kB · SVR 87 kB · RF 3.6 MB",
    fault: "Stage-0 + 1-RC EKF + CUSUM + RF (compact JSON)",
  },
  {
    metric: "Raspberry Pi 5 (ARM64) Runtime Latency",
    rul: "TREND-W 1.17 ms/discharge · ANN 0.016 ms · SVR 0.066 ms · RF 2.771 ms",
    fault: "0.302–0.913 ms/reading · worst-case alarm + RF 30.9 ms",
  },
  {
    metric: "Raspberry Pi 5 Peak Memory Footprint",
    rul: "ANN 29.9 MB · RF 35.2 MB · SVR 67.9 MB (RSS)",
    fault: "≤ 1.42 MB Python heap (tracemalloc)",
  },
  {
    metric: "Deployment Readiness & Boundary",
    rul: "TREND-W deployed live (NASA 46.27 → 15.76 EFC, −65.9%)",
    fault: "99.3% SAM 25R · 89.7% ARTS 30Q · 85.1% CAT NCR (6.9–27.8% cross-cell FA)",
  },
] as const;
