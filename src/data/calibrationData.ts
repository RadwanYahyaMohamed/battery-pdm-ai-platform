/**
 * VERIFIED 3-SENSOR LABORATORY CALIBRATION DATA (100% COMPLETE — NOV 2026)
 *
 * Source of truth:
 *  - INA219_Calibration_Report.pdf (22 Nov 2026, n = 235 samples, 5 plateaus)
 *  - DS18B20_Calibration_Report.pdf (23 Nov 2026, n = 409 logged / 323 steady-state, 52 CAL_PT)
 *  - DHT11_Calibration_Report.pdf (23 Nov 2026, n = 378 logged / 371 valid paired, 15 CAL_PT)
 *
 * Total logged laboratory readings across all 3 sensors: 235 + 409 + 378 = 1,022 samples.
 */

export type CalibrationSensorStatus = "verified";
export type CalibrationSensorKey = "ina219" | "ds18b20" | "dht11";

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

export interface UnifiedCalibrationRow {
  id: string;
  sensorKey: CalibrationSensorKey;
  channel: string;
  bus: string;
  samplesLabel: string;
  correctionEquation: string;
  correctionTex: string;
  fitMetric: string;
  maeReduction: string;
  datasheetTolerance: string;
  dateCompleted: string;
  reportHref: string;
}

export interface Ina219Plateau {
  id: "P1" | "P2" | "P3" | "P4" | "P5";
  samples: number;
  refV: number;
  refIMa: number;
  rawV: number;
  sdV: number;
  errVMv: number;
  errVPct: number;
  corrV: number;
  resVMv: number;
  rawIMa: number;
  sdIMa: number;
  errIMa: number;
  errIPct: number | null;
  corrIMa: number;
  resIMa: number;
  rEffOhm: number;
}

export interface OlsFitSummary {
  quantity: string;
  unit: string;
  errorUnit: string;
  rawFitEquation: string;
  rawFitTex: string;
  rSquared: number | null;
  fitNote?: string;
  correctionEquation: string;
  correctionTex: string;
  rawMae: number;
  postCorrMae: number;
  postCorrRmse: number;
  postCorrMaxAbsResidual: number;
  datasheetToleranceValue: number;
  datasheetToleranceLabel: string;
  samples: number;
}

export interface Ds18b20Point {
  id: string;
  label: string;
  samples: number;
  refTempC: number;
  rawTempC: number;
  sdTempC: number;
  errTempC: number;
  corrTempC: number;
  resTempC: number;
  isCalPtOnly?: boolean;
}

export interface Dht11Window {
  id: string;
  label: string;
  samples: number;
  refTempC: number;
  rawTempC: number;
  sdTempC: number;
  errTempC: number;
  corrTempC: number;
  resTempC: number;
}

export const CALIBRATION_SUMMARY = {
  calibratedCount: 3,
  totalSensors: 3,
  steadyReadings: 929,
  totalLoggedReadings: 1022,
  maeDropRange: "63.1–89.3%",
  breakdownLabel: "235 INA219 + 323 DS18B20 eq. (409 logged) + 371 DHT11 valid (378 logged)",
  datesLabel: "22–23 Nov 2026",
  stationBomActive: "4,678 L.E. (≈ US$94)",
  stationBomWithSpares: "4,898 L.E. (with 2 spare cells)",
} as const;

export const GUM_BUDGET = {
  u95VoltageRange: "0.21–0.26 V",
  distribution: "Exact rectangular–Gaussian convolution",
  turStatus: "TUR < 1 under GW Instek GPD-3303D bench supply (0.1 V / 10 mA step)",
  upstreamResistance: "R_up ≈ 1.86 ± 0.36 Ω (breadboard jumper & contact resistance)",
  ds18b20ThermalLag: "τ = 38.5 s probe-sheath thermal time constant",
  dht11GatedDropouts: "7 / 378 transient 0.0 °C dropouts gated (98.15% valid)",
} as const;

export const UNIFIED_CALIBRATION_TABLE: UnifiedCalibrationRow[] = [
  {
    id: "ina219-v",
    sensorKey: "ina219",
    channel: "INA219 · Bus Voltage",
    bus: "I²C 0x40 (GPIO2/3)",
    samplesLabel: "235 (5 plateaus · 1.9–12.1 V)",
    correctionEquation: "V_corr = 1.0380·V_raw − 0.0101 V",
    correctionTex: "V_{\\text{corr}} = 1.0380\\,V_{\\text{raw}} - 0.0101\\,\\text{V}",
    fitMetric: "R² = 0.99995",
    maeReduction: "266.6 → 28.6 mV (−89.3%)",
    datasheetTolerance: "±0.5% IC (±60 mV @ 12 V)",
    dateCompleted: "22 Nov 2026",
    reportHref: "/reports/INA219_Calibration_Report.pdf",
  },
  {
    id: "ina219-i",
    sensorKey: "ina219",
    channel: "INA219 · Load Current",
    bus: "I²C 0x40 (0.1 Ω R100)",
    samplesLabel: "235 (5 plateaus · 30–240 mA)",
    correctionEquation: "I_corr = 1.0460·I_raw − 9.16 mA",
    correctionTex: "I_{\\text{corr}} = 1.0460\\,I_{\\text{raw}} - 9.16\\,\\text{mA}",
    fitMetric: "R² = 0.99958",
    maeReduction: "3.84 → 1.42 mA (−63.1%)",
    datasheetTolerance: "±0.5% IC (10 mA PSU step)",
    dateCompleted: "22 Nov 2026",
    reportHref: "/reports/INA219_Calibration_Report.pdf",
  },
  {
    id: "ds18b20-t",
    sensorKey: "ds18b20",
    channel: "DS18B20 · Cell Surface Temp",
    bus: "1-Wire GPIO4 (4.7 kΩ)",
    samplesLabel: "409 logged (323 eq. · 52 CAL_PT)",
    correctionEquation: "T_corr = 1.01230·T_raw − 0.6251 °C",
    correctionTex: "T_{\\text{cell}} = 1.01230\\,T_{\\text{raw}} - 0.6251\\,^\\circ\\text{C}",
    fitMetric: "R² = 0.999974",
    maeReduction: "0.607 → 0.175 °C (−71.1%)",
    datasheetTolerance: "±0.5 °C (−10 to +85 °C)",
    dateCompleted: "23 Nov 2026",
    reportHref: "/reports/DS18B20_Calibration_Report.pdf",
  },
  {
    id: "dht11-t",
    sensorKey: "dht11",
    channel: "DHT11 · Ambient Temp & RH",
    bus: "GPIO22 (GPIO17 reserved for MOSFET)",
    samplesLabel: "371 valid (378 logged · 7 gated)",
    correctionEquation: "T_corr = T_dht_raw − 0.87 °C",
    correctionTex: "T_{\\text{amb}} = T_{\\text{raw}} - 0.87\\,^\\circ\\text{C}",
    fitMetric: "1-pt offset (38.7% RH)",
    maeReduction: "0.867 → 0.177 °C (−79.6%)",
    datasheetTolerance: "±2.0 °C / ±5% RH",
    dateCompleted: "23 Nov 2026",
    reportHref: "/reports/DHT11_Calibration_Report.pdf",
  },
];

export const INA219_CALIBRATION = {
  key: "ina219" as CalibrationSensorKey,
  sensor: "INA219",
  role: "High-side bus voltage & bidirectional load current",
  status: "verified" as CalibrationSensorStatus,
  statusLabel: "Verified Lab Data · 22 Nov 2026",
  dateCompleted: "22 Nov 2026",
  reportHref: "/reports/INA219_Calibration_Report.pdf",
  reportLabel: "Download INA219 Calibration Report (PDF)",
  bench: {
    host: "Raspberry Pi 5 (4 GB)",
    bus: "I²C address 0x40 (SDA = GPIO2 / Pin 3, SCL = GPIO3 / Pin 5)",
    shunt: "On-board R100 (0.1 Ω nominal, ±320 mV full scale)",
    load: "47 Ω / 5 W ceramic power resistor (±5% band: 44.65–49.35 Ω)",
    reference: "Adjustable bench DC power supply (0.1 V / 10 mA display resolution)",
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
      sdV: 0.0029,
      errVMv: -40.0,
      errVPct: -2.11,
      corrV: 1.9205,
      resVMv: 20.5,
      rawIMa: 38.09,
      sdIMa: 0.16,
      errIMa: 8.09,
      errIPct: 27.0,
      corrIMa: 30.68,
      resIMa: 0.68,
      rEffOhm: 48.84,
    },
    {
      id: "P2",
      samples: 30,
      refV: 3.9,
      refIMa: 73,
      rawV: 3.7487,
      sdV: 0.0021,
      errVMv: -151.3,
      errVPct: -3.88,
      corrV: 3.8809,
      resVMv: -19.1,
      rawIMa: 77.1,
      sdIMa: 0.17,
      errIMa: 4.1,
      errIPct: 5.6,
      corrIMa: 71.49,
      resIMa: -1.51,
      rEffOhm: 48.62,
    },
    {
      id: "P3",
      samples: 40,
      refV: 8.7,
      refIMa: 170,
      rawV: 8.3609,
      sdV: 0.0082,
      errVMv: -339.1,
      errVPct: -3.9,
      corrV: 8.6684,
      resVMv: -31.6,
      rawIMa: 169.38,
      sdIMa: 0.81,
      errIMa: -0.62,
      errIPct: -0.4,
      corrIMa: 168.01,
      resIMa: -1.99,
      rEffOhm: 49.36,
    },
    {
      id: "P4",
      samples: 34,
      refV: 9.9,
      refIMa: 190,
      rawV: 9.5042,
      sdV: 0.0089,
      errVMv: -395.8,
      errVPct: -4.0,
      corrV: 9.8551,
      resVMv: -44.9,
      rawIMa: 193.38,
      sdIMa: 0.52,
      errIMa: 3.38,
      errIPct: 1.8,
      corrIMa: 193.11,
      resIMa: 3.11,
      rEffOhm: 49.15,
    },
    {
      id: "P5",
      samples: 71,
      refV: 12.1,
      refIMa: 240,
      rawV: 11.6959,
      sdV: 0.0069,
      errVMv: -404.1,
      errVPct: -3.34,
      corrV: 12.13,
      resVMv: 30.0,
      rawIMa: 237.91,
      sdIMa: 1.05,
      errIMa: -2.09,
      errIPct: -0.9,
      corrIMa: 239.69,
      resIMa: -0.31,
      rEffOhm: 49.16,
    },
  ] as Ina219Plateau[],
  voltageFit: {
    quantity: "Bus Voltage",
    unit: "V",
    errorUnit: "mV",
    rawFitEquation: "V_raw = 0.96335·V_ref + 0.0101 V",
    rawFitTex: "V_{\\text{raw}} = 0.96335\\,V_{\\text{ref}} + 0.0101\\,\\text{V}",
    rSquared: 0.99995,
    correctionEquation: "V_corr = 1.0380·V_raw − 0.0101 V",
    correctionTex: "V_{\\text{corr}} = 1.0380\\,V_{\\text{raw}} - 0.0101\\,\\text{V}",
    rawMae: 266.6,
    postCorrMae: 28.6,
    postCorrRmse: 30.5,
    postCorrMaxAbsResidual: 61.7,
    datasheetToleranceValue: 60.5,
    datasheetToleranceLabel: "±0.5% IC spec (~60.5 mV @ 12.1 V)",
    samples: 235,
  } as OlsFitSummary,
  currentFit: {
    quantity: "Load Current",
    unit: "mA",
    errorUnit: "mA",
    rawFitEquation: "I_raw = 0.95561·I_ref + 8.82 mA",
    rawFitTex: "I_{\\text{raw}} = 0.95561\\,I_{\\text{ref}} + 8.82\\,\\text{mA}",
    rSquared: 0.99958,
    correctionEquation: "I_corr = 1.0460·I_raw − 9.16 mA",
    correctionTex: "I_{\\text{corr}} = 1.0460\\,I_{\\text{raw}} - 9.16\\,\\text{mA}",
    rawMae: 3.84,
    postCorrMae: 1.42,
    postCorrRmse: 1.74,
    postCorrMaxAbsResidual: 4.71,
    datasheetToleranceValue: 5.0,
    datasheetToleranceLabel: "±5.0 mA (half-step of 10 mA PSU display)",
    samples: 235,
  } as OlsFitSummary,
  ohmsLawAudit: {
    rEffMeanOhm: 49.04,
    rEffSdOhm: 0.32,
    cvPct: 0.64,
    nominalBand: "47 Ω ± 5% (44.65–49.35 Ω)",
    artifacts: [
      {
        title: "Proportional −3.66% bus voltage bias & R_up ≈ 1.86 ± 0.36 Ω",
        explanation:
          "Stems from breadboard upstream jumper/contact resistance (R_up ≈ 1.86 ± 0.36 Ω) plus the 0.1 Ω shunt drop between the GW Instek GPD-3303D terminals and INA219 VIN−. Software linear correction cuts voltage MAE by 89.3% (266.6 → 28.6 mV), while formal GUM analysis bounds U95 = 0.21–0.26 V (TUR < 1).",
      },
      {
        title: "P1 +8.09 mA current offset (PSU quantization)",
        explanation:
          "Reflects the bench PSU's coarse 10 mA (0.01 A) display quantization at low load. By Ohm's law, 1.860 V / 49.0 Ω = 38.0 mA, confirming INA219's 38.09 mA reading is accurate within ~0.1 mA.",
      },
    ],
  },
} as const;

export const DS18B20_CALIBRATION = {
  key: "ds18b20" as CalibrationSensorKey,
  sensor: "DS18B20",
  role: "Cell surface temperature (waterproof stainless-steel probe)",
  status: "verified" as CalibrationSensorStatus,
  statusLabel: "Verified Lab Data · 23 Nov 2026",
  dateCompleted: "23 Nov 2026",
  reportHref: "/reports/DS18B20_Calibration_Report.pdf",
  reportLabel: "Download DS18B20 Calibration Report (PDF)",
  bench: {
    host: "Raspberry Pi 5 (4 GB)",
    bus: "1-Wire kernel driver on GPIO4 / Pin 7 (4.7 kΩ pull-up to 3.3 V)",
    romId: "28-3ce10457ba3b (CRC-verified 12-bit, 0.0625 °C/LSB)",
    lowerFixedPoint: "0.0 °C ± 0.1 °C crushed ice-water equilibrium bath",
    upperFixedPoint: "99.5–99.8 °C boiling-water bath (probe tip suspended mid-vessel)",
    sampling:
      "n = 409 total samples logged (~0.6 Hz): 323 steady-state equilibrium samples + 52 manual CAL_PT snapshots",
  },
  totalSamples: 409,
  steadyStateSamples: 323,
  calPtSnapshots: 52,
  points: [
    {
      id: "P1",
      label: "P1: Ice Bath (n=166)",
      samples: 166,
      refTempC: 0.0,
      rawTempC: 0.618,
      sdTempC: 0.057,
      errTempC: 0.618,
      corrTempC: 0.001,
      resTempC: 0.001,
    },
    {
      id: "P1-CAL",
      label: "P1 CAL_PT (n=27)",
      samples: 27,
      refTempC: 0.0,
      rawTempC: 0.614,
      sdTempC: 0.07,
      errTempC: 0.614,
      corrTempC: -0.003,
      resTempC: -0.003,
      isCalPtOnly: true,
    },
    {
      id: "P2B",
      label: "P2B: Boil B (n=94)",
      samples: 94,
      refTempC: 99.5,
      rawTempC: 99.167,
      sdTempC: 0.122,
      errTempC: -0.333,
      corrTempC: 99.762,
      resTempC: 0.262,
    },
    {
      id: "P2A",
      label: "P2A: Boil A (n=63)",
      samples: 63,
      refTempC: 99.8,
      rawTempC: 98.817,
      sdTempC: 0.201,
      errTempC: -0.983,
      corrTempC: 99.407,
      resTempC: -0.393,
    },
  ] as Ds18b20Point[],
  fit: {
    quantity: "Cell Surface Temperature",
    unit: "°C",
    errorUnit: "°C",
    rawFitEquation: "T_raw = 0.98782·T_ref + 0.6188 °C",
    rawFitTex: "T_{\\text{raw}} = 0.98782\\,T_{\\text{ref}} + 0.6188\\,^\\circ\\text{C}",
    rSquared: 0.999974,
    correctionEquation: "T_corr = 1.01230·T_raw − 0.6251 °C",
    correctionTex: "T_{\\text{cell}} = 1.01230\\,T_{\\text{raw}} - 0.6251\\,^\\circ\\text{C}",
    rawMae: 0.607,
    postCorrMae: 0.175,
    postCorrRmse: 0.253,
    postCorrMaxAbsResidual: 1.16,
    datasheetToleranceValue: 0.5,
    datasheetToleranceLabel: "±0.5 °C datasheet spec (−10 to +85 °C)",
    samples: 323,
  } as OlsFitSummary,
  calPtSummary: {
    samples: 52,
    rawMae: 0.482,
    postCorrMae: 0.156,
    maxAbsResidual: 0.41,
    rSquared: 0.999995,
  },
  physicalNotes: [
    {
      title: "Zero-point offset (+0.62 °C at 0.0 °C ice bath)",
      explanation:
        "Reflects minor factory zero-point bias plus slight thermal conduction down the stainless-steel probe sheath from 25 °C ambient air. Repeatability remained tightly bounded at SD = 0.057 °C across 166 equilibrium samples.",
    },
    {
      title: "Upper span roll-off (−0.33 to −0.98 °C at 99.5–99.8 °C)",
      explanation:
        "Above the IC's ±0.5 °C rated −10 to +85 °C band, natural high-temperature gain roll-off (~1.25%), convective cooling, and probe-sheath thermal lag (τ = 38.5 s) affect transient readings. Two-point OLS scaling cuts steady-state MAE by 71.1% from 0.607 °C down to 0.175 °C (CAL_PT MAE 0.156 °C).",
    },
  ],
} as const;

export const DHT11_CALIBRATION = {
  key: "dht11" as CalibrationSensorKey,
  sensor: "DHT11",
  role: "Ambient enclosure temperature & relative humidity baseline",
  status: "verified" as CalibrationSensorStatus,
  statusLabel: "Verified Lab Data · 23 Nov 2026",
  dateCompleted: "23 Nov 2026",
  reportHref: "/reports/DHT11_Calibration_Report.pdf",
  reportLabel: "Download DHT11 Calibration Report (PDF)",
  bench: {
    host: "Raspberry Pi 5 (4 GB)",
    bus: "GPIO22 / Pin 15 on live rig (bench run on GPIO17; GPIO17 reserved for MOSFET)",
    reference:
      "Co-located calibrated DS18B20 probe (T_ref = 1.01230·T_ds_raw − 0.6251 °C, MAE 0.175 °C)",
    environment: "Dry laboratory air: 27.16 °C mean (26.83–27.33 °C) · 38.72 ± 0.45% RH",
    sampling:
      "n = 378 total logged (11 min 12 s): 371 valid paired readings after software filtering 7 transient 0.0 °C dropouts (1.85%), including 15 CAL_PT snapshots",
  },
  totalSamples: 378,
  validSamples: 371,
  droppedSamples: 7,
  dropoutRatePct: 1.85,
  validCaptureRatePct: 98.15,
  calPtSnapshots: 15,
  humidityStats: {
    minPct: 38.0,
    maxPct: 39.0,
    meanPct: 38.72,
    sdPct: 0.45,
    condensationThresholdPct: 75,
    datasheetAccuracyPct: 5,
  },
  windows: [
    {
      id: "W1",
      label: "Initial Settling (#1–107)",
      samples: 107,
      refTempC: 27.14,
      rawTempC: 28.247,
      sdTempC: 0.055,
      errTempC: 1.111,
      corrTempC: 27.38,
      resTempC: 0.244,
    },
    {
      id: "W2",
      label: "Steady Equilibrium (#111–378)",
      samples: 264,
      refTempC: 27.17,
      rawTempC: 27.94,
      sdTempC: 0.049,
      errTempC: 0.768,
      corrTempC: 27.07,
      resTempC: -0.099,
    },
    {
      id: "CAL",
      label: "CAL_PT Snapshots Only",
      samples: 15,
      refTempC: 27.2,
      rawTempC: 27.913,
      sdTempC: 0.035,
      errTempC: 0.716,
      corrTempC: 27.05,
      resTempC: -0.151,
    },
    {
      id: "ALL",
      label: "All Valid Paired Samples",
      samples: 371,
      refTempC: 27.16,
      rawTempC: 28.028,
      sdTempC: 0.148,
      errTempC: 0.867,
      corrTempC: 27.16,
      resTempC: 0.0,
    },
  ] as Dht11Window[],
  fit: {
    quantity: "Ambient Air Temperature",
    unit: "°C",
    errorUnit: "°C",
    rawFitEquation: "T_dht_raw = T_ref + 0.87 °C (slope a = 1 fixed)",
    rawFitTex: "T_{\\text{raw}} = T_{\\text{ref}} + 0.87\\,^\\circ\\text{C}\\quad(a = 1)",
    rSquared: null,
    fitNote:
      "1-parameter offset model applied across the 0.50 °C ambient plateau (26.83–27.33 °C) to avoid overfitting an unconstrained slope.",
    correctionEquation: "T_corr = T_dht_raw − 0.87 °C",
    correctionTex: "T_{\\text{amb}} = T_{\\text{raw}} - 0.87\\,^\\circ\\text{C}",
    rawMae: 0.867,
    postCorrMae: 0.177,
    postCorrRmse: 0.196,
    postCorrMaxAbsResidual: 0.473,
    datasheetToleranceValue: 2.0,
    datasheetToleranceLabel: "±2.0 °C manufacturer datasheet spec",
    samples: 371,
  } as OlsFitSummary,
  calPtSummary: {
    samples: 15,
    rawMae: 0.716,
    postCorrMae: 0.151,
    rmse: 0.157,
    maxAbsResidual: 0.241,
  },
  physicalNotes: [
    {
      title: "Consistent +0.87 °C warm bias & self-heating",
      explanation:
        "Reflects factory NTC thermistor tolerance (rated ±2.0 °C) plus mild self-heating inside the plastic DHT11 enclosure at ~0.55 Hz polling. Software offset correction cuts MAE from 0.867 °C to 0.177 °C (CAL_PT MAE 0.151 °C).",
    },
    {
      title: "Software dropout filtering (7 / 378 rows = 1.85%) & dry-air RH",
      explanation:
        "Exactly 7 AUTO samples (#108–110, #123–125, #135) returned 0.0 °C / 0.0% RH due to Linux single-wire timing retries; range filtering (T_dht > 0 °C) rejects them cleanly (98.15% valid capture). Relative humidity remained stable at 38.72 ± 0.45% RH, safely below the 75% RH condensation-risk threshold.",
    },
  ],
} as const;

export const INA219_LAB_PHOTOS: CalibrationPhoto[] = [
  {
    id: "ina219-picalib-p5",
    src: "/images/lab/ina219-2.webp",
    alt: "Live PiCalib acquisition dashboard at Plateau P5 showing 11.692 V, 238.0 mA, and 49.1 ohm alongside the GW Instek 12.1 V / 0.24 A laboratory power supply",
    width: 1600,
    height: 1200,
    title: "Bench DC Power Supply & Live Plateau P5 (12.1 V / 240 mA)",
    caption:
      "Real-time PiCalib dashboard logging Plateau P5 (11.692 V, 238.0 mA, R_eff = 49.1 Ω, 171 logged) directly beside the GW Instek GPD-3303D bench PSU (12.1 V / 0.24 A) and 47 Ω / 5 W ceramic load resistor.",
    tag: "Plateau P5 · Live Capture",
    featured: true,
  },
  {
    id: "ina219-wiring",
    src: "/images/lab/ina219-1.webp",
    alt: "Overhead view of the INA219 breakout module, 47 ohm 5 watt ceramic load resistor, Raspberry Pi 5, cooling fan, and GW Instek bench DC power supply",
    width: 960,
    height: 1280,
    title: "Hardware Wiring & Breadboard Setup (I²C 0x40)",
    caption:
      "Overhead view of the physical test bench: INA219 (0.1 Ω R100 shunt) wired in high-side series with the 47 Ω / 5 W ceramic load on the breadboard, driven by the GW Instek bench PSU and read by Raspberry Pi 5.",
    tag: "Bench Wiring · I²C 0x40",
  },
  {
    id: "ina219-sweep",
    src: "/images/lab/ina219-3.webp",
    alt: "Real-time PiCalib dual-axis voltage and current sweep capture at 8.592 V and 103.0 mA with active Raspberry Pi 5 I2C bus monitor",
    width: 720,
    height: 1280,
    title: "Real-Time PiCalib Dual-Axis Telemetry Sweep",
    caption:
      "Operator capturing manual CAL_PT snapshots during multi-plateau sweep acquisition (8.592 V / 103.0 mA). Lower-left RP5 bus monitor confirms I²C 0x40 active alongside live dual-axis traces.",
    tag: "PiCalib · 1 Hz Stream",
  },
];

export const DS18B20_LAB_PHOTOS: CalibrationPhoto[] = [
  {
    id: "ds18b20-ice-bench",
    src: "/images/lab/ds18b20-1.webp",
    alt: "Top-down view of the DS18B20 1-Wire hardware calibration bench showing Raspberry Pi 5, breadboard with 4.7 kilohm pull-up resistor, waterproof stainless-steel probe, and 0.0 C ice-water bath",
    width: 1600,
    height: 1200,
    title: "1-Wire Hardware Bench & 0.0 °C Ice-Water Equilibrium Bath",
    caption:
      "Top-down view of the DS18B20 calibration bench showing the Raspberry Pi 5, breadboard with 4.7 kΩ pull-up resistor, waterproof stainless-steel probe (ROM 28-3ce10457ba3b), and crushed ice-water slurry bath.",
    tag: "Lower Fixed Point · 0.0 °C",
    featured: true,
  },
  {
    id: "ds18b20-boil-bath",
    src: "/images/lab/ds18b20-2.webp",
    alt: "Upper fixed-point boiling-water calibration with DS18B20 stainless-steel tip suspended mid-vessel while PiCalib records 99.31 C across 141 logged samples",
    width: 1600,
    height: 900,
    title: "Upper Fixed-Point Boiling-Water Bath (99.5–99.8 °C)",
    caption:
      "Stainless-steel probe tip suspended mid-vessel in boiling water (cable jacket clear of steam and walls) while the Raspberry Pi 5 workstation records live thermal equilibrium at 99.31 °C (141 logged).",
    tag: "Upper Fixed Point · 99.5 °C",
  },
  {
    id: "ds18b20-picalib",
    src: "/images/lab/ds18b20-3.webp",
    alt: "Real-time PiCalib thermal calibration dashboard capturing steady-state DS18B20 ice-bath equilibrium at 0.56 C with sigma 0.022 C across 130 logged samples",
    width: 1600,
    height: 939,
    title: "PiCalib Live Ice-Bath Equilibrium Dashboard",
    caption:
      "Real-time Raspberry Pi 5 thermal calibration dashboard capturing steady-state DS18B20 ice-bath equilibrium (0.56 °C raw, σ = 0.022 °C, 130 logged samples, 8 CAL_PT snapshots) on GPIO4.",
    tag: "PiCalib · σ = 0.022 °C",
  },
];

export const DHT11_LAB_PHOTOS: CalibrationPhoto[] = [
  {
    id: "dht11-complete-bench",
    src: "/images/lab/dht11-2.webp",
    alt: "Complete side-by-side dry-air calibration bench showing co-located DHT11 and calibrated DS18B20 probe alongside the Raspberry Pi 5 PiCalib workstation logging 290 samples",
    width: 1600,
    height: 1200,
    title: "Complete Co-Located Dry-Air Calibration Setup (290 Samples)",
    caption:
      "Side-by-side dry-air calibration bench with DHT11 (GPIO17) and calibrated DS18B20 reference probe (GPIO4) co-located in undisturbed air beside the workstation logging live paired telemetry (27.50 °C vs 27.9 °C, 39.0% RH).",
    tag: "Dry-Air Paired Run",
    featured: true,
  },
  {
    id: "dht11-topdown",
    src: "/images/lab/dht11-1.webp",
    alt: "Top-down view of the Raspberry Pi 5 thermal bench showing the DHT11 sensor on GPIO17 positioned side-by-side with the calibrated DS18B20 stainless-steel probe in dry air",
    width: 1600,
    height: 1200,
    title: "Side-by-Side Sensor Placement (DHT11 + DS18B20)",
    caption:
      "Top-down view verifying co-located placement of the non-waterproof DHT11 (GPIO17 / Pin 11) directly adjacent to the calibrated DS18B20 thermal reference tip in dry ambient air.",
    tag: "Co-Located · GPIO17",
  },
  {
    id: "dht11-picalib",
    src: "/images/lab/dht11-3.webp",
    alt: "Close-up of PiCalib thermal dashboard capturing steady-state ambient equilibrium between DS18B20 reference (27.50 C) and DHT11 (27.9 C, 39.0% RH, dew point 12.7 C, 287 logged)",
    width: 1600,
    height: 1200,
    title: "PiCalib Paired Steady-State Equilibrium Capture",
    caption:
      "Real-time PiCalib dashboard capturing steady-state ambient equilibrium between DS18B20 reference (27.50 °C) and DHT11 (27.9 °C, 39.0% RH, dew point 12.7 °C, σ = 0.017 °C, 287 logged samples).",
    tag: "38.7% RH · Dry-Safe",
  },
];
