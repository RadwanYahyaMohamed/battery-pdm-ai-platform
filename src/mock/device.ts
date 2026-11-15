import type { Device } from "@/types";
import { DEFAULT_DEVICE_ID } from "@/lib/config";

/** DEMO DATA ONLY. */
export function mockDevice(now = new Date()): Device {
  return {
    deviceId: DEFAULT_DEVICE_ID,
    name: "Raspberry Pi 5 · 18650 test rig",
    status: "online",
    lastSeen: now.toISOString(),
  };
}
