import type { IsoTimestamp, ModelName } from "./common";

/**
 * Track 2: Remaining Useful Life estimation (regression).
 * Kept completely separate from fault types.
 */
export interface RulEstimate {
  id: string;
  timestamp: IsoTimestamp;
  /** Estimated remaining charge/discharge cycles. `null` until a model is deployed. */
  rulCycles: number | null;
  /** Measured capacity at estimation time, Ah */
  capacityAh: number | null;
  modelName: ModelName;
  deviceId: string;
}

/** One point of a capacity-fade curve. */
export interface CapacityPoint {
  cycle: number;
  capacityAh: number;
}

/** Regression metrics. `null` = not measured yet (rendered as "—"). */
export interface RulModelMetrics {
  model: ModelName;
  mae: number | null;
  rmse: number | null;
  r2: number | null;
  latencyMs: number | null;
}
