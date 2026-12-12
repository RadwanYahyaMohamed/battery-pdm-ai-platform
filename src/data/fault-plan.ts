/**
 * VERIFIED FAULT DIAGNOSIS TRACK (TRACK 1) — ENGINEERING PROGRESSION v1 -> v4
 * Kept strictly separate from Track 2 (SOH / RUL regression).
 * Validated across Samsung 25R (28 cells), NCR18650B (6 cells), and Samsung 30Q (6 cells)
 * totaling 24,988 held-out fault twins with exact MATLAB-to-NumPy parity (<= 1.14e-12).
 */
import type { Status } from "./project";

export interface FaultRound {
  version: string;
  title: string;
  status: Status;
  headlineMetric: string;
  summary: string;
  outcome: string;
}

export const FAULT_PROGRESSION: FaultRound[] = [
  {
    version: "v1",
    title: "Multi-lab baseline & leakage audit",
    status: "completed",
    headlineMetric: "0.88–0.94 lab-probe accuracy",
    summary:
      "Tested naïve multi-dataset mixing across different laboratories and chemistries before locking strict cell/lab isolation.",
    outcome:
      "Exposed severe cross-lab dataset leakage: classifiers learned the laboratory signature (0.88–0.94 probe score) instead of physical faults. Rejected.",
  },
  {
    version: "v2",
    title: "Cell-type isolated ML benchmark",
    status: "completed",
    headlineMetric: "0.870 macro-F1 · 0.843 BA (7.2% FA)",
    summary:
      "Separated models strictly by cell type (Samsung 25R, NCR18650B, Samsung 30Q) with run-wise held-out twins.",
    outcome:
      "Samsung 25R Random Forest reached 0.870 macro-F1 and 0.843 balanced accuracy, failing only the pre-registered ≤ 5% false-alarm ceiling (7.2% FA).",
  },
  {
    version: "v3",
    title: "Physics-informed 1-RC + thermal residuals & CUSUM",
    status: "completed",
    headlineMetric: "1-RC electrical + lumped thermal residuals",
    summary:
      "Introduced Stage-0 deterministic limit guards ahead of a 1-RC equivalent-circuit voltage residual, lumped thermal residual, CUSUM change detector, and RF/SVM/ANN isolation.",
    outcome:
      "Decoupled physics anomaly detection from ML fault-type isolation; uncovered Stage-0 false triggers during CV charging tails and stale windows.",
  },
  {
    version: "v4 (A1)",
    title: "Amendment A1 Stage-0 fixes & ARM64 Pi 5 profiling",
    status: "partially-evidenced",
    headlineMetric: "99.3% SAM 25R · 89.7% ARTS 30Q · 85.1% CAT NCR",
    summary:
      "Fixed CV-charging and stale-window Stage-0 bugs across SAM 25R (2-class), ARTS 30Q (3-class), and CAT NCR (3-class), running at 0.302–0.913 ms/reading (≤ 1.42 MB Python heap, worst-case alarm+RF 30.9 ms) on RPi 5.",
    outcome:
      "Cut Stage-0 clean alarms from 100% → 0% (CAT NCR) and 53.7% → 5.6% (ARTS 30Q). Conditional isolation reaches 99.3% (SAM 25R), 89.7% (ARTS 30Q), and 85.1% (CAT NCR), while cross-cell CUSUM clean-run FA (6.9–27.8%; 6.9% on 25R) requires per-cell tuning on ≥ 14 clean rig runs.",
  },
];

export const ECUI_CASE_STUDY = {
  code: "E-CUI",
  source: "Cui et al. (2023), Patterns — 70 NCM cells with external parallel resistors (10–1000 Ω)",
  result: "92.9–98.0% balanced accuracy for 10–100 Ω emulated soft shorts",
  caveat:
    "Physical credibility bounded to < 200 Ω: apparent separability at ≥ 400 Ω reflects a non-physical wrong-sign coulombic-efficiency (CE) flip rather than a true short signature. Emulated soft-short detection is strictly an offline study, never tested physically on our rig cell.",
} as const;

export const STAGE0_RULES = [
  {
    rule: "Under-voltage cutoff",
    threshold: "V < 3.0 V",
    action: "Immediate Stage-0 limit flag & MOSFET/relay load open",
  },
  {
    rule: "Over-temperature guard",
    threshold: "T_cell ≥ 55 °C",
    action: "Immediate thermal shutdown & fault interlock",
  },
  {
    rule: "Over-current guard",
    threshold: "|I| > 2.6 A",
    action: "Software load disconnect (backed by 4 A physical fuse)",
  },
  {
    rule: "Sensor glitch filter",
    threshold: "DS18B20 85 °C power-on / INA219 OVF",
    action: "Rejected prior to residual & ML windowing",
  },
] as const;

export const FAULT_PIPELINE: { step: number; title: string; status: Status; detail: string }[] = [
  {
    step: 1,
    title: "Stage-0 Limit Guards",
    status: "completed",
    detail: "Deterministic V/I/T bounds & CV-tail aware checks",
  },
  {
    step: 2,
    title: "1-RC & Thermal Residuals",
    status: "completed",
    detail: "Physics model residuals with ≤ 1.14e-12 NumPy parity",
  },
  {
    step: 3,
    title: "CUSUM Change Detector",
    status: "in-progress",
    detail: "Per-cell threshold calibration pending ≥ 14 clean rig runs",
  },
  {
    step: 4,
    title: "RF / SVM / ANN Isolation",
    status: "partially-evidenced",
    detail: "99.3% SAM 25R · 89.7% ARTS 30Q · 85.1% CAT NCR conditional isolation",
  },
  {
    step: 5,
    title: "On-Device Pi 5 Runtime",
    status: "completed",
    detail: "0.302–0.913 ms/reading, ≤ 1.42 MB heap (30.9 ms worst-case alarm+RF)",
  },
];

export interface CandidateClass {
  key: string;
  label: string;
  note?: string;
}

export const CANDIDATE_CLASSES: { group: string; classes: CandidateClass[] }[] = [
  {
    group: "Cell & operating anomalies",
    classes: [
      { key: "normal", label: "Normal operation" },
      { key: "overdischarge", label: "Under-voltage / Overdischarge", note: "Stage-0 + residual" },
      {
        key: "internal_short",
        label: "Emulated soft short (E-CUI)",
        note: "Offline study only (10–100 Ω)",
      },
    ],
  },
  {
    group: "Sensor & instrumentation faults (software-injected twins)",
    classes: [
      { key: "voltage_sensor_fault", label: "Voltage sensor fault", note: "Bias / drift / stuck" },
      { key: "current_sensor_fault", label: "Current sensor fault", note: "Bias / gain / stuck" },
      {
        key: "temperature_sensor_fault",
        label: "Temperature sensor fault",
        note: "Bias / drift / dropout",
      },
    ],
  },
];

export const SAFETY_NOTE =
  "Safety invariant: no overcharge, external short-circuit, puncture, or physical thermal abuse tests are ever executed on our test-station cell. Emulated soft-short evaluation (E-CUI) is strictly offline; live rig fault validation uses calibrated software fault injection on clean baseline runs.";

export const FAULT_EVALUATION = {
  status:
    "Pre-Deployment Research Mode — Offline v4 complete; on-cell CUSUM threshold calibration pending ≥ 14 clean rig runs",
  cohorts:
    "Samsung 25R (28 cells) · NCR18650B (6 cells) · Samsung 30Q (6 cells) · 24,988 held-out twins",
  target: "≥ 80% accuracy & ≤ 5% false-alarm rate",
  metrics: [
    "Conditional isolation: 99.3% (SAM 25R), 89.7% (ARTS 30Q), 85.1% (CAT NCR)",
    "Cross-cell CUSUM clean-run FA: 6.9–27.8% (target ≤ 5% after per-cell tuning)",
    "Stage-0 A1 clean alarms: 100% → 0% (CAT NCR), 53.7% → 5.6% (ARTS 30Q)",
    "Pi 5 latency: 0.302–0.913 ms/reading (≤ 1.42 MB heap, 30.9 ms worst-case)",
  ],
  split: "Cell- & run-wise held-out twins (zero row-level leakage)",
} as const;
