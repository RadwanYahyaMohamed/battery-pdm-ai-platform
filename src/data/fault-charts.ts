/**
 * Verified Track B Fault-ID v4 & E-CUI chart datasets.
 * Sources:
 *  - SAM_confusion_SYS.csv (n = 6,987; 99.3% BA)
 *  - ARTS_confusion_SYS.csv (n = 2,131; 89.7% BA combined / 77.3% Stage-1 only)
 *  - ecui_cycle_per_ohm.csv (10-1,000 ohm across 70 NCM cells, Cui et al. 2023)
 *  - Fig. 9 Amendment A1 Stage-0 summary (published summary values only; zero CAT models/twins)
 */

export interface Stage0ComparisonRow {
  cohort: string;
  v3PreFix: number;
  v4AmendmentA1: number;
  detRate: number;
  fullSysFa: number;
  classes: string;
}

export const STAGE0_AMENDMENT_A1: Stage0ComparisonRow[] = [
  {
    cohort: "SAM 25R",
    v3PreFix: 0.0,
    v4AmendmentA1: 0.0,
    detRate: 64.1,
    fullSysFa: 6.9,
    classes: "2-class (V/I)",
  },
  {
    cohort: "ARTS 30Q",
    v3PreFix: 53.7,
    v4AmendmentA1: 5.6,
    detRate: 73.2,
    fullSysFa: 27.8,
    classes: "3-class (V/I/T)",
  },
  {
    cohort: "CAT NCR",
    v3PreFix: 100.0,
    v4AmendmentA1: 0.0,
    detRate: 75.3,
    fullSysFa: 13.3,
    classes: "3-class (V/I/T)",
  },
];

export type ConfusionCohortKey = "sam25r" | "arts30q";

export interface ConfusionCohortData {
  key: ConfusionCohortKey;
  label: string;
  shortLabel: string;
  baSummary: string;
  totalEvents: number;
  cols: string[];
  rows: { label: string; total: number; counts: number[] }[];
  highlightCell?: { row: number; col: number; note: string };
  operatingPoint: { detPct: number; faPct: number; success: false };
  explanation: string;
}

export const CONFUSION_MATRICES: Record<ConfusionCohortKey, ConfusionCohortData> = {
  sam25r: {
    key: "sam25r",
    label: "SAM 25R (2-Class V/I · 99.3% BA · n = 6,987)",
    shortLabel: "SAM 25R · 99.3% BA",
    baSummary: "99.3% Balanced Accuracy (n = 6,987 isolated events)",
    totalEvents: 6987,
    cols: ["V", "I"],
    rows: [
      { label: "V", total: 3479, counts: [3476, 3] },
      { label: "I", total: 3508, counts: [48, 3460] },
    ],
    operatingPoint: { detPct: 64.1, faPct: 6.9, success: false },
    explanation:
      "Once an anomaly triggers on Samsung INR18650-25R, 2-class electrical fault isolation separates voltage vs. current faults at 99.3% balanced accuracy (3,476/3,479 V and 3,460/3,508 I). Overall full-system detection (64.1%) and cross-cell clean-run FA (6.9%) remain honestly below the ≥ 80% / ≤ 5% deployment gate (SUCCESS = false).",
  },
  arts30q: {
    key: "arts30q",
    label: "ARTS 30Q (3-Class V/I/T · 89.7% Combined / 77.3% Stage-1 · n = 2,131)",
    shortLabel: "ARTS 30Q · 89.7% BA",
    baSummary: "89.7% BA Combined · 77.3% Stage-1 Only (n = 2,131 events)",
    totalEvents: 2131,
    cols: ["V", "I", "T", "UNK"],
    rows: [
      { label: "V", total: 917, counts: [889, 3, 14, 11] },
      { label: "I", total: 785, counts: [21, 636, 116, 12] },
      { label: "T", total: 429, counts: [32, 5, 391, 1] },
    ],
    highlightCell: {
      row: 1,
      col: 2,
      note: "I → T thermal residual-generator coupling: 116 / 278 Stage-1 current-fault events (14.8% of all I events) excite the lumped thermal residual via I²R Joule-heating propagation.",
    },
    operatingPoint: { detPct: 73.2, faPct: 27.8, success: false },
    explanation:
      "Combined Stage-0 + Stage-1 isolation reaches 89.7% BA on ARTS 30Q (77.3% on Stage-1 CUSUM alarms alone). The dominant off-diagonal error is I → T (116/278 Stage-1 I events) caused by current perturbations coupling through the lumped thermal residual generator. Cross-cell clean-run FA is 27.8% (SUCCESS = false vs. ≥ 80% / ≤ 5% gate).",
  },
};

export interface EcuiPoint {
  ohm: number;
  rf: number;
  ann: number;
  svm: number;
  regime: "credible" | "transition" | "artifact";
}

export const ECUI_SWEEP: EcuiPoint[] = [
  { ohm: 10, rf: 96.94, ann: 94.9, svm: 95.92, regime: "credible" },
  { ohm: 20, rf: 97.96, ann: 95.92, svm: 97.96, regime: "credible" },
  { ohm: 30, rf: 93.88, ann: 93.88, svm: 91.84, regime: "credible" },
  { ohm: 50, rf: 95.92, ann: 86.73, svm: 94.9, regime: "credible" },
  { ohm: 100, rf: 92.86, ann: 87.76, svm: 87.76, regime: "credible" },
  { ohm: 200, rf: 88.78, ann: 88.78, svm: 80.61, regime: "credible" },
  { ohm: 300, rf: 85.71, ann: 88.78, svm: 76.53, regime: "transition" },
  { ohm: 400, rf: 79.59, ann: 82.65, svm: 72.45, regime: "artifact" },
  { ohm: 500, rf: 82.65, ann: 83.67, svm: 76.53, regime: "artifact" },
  { ohm: 600, rf: 85.71, ann: 77.55, svm: 76.53, regime: "artifact" },
  { ohm: 700, rf: 85.71, ann: 82.65, svm: 74.49, regime: "artifact" },
  { ohm: 800, rf: 82.65, ann: 80.61, svm: 67.35, regime: "artifact" },
  { ohm: 900, rf: 83.67, ann: 79.59, svm: 73.47, regime: "artifact" },
  { ohm: 1000, rf: 85.71, ann: 81.63, svm: 77.55, regime: "artifact" },
];
