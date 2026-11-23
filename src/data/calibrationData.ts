/**
 * VERIFIED LABORATORY CALIBRATION DATA & PENDING SENSOR SLOTS
 *
 * Designed so newly exported DS18B20 and DHT11 lab datasets can be dropped into
 * `DS18B20_CALIBRATION` and `DHT11_CALIBRATION` without modifying any UI code.
 *
 * Zero fabricated numbers: pending sensors explicitly hold empty arrays and null fits.
 */

export type CalibrationSensorStatus = "verified" | "in-progress" | "pending";

export interface Ina219Plateau {
  id: "P1" | "P2" | "P3" | "P4" | "P5";
  samples: number;
  refV: number;
  refIMa: number;
  rawV: number;
  sdV: number;
  errVMv: number;
  errVPct: number;
  /** Software-corrected voltage using V_corr = 1.0380 * V_raw - 0.0101 V */
  corrV: number;
  resVMv: number;
  rawIMa: number;
  sdIMa: number;
  errIMa: number;
  /** Null where coarse PSU display quantization dominates relative percentage */
  errIPct: number | null;
  /** Software-corrected current using I_corr = 1.0460 * I_raw - 9.16 mA */
  corrIMa: number;
  resIMa: number;
  rEffOhm: number;
}

export interface OlsFitSummary {
  quantity: string;
  unit: string;
  errorUnit: string;
  rawFitEquation: string;
  rSquared: number;
  correctionEquation: string;
  rawMae: number | null;
  postCorrMae: number;
  postCorrRmse: number;
  postCorrMaxAbsResidual: number;
  samples: number;
}

export interface PendingThermalPoint {
  pointId: string;
  samples: number;
  refTempC: number;
  rawTempC: number;
  sdTempC: number;
  errTempC: number;
  corrTempC: number | null;
  resTempC: number | null;
}

export interface ThermalSensorCalibration {
  key: "ds18b20" | "dht11";
  sensor: "DS18B20" | "DHT11";
  role: string;
  bus: string;
  pin: string;
  deviceAddress?: string;
  status: CalibrationSensorStatus;
  statusLabel: string;
  hardwareVerification: string;
  protocol: string[];
  metrologyNote: string;
  dateCompleted: string | null;
  points: PendingThermalPoint[];
  fit: OlsFitSummary | null;
}

export const INA219_CALIBRATION = {
  sensor: "INA219",
  role: "High-side bus voltage & bidirectional load current",
  status: "verified" as CalibrationSensorStatus,
  statusLabel: "Verified Lab Data · 22 Nov 2026",
  dateCompleted: "22 Nov 2026",
  bench: {
    host: "Raspberry Pi 5 (4 GB)",
    bus: "I²C address 0x40 (SDA = GPIO2, SCL = GPIO3)",
    shunt: "On-board R100 (0.1 Ω) shunt resistor",
    load: "47 Ω / 5 W ceramic load resistor (±5% band: 44.65–49.35 Ω)",
    reference: "Laboratory bench DC power supply",
    sampling:
      "n = 235 continuous 1 Hz samples (22 manual CAL_PT snapshots across 5 steady-state plateaus)",
  },
  totalSamples: 235,
  manualSnapshots: 22,
  plateauCount: 5,
  plateaus: [
    {
      id: "P1",
      samples: 60,
      refV: 1.9,
      refIMa: 30,
      rawV: 1.86,
      sdV: 0.003,
      errVMv: -40.0,
      errVPct: -2.11,
      corrV: 1.9206,
      resVMv: 20.6,
      rawIMa: 38.1,
      sdIMa: 0.16,
      errIMa: 8.1,
      errIPct: null,
      corrIMa: 30.69,
      resIMa: 0.69,
      rEffOhm: 48.82,
    },
    {
      id: "P2",
      samples: 30,
      refV: 3.9,
      refIMa: 73,
      rawV: 3.748,
      sdV: 0.002,
      errVMv: -151.6,
      errVPct: -3.89,
      corrV: 3.8803,
      resVMv: -19.7,
      rawIMa: 77.11,
      sdIMa: 0.17,
      errIMa: 4.11,
      errIPct: null,
      corrIMa: 71.5,
      resIMa: -1.5,
      rEffOhm: 48.61,
    },
    {
      id: "P3",
      samples: 40,
      refV: 8.7,
      refIMa: 170,
      rawV: 8.36,
      sdV: 0.008,
      errVMv: -340.1,
      errVPct: -3.91,
      corrV: 8.6676,
      resVMv: -32.4,
      rawIMa: 169.39,
      sdIMa: 0.87,
      errIMa: -0.61,
      errIPct: -0.36,
      corrIMa: 168.02,
      resIMa: -1.98,
      rEffOhm: 49.35,
    },
    {
      id: "P4",
      samples: 34,
      refV: 9.9,
      refIMa: 190,
      rawV: 9.504,
      sdV: 0.009,
      errVMv: -395.9,
      errVPct: -4.0,
      corrV: 9.8551,
      resVMv: -44.9,
      rawIMa: 193.39,
      sdIMa: 0.54,
      errIMa: 3.39,
      errIPct: 1.78,
      corrIMa: 193.13,
      resIMa: 3.13,
      rEffOhm: 49.14,
    },
    {
      id: "P5",
      samples: 71,
      refV: 12.1,
      refIMa: 240,
      rawV: 11.696,
      sdV: 0.007,
      errVMv: -403.9,
      errVPct: -3.34,
      corrV: 12.1303,
      resVMv: 30.3,
      rawIMa: 237.9,
      sdIMa: 1.07,
      errIMa: -2.1,
      errIPct: -0.88,
      corrIMa: 239.68,
      resIMa: -0.32,
      rEffOhm: 49.16,
    },
  ] as Ina219Plateau[],
  voltageFit: {
    quantity: "Bus Voltage",
    unit: "V",
    errorUnit: "mV",
    rawFitEquation: "V_raw = 0.96335·V_ref + 0.0101 V",
    rSquared: 0.99995,
    correctionEquation: "V_corr = 1.0380·V_raw − 0.0101 V",
    rawMae: 266.6,
    postCorrMae: 28.6,
    postCorrRmse: 30.5,
    postCorrMaxAbsResidual: 61.7,
    samples: 235,
  } as OlsFitSummary,
  currentFit: {
    quantity: "Load Current",
    unit: "mA",
    errorUnit: "mA",
    rawFitEquation: "I_raw = 0.95561·I_ref + 8.82 mA",
    rSquared: 0.99958,
    correctionEquation: "I_corr = 1.0460·I_raw − 9.16 mA",
    rawMae: null,
    postCorrMae: 1.42,
    postCorrRmse: 1.74,
    postCorrMaxAbsResidual: 4.71,
    samples: 235,
  } as OlsFitSummary,
  ohmsLawAudit: {
    rEffMeanOhm: 49.04,
    rEffSdOhm: 0.32,
    cvPct: 0.64,
    nominalBand: "47 Ω ± 5% (44.65–49.35 Ω)",
    artifacts: [
      {
        title: "Proportional −3.66% bus voltage bias",
        explanation:
          "Stems from breadboard jumper and contact resistance (~1.6 Ω) plus the 0.1 Ω shunt drop between the bench PSU terminals and INA219 VIN−. Linear software correction reduces voltage MAE from 266.6 mV to 28.6 mV.",
      },
      {
        title: "P1 +8.10 mA current offset",
        explanation:
          "Reflects the bench PSU's coarse 10 mA (0.01 A) display quantization at low load. By Ohm's law, 1.860 V / 49.0 Ω = 38.0 mA, confirming INA219's 38.10 mA reading is accurate within ~0.1 mA.",
      },
    ],
  },
} as const;

export const DS18B20_CALIBRATION: ThermalSensorCalibration = {
  key: "ds18b20",
  sensor: "DS18B20",
  role: "Cell surface temperature (waterproof stainless probe)",
  bus: "1-Wire",
  pin: "GPIO4 (4.7 kΩ pull-up active)",
  deviceAddress: "28-3ce10457ba3b",
  status: "in-progress",
  statusLabel: "Calibration in progress (scheduled)",
  hardwareVerification:
    "GPIO4 1-Wire bus verified on Raspberry Pi 5; sensor ROM ID 28-3ce10457ba3b enumerating cleanly with 4.7 kΩ pull-up active.",
  protocol: [
    "0.0 °C distilled-water ice-bath slush reference point (ASTM E563 immersion check).",
    "Multi-point warm-water bath sweep (~25 °C, 40 °C, 55 °C) against laboratory reference thermometer.",
    "Compute OLS linear correction and export verified residuals into src/data/calibrationData.ts.",
  ],
  metrologyNote:
    "No thermal calibration points are displayed until the scheduled ice-bath and water-bath laboratory run is exported.",
  dateCompleted: null,
  points: [],
  fit: null,
};

export const DHT11_CALIBRATION: ThermalSensorCalibration = {
  key: "dht11",
  sensor: "DHT11",
  role: "Ambient temperature reference (humidity channel unused)",
  bus: "Single-wire digital",
  pin: "GPIO17",
  status: "pending",
  statusLabel: "Pending (after DS18B20)",
  hardwareVerification:
    "Wired to GPIO17 for ambient room temperature logging only (enables ΔT = T_cell − T_amb thermal features).",
  protocol: [
    "Complete DS18B20 ice-bath & water-bath calibration first.",
    "Use the calibrated DS18B20 as the dry-air thermal reference for side-by-side DHT11 offset verification.",
    "Avoid direct ice or liquid immersion because the DHT11 housing is non-waterproof.",
  ],
  metrologyNote:
    "Queued immediately after DS18B20 verification. Zero placeholder calibration numbers are shown prior to dry-air comparison.",
  dateCompleted: null,
  points: [],
  fit: null,
};

export interface CalibrationPhoto {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  title: string;
  caption: string;
  tag: string;
  featured?: boolean;
}

export const INA219_LAB_PHOTOS: CalibrationPhoto[] = [
  {
    id: "picalib-plateau5",
    src: "/images/calibration/picalib-plateau5-live.webp",
    alt: "Live PiCalib acquisition dashboard at Plateau P5 showing 11.692 V, 238.0 mA, and 49.1 ohm alongside the GW Instek 12.1 V / 0.24 A laboratory power supply",
    width: 1800,
    height: 1350,
    title: "Live PiCalib Acquisition — Plateau P5 (12.1 V / 240 mA)",
    caption:
      "Real-time PiCalib dashboard logging Plateau P5 (11.692 V, 238.0 mA, R_eff = 49.1 Ω, 171 samples recorded) directly in front of the GW Instek GPD-3303D bench PSU (12.1 V / 0.24 A) and 47 Ω / 5 W ceramic load resistor.",
    tag: "Plateau P5 · Live Capture",
    featured: true,
  },
  {
    id: "ina219-wiring",
    src: "/images/calibration/ina219-bench-wiring.webp",
    alt: "Overhead view of the INA219 breakout module, 47 ohm 5 watt ceramic load resistor, Raspberry Pi 5, cooling fan, and GW Instek bench DC power supply",
    width: 960,
    height: 1280,
    title: "INA219 Module, 47 Ω / 5 W Load & Raspberry Pi 5 Bench",
    caption:
      "Overhead view of the physical test fixture: INA219 (I²C 0x40, R100 0.1 Ω shunt) wired in high-side series with the 47 Ω / 5 W ceramic load on the breadboard, driven by the GW Instek bench PSU and read by Raspberry Pi 5.",
    tag: "Hardware Fixture · I²C 0x40",
  },
  {
    id: "picalib-bus-sweep",
    src: "/images/calibration/picalib-bus-acquisition.webp",
    alt: "Operator logging manual CAL_PT snapshots on PiCalib with Raspberry Pi 5 GPIO bus monitor confirming I2C 0x40 INA219 active",
    width: 720,
    height: 1280,
    title: "PiCalib Sweep Logging & Active I²C Bus Monitor",
    caption:
      "Operator capturing manual CAL_PT snapshots during multi-plateau sweep acquisition. Lower-left GPIO bus monitor confirms I²C 0x40 (INA219) active alongside live dual-axis voltage/current traces.",
    tag: "CAL_PT Logging · 1 Hz Stream",
  },
];

export const THERMAL_SENSORS: ThermalSensorCalibration[] = [DS18B20_CALIBRATION, DHT11_CALIBRATION];
