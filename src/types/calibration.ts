export type CalibratedSensor = "INA219" | "DS18B20" | "DHT11";
export type CalibratedQuantity = "voltage" | "current" | "temperature";

export interface CalibrationRecord {
  id: string;
  sensor: CalibratedSensor;
  quantity: CalibratedQuantity;
  referenceValue: number | null;
  measuredValue: number | null;
  error: number | null;
  correctionFactor: number | null;
  date: string | null;
}
