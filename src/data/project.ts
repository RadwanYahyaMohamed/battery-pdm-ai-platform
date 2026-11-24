/**
 * VERIFIED ENGINEERING PLATFORM CONTENT
 * Industrial Battery Predictive Maintenance & Edge AI Engineering Platform.
 * Every metric reflects verified offline benchmarks, complete 3-sensor physical lab calibration,
 * or explicitly labelled pending milestones as of November 2026.
 */

import type { ImageKey } from "@/lib/images";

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
    sublabel: "NASA LOBO · Random Forest",
    href: "/models",
    accent: "lime",
  },
  {
    value: "23.1 EFC",
    label: "Matched 25R RUL MAE",
    sublabel: "ANN vs. 90.3 EFC Baseline (p = 3.8×10⁻⁶)",
    href: "/models",
  },
  {
    value: "3 / 3 Sensors",
    label: "100% Lab Calibrated",
    sublabel: "1,022 Readings · 28.6 mV · 0.18 °C",
    href: "/calibration",
  },
  {
    value: "< 10⁻¹²",
    label: "MATLAB-to-NumPy Parity",
    sublabel: "Max Diff ≤ 1.14e-12 · Exact Edge Port",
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
  imageKey: ImageKey;
  imageCaption: string;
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
      "Single 18650 cell fixture with 4 A fusing, resistive loads, and Relay + IRFZ44N interlock.",
    status: "in-progress",
    statusLabel: "Calibrated & Ready · Cycling Pending",
    imageKey: "labIna219_1",
    imageCaption: "Physical bench fixture · GW Instek PSU, 47 Ω load & Raspberry Pi 5",
    specs: [
      {
        label: "Target / Mounted Cell",
        value: "Samsung INR18650-25R (2.5 Ah) · EVE 26V mounted",
      },
      { label: "Charging Module", value: "TP4056 1.0 A CC-CV (0.4C slow charge)" },
      { label: "Discharge Loads", value: "~1.8 Ω ageing load / 10 Ω health-check resistor" },
      { label: "Hardware Protection", value: "4 A fuse + Relay & IRFZ44N MOSFET series interlock" },
    ],
    details: [
      "LOW-trigger relay stays OFF on boot, blocking unintended load current before software starts.",
      "AI never replaces physical fusing, cell protection, or hardware cut-offs.",
      "Coulomb counting integrates capacity cleanly across non-constant resistive discharges.",
    ],
    safetyOrNote:
      "No out-of-spec 3C charging, short-circuit abuse, or thermal runaway tests are run on the cell.",
    href: "/dashboard",
    hrefLabel: "Open Telemetry Dashboard",
  },
  {
    id: "sensing",
    step: "02",
    shortTitle: "Calibrated Sensing",
    title: "3 / 3 Calibrated Sensing Layer",
    summary:
      "All 3 sensors verified across 1,022 lab readings: INA219 (28.6 mV), DS18B20 (0.18 °C), DHT11 (0.18 °C).",
    status: "completed",
    statusLabel: "3 / 3 Sensors Calibrated (1,022 Readings)",
    imageKey: "labDs18b20_1",
    imageCaption: "Verified lab metrology · INA219, DS18B20 0 °C / 99.5 °C & DHT11 dry-air",
    specs: [
      {
        label: "INA219 (I²C 0x40)",
        value: "n = 235 · V MAE 28.6 mV (R² 0.99995) · I MAE 1.42 mA",
      },
      {
        label: "DS18B20 (GPIO4)",
        value: "n = 409 (323 eq.) · MAE 0.175 °C (R² 0.999974 · ±0.5 °C spec)",
      },
      {
        label: "DHT11 (GPIO17)",
        value: "n = 378 (371 valid) · MAE 0.177 °C · 38.7% RH (7 dropouts filtered)",
      },
      {
        label: "Inline Pi 5 Equations",
        value: "OLS & offset models applied prior to feature extraction",
      },
    ],
    details: [
      "INA219 verified across 5 load plateaus (22 Nov 2026); Ohm's law R_eff = 49.04 ± 0.32 Ω.",
      "DS18B20 waterproof probe calibrated at 0.0 °C ice bath & 99.5–99.8 °C boiling bath (23 Nov 2026).",
      "DHT11 co-located in dry air against calibrated DS18B20 (−0.87 °C offset; 98.15% valid capture).",
    ],
    safetyOrNote:
      "Full 6-page PDF calibration reports and 9 authentic lab photographs are archived on /calibration.",
    href: "/calibration",
    hrefLabel: "Inspect Calibration Lab",
  },
  {
    id: "edge",
    step: "03",
    shortTitle: "Pi 5 Edge AI",
    title: "Raspberry Pi 5 Edge AI Engine",
    summary:
      "Real-time safety stops and two strictly isolated NumPy inference tracks (parity < 10⁻¹²).",
    status: "partially-evidenced",
    statusLabel: "Parity Verified · Pi Timing Pending",
    imageKey: "curatedRpi5",
    imageCaption: "Raspberry Pi 5 (4 GB) · Python/NumPy local inference node",
    specs: [
      { label: "Compute Node", value: "Raspberry Pi 5 (4 GB) · Python / NumPy inference" },
      { label: "Software Safety Stops", value: "V < 3.0 V · T ≥ 55 °C · |I| > 2.6 A" },
      {
        label: "Track 1 (Fault v4)",
        value: "99.3% isolation · 64.1% det · 6.9% FA (below ≥80% / ≤5% bar)",
      },
      {
        label: "Track 2 (SOH / RUL)",
        value: "Voltage-timing SOH + TREND-W (W = 10 EFC) + refusal codes",
      },
    ],
    details: [
      "Track 1 and Track 2 never share labels, training splits, or evaluation metrics.",
      "Honest refusal codes (HISTORY, TREND, TEMP, RANGE) prevent guessing on fresh or out-of-range cells.",
      "MATLAB-to-NumPy port verified within ≤ 1.14e-12; on-hardware Pi 5 latency profiling next.",
    ],
    safetyOrNote:
      "Deployed edge RUL stays TREND-W (15.8 vs 46.3 EFC on NASA) because cross-lab ML failed across unseen protocols.",
    href: "/models",
    hrefLabel: "Review Model Benchmarks",
  },
  {
    id: "cloud",
    step: "04",
    shortTitle: "Appwrite IoT",
    title: "Appwrite Cloud & IoT Platform",
    summary:
      "Time-series TablesDB persistence, operator risk alerts, and sensor calibration audit trail.",
    status: "completed",
    statusLabel: "Live Backend · Awaiting Rig Ingestion",
    imageKey: "labDht11_2",
    imageCaption: "Live PiCalib paired telemetry capture · 290 logged samples on Pi 5",
    specs: [
      { label: "Database", value: "Appwrite TablesDB (battery_pdm · 5 separated tables)" },
      { label: "Risk Alerts", value: "OK (≥ 90%) · WATCH (85–90%) · REPLACE-SOON (< 85%)" },
      {
        label: "Telemetry Stream",
        value: "Appwrite Realtime WebSocket on sensor_readings",
      },
      {
        label: "Access Control",
        value: "Public read-only web client; write key on Pi only",
      },
    ],
    details: [
      "Fault predictions and RUL estimates persist in completely separate Appwrite tables.",
      "Dashboard cleanly separates Verified Offline Replay from Live Edge Station standby.",
      "Calibration audit logs and device heartbeats remain traceable per hardware unit.",
    ],
    safetyOrNote:
      "Zero secrets or write API keys exist in the browser bundle; write scope stays on the Pi.",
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
    area: "3 / 3 Sensor Laboratory Calibration",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "All 3 rig sensors calibrated across 1,022 readings: INA219 (n=235, 28.6 mV / 1.42 mA), DS18B20 (n=409, 0.175 °C), and DHT11 (n=378, 0.177 °C, 38.7% RH).",
    metric: "3 / 3 Complete · 1,022 Readings",
  },
  {
    area: "MATLAB-to-NumPy Edge Parity",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "Exact numerical port of SOH, RUL TREND-W, and Fault Track v4 inference pipelines to lightweight Python/NumPy.",
    metric: "Max diff ≤ 1.14e-12 (< 10⁻¹²)",
  },
  {
    area: "Offline SOH & RUL Benchmarks",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "NASA LOBO SOH (0.50 pp RF), deployed TREND-W (15.8 vs 46.3 EFC), and 28-cell Samsung 25R LOCO proof (ANN 23.1 / RF 24.6 vs 90.3 EFC).",
    metric: "23.1 EFC vs 90.3 baseline (p = 3.8×10⁻⁶)",
  },
  {
    area: "Fault Diagnosis Progression (v1 → v4)",
    tier: "verified",
    tierLabel: "Verified Offline",
    summary:
      "4 pre-registered rounds across 24,988 held-out twins. Primary Samsung 25R reaches 99.3% fault-type isolation, 64.1% detection, and 6.9% FA (below ≥80% / ≤5% bar).",
    metric: "99.3% isolation · 64.1% det · 6.9% FA",
  },
  {
    area: "Samsung 25R Rig Endurance Cycling",
    tier: "in-progress",
    tierLabel: "In Progress",
    summary:
      "All 3 sensors are calibrated and ready; next step is running ≥ 14 clean baseline cycles on Samsung INR18650-25R cells and streaming into Appwrite.",
    metric: "Target ≥ 14 clean runs",
  },
  {
    area: "On-Cell CUSUM Threshold Calibration",
    tier: "in-progress",
    tierLabel: "In Progress",
    summary:
      "Tune per-cell 1-RC & thermal residual CUSUM thresholds on rig data to close the Fault v4 gap (64.1% det / 6.9% FA → ≥ 80% / ≤ 5%).",
    metric: "Target ≥ 80% det / ≤ 5% FA",
  },
  {
    area: "Raspberry Pi 5 Runtime & Memory Benchmarks",
    tier: "next",
    tierLabel: "Next Milestone",
    summary:
      "Profile real end-to-end execution latency, throughput, and RSS memory footprint directly on Raspberry Pi 5 hardware (not measured yet).",
    metric: "Target ≤ 2.0 s per window",
  },
  {
    area: "Multi-Cell Industrial String Expansion",
    tier: "next",
    tierLabel: "Next Milestone",
    summary:
      "Scale from the calibrated single-cell 18650 prototype to multiplexed UPS racks and containerized BESS battery modules.",
    metric: "Stage S2 → S3 Pilot",
  },
];

export interface IndustrialGalleryItem {
  key: string;
  category: string;
  title: string;
  spec: string;
  description: string;
  imageKey: ImageKey;
  highlights: string[];
  wide?: boolean;
}

export const INDUSTRIAL_GALLERY: IndustrialGalleryItem[] = [
  {
    key: "pi5",
    category: "Edge Compute",
    title: "Raspberry Pi 5 Edge Compute Node",
    spec: "4 GB RAM · Python / NumPy · Parity < 10⁻¹²",
    description:
      "Runs calibrated telemetry acquisition, Stage-0 safety stops, and isolated Track 1 / Track 2 inference locally without cloud dependence.",
    imageKey: "curatedRpi5",
    highlights: ["4 kB ANN / 87 kB SVR", "Offline-first reliability"],
    wide: true,
  },
  {
    key: "cells",
    category: "Cell Chemistry",
    title: "Samsung INR18650-25R Lithium-Ion Cells",
    spec: "2.5 Ah · 3.6 V Nominal · 28-Cell LOCO Proof",
    description:
      "Matched 28-cell LOCO RUL benchmark (23.1 EFC ANN / 24.6 EFC RF vs 90.3 baseline) and physical single-cell station with 4 A fuse protection.",
    imageKey: "curatedSamsung25r",
    highlights: ["28/28 cells beat baseline", "TP4056 0.4C safe charge"],
    wide: true,
  },
  {
    key: "instrumentation",
    category: "3 / 3 Calibrated Bench",
    title: "Verified Sensing & Lab Metrology",
    spec: "1,022 Lab Samples · 3 / 3 Sensors Verified",
    description:
      "INA219 (28.6 mV / 1.42 mA), DS18B20 (0.175 °C, R² = 0.999974), and DHT11 (0.177 °C, 38.7% RH) calibrated with inline Pi 5 correction.",
    imageKey: "labDht11_2",
    highlights: ["3 PDF lab reports", "9 authentic bench photos"],
  },
  {
    key: "ups",
    category: "Critical Power",
    title: "Data-Center UPS & BESS Racks",
    spec: "Condition-Based String Health Monitoring",
    description:
      "Continuous SOH tracking and physics-residual alerts to catch silent cell fade before grid-transfer failure.",
    imageKey: "curatedDatacenterAisle",
    highlights: ["OK / WATCH / REPLACE-SOON", "Vendor-agnostic retrofit"],
  },
  {
    key: "agv",
    category: "Autonomous Fleet",
    title: "Warehouse AGVs & Mobile Robots",
    spec: "On-Vehicle Diagnostics & Refusal Logic",
    description:
      "Local edge inference flags abnormal electrical or thermal signatures on mobile fleets with honest refusal guards.",
    imageKey: "curatedAgvFleet",
    highlights: ["HISTORY / TREND / RANGE", "Appwrite sync on dock"],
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
    text: "Analog Devices / Maxim Integrated, “DS18B20 Programmable Resolution 1-Wire Digital Thermometer,” Datasheet 19-7487, Rev. 6, 2019.",
    url: "https://www.analog.com/media/en/technical-documentation/data-sheets/ds18b20.pdf",
  },
  {
    n: 11,
    category: "Datasheet",
    text: "Aosong Electronics Co., Ltd., “DHT11 Humidity & Temperature Sensor,” Technical Data Sheet.",
    url: "https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf",
  },
  {
    n: 12,
    category: "Datasheet",
    text: "Samsung SDI, “Specification of Product: INR18650-25R (2500 mAh, 3.6 V nominal, 4.0 A max charge, 20 A max continuous discharge),” Datasheet.",
  },
  {
    n: 13,
    category: "Literature",
    text: "Uptime Institute Intelligence, “Annual Outage Analysis 2026,” Report 201, 2026 (45% power-related impactful data-center outages in 2025; UPS #1 cause).",
    url: "https://intelligence.uptimeinstitute.com/resource/annual-outage-analysis-2026",
  },
  {
    n: 14,
    category: "Literature",
    text: "International Energy Agency (IEA), “Global EV Outlook 2026,” Paris, 2026 (1.2 TWh lithium-ion deployment in 2025, +30% YoY, >7× since 2020).",
    url: "https://www.iea.org/reports/global-ev-outlook-2026",
  },
  {
    n: 15,
    category: "Literature",
    text: "G. P. Sullivan et al., “Operations & Maintenance Best Practices, Release 3.0,” Pacific Northwest National Laboratory (PNNL) for U.S. DOE FEMP, 2010 (8–12% predictive vs. preventive O&M savings benchmark).",
    url: "https://www.osti.gov/biblio/1220381",
  },
];
