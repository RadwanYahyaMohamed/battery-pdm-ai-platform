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
    title: "Amendment A1 Stage-0 fixes & 24,988-twin benchmark",
    status: "partially-evidenced",
    headlineMetric: "99.3% isolation · 64.1% detection · 6.9% FA (25R)",
    summary:
      "Fixed CV-charging and stale-window Stage-0 bugs across Samsung 25R (28 cells), NCR18650B (6 cells), and Samsung 30Q (6 cells) with exact NumPy parity (< 10⁻¹²).",
    outcome:
      "Cut Stage-0 clean alarms from 100% → 0% on NCR18650B and 53.7% → 5.6% on 30Q. Primary 25R achieves 99.3% fault-type isolation, but 64.1% detection and 6.9% FA remain below our ≥ 80% / ≤ 5% deployment target until per-cell CUSUM thresholds are calibrated on ≥ 14 clean rig runs.",
  },
];

export const ECUI_CASE_STUDY = {
  code: "E-CUI",
  source: "Cui et al. (2023), Patterns — 70 NCM cells with external parallel resistors (10–1000 Ω)",
  result: "0.93–0.98 balanced accuracy for 10–100 Ω whole-cycle detection",
  caveat:
    "Post-hoc audit caveat: apparent separability at ≥ 300 Ω reflects a non-physical coulombic-efficiency sign flip rather than a reliable physical short signature. Emulated short-circuit detection is reported strictly as an offline dataset study, never tested physically on our rig cell.",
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
    detail: "0.851–0.993 offline isolation BA on 24,988 held-out twins",
  },
  {
    step: 5,
    title: "On-Device Pi 5 Validation",
    status: "pending",
    detail: "Live rig deployment & latency profiling pending cycling",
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
    "Detection rate (64.1–75.3%)",
    "Isolation BA (0.851–0.993)",
    "False-alarm rate (target ≤ 5%)",
    "Stage-0 clean alarm rate",
  ],
  split: "Cell- & run-wise held-out twins (zero row-level leakage)",
} as const;
