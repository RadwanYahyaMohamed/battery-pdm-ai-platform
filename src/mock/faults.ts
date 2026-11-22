import type { FaultPrediction } from "@/types";

/** Standby empty fault prediction list until live Raspberry Pi 5 uploads arrive. */
export function standbyFaultPredictions(): FaultPrediction[] {
  return [];
}
