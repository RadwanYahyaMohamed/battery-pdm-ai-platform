import type { IsoTimestamp, ModelName } from "./common";

/**
 * Track 1: battery fault identification (classification).
 * Kept completely separate from RUL types.
 */
export type FaultClass =
  | "normal"
  | "overheating"
  | "overcharge"
  | "over_discharge"
  | "internal_short"
  | "sensor_fault";

export const FAULT_LABELS: Record<FaultClass, string> = {
  normal: "Normal",
  overheating: "Overheating",
  overcharge: "Overcharge",
  over_discharge: "Over-discharge",
  internal_short: "Internal short",
  sensor_fault: "Sensor fault",
};

export interface FaultPrediction {
  id: string;
  timestamp: IsoTimestamp;
  predictedClass: FaultClass;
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
