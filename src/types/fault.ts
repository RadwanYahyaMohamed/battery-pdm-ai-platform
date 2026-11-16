import type { IsoTimestamp, ModelName } from "./common";

/**
 * Track 1: battery fault identification (classification).
 * Kept completely separate from RUL types.
 *
 * The classes below are the ones the UI currently knows (labels, icons, colours).
 * The database stores `predicted_class` as a free string (size 64), so the class
 * list can change later without a schema change. Unknown classes still render,
 * with a generic label and icon (see `faultLabel`).
 */
export type FaultClass =
  "normal" | "overheating" | "overcharge" | "over_discharge" | "internal_short" | "sensor_fault";

export const FAULT_LABELS: Record<FaultClass, string> = {
  normal: "Normal",
  overheating: "Overheating",
  overcharge: "Overcharge",
  over_discharge: "Over-discharge",
  internal_short: "Internal short",
  sensor_fault: "Sensor fault",
};

export function isKnownFaultClass(value: string): value is FaultClass {
  return Object.hasOwn(FAULT_LABELS, value);
}

/** Display label for any predicted class string, known or not. */
export function faultLabel(value: string): string {
  if (isKnownFaultClass(value)) return FAULT_LABELS[value];
  const words = value.replace(/[_-]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Unknown";
}

export interface FaultPrediction {
  id: string;
  timestamp: IsoTimestamp;
  /** Free string from the model, usually one of `FaultClass`. */
  predictedClass: string;
  /** 0..1, or null when not available (rendered as "—") */
  confidence: number | null;
  modelName: ModelName;
  deviceId: string;
}

/** Classification metrics. `null` = not measured yet (rendered as "—"). */
export interface FaultModelMetrics {
  model: ModelName;
  accuracy: number | null;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  latencyMs: number | null;
  confusionMatrix: number[][] | null;
}
