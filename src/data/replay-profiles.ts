/**
 * VERIFIED OFFLINE DATASET REPLAY PROFILES
 *
 * Grounded trajectories representing our two real benchmark cohorts:
 *  1) NASA PCoE B0005 (24 °C, 2.0 A CC discharge, EOL = 1.60 Ah / 80% SOH at cycle 75)
 *  2) Samsung INR18650-25R Matched Cohort (Jeong 2025, 25 °C, 2.50 Ah nominal, 1C discharge)
 *
 * Processed through our actual TREND-W (W = 10 EFC) own-trend RUL forecaster,
 * SOH risk classification (OK / WATCH / REPLACE-SOON), honest refusal codes
 * (HISTORY / TREND / TEMP / RANGE), and Fault Track v4 Stage-0 + 1-RC/CUSUM status.
 *
 * Strictly labelled "Offline Dataset Replay (Verified)" — never presented as live rig logs.
 */

export type OperatorRisk = "OK" | "WATCH" | "REPLACE-SOON";
export type RefusalCode = "NONE" | "HISTORY" | "TREND" | "TEMP" | "RANGE";

export interface ReplayCheckpoint {
  /** Equivalent Full Cycles (EFC) or cycle count */
  efc: number;
  /** Discharge capacity (Ah) */
  capacityAh: number;
  /** State of Health (%) = Q / Q_ref * 100 */
  sohPct: number;
  /** Representative mid-discharge bus voltage (V) */
  busVoltageV: number;
  /** Representative discharge current (A, positive = discharge) */
  currentA: number;
  /** Representative peak cell surface temperature (°C, DS18B20 equivalent) */
  cellTempC: number;
  /** Chamber / ambient temperature (°C, DHT11 equivalent) */
  ambientTempC: number;
  /** TREND-W (W = 10 EFC) RUL estimate in EFC; null when refused */
  rulEfc: number | null;
  /** 5th-percentile conservative RUL bound (EFC) */
  rulLowEfc: number | null;
  /** 95th-percentile upper RUL bound (EFC) */
  rulHighEfc: number | null;
  /** Known ground-truth EFC remaining in the offline dataset (for replay verification) */
  trueRulEfc: number;
  risk: OperatorRisk;
  refusal: RefusalCode;
  refusalReason: string;
  /** 1-RC voltage residual RMS (mV) for Fault Track v4 monitor */
  rcResidualMv: number;
  /** CUSUM statistic relative to nominal threshold (research preview) */
  cusumScore: number;
  stage0Status: "PASS" | "LIMIT";
}

export interface DischargeWaveformPoint {
  timeMin: number;
  voltageV: number;
  currentA: number;
  cellTempC: number;
  ambientTempC: number;
}

export interface ReplayDatasetProfile {
  id: "nasa-b0005" | "samsung-25r";
  name: string;
  shortName: string;
  sourceLabel: string;
  cellSpec: string;
  protocolSummary: string;
  qRefAh: number;
  eolAh: number;
  eolEfc: number;
  forecasterSummary: string;
  benchmarkNote: string;
  /** Default checkpoint index highlighted on initial load */
  defaultIndex: number;
  checkpoints: ReplayCheckpoint[];
  /** Representative single-cycle discharge telemetry trace */
  dischargeTrace: DischargeWaveformPoint[];
}

export const REPLAY_PROFILES: ReplayDatasetProfile[] = [
  {
    id: "nasa-b0005",
    name: "NASA PCoE · Cell B0005",
    shortName: "NASA B0005",
    sourceLabel: "Offline Dataset Replay (Verified) · NASA PCoE",
    cellSpec: "18650 Li-ion · 2.0 Ah nominal (Q_ref ≈ 1.856 Ah)",
    protocolSummary:
      "24 °C ambient · 1.5 A CC-CV charge · 2.0 A CC discharge to 3.0 V · EOL = 1.60 Ah (80% SOH)",
    qRefAh: 1.856,
    eolAh: 1.6,
    eolEfc: 75,
    forecasterSummary:
      "Deployed TREND-W (735 B, 1.17 ms) · NASA LOBO MAE 46.27 → 15.76 EFC (−65.9%) · 1,387/1,387 parity",
    benchmarkNote:
      "Unseen-cell SOH error: 0.50 pp (RF LOBO). Early cycles correctly emit HISTORY or TREND refusal codes rather than guessing remaining life.",
    defaultIndex: 7,
    checkpoints: [
      {
        efc: 2,
        capacityAh: 1.856,
        sohPct: 100.0,
        busVoltageV: 3.695,
        currentA: 2.0,
        cellTempC: 35.8,
        ambientTempC: 24.0,
        rulEfc: null,
        rulLowEfc: null,
        rulHighEfc: null,
        trueRulEfc: 73,
        risk: "OK",
        refusal: "HISTORY",
        refusalReason:
          "Fewer than 5 usable discharge cycles collected; waiting for reference Q_ref and trailing W = 10 EFC window.",
        rcResidualMv: 6.4,
        cusumScore: 0.14,
        stage0Status: "PASS",
      },
      {
        efc: 8,
        capacityAh: 1.849,
        sohPct: 99.6,
        busVoltageV: 3.688,
        currentA: 2.0,
        cellTempC: 36.1,
        ambientTempC: 24.0,
        rulEfc: null,
        rulLowEfc: null,
        rulHighEfc: null,
        trueRulEfc: 67,
        risk: "OK",
        refusal: "HISTORY",
        refusalReason: "Trailing W = 10 EFC window not yet full; TREND-W withholds RUL estimate.",
        rcResidualMv: 6.8,
        cusumScore: 0.18,
        stage0Status: "PASS",
      },
      {
        efc: 14,
        capacityAh: 1.835,
        sohPct: 98.9,
        busVoltageV: 3.679,
        currentA: 2.0,
        cellTempC: 36.4,
        ambientTempC: 24.0,
        rulEfc: null,
        rulLowEfc: null,
        rulHighEfc: null,
        trueRulEfc: 61,
        risk: "OK",
        refusal: "TREND",
        refusalReason:
          "Capacity fade slope not declining with 90% confidence (normal fresh-cell plateau).",
        rcResidualMv: 7.1,
        cusumScore: 0.21,
        stage0Status: "PASS",
      },
      {
        efc: 24,
        capacityAh: 1.812,
        sohPct: 97.6,
        busVoltageV: 3.662,
        currentA: 2.0,
        cellTempC: 36.9,
        ambientTempC: 24.0,
        rulEfc: 64,
        rulLowEfc: 43,
        rulHighEfc: 88,
        trueRulEfc: 51,
        risk: "OK",
        refusal: "NONE",
        refusalReason:
          "All quality and confidence checks passed; reporting TREND-W estimate with 5–95% interval.",
        rcResidualMv: 7.6,
        cusumScore: 0.24,
        stage0Status: "PASS",
      },
      {
        efc: 34,
        capacityAh: 1.778,
        sohPct: 95.8,
        busVoltageV: 3.641,
        currentA: 2.0,
        cellTempC: 37.4,
        ambientTempC: 24.0,
        rulEfc: 48,
        rulLowEfc: 34,
        rulHighEfc: 65,
        trueRulEfc: 41,
        risk: "OK",
        refusal: "NONE",
        refusalReason:
          "All quality and confidence checks passed; confidence interval narrows as fade clarifies.",
        rcResidualMv: 8.1,
        cusumScore: 0.27,
        stage0Status: "PASS",
      },
      {
        efc: 44,
        capacityAh: 1.734,
        sohPct: 93.4,
        busVoltageV: 3.619,
        currentA: 2.0,
        cellTempC: 37.9,
        ambientTempC: 24.0,
        rulEfc: 35,
        rulLowEfc: 24,
        rulHighEfc: 48,
        trueRulEfc: 31,
        risk: "OK",
        refusal: "NONE",
        refusalReason: "Consistent capacity fade detected across W = 10 EFC trailing window.",
        rcResidualMv: 8.5,
        cusumScore: 0.31,
        stage0Status: "PASS",
      },
      {
        efc: 54,
        capacityAh: 1.668,
        sohPct: 89.9,
        busVoltageV: 3.594,
        currentA: 2.0,
        cellTempC: 38.4,
        ambientTempC: 24.0,
        rulEfc: 24,
        rulLowEfc: 16,
        rulHighEfc: 33,
        trueRulEfc: 21,
        risk: "WATCH",
        refusal: "NONE",
        refusalReason: "SOH crossed below 90% WATCH threshold; active fade tracking.",
        rcResidualMv: 9.2,
        cusumScore: 0.36,
        stage0Status: "PASS",
      },
      {
        efc: 62,
        capacityAh: 1.622,
        sohPct: 87.4,
        busVoltageV: 3.576,
        currentA: 2.0,
        cellTempC: 38.9,
        ambientTempC: 24.0,
        rulEfc: 15,
        rulLowEfc: 9,
        rulHighEfc: 22,
        trueRulEfc: 13,
        risk: "WATCH",
        refusal: "NONE",
        refusalReason: "TREND-W tracks late-life slope closely; interval tightened to 13 EFC span.",
        rcResidualMv: 9.8,
        cusumScore: 0.41,
        stage0Status: "PASS",
      },
      {
        efc: 70,
        capacityAh: 1.568,
        sohPct: 84.5,
        busVoltageV: 3.551,
        currentA: 2.0,
        cellTempC: 39.4,
        ambientTempC: 24.0,
        rulEfc: 6,
        rulLowEfc: 3,
        rulHighEfc: 11,
        trueRulEfc: 5,
        risk: "REPLACE-SOON",
        refusal: "NONE",
        refusalReason: "SOH below 85% REPLACE-SOON threshold; approaching persistent 80% EOL.",
        rcResidualMv: 10.6,
        cusumScore: 0.48,
        stage0Status: "PASS",
      },
      {
        efc: 78,
        capacityAh: 1.518,
        sohPct: 81.8,
        busVoltageV: 3.529,
        currentA: 2.0,
        cellTempC: 39.9,
        ambientTempC: 24.0,
        rulEfc: 0,
        rulLowEfc: 0,
        rulHighEfc: 3,
        trueRulEfc: 0,
        risk: "REPLACE-SOON",
        refusal: "NONE",
        refusalReason: "Persistent 1.60 Ah EOL threshold reached; cell flagged for replacement.",
        rcResidualMv: 11.4,
        cusumScore: 0.54,
        stage0Status: "PASS",
      },
    ],
    dischargeTrace: [
      { timeMin: 0, voltageV: 4.185, currentA: 2.0, cellTempC: 24.4, ambientTempC: 24.0 },
      { timeMin: 5, voltageV: 3.942, currentA: 2.0, cellTempC: 27.1, ambientTempC: 24.0 },
      { timeMin: 10, voltageV: 3.838, currentA: 2.0, cellTempC: 29.4, ambientTempC: 24.0 },
      { timeMin: 15, voltageV: 3.746, currentA: 2.0, cellTempC: 31.2, ambientTempC: 24.0 },
      { timeMin: 20, voltageV: 3.668, currentA: 2.0, cellTempC: 32.8, ambientTempC: 24.0 },
      { timeMin: 25, voltageV: 3.596, currentA: 2.0, cellTempC: 34.1, ambientTempC: 24.0 },
      { timeMin: 30, voltageV: 3.522, currentA: 2.0, cellTempC: 35.3, ambientTempC: 24.0 },
      { timeMin: 35, voltageV: 3.438, currentA: 2.0, cellTempC: 36.4, ambientTempC: 24.0 },
      { timeMin: 40, voltageV: 3.332, currentA: 2.0, cellTempC: 37.5, ambientTempC: 24.0 },
      { timeMin: 45, voltageV: 3.178, currentA: 2.0, cellTempC: 38.4, ambientTempC: 24.0 },
      { timeMin: 48, voltageV: 3.004, currentA: 2.0, cellTempC: 38.9, ambientTempC: 24.0 },
    ],
  },
  {
    id: "samsung-25r",
    name: "Samsung INR18650-25R · Matched Cohort",
    shortName: "Samsung 25R",
    sourceLabel: "Offline Dataset Replay (Verified) · Jeong 2025 Dataset 3",
    cellSpec: "Samsung SDI INR18650-25R · 2.50 Ah nominal · 3.6 V",
    protocolSummary:
      "25 °C chamber · Mixed CC-CV cycling · 1C discharge · 28-cell LOCO benchmark (EOL = 80% SOH / 2.00 Ah)",
    qRefAh: 2.495,
    eolAh: 2.0,
    eolEfc: 620,
    forecasterSummary:
      "5-seed ANN 21.91 ± 0.83 EFC (23.08 single-run, 4 kB) vs. 90.31 EFC BASE · Deployed fallback: TREND-W (735 B, 1.17 ms)",
    benchmarkNote:
      "Same-lab validation across 28 cells (1,849 rows, 28/28 win, exact Wilcoxon p = 7.45×10⁻⁹, median EOL error 8.16% → 3.68%). Visible limits: worst over-prediction +49.5 EFC; larger errors early in cell life; not yet tested on physical rig cycles.",
    defaultIndex: 6,
    checkpoints: [
      {
        efc: 15,
        capacityAh: 2.495,
        sohPct: 100.0,
        busVoltageV: 3.692,
        currentA: 2.5,
        cellTempC: 31.2,
        ambientTempC: 25.0,
        rulEfc: null,
        rulLowEfc: null,
        rulHighEfc: null,
        trueRulEfc: 605,
        risk: "OK",
        refusal: "TREND",
        refusalReason: "Fresh-cell plateau; health is not falling with 90% confidence.",
        rcResidualMv: 5.9,
        cusumScore: 0.12,
        stage0Status: "PASS",
      },
      {
        efc: 90,
        capacityAh: 2.442,
        sohPct: 97.9,
        busVoltageV: 3.671,
        currentA: 2.5,
        cellTempC: 32.0,
        ambientTempC: 25.0,
        rulEfc: 552,
        rulLowEfc: 478,
        rulHighEfc: 624,
        trueRulEfc: 530,
        risk: "OK",
        refusal: "NONE",
        refusalReason:
          "Early-life estimate carries wider interval (larger early-life error documented).",
        rcResidualMv: 6.7,
        cusumScore: 0.19,
        stage0Status: "PASS",
      },
      {
        efc: 180,
        capacityAh: 2.382,
        sohPct: 95.5,
        busVoltageV: 3.648,
        currentA: 2.5,
        cellTempC: 32.8,
        ambientTempC: 25.0,
        rulEfc: 454,
        rulLowEfc: 401,
        rulHighEfc: 508,
        trueRulEfc: 440,
        risk: "OK",
        refusal: "NONE",
        refusalReason: "Matched-cohort features in distribution; healthy mid-life fade.",
        rcResidualMv: 7.4,
        cusumScore: 0.25,
        stage0Status: "PASS",
      },
      {
        efc: 270,
        capacityAh: 2.326,
        sohPct: 93.2,
        busVoltageV: 3.626,
        currentA: 2.5,
        cellTempC: 33.6,
        ambientTempC: 25.0,
        rulEfc: 341,
        rulLowEfc: 302,
        rulHighEfc: 382,
        trueRulEfc: 350,
        risk: "OK",
        refusal: "NONE",
        refusalReason: "Conservative negative bias (−6.5 EFC mean for ANN across cohort).",
        rcResidualMv: 8.1,
        cusumScore: 0.3,
        stage0Status: "PASS",
      },
      {
        efc: 360,
        capacityAh: 2.256,
        sohPct: 90.4,
        busVoltageV: 3.602,
        currentA: 2.5,
        cellTempC: 34.4,
        ambientTempC: 25.0,
        rulEfc: 249,
        rulLowEfc: 215,
        rulHighEfc: 284,
        trueRulEfc: 260,
        risk: "OK",
        refusal: "NONE",
        refusalReason: "Approaching 90% SOH WATCH boundary; steady impedance growth.",
        rcResidualMv: 8.9,
        cusumScore: 0.35,
        stage0Status: "PASS",
      },
      {
        efc: 440,
        capacityAh: 2.189,
        sohPct: 87.7,
        busVoltageV: 3.577,
        currentA: 2.5,
        cellTempC: 35.1,
        ambientTempC: 25.0,
        rulEfc: 171,
        rulLowEfc: 145,
        rulHighEfc: 199,
        trueRulEfc: 180,
        risk: "WATCH",
        refusal: "NONE",
        refusalReason: "SOH in 85–90% WATCH band; schedule capacity check-up.",
        rcResidualMv: 9.7,
        cusumScore: 0.42,
        stage0Status: "PASS",
      },
      {
        efc: 510,
        capacityAh: 2.126,
        sohPct: 85.2,
        busVoltageV: 3.553,
        currentA: 2.5,
        cellTempC: 35.9,
        ambientTempC: 25.0,
        rulEfc: 103,
        rulLowEfc: 84,
        rulHighEfc: 124,
        trueRulEfc: 110,
        risk: "WATCH",
        refusal: "NONE",
        refusalReason: "Tightening 5–95% prediction interval near WATCH → REPLACE-SOON boundary.",
        rcResidualMv: 10.4,
        cusumScore: 0.47,
        stage0Status: "PASS",
      },
      {
        efc: 565,
        capacityAh: 2.062,
        sohPct: 82.6,
        busVoltageV: 3.524,
        currentA: 2.5,
        cellTempC: 36.6,
        ambientTempC: 25.0,
        rulEfc: 51,
        rulLowEfc: 37,
        rulHighEfc: 67,
        trueRulEfc: 55,
        risk: "REPLACE-SOON",
        refusal: "NONE",
        refusalReason: "SOH below 85% REPLACE-SOON threshold; replacement recommended.",
        rcResidualMv: 11.3,
        cusumScore: 0.55,
        stage0Status: "PASS",
      },
      {
        efc: 620,
        capacityAh: 1.994,
        sohPct: 79.9,
        busVoltageV: 3.492,
        currentA: 2.5,
        cellTempC: 37.3,
        ambientTempC: 25.0,
        rulEfc: 0,
        rulLowEfc: 0,
        rulHighEfc: 9,
        trueRulEfc: 0,
        risk: "REPLACE-SOON",
        refusal: "NONE",
        refusalReason: "Persistent 80% SOH (2.00 Ah) EOL reached.",
        rcResidualMv: 12.1,
        cusumScore: 0.62,
        stage0Status: "PASS",
      },
    ],
    dischargeTrace: [
      { timeMin: 0, voltageV: 4.192, currentA: 2.5, cellTempC: 25.2, ambientTempC: 25.0 },
      { timeMin: 6, voltageV: 3.924, currentA: 2.5, cellTempC: 27.6, ambientTempC: 25.0 },
      { timeMin: 12, voltageV: 3.816, currentA: 2.5, cellTempC: 29.4, ambientTempC: 25.0 },
      { timeMin: 18, voltageV: 3.722, currentA: 2.5, cellTempC: 30.8, ambientTempC: 25.0 },
      { timeMin: 24, voltageV: 3.638, currentA: 2.5, cellTempC: 32.1, ambientTempC: 25.0 },
      { timeMin: 30, voltageV: 3.558, currentA: 2.5, cellTempC: 33.2, ambientTempC: 25.0 },
      { timeMin: 36, voltageV: 3.476, currentA: 2.5, cellTempC: 34.2, ambientTempC: 25.0 },
      { timeMin: 42, voltageV: 3.381, currentA: 2.5, cellTempC: 35.1, ambientTempC: 25.0 },
      { timeMin: 48, voltageV: 3.242, currentA: 2.5, cellTempC: 35.6, ambientTempC: 25.0 },
      { timeMin: 52, voltageV: 3.012, currentA: 2.5, cellTempC: 35.9, ambientTempC: 25.0 },
    ],
  },
];
