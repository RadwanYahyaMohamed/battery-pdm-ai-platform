/**
 * DEMO DATA ONLY. Fault classes are shown to demonstrate the layout.
 * Confidence is intentionally null ("—") until a trained model reports it.
 */
import type { FaultClass, FaultModelMetrics, FaultPrediction, ModelName } from "@/types";
import { DEFAULT_DEVICE_ID } from "@/lib/config";

const classes: FaultClass[] = [
  "normal",
  "normal",
  "overheating",
  "normal",
  "over_discharge",
  "normal",
  "sensor_fault",
  "normal",
];

export function mockFaultPredictions(now = new Date()): FaultPrediction[] {
  return classes.map((c, i) => ({
    id: `mock-fault-${i}`,
    timestamp: new Date(now.getTime() - i * 15 * 60_000).toISOString(),
    predictedClass: c,
    confidence: null,
    modelName: (["RF", "SVM", "ANN"] as ModelName[])[i % 3],
    deviceId: DEFAULT_DEVICE_ID,
  }));
}

export const mockFaultMetrics: FaultModelMetrics[] = (["RF", "SVM", "ANN"] as ModelName[]).map(
  (model) => ({
    model,
    accuracy: null,
    precision: null,
    recall: null,
    f1: null,
    latencyMs: null,
    confusionMatrix: null,
  }),
);
