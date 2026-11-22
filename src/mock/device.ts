import type { Device } from "@/types";
import { DEFAULT_DEVICE_ID } from "@/lib/config";

/** Standby device descriptor while awaiting live Raspberry Pi 5 heartbeats. */
export function standbyDevice(): Device {
  return {
    deviceId: DEFAULT_DEVICE_ID,
    name: "Raspberry Pi 5 · Single-Cell 18650 Test Station",
    status: "unknown",
    lastSeen: null,
  };
}
