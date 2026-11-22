import type { SensorReading, Unsubscribe } from "@/types";

/** Standby empty reading fixtures — zero synthetic sensor values are fabricated. */
export function standbyReadingHistory(): SensorReading[] {
  return [];
}

export function standbyLatestReading(): SensorReading | null {
  return null;
}

export function standbyReadingStream(): Unsubscribe {
  return () => {};
}
