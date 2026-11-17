/**
 * REAL PROJECT STATUS (not demo data): the fault-diagnosis track.
 * Source: ISEF 2026 poster EBED-10, "C. Fault Diagnosis". The classifier is NOT trained yet,
 * so no fault-model numbers exist anywhere on the site.
 */
import type { Status } from "./project";

export const FAULT_PIPELINE: { step: number; title: string; status: Status }[] = [
  { step: 1, title: "Fault taxonomy review", status: "completed" },
  { step: 2, title: "Public dataset screening", status: "completed" },
  { step: 3, title: "Candidate fault classes", status: "in-progress" },
  { step: 4, title: "Label check & class selection", status: "in-progress" },
  { step: 5, title: "Model training & evaluation", status: "planned" },
];

export interface CandidateClass {
  key: string;
  label: string;
  note?: string;
}

/** 6 candidate classes under evaluation; not finalized. */
export const CANDIDATE_CLASSES: { group: string; classes: CandidateClass[] }[] = [
  {
    group: "Battery operating conditions",
    classes: [
      { key: "normal", label: "Normal" },
      { key: "overdischarge", label: "Overdischarge" },
      {
        key: "internal_short",
        label: "Emulated internal short circuit",
        note: "Published data only",
      },
    ],
  },
  {
    group: "Measurement-system faults (software-injected)",
    classes: [
      { key: "voltage_sensor_fault", label: "Voltage sensor", note: "Injected" },
      { key: "current_sensor_fault", label: "Current sensor", note: "Injected" },
      { key: "temperature_sensor_fault", label: "Temperature sensor", note: "Injected" },
    ],
  },
];

export const LABEL_FILTER_NOTE =
  "Label-availability filter: a class is retained only if suitable labelled data exist.";

export const SAFETY_NOTE =
  "Safety: no overcharge, short-circuit or other abuse tests are performed on the rig cell; the internal-short-circuit class uses published data only.";

export const FAULT_EVALUATION = {
  status: "Planned evaluation — classifier not yet trained; no results shown",
  target: "≥ 80% accuracy",
  metrics: ["Accuracy", "Macro-F1", "Balanced accuracy", "Confusion matrix"],
  split: "Run-wise train/test split",
} as const;
