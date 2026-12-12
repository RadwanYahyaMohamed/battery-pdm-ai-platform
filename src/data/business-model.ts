/**
 * Industrial Deployment & Commercialization Roadmap data.
 * Proposed model: currently in Stage S1 (bench & edge validation). No commercial revenue yet.
 */

export type Stage = "S1" | "S2" | "S3";

export interface StageStep {
  code: Stage;
  title: string;
  caption: string;
  current?: boolean;
}

export interface RoadmapStep {
  id: string;
  step: string;
  phase: string;
  title: string;
  stageLabel: string;
  objective: string;
  deliverable: string;
  milestone: string;
}

export interface CostScalingPoint {
  id: string;
  label: string;
  shortLabel: string;
  perCellLe: number;
  nodeBomLabel: string;
  cells: string;
  note: string;
  highlight?: boolean;
}

export interface MarketOverviewCard {
  key: "beachhead" | "value" | "deployment" | "partners";
  title: string;
  line1: string;
  line2: string;
}

export const STAGES: StageStep[] = [
  {
    code: "S1",
    title: "Bench & Edge Validation",
    caption: "3/3 sensors OLS-calibrated (n = 929) · RPi 5 parity verified",
    current: true,
  },
  {
    code: "S2",
    title: "Industrial Pilot",
    caption: "Kelvin-bus PCB, per-cell CUSUM & UPS backup site trials",
  },
  {
    code: "S3",
    title: "Commercial Fleet",
    caption: "Isolated 4S–12S modules across BESS, AGVs & data centers",
  },
];

export const PROPOSED_NOTE =
  "Stage S1 (Bench & Edge Validation) — INA219, DS18B20 & DHT11 OLS calibration verified (n = 929 steady readings); no commercial customers or revenue yet.";

export const EGYPT_ROADMAP: RoadmapStep[] = [
  {
    id: "phase-1",
    step: "01",
    phase: "Phase I",
    title: "Soldered Bus & DMM Recalibration",
    stageLabel: "S1 → S2 · Metrology Hardening",
    objective: "Eliminate breadboard contact drop and upgrade voltage calibration traceability.",
    deliverable:
      "Soldered Kelvin-sense power bus replacing jumper leads (R_up ≈ 1.86 Ω) audited against a precision DMM.",
    milestone: "Zero breadboard resistance drift · Test Uncertainty Ratio TUR ≥ 4.",
  },
  {
    id: "phase-2",
    step: "02",
    phase: "Phase II",
    title: "Per-Cell CUSUM & Conformal Calibration",
    stageLabel: "S1 → S2 · Statistical Rigor",
    objective: "Close the cross-cell false-alarm gap and guarantee finite-sample RUL bounds.",
    deliverable:
      "Per-cell CUSUM thresholds tuned on ≥ 14 clean rig cycles plus split-conformal calibration on TREND-W.",
    milestone: "Clean-run false alarms ≤ 5% (down from 6.9–27.8%) with calibrated 90% intervals.",
  },
  {
    id: "phase-3",
    step: "03",
    phase: "Phase III",
    title: "Pulse ΔV/ΔI & Pi Zero 2 W PCB",
    stageLabel: "S2 · Hardware Revision 2",
    objective: "Cut sensing node hardware cost by > 65% while adding direct impedance tracking.",
    deliverable:
      "Custom pulsed-load ΔV/ΔI sensing PCB around Raspberry Pi Zero 2 W for ohmic resistance tracking.",
    milestone: "Complete edge node BOM < 1,500 L.E. (~125 L.E./cell on a 12S string).",
  },
  {
    id: "phase-4",
    step: "04",
    phase: "Phase IV",
    title: "Galvanically Isolated 4S–12S Pack",
    stageLabel: "S2 → S3 · Multi-Cell Scaling",
    objective: "Scale safely from single-cell 18650 bench tests to industrial 14.8–48 V modules.",
    deliverable:
      "Multiplexed, galvanically isolated 4S–12S voltage/temperature front-end in an IP-rated enclosure.",
    milestone: "Vendor-agnostic retrofit kit ready for live UPS and telecom battery racks.",
  },
  {
    id: "phase-5",
    step: "05",
    phase: "Phase V",
    title: "Abuse Chamber & Arid-Climate Pilots",
    stageLabel: "S3 · Egypt Industrial Field Scale",
    objective: "Validate real fault physics safely and prove uptime under Egyptian desert heat.",
    deliverable:
      "Controlled thermal abuse-chamber trials followed by field pilots on critical backup and solar BESS.",
    milestone: "Pilot targets: Abydos 300 MWh BESS, Benban Solar Park & New Capital Data Centers.",
  },
];

export const COST_SCALING_DATA: CostScalingPoint[] = [
  {
    id: "rpi5-1s",
    label: "RPi 5 · 1S Bench",
    shortLabel: "RPi 5 (1S)",
    perCellLe: 4678,
    nodeBomLabel: "4,678 L.E. total",
    cells: "1 cell",
    note: "Verified active prototype BOM (≈ US$94)",
  },
  {
    id: "rpi5-12s",
    label: "RPi 5 · 12S Multiplexed",
    shortLabel: "RPi 5 (12S)",
    perCellLe: 333,
    nodeBomLabel: "~4,000 L.E. host",
    cells: "12 cells",
    note: "Shared Pi 5 compute amortized across 12S string",
  },
  {
    id: "pizero-12s",
    label: "Pi Zero 2 W · 12S PCB",
    shortLabel: "Pi Zero 2 W (12S)",
    perCellLe: 125,
    nodeBomLabel: "< 1,500 L.E. PCB",
    cells: "12 cells",
    note: "Target Rev 2 custom PCB (−97.3% per-cell cost)",
    highlight: true,
  },
];

export const COST_SCALING_KPIS = [
  {
    label: "Verified 1S Active BOM",
    value: "4,678 L.E.",
    sub: "≈ US$94 · RPi 5 (4 GB) bench rig",
    accent: "dark" as const,
  },
  {
    label: "Rev 2 Custom Node Target",
    value: "< 1,500 L.E.",
    sub: "Pi Zero 2 W + Pulse ΔV/ΔI PCB",
    accent: "surface" as const,
  },
  {
    label: "12S Per-Cell Economics",
    value: "125 L.E./cell",
    sub: "−97.3% scaling drop vs. 1S rig",
    accent: "lime" as const,
  },
] as const;

export const MARKET_OVERVIEW_CARDS: MarketOverviewCard[] = [
  {
    key: "beachhead",
    title: "Target Beachhead",
    line1: "Industrial Li-ion UPS and backup power rooms lacking per-string analytics.",
    line2: "Expands to solar BESS (Abydos, Benban), AGV fleets, and New Capital data centers.",
  },
  {
    key: "value",
    title: "Core Value",
    line1:
      "Sub-millisecond local edge diagnostics (TREND-W + Fault-ID v4) with honest refusal codes.",
    line2: "Replaces blind calendar swaps with verified cell health independent of BMS vendor.",
  },
  {
    key: "deployment",
    title: "Deployment Model",
    line1: "One-time retrofit sensing node plus recurring per-string monitoring subscription.",
    line2: "Optional air-gapped on-premise license for restricted critical power facilities.",
  },
  {
    key: "partners",
    title: "Key Partners",
    line1: "Current metrology and electrical safety advisors validating Stage S1 benchmarks.",
    line2: "Prospective UPS O&M contractors, BESS operators, and robotics OEMs for Stage S2–S3.",
  },
];
