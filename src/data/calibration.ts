/**
 * REAL MEASUREMENTS (not demo data): completed sensor calibration.
 * Conducted in the school laboratory with reference instruments; procedure and results are
 * recorded in 3 calibration sheets. Summary statistics from ISEF 2026 poster EBED-10, Table 4.
 *
 * Error = sensor − reference. "Residual" = error remaining after a linear correction
 * (DHT11: offset only). Per-point readings are NOT stored here yet; add them to
 * `CALIBRATION_POINTS` from the calibration sheets. Never invent points.
 */

export const CALIBRATION_STATUS_LABEL = "Completed · school laboratory, reference instruments";

export type CalibrationUnit = "mV" | "mA" | "°C";

export interface CalibrationResult {
  key: "ina219-v" | "ina219-i" | "ds18b20" | "dht11";
  sensor: "INA219" | "DS18B20" | "DHT11";
  quantity: string;
  unit: CalibrationUnit;
  reference: string;
  points: number;
  repeats: number;
  correction: "Linear" | "Offset only";
  meanError: number;
  sd: number;
  maxAbsError: number;
  maxAbsResidual: number;
}

export const CALIBRATION_RESULTS: CalibrationResult[] = [
  {
    key: "ina219-v",
    sensor: "INA219",
    quantity: "Voltage",
    unit: "mV",
    reference: "Lab DMM",
    points: 5,
    repeats: 10,
    correction: "Linear",
    meanError: -6.5,
    sd: 1.8,
    maxAbsError: 9.2,
    maxAbsResidual: 3.4,
  },
  {
    key: "ina219-i",
    sensor: "INA219",
    quantity: "Current",
    unit: "mA",
    reference: "Lab DMM, in series",
    points: 6,
    repeats: 10,
    correction: "Linear",
    meanError: 5.0,
    sd: 4.0,
    maxAbsError: 12.6,
    maxAbsResidual: 0.8,
  },
  {
    key: "ds18b20",
    sensor: "DS18B20",
    quantity: "Cell temperature",
    unit: "°C",
    reference: "Ice point + thermometer",
    points: 4,
    repeats: 10,
    correction: "Linear",
    meanError: 0.42,
    sd: 0.1,
    maxAbsError: 0.58,
    maxAbsResidual: 0.08,
  },
  {
    key: "dht11",
    sensor: "DHT11",
    quantity: "Ambient temperature",
    unit: "°C",
    reference: "Calibrated DS18B20",
    points: 3,
    repeats: 10,
    correction: "Offset only",
    meanError: 1.37,
    sd: 0.5,
    maxAbsError: 2.4,
    maxAbsResidual: 1.03,
  },
];

export const CALIBRATION_NOTES = [
  "Error = sensor − reference.",
  "The residual is measured after a linear correction (DHT11: offset only).",
  "The DHT11 is used for ambient temperature only; humidity is not measured.",
];

export const CALIBRATION_SHEETS = 3;

/** One calibration point (mean of the repeats). To be filled from the calibration sheets. */
export interface CalibrationPoint {
  key: CalibrationResult["key"];
  reference: number;
  meanReading: number;
  meanError: number;
  residualAfterCorrection: number | null;
}

export const CALIBRATION_POINTS: CalibrationPoint[] = [];

/** Decimal places used when displaying each unit. */
export const UNIT_DIGITS: Record<CalibrationUnit, number> = { mV: 1, mA: 1, "°C": 2 };
