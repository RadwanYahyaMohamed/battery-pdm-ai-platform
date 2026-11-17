/**
 * DEMO DATA ONLY. Candidate fault classes are shown to demonstrate the layout; the classifier
 * is not trained yet.
 * Confidence is intentionally null ("—") until a trained model reports it.
 */
import type { FaultClass, FaultPrediction, ModelName } from "@/types";
import { DEFAULT_DEVICE_ID } from "@/lib/config";

const classes: FaultClass[] = [
  "normal",
  "normal",
  "overdischarge",
  "normal",
  "temperature_sensor_fault",
  "normal",
  "voltage_sensor_fault",
  "normal",
];

export function mockFaultPredictions(now = new Date()): FaultPrediction[] {
  return classes.map((c, i) => ({
    id: `mock-fault-${i}`,
    timestamp: new Date(now.getTime() - i * 15 * 60_000).toISOString(),
    predictedClass: c,
    confidence: null,
    modelName: "RF" as ModelName,
    deviceId: DEFAULT_DEVICE_ID,
  }));
}
