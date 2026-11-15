/**
 * DEMO DATA ONLY. The capacity-fade curve is an illustrative shape
 * (similar in form to NASA Li-ion aging curves). RUL cycles are null ("—").
 */
import type { CapacityPoint, ModelName, RulEstimate, RulModelMetrics } from "@/types";
import { DEFAULT_DEVICE_ID } from "@/lib/config";
import { mulberry32, round } from "./random";

export function mockCapacityFade(): CapacityPoint[] {
  const rnd = mulberry32(5);
  return Array.from({ length: 84 }, (_, i) => {
    const cycle = i * 2;
    const fade = 1.86 - 0.0028 * cycle - 0.0000045 * cycle * cycle;
    const regen = i % 17 === 0 && i > 0 ? 0.03 : 0;
    return { cycle, capacityAh: round(fade + regen + (rnd() - 0.5) * 0.012, 3) };
  });
}

export function mockRulEstimates(now = new Date()): RulEstimate[] {
  return Array.from({ length: 5 }, (_, i) => ({
    id: `mock-rul-${i}`,
    timestamp: new Date(now.getTime() - i * 3_600_000).toISOString(),
    rulCycles: null,
    capacityAh: null,
    modelName: (["RF", "SVM", "ANN"] as ModelName[])[i % 3],
    deviceId: DEFAULT_DEVICE_ID,
  }));
}

export const mockRulMetrics: RulModelMetrics[] = (["RF", "SVM", "ANN"] as ModelName[]).map(
  (model) => ({
    model,
    mae: null,
    rmse: null,
    r2: null,
    latencyMs: null,
  }),
);
