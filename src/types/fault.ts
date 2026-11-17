import type { IsoTimestamp, ModelName } from "./common";

/**
 * Track 1: battery fault identification (classification).
 * Kept completely separate from RUL types.
 *
 * The classes below are the 6 CANDIDATE classes (labels, icons, colours); the final set is
 * still being selected.
 * The database stores `predicted_class` as a free string (size 64), so the class
 * list can change later without a schema change. Unknown classes still render,
 * with a generic label and icon (see `faultLabel`).
 */
export type FaultClass =
  | "normal"
  | "overdischarge"
  | "internal_short"
  | "voltage_sensor_fault"
  | "current_sensor_fault"
  | "temperature_sensor_fault";

/** The 6 candidate classes under evaluation (not finalized), see src/data/fault-plan.ts. */
export const FAULT_LABELS: Record<FaultClass, string> = {
  normal: "Normal",
  overdischarge: "Overdischarge",
  internal_short: "Emulated internal short circuit",
  voltage_sensor_fault: "Voltage sensor fault",
  current_sensor_fault: "Current sensor fault",
  temperature_sensor_fault: "Temperature sensor fault",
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
