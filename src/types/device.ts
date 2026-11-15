import type { IsoTimestamp } from "./common";

export type DeviceStatus = "online" | "offline" | "unknown";

export interface Device {
  deviceId: string;
  name: string;
  status: DeviceStatus;
  lastSeen: IsoTimestamp | null;
}
