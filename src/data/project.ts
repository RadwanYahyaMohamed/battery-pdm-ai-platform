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
    value: "21.91 ± 0.83",
    label: "Samsung 25R RUL MAE (EFC)",
    sublabel: "5-Seed ANN vs. 90.31 BASE · 28/28 (p = 7.45×10⁻⁹)",
    href: "/models",
    accent: "lime",
  },
  {
    value: "1.17 ms",
    label: "TREND-W ARM64 Runtime",
    sublabel: "735 B · 1,387/1,387 Parity (1.14×10⁻¹² EFC)",
    href: "/rul",
  },
  {
    value: "63.1–89.3%",
    label: "3 / 3 Sensor MAE Drop",
    sublabel: "n = 929 Steady (1,022 Logged) · 4,678 L.E. Station",
    href: "/calibration",
  },
  {
    value: "99.3%",
    label: "Fault Isolation (SAM 25R)",
    sublabel: "0.302–0.913 ms/reading · ≤ 1.42 MB Heap",
    href: "/fault-diagnosis",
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
        label: "Target Cell & BOM",
        value: "Samsung INR18650-25R (2.5 Ah, 3.6 V) · 4,678 L.E. (≈ US$94) active BOM",
      },
      { label: "Charging Module", value: "TP4056 1.0 A CC-CV (0.4C slow charge)" },
      {
        label: "Discharge Loads",
        value: "~1.8 Ω ageing load / 10 Ω health-check resistor (4,898 L.E. w/ 2 spares)",
      },
      {
        label: "Hardware Protection",
        value: "4 A fuse + Relay & IRFZ44N MOSFET series interlock (GPIO17)",
      },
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
      "All 3 sensors verified across n = 929 steady readings (1,022 logged): 63.1–89.3% MAE reduction with formal GUM uncertainty budget.",
    status: "completed",
    statusLabel: "3 / 3 Sensors Calibrated (n = 929 Steady / 1,022 Logged)",
    imageKey: "labDs18b20_1",
    imageCaption: "Verified lab metrology · INA219, DS18B20 0 °C / 99.5 °C & DHT11 dry-air",
    specs: [
      {
        label: "INA219 (I²C 0x40)",
        value: "n = 235 · V 266.6 → 28.6 mV (−89.3%) · I 3.84 → 1.42 mA (−63.1%)",
      },
      {
        label: "DS18B20 (GPIO4)",
        value: "n = 323 eq. (409 logged) · 0.607 → 0.175 °C (−71.1%, τ = 38.5 s lag)",
      },
      {
        label: "DHT11 (GPIO22 Rig)",
        value: "n = 371 valid (378 logged) · 0.867 → 0.177 °C (−79.6%, 7 dropouts gated)",
      },
      {
        label: "GUM & Bus Audit",
        value: "U95 = 0.21–0.26 V (TUR < 1, GPD-3303D) · R_up ≈ 1.86 ± 0.36 Ω",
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
      "Real-time safety stops and two strictly isolated ARM64 NumPy tracks (1,387/1,387 parity within 1.14×10⁻¹² EFC).",
    status: "completed",
    statusLabel: "Pi 5 Benchmarked · 1,387/1,387 Parity",
    imageKey: "curatedRpi5",
    imageCaption: "Raspberry Pi 5 (4 GB, ARM64) · Python/NumPy local inference node",
    specs: [
      {
        label: "Compute Node",
        value: "Raspberry Pi 5 (4 GB, ARM64) · 4,678 L.E. (≈ US$94) station",
      },
      {
        label: "Software Safety Stops",
        value: "V < 3.0 V · T ≥ 55 °C · |I| > 2.6 A (Stage-0 guards)",
      },
      {
        label: "Track B (Fault-ID v4)",
        value: "0.302–0.913 ms/reading (≤ 1.42 MB heap, 30.9 ms worst-case) · 99.3% SAM 25R",
      },
      {
        label: "Track A (TREND-W RUL)",
        value: "735 B · 1.17 ms/discharge · NASA 46.27 → 15.76 EFC (−65.9%) + refusal codes",
      },
    ],
    details: [
      "Track A (RUL) and Track B (Fault-ID) never share labels, training splits, or evaluation metrics.",
      "Honest refusal codes (HISTORY, TREND, TEMP, RANGE) prevent guessing on fresh or out-of-range cells.",
      "Measured on Raspberry Pi 5: 1,387/1,387 exact cross-ISA parity (1.14×10⁻¹² EFC), 1.17 ms TREND-W, and 0.302–0.913 ms/reading Fault-ID.",
    ],
    safetyOrNote:
      "Deployed edge RUL stays TREND-W (46.27 → 15.76 EFC on NASA) because 146-cell cross-lab RF collapsed to 151.8 EFC.",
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
    statusLabel: "Live Backend · Appwrite Cloud Active",
    imageKey: "labDht11_2",
    imageCaption: "Live PiCalib paired telemetry capture · 290 logged samples on Pi 5",
    specs: [
      { label: "Database", value: "Appwrite TablesDB (battery_pdm · 6 separated tables)" },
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
    area: "3 / 3 Sensor Laboratory Calibration & GUM Budget",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "n = 929 steady readings (1,022 logged): INA219 V −89.3% (28.6 mV) / I −63.1% (1.42 mA), DS18B20 −71.1% (0.175 °C, τ = 38.5 s), DHT11 −79.6% (0.177 °C, 7 dropouts gated). GUM U95 = 0.21–0.26 V (TUR < 1), R_up ≈ 1.86 ± 0.36 Ω.",
    metric: "63.1–89.3% MAE Drop · 4,678 L.E. BOM",
  },
  {
    area: "ARM64 Pi 5 Runtime & Cross-ISA Parity",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "Measured on Raspberry Pi 5 (4 GB, ARM64): TREND-W 735 B at 1.17 ms/discharge with 1,387/1,387 exact parity (1.14×10⁻¹² EFC); Fault-ID v4 0.302–0.913 ms/reading, ≤ 1.42 MB heap (30.9 ms worst-case alarm+RF).",
    metric: "1.17 ms TREND-W · 1,387/1,387 Parity",
  },
  {
    area: "Offline Track A SOH & RUL Benchmarks",
    tier: "verified",
    tierLabel: "Verified",
    summary:
      "NASA LOBO TREND-W MAE 46.27 → 15.76 EFC (−65.9%); Samsung 25R 28-cell LOCO ANN 21.91 ± 0.83 EFC (5-seed; 23.08 single-run) vs. 90.31 BASE, winning 28/28 cells (p = 7.45×10⁻⁹), median EOL error 8.16% → 3.68%.",
    metric: "21.91 ± 0.83 EFC · p = 7.45×10⁻⁹",
  },
  {
    area: "Track B Fault-ID v4 & E-CUI Offline Study",
    tier: "verified",
    tierLabel: "Verified Offline",
    summary:
      "Amendment A1 clean alarms 100% → 0% (CAT NCR) and 53.7% → 5.6% (ARTS 30Q); conditional isolation 99.3% (SAM 25R), 89.7% (ARTS 30Q), 85.1% (CAT NCR); E-CUI 92.9–98.0% (10–100 Ω, credible < 200 Ω).",
    metric: "99.3% / 89.7% / 85.1% Isolation",
  },
  {
    area: "Samsung 25R Rig Endurance Cycling",
    tier: "in-progress",
    tierLabel: "In Progress",
    summary:
      "Live calibrated Appwrite telemetry is active on rpi5-rig-01; next milestone is logging ≥ 14 full Samsung INR18650-25R endurance cycles on the physical rig.",
    metric: "Target ≥ 14 clean runs",
  },
  {
    area: "On-Cell CUSUM Threshold Calibration",
    tier: "in-progress",
    tierLabel: "In Progress",
    summary:
      "Close the cross-cell CUSUM clean-run false-alarm gap (6.9–27.8% FA; 6.9% on SAM 25R) down to ≤ 5% FA via per-cell tuning on ≥ 14 clean rig cycles.",
    metric: "6.9–27.8% FA → Target ≤ 5%",
  },
  {
    area: "Stage S2 Soldered Bus & Reference Metrology",
    tier: "next",
    tierLabel: "Next Milestone",
    summary:
      "Eliminate breadboard upstream resistance (R_up ≈ 1.86 ± 0.36 Ω) with Kelvin sensing and re-verify under a higher-grade reference instrument (TUR ≥ 4).",
    metric: "TUR < 1 → Target TUR ≥ 4",
  },
  {
    area: "Multi-Cell Industrial String Expansion",
    tier: "next",
    tierLabel: "Next Milestone",
    summary:
      "Scale from the 4,678 L.E. (≈ US$94) single-cell 18650 prototype to multiplexed UPS racks and containerized BESS battery modules.",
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
    spec: "4 GB ARM64 · 4,678 L.E. (≈ $94) · 1,387/1,387 Parity",
    description:
      "Runs calibrated telemetry, 735 B TREND-W (1.17 ms/discharge), and 1 Hz Fault-ID v4 (0.302–0.913 ms/reading, ≤ 1.42 MB heap) locally without cloud dependence.",
    imageKey: "curatedRpi5",
    highlights: ["1.17 ms TREND-W", "≤ 1.42 MB Fault-ID heap"],
    wide: true,
  },
  {
    key: "cells",
    category: "Cell Chemistry",
    title: "Samsung INR18650-25R Lithium-Ion Cells",
    spec: "2.5 Ah · 3.6 V Nominal · 28-Cell LOCO Proof",
    description:
      "Matched 28-cell LOCO RUL benchmark: 5-seed ANN 21.91 ± 0.83 EFC (23.08 single-run) vs. 90.31 BASE (p = 7.45×10⁻⁹), cutting median EOL error from 8.16% to 3.68%.",
    imageKey: "curatedSamsung25r",
    highlights: ["28/28 cells beat baseline", "EOL error 8.16% → 3.68%"],
    wide: true,
  },
  {
    key: "instrumentation",
    category: "3 / 3 Calibrated Bench",
    title: "GUM-Audited Sensing & Lab Metrology",
    spec: "n = 929 Steady (1,022 Logged) · −63.1% to −89.3% MAE",
    description:
      "INA219 (28.6 mV / 1.42 mA), DS18B20 (0.175 °C, τ = 38.5 s), and DHT11 (0.177 °C, 7 dropouts gated) with GUM U95 = 0.21–0.26 V and R_up ≈ 1.86 ± 0.36 Ω.",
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
