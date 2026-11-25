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

export type EdgeSourceLabel = "REPLAY" | "RIG" | "DEMO" | "SYNTHETIC";

/** Per-discharge TREND-W edge inference record persisted in Appwrite `edge_rul_records`. */
export interface EdgeRulRecord {
  id: string;
  timestamp: IsoTimestamp;
  sourceLabel: EdgeSourceLabel;
  cellId: string;
  deviceId: string;
  dischargeNo: number;
  efc: number;
  sohMeasured: number | null;
  sohVoltage: number | null;
  risk: string;
  status: string;
  rulEfc: number | null;
  rulLoEfc: number | null;
  rulHiEfc: number | null;
  rulIsLowerLimit: boolean;
  reason: string;
  modelName: string;
  modelVersion: string;
  piLatencyMs: number | null;
}
