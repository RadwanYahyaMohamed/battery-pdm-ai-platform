/**
 * VERIFIED ENGINEERING PLATFORM CONTENT
 * Industrial Battery Predictive Maintenance & Edge AI Engineering Platform.
 * Every metric reflects verified offline benchmarks, physical lab calibration,
 * or explicitly labelled pending milestones as of November 2026.
 */

export type Status =
  "completed" | "in-progress" | "planned" | "partially-evidenced" | "planned-verify" | "pending";

export const PROJECT = {
  brand: "Battery PdM",
  tagline: "Industrial Battery Predictive Maintenance & Edge AI Platform",
  title:
    "Industrial Battery Predictive Maintenance Using Calibrated Edge Sensing, Physics-Informed Fault Diagnosis, and RUL Prognostics",
  subtitle:
    "Local Edge AI diagnostics and Remaining Useful Life (RUL) prognostics for industrial lithium-ion batteries using low-cost calibrated sensing on Raspberry Pi 5.",
  keywords: [
    "Industrial Lithium-Ion Batteries",
    "Predictive Maintenance",
    "Edge AI",
    "Fault Diagnosis",
    "Remaining Useful Life (RUL)",
    "State of Health (SOH)",
    "Raspberry Pi 5",
    "Calibrated Sensing",
  ],
} as const;

export interface HeroKpi {
  value: string;
  label: string;
  sublabel: string;
  href: string;
  accent?: "lime" | "default";
}

export const HERO_KPIS: HeroKpi[] = [
  {
    value: "0.50 pp",
    label: "Unseen-Cell SOH Error",
    sublabel: "NASA LOBO, Random Forest",
    href: "/models",
    accent: "lime",
  },
  {
    value: "23.1 EFC",
    label: "Matched 25R RUL MAE",
    sublabel: "ANN vs. 90.3 EFC Baseline (p = 3.8e-6)",
    href: "/models",
  },
  {
    value: "R² = 0.99995",
    label: "Verified INA219 Calibration",
    sublabel: "235 Lab Samples · 5 Load Plateaus",
    href: "/calibration",
  },
  {
    value: "≤ 1.14e-12",
    label: "MATLAB-to-NumPy Parity",
    sublabel: "Exact Edge Numerical Equivalence",
    href: "/models",
  },
];

export type WorkflowStageId = "station" | "sensing" | "edge" | "cloud";

export interface WorkflowStage {
  id: WorkflowStageId;
  step: string;
  shortTitle: string;
  title: string;
  summary: string;
  status: Status;
  statusLabel: string;
  specs: { label: string; value: string }[];
  details: string[];
  safetyOrNote: string;
  href: string;
  hrefLabel: string;
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: "station",
    step: "01",
    shortTitle: "Test Station",
    title: "Test Station & Hardware Interlock",
    summary:
      "Single 18650 cell fixture with independent hardware interlock, fusing, and resistive load switching.",
    status: "in-progress",
    statusLabel: "Hardware Assembled · Cycling Pending",
    specs: [
      {
        label: "Target / Current Cell",
        value: "Samsung INR18650-25R (2.5 Ah) · EVE ICR18650/26V mounted",
      },
      { label: "Charging Module", value: "TP4056 1.0 A CC-CV (0.4C slow charge)" },
      { label: "Discharge Loads", value: "~1.8 Ω ageing load / 10 Ω health-check resistor" },
      { label: "Hardware Protection", value: "4 A fuse + Relay & IRFZ44N MOSFET series interlock" },
    ],
    details: [
      "Independent hardware interlock: the LOW-trigger relay remains OFF on Raspberry Pi boot so no unintended load current can flow during startup.",
      "AI software monitors and logs operating states, but never replaces hardware fusing, cell protection, or physical thermal cut-offs.",
      "High-current discharge loop uses power resistors; capacity is measured via coulomb counting rather than assuming constant current.",
    ],
    safetyOrNote:
      "Safety invariant: no out-of-specification charging (e.g. 3C), short-circuit abuse, or thermal runaway tests are performed on the test cell.",
    href: "/dashboard",
    hrefLabel: "Open Telemetry Dashboard",
  },
  {
    id: "sensing",
    step: "02",
    shortTitle: "Calibrated Sensing",
    title: "Calibrated Sensing Layer",
    summary:
      "Three low-cost digital sensors capturing voltage, bidirectional current, cell surface temperature, and ambient context.",
    status: "partially-evidenced",
    statusLabel: "INA219 Verified · Thermal In Progress",
    specs: [
      {
        label: "INA219 (I²C 0x40)",
        value: "High-side bus V & bidirectional I via 0.1 Ω R100 shunt (SDA=GPIO2, SCL=GPIO3)",
      },
      {
        label: "DS18B20 (1-Wire)",
        value: "Cell surface temp probe on GPIO4 (ROM 28-3ce10457ba3b, 4.7 kΩ pull-up)",
      },
      { label: "DHT11 (Digital)", value: "Ambient room temperature on GPIO17 (humidity unused)" },
      {
        label: "INA219 Lab Fit",
        value: "V R² = 0.99995 (MAE 28.6 mV) · I R² = 0.99958 (MAE 1.42 mA)",
      },
    ],
    details: [
      "INA219 completed 235-sample laboratory calibration across 5 steady-state plateaus (22 Nov 2026) with Ohm's-law audit R_eff = 49.04 ± 0.32 Ω.",
      "DS18B20 bus enumeration is verified on GPIO4; 0.0 °C ice-water bath and reference-thermometer calibration are scheduled next.",
      "DHT11 offset verification follows DS18B20 calibration using dry-air comparison so the non-waterproof sensor is never immersed.",
    ],
    safetyOrNote:
      "Calibration corrections run inline on the Pi before feature extraction so raw wiring drops never corrupt health or fault features.",
    href: "/calibration",
    hrefLabel: "Inspect Calibration Lab",
  },
  {
    id: "edge",
    step: "03",
    shortTitle: "Pi 5 Edge AI",
    title: "Raspberry Pi 5 Edge AI Engine",
    summary:
      "Real-time calibration, software safety guards, and two strictly isolated inference tracks in NumPy.",
    status: "partially-evidenced",
    statusLabel: "Parity Verified (≤ 1.14e-12) · Pi Timing Pending",
    specs: [
      { label: "Compute Node", value: "Raspberry Pi 5 (4 GB) · Python / NumPy inference" },
      { label: "Software Safety Stops", value: "V < 3.0 V · T ≥ 55 °C · |I| > 2.6 A" },
      {
        label: "Track 1 (Faults)",
        value: "Stage-0 rules + 1-RC/thermal physics residuals + CUSUM + RF/SVM/ANN",
      },
      {
        label: "Track 2 (SOH / RUL)",
        value: "Relative voltage-timing SOH + TREND-W (W = 10 EFC) + refusal codes",
      },
    ],
    details: [
      "Track 1 and Track 2 never share labels, training splits, or evaluation metrics, preventing cross-task leakage.",
      "Track 2 enforces honest refusal codes (HISTORY, TREND, TEMP, RANGE) whenever a cell lacks sufficient degradation history or falls outside training bounds.",
      "MATLAB-to-NumPy edge port matches desktop reference outputs within ≤ 1.14e-12; on-device Pi 5 latency and RAM profiling are next.",
    ],
    safetyOrNote:
      "Deployed edge RUL remains TREND-W (own-trend forecaster) because cross-lab ML failed to generalize across unseen lab protocols.",
    href: "/models",
    hrefLabel: "Review Model Benchmarks",
  },
  {
    id: "cloud",
    step: "04",
    shortTitle: "Appwrite IoT",
    title: "Appwrite Cloud & IoT Platform",
    summary:
      "Time-series persistence, real-time operator risk alerts, and immutable sensor calibration audit records.",
    status: "completed",
    statusLabel: "Live Backend · Awaiting Rig Ingestion",
    specs: [
      { label: "Database", value: "Appwrite TablesDB (battery_pdm · 5 separated tables)" },
      { label: "Risk Alerts", value: "OK (SOH ≥ 90%) · WATCH (85–90%) · REPLACE-SOON (< 85%)" },
      {
        label: "Telemetry Stream",
        value: "Appwrite Realtime WebSocket subscription on sensor_readings",
      },
      {
        label: "Access Control",
        value: "Public read-only browser client; scoped server key on Pi only",
      },
    ],
    details: [
      "Fault predictions (fault_predictions) and RUL estimates (rul_estimates) persist in completely separate Appwrite tables.",
      "Dashboard cleanly separates Verified Offline Dataset Replay from Live Edge Station (Pi 5) ingestion standby.",
      "Calibration audit logs (calibration_records) and device heartbeat state (devices) remain traceable per hardware unit.",
    ],
    safetyOrNote:
      "No secrets or write API keys exist in the browser bundle; write access stays isolated to the edge device uploader.",
    href: "/settings",
    hrefLabel: "Check Appwrite Health",
  },
];

export interface ReadinessItem {
  area: string;
  tier: "verified" | "in-progress" | "next";
  tierLabel: string;
  summary: string;
  metric?: string;
}

export const SYSTEM_READINESS: ReadinessItem[] = [
  {
    area: "INA219 Laboratory Calibration",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "235 samples across 5 load plateaus on 47 Ω / 5 W reference load; Ohm's law audit R_eff = 49.04 ± 0.32 Ω.",
    metric: "V R² = 0.99995 · I R² = 0.99958",
  },
  {
    area: "MATLAB-to-NumPy Edge Parity",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "Exact numerical port of SOH, RUL TREND-W, and Fault Track v4 inference pipelines to lightweight Python/NumPy.",
    metric: "Max diff ≤ 1.14e-12",
  },
  {
    area: "Offline SOH & RUL Benchmarks",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "NASA LOBO SOH transfer (0.50 pp RF), cross-lab failure analysis, deployed TREND-W, and 28-cell Samsung 25R LOCO proof.",
    metric: "23.1 EFC vs 90.3 EFC baseline",
  },
  {
    area: "Fault Diagnosis Progression (v1 → v4)",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "4 pre-registered rounds across 24,988 held-out twins (25R, NCR18650B, 30Q) plus E-CUI emulated short study.",
    metric: "0.851–0.993 isolation BA",
  },
  {
    area: "DS18B20 Ice-Bath & Water-Bath Calibration",
    tier: "in-progress",
    tierLabel: "In Progress",
    summary:
      "GPIO4 1-Wire probe (ROM 28-3ce10457ba3b) verified; 0.0 °C slush + reference thermometer sweep scheduled.",
    metric: "Hardware active · lab run queued",
  },
  {
    area: "DHT11 Dry-Air Offset Calibration",
    tier: "in-progress",
    tierLabel: "In Progress",
    summary:
      "Queued immediately after DS18B20 completion so the calibrated waterproof probe provides a safe dry-air reference.",
    metric: "GPIO17 · after DS18B20",
  },
  {
    area: "Samsung 25R Rig Cycling (≥ 14 Clean Runs)",
    tier: "next",
    tierLabel: "Next Milestone",
    summary:
      "Acquire real baseline cycles on Samsung INR18650-25R cells and stream telemetry into Appwrite sensor_readings.",
    metric: "Target ≥ 14 clean runs",
  },
  {
    area: "On-Cell CUSUM Threshold Calibration",
    tier: "next",
    tierLabel: "Next Milestone",
    summary:
      "Calibrate per-cell 1-RC & thermal residual CUSUM thresholds on rig data to reduce cross-cell false alarms below 5%.",
    metric: "Target FA ≤ 5%",
  },
  {
    area: "Raspberry Pi 5 Runtime & Memory Benchmarks",
    tier: "next",
    tierLabel: "Next Milestone",
    summary:
      "Profile real end-to-end execution latency, throughput, and RSS memory footprint directly on Raspberry Pi 5 hardware.",
    metric: "Target ≤ 2.0 s per window",
  },
];

export interface IndustrialGalleryItem {
  key: string;
  category: string;
  title: string;
  description: string;
  imageKey: "appBackupPower" | "appAgv" | "raspberryPi" | "labBench";
  highlights: string[];
}

export const INDUSTRIAL_GALLERY: IndustrialGalleryItem[] = [
  {
    key: "ups",
    category: "Critical Power",
    title: "Industrial UPS & Data-Center Battery Rooms",
    description:
      "Continuous string-level health tracking and early residual anomaly detection to prevent silent backup failure during grid transfer.",
    imageKey: "appBackupPower",
    highlights: ["Condition-based replacement", "Early sensor & thermal alerts"],
  },
  {
    key: "agv",
    category: "Autonomous Fleet",
    title: "Warehouse AGVs & Mobile Robotics",
    description:
      "On-vehicle edge inference flags rapid fade or abnormal electrical signatures without requiring constant cloud connectivity.",
    imageKey: "appAgv",
    highlights: ["Local Pi 5 inference", "Honest refusal states"],
  },
  {
    key: "pi5",
    category: "Edge Compute",
    title: "Raspberry Pi 5 Edge Compute Node",
    description:
      "Lightweight NumPy inference (4 kB ANN / 87 kB SVR / 3.6 MB RF) paired with calibrated I²C and 1-Wire telemetry acquisition.",
    imageKey: "raspberryPi",
    highlights: ["≤ 1.14e-12 MATLAB parity", "Offline-first reliability"],
  },
  {
    key: "rig",
    category: "Validation Bench",
    title: "Single-Cell 18650 Test Station",
    description:
      "Controlled charge/discharge bench with TP4056 CC-CV charging, resistive loads, 4 A fuse, and relay + IRFZ44N hardware interlock.",
    imageKey: "labBench",
    highlights: ["INA219 · DS18B20 · DHT11", "Hardware safety interlock"],
  },
];

export interface Reference {
  n: number;
  category: "Dataset" | "Literature" | "Datasheet";
  text: string;
  url?: string;
}

export const REFERENCES: Reference[] = [
  {
    n: 1,
    category: "Dataset",
    text: "B. Saha and K. Goebel, “Battery Data Set,” NASA Prognostics Data Repository, NASA Ames Research Center, 2007.",
    url: "https://data.nasa.gov/dataset/li-ion-battery-aging-datasets",
  },
  {
    n: 2,
    category: "Dataset",
    text: "Y. J. Jeong, “A unified deep learning framework for high-performance RUL prediction (Dataset 3: 28 Samsung SDI INR18650-25R cells),” Mendeley Data, V1, 2025. DOI: 10.17632/npjy7vdgky.1.",
    url: "https://doi.org/10.17632/npjy7vdgky.1",
  },
  {
    n: 3,
    category: "Dataset",
    text: "F. Wang et al., “Physics-informed neural network for lithium-ion battery degradation stable modeling and prognosis (XJTU dataset),” Nature Communications, vol. 15, Art. 4332, 2024.",
    url: "https://zenodo.org/records/10963339",
  },
  {
    n: 4,
    category: "Dataset",
    text: "J. Zhu et al., “Data-driven capacity estimation of commercial lithium-ion batteries from voltage relaxation (Tongji / KIT dataset),” Nature Communications, vol. 13, Art. 2261, 2022.",
    url: "https://zenodo.org/records/6405084",
  },
  {
    n: 5,
    category: "Dataset",
    text: "W. Li et al., “One-shot battery degradation trajectory prediction with deep learning (RWTH ISEA 48-cell NMC dataset),” Journal of Power Sources, 2021.",
    url: "https://publications.rwth-aachen.de/record/818642",
  },
  {
    n: 6,
    category: "Dataset",
    text: "Y. Cui et al., “Emulated internal short circuit dataset (70 NCM cells with 10–1000 Ω external parallel resistors),” Patterns, 2023. DOI: 10.1016/j.patter.2023.100732.",
    url: "https://zenodo.org/record/7703318",
  },
  {
    n: 7,
    category: "Literature",
    text: "A. Devie, G. Baure, and M. Dubarry, “Intrinsic variability in the degradation of a batch of commercial 18650 lithium-ion cells,” Energies, vol. 11, no. 5, Art. 1031, 2018.",
    url: "https://doi.org/10.3390/en11051031",
  },
  {
    n: 8,
    category: "Literature",
    text: "J. Kong et al., “Review on lithium-ion battery PHM from the perspective of key PHM steps,” Chinese Journal of Mechanical Engineering, vol. 37, Art. 71, 2024.",
    url: "https://doi.org/10.1186/s10033-024-01055-z",
  },
  {
    n: 9,
    category: "Datasheet",
    text: "Texas Instruments, “INA219 Zerø-Drift, Bidirectional Current/Power Monitor With I²C Interface,” Datasheet SBOS448G, Rev. G, 2015.",
    url: "https://www.ti.com/lit/ds/symlink/ina219.pdf",
  },
  {
    n: 10,
    category: "Datasheet",
    text: "Analog Devices / Maxim Integrated, “DS18B20 Programmable Resolution 1-Wire Digital Thermometer,” Datasheet, 2019.",
    url: "https://www.analog.com/media/en/technical-documentation/data-sheets/ds18b20.pdf",
  },
  {
    n: 11,
    category: "Datasheet",
    text: "Samsung SDI, “Specification of Product: INR18650-25R (2500 mAh, 3.6 V nominal, 4.0 A max charge, 20 A max continuous discharge),” Datasheet.",
  },
];
