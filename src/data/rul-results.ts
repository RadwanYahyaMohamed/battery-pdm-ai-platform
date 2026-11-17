/**
 * REAL OFFLINE RESULTS (not demo data): RUL and health models trained and tested in MATLAB
 * on the NASA PCoE battery aging set with leave-one-battery-out validation.
 * Source: ISEF 2026 poster EBED-10, "Results & Data Analysis" (Graph 1–3, Table 3).
 * Edit only if the poster changes.
 */

export const OFFLINE_SOURCE_LABEL = "Offline result · NASA PCoE data";

export interface DirectRow {
  cell: string;
  cycles: number | null;
  baselineMae: number;
  rfMae: number;
  rfRmse: number;
  rfR2: number;
  /** pred − true; `null` + `biasText` for the "≈ 0" mean */
  rfBias: number | null;
  biasText?: string;
}

/** RUL, direct estimation: EOL 1.4 Ah, 6 features, leave-one-battery-out. */
export const RUL_DIRECT: { rows: DirectRow[]; mean: DirectRow } = {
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

/** Table 3: mean of 3 leave-one-out folds, EOL 1.4 Ah. */
export const RUL_SUMMARY = [
  { metric: "R²", rf: "0.89", baseline: "0.68" },
  { metric: "RMSE", rf: "10.8 cycles", baseline: "16.7 cycles" },
  { metric: "MAE", rf: "8.7 cycles", baseline: "12.6 cycles" },
  {
    metric: "Prediction error",
    rf: "18.6%",
    baseline: null,
    note: "Mean absolute percentage error, cycles with true RUL > 10",
  },
  { metric: "Predicted failure cycle", rf: "Not yet extracted", baseline: null },
] as const;

/** Graph 3: RF RUL error per held-out cell at EOL 1.6 Ah (cycles). */
export const RUL_EOL16 = [
  { cell: "B0005", mae: 6.3, bias: -2.1, otherCampaign: false },
  { cell: "B0006", mae: 17.5, bias: 17.5, otherCampaign: false },
  { cell: "B0007", mae: 10.1, bias: -5.5, otherCampaign: false },
  { cell: "B0018", mae: 10.7, bias: -6.6, otherCampaign: false },
  { cell: "B0036", mae: 77.7, bias: -77.6, otherCampaign: true },
] as const;

/** Graph 2: capacity (health) from V/I/T features for unseen cells, EOL 1.6 Ah. */
export const HEALTH_TRANSFER = {
  unit: "percentage points",
  similar: { rf: 0.5, linear: 0.73 },
  otherCampaign: { cell: "B0036", rf: 0.97, linear: 0.9 },
} as const;

export const EVIDENCE = [
  {
    title: "Health transfers; remaining cycles do not.",
    text: "At the same health, cells had 20–92 cycles left, because fade rates differ up to 6×. B0036 (other test campaign) is under-predicted by 78 cycles.",
    refs: [4],
  },
  {
    title: "Forecasting from the cell's own trend.",
    text: "An exponential degradation model gave MAE 47.5 cycles; its 90% interval covered the truth 84% of the time but was about 85 cycles wide.",
  },
] as const;

/** Table 3 edge rows. Everything on-device is pending the Raspberry Pi 5 test. */
export const EDGE_TESTS = [
  { metric: "Observation window", rul: "1 full discharge cycle", fault: "Pending" },
  { metric: "Training time", rul: "Not logged yet", fault: "Pending" },
  { metric: "Prediction time", rul: "Pending (Pi 5 test)", fault: "Pending" },
  { metric: "Latency", rul: "Pending (Pi 5 test)", fault: "Pending" },
  { metric: "Throughput", rul: "Pending (Pi 5 test)", fault: "Pending" },
  { metric: "Memory footprint", rul: "Pending (.mat file 0.62–0.68 MB)", fault: "Pending" },
] as const;

/** End-of-life thresholds declared on the poster (capacity, Ah). */
export const EOL_THRESHOLDS_AH = [1.4, 1.6] as const;
