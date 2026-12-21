import type { IsoTimestamp } from "./common";

/** One acquisition from the test rig (INA219 + DS18B20 + DHT11). */
export interface SensorReading {
  id: string;
  /** When the Pi took the reading (its own clock); falls back to `receivedAt` if missing. */
  timestamp: IsoTimestamp;
  /** When Appwrite stored the row (`$createdAt`). Later than `timestamp` for queued readings. */
  receivedAt?: IsoTimestamp;
  /** INA219 bus voltage, volts */
  voltageV: number;
  /** INA219 current, amperes (positive = discharge) */
  currentA: number;
  /** DS18B20 cell surface temperature, °C */
  cellTempC: number;
  /** DHT11 ambient temperature, °C (humidity is not used) */
  ambientTempC: number;
  deviceId: string;
}

export type SensorQuantity = "voltageV" | "currentA" | "cellTempC" | "ambientTempC";
