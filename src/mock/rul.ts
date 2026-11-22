import type { CapacityPoint, RulEstimate } from "@/types";

/** Standby empty RUL lists until live Raspberry Pi 5 uploads arrive. */
export function standbyCapacityFade(): CapacityPoint[] {
  return [];
}

export function standbyRulEstimates(): RulEstimate[] {
  return [];
}
