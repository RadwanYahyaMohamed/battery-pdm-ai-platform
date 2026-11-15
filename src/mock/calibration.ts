/** DEMO DATA ONLY. Empty calibration slots, to be filled from real lab measurements. */
import type { CalibrationRecord } from "@/types";

export const mockCalibrationRecords: CalibrationRecord[] = [
  { sensor: "INA219", quantity: "voltage" },
  { sensor: "INA219", quantity: "current" },
  { sensor: "DS18B20", quantity: "temperature" },
  { sensor: "DHT11", quantity: "temperature" },
].map((r, i) => ({
  id: `mock-cal-${i}`,
  sensor: r.sensor as CalibrationRecord["sensor"],
  quantity: r.quantity as CalibrationRecord["quantity"],
  referenceValue: null,
  measuredValue: null,
  error: null,
  correctionFactor: null,
  date: null,
}));
