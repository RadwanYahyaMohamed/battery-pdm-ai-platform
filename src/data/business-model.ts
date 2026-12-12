/**
 * Industrial Deployment & Commercialization Roadmap (Business Model Canvas + 5-Phase Egypt Roadmap).
 * Proposed model: no commercial customers, partners, or revenue exist yet.
 */

export type Stage = "S1" | "S1–S2" | "S2" | "S2–S3" | "S3";
export type BmcStatus = "Current" | "Potential" | "Proposed" | "Demonstrated" | "Expected";

export interface BmcItem {
  lead?: string;
  text: string;
  stage?: Stage;
  stageEnd?: boolean;
  sep?: string;
}

export interface BmcGroup {
  heading?: string;
  status?: BmcStatus;
  paragraph?: string;
  items?: BmcItem[];
}

export interface BmcBlock {
  key:
    | "partners"
    | "activities"
    | "resources"
    | "value"
    | "relationships"
    | "channels"
    | "segments"
    | "costs"
    | "revenue";
  title: string;
  subtitle: string;
  groups: BmcGroup[];
}

export interface RoadmapPhase {
  step: string;
  phase: string;
  title: string;
  stage: Stage;
  target: string;
  summary: string;
  deliverables: string[];
}

export const STAGES: {
  code: "S1" | "S2" | "S3";
  title: string;
  subtitle: string;
  current?: boolean;
}[] = [
  {
    code: "S1",
    title: "Bench & Edge Validation",
    subtitle: "3/3 sensors OLS-calibrated · ARM64 RPi 5 parity verified",
    current: true,
  },
  {
    code: "S2",
    title: "Industrial Pilot",
    subtitle: "Kelvin PCB rev, per-cell CUSUM & UPS backup site trials",
  },
  {
    code: "S3",
    title: "Commercial Fleet",
    subtitle: "4S–12S isolated modules for BESS, AGVs & data centers",
  },
];

export const PROPOSED_NOTE =
  "Proposed industrial commercialization model: currently in Stage S1 (engineering & bench validation). No commercial customers or revenue exist yet.";

export const BMC: Record<BmcBlock["key"], BmcBlock> = {
  value: {
    key: "value",
    title: "Value Propositions",
    subtitle: "Why industrial operators adopt vendor-agnostic edge diagnostics",
    groups: [
      {
        paragraph:
          "Industrial backup and mobile-fleet batteries fail without warning or are replaced early on rigid calendars. Basic BMS alarms cannot isolate fault causes or forecast remaining life.",
        items: [
          {
            lead: "Physics-informed fault isolation",
            text: "Stage-0 limits + 1-RC/thermal residuals + CUSUM + RF classification (up to 99.3% BA)",
          },
          {
            lead: "Honest SOH & RUL prognostics",
            text: "5–95% prediction interval with explicit refusal guards (HISTORY / TREND / TEMP / RANGE)",
          },
          {
            lead: "Local ARM64 edge inference",
            text: "Runs on-site at 1.17 ms/discharge with zero continuous cloud dependency",
          },
          {
            lead: "Vendor-agnostic retrofit",
            text: "Monitors existing battery strings independently of the incumbent BMS",
          },
        ],
      },
      {
        heading: "Demonstrated on ARM64 Pi 5 & Lab Bench",
        status: "Demonstrated",
        paragraph:
          "4,678 L.E. (≈ US$94) active BOM · INA219, DS18B20 & DHT11 OLS calibration verified (n = 929 steady readings, 63.1–89.3% MAE drop) · TREND-W 735 B (NASA 46.27 → 15.76 EFC, −65.9%, 1,387/1,387 parity) · Samsung 25R LOCO ANN 21.91 ± 0.83 EFC (28/28 cells, p = 7.45×10⁻⁹).",
      },
      {
        heading: "Expected in Field Pilots",
        status: "Expected",
        paragraph:
          "Fewer unplanned UPS/BESS outages and lower premature battery replacement waste.",
      },
    ],
  },
  segments: {
    key: "segments",
    title: "Customer Segments",
    subtitle: "Staged entry from critical backup to utility BESS",
    groups: [
      {
        items: [
          {
            lead: "Beachhead",
            stage: "S2",
            text: "Industrial sites with Li-ion UPS & critical backup power lacking per-string analytics",
          },
          {
            lead: "Decision makers",
            text: "Plant reliability & facility managers; maintenance engineers operate daily alerts",
          },
          {
            lead: "Service contractors",
            stage: "S2–S3",
            text: "Industrial battery O&M and UPS maintenance providers",
          },
          {
            lead: "Future scale",
            stage: "S3",
            text: "Containerized BESS sites, warehouse AGV fleets & enterprise data centers",
          },
        ],
      },
    ],
  },
  activities: {
    key: "activities",
    title: "Key Activities",
    subtitle: "Metrology-first hardware, ML & pilot execution",
    groups: [
      {
        items: [
          {
            lead: "Verified 3-sensor metrology",
            stage: "S1",
            text: "INA219, DS18B20 & DHT11 OLS calibration verified (n = 929 steady readings) with GUM U95 budget",
          },
          {
            lead: "Dual-track edge AI",
            stage: "S1",
            text: "TREND-W RUL (1.17 ms) + Fault-ID v4 (0.302–0.913 ms/reading, ≤ 1.42 MB heap)",
          },
          {
            lead: "Pilot commissioning",
            stage: "S2",
            text: "On-site Kelvin-bus retrofit, per-string baseline cycling & CUSUM tuning",
          },
          {
            lead: "Pack & safety scale-up",
            stage: "S3",
            text: "4S–12S galvanic isolation, rugged enclosures & safety certification",
          },
        ],
      },
    ],
  },
  resources: {
    key: "resources",
    title: "Key Resources",
    subtitle: "Validated hardware, models & live cloud stack",
    groups: [
      {
        items: [
          {
            lead: "Calibrated edge station",
            text: "RPi 5 (4 GB, ARM64), 4,678 L.E. active BOM, INA219, DS18B20 (τ = 38.5 s), DHT11 (GPIO22) & 4 A interlock",
          },
          {
            lead: "Cross-ISA verified models",
            text: "735 B TREND-W, Samsung 25R LOCO ensemble & Fault-ID v4 residual-CUSUM pipeline",
          },
          {
            lead: "Live telemetry platform",
            text: "Next.js 16 dashboard backed by Appwrite TablesDB & Realtime streaming",
          },
          {
            lead: "Scale prerequisites",
            stage: "S2–S3",
            text: "Pilot host access, isolated multi-cell PCB & B2B field service",
          },
        ],
      },
    ],
  },
  partners: {
    key: "partners",
    title: "Key Partnerships",
    subtitle: "Current technical advisors & future channel allies",
    groups: [
      {
        heading: "Current — technical review",
        status: "Current",
        items: [
          {
            lead: "Lab & engineering advisors",
            text: "Metrology audit, electrical safety review & open benchmark verification",
          },
        ],
      },
      {
        heading: "Potential — none confirmed",
        status: "Potential",
        items: [
          {
            lead: "UPS & BESS operators",
            text: "Host access to real industrial backup and solar-storage duty cycles",
            stage: "S2",
            stageEnd: true,
          },
          {
            lead: "Battery O&M contractors",
            text: "Field commissioning, periodic recalibration & preventive maintenance",
            stage: "S2–S3",
            stageEnd: true,
          },
          {
            lead: "AGV & robotics OEMs",
            text: "Pre-bundled edge sensing modules across autonomous fleets",
            stage: "S3",
            stageEnd: true,
          },
        ],
      },
    ],
  },
  relationships: {
    key: "relationships",
    title: "Customer Relationships",
    subtitle: "High-trust engineering onboarding & live monitoring",
    groups: [
      {
        items: [
          {
            lead: "Assisted onboarding",
            text: "Sensor retrofit, reference verification & initial baseline cycling",
          },
          {
            lead: "Operator alert console",
            text: "Actionable OK / WATCH / REPLACE-SOON tiers with audit logs",
          },
          {
            lead: "Co-development pilots",
            text: "Joint field validation on real UPS racks",
            stage: "S2",
            stageEnd: true,
          },
          {
            lead: "Lifecycle support",
            text: "Remote recalibration checks & signed firmware updates",
          },
        ],
      },
    ],
  },
  channels: {
    key: "channels",
    title: "Channels",
    subtitle: "Reaching reliability teams & integrators",
    groups: [
      {
        items: [
          {
            lead: "Technical demos",
            stage: "S1",
            text: "Live station benchmarks, open ResearchGate paper & interactive replay",
          },
          {
            lead: "Direct B2B pilots",
            stage: "S2",
            text: "Outreach to industrial reliability & facility engineering teams",
          },
          {
            lead: "Channel integrators",
            stage: "S2–S3",
            text: "UPS service firms & industrial electrical contractors",
          },
          {
            lead: "OEM bundling",
            stage: "S3",
            text: "Packagers of containerized BESS & warehouse AGVs",
          },
        ],
      },
    ],
  },
  costs: {
    key: "costs",
    title: "Cost Structure",
    subtitle: "Lean hardware BOM with field-service scaling discipline",
    groups: [
      {
        items: [
          {
            lead: "Verified prototype BOM",
            stage: "S1",
            text: "4,678 L.E. (≈ US$94) active RPi 5 rig (4,898 L.E. with 2 spare cells)",
          },
          {
            lead: "Hardware rev 2 target",
            stage: "S2",
            text: "Custom Pi Zero 2 W PCB targeting < 1,500 L.E. per sensing node",
          },
          {
            lead: "Productization & safety",
            stage: "S2–S3",
            text: "Galvanic isolation, industrial enclosures & electrical certification",
          },
          {
            lead: "Primary cost driver",
            text: "On-site commissioning scales linearly; recurring fees must cover O&M",
          },
        ],
      },
    ],
  },
  revenue: {
    key: "revenue",
    title: "Revenue Streams",
    subtitle: "Proposed hybrid hardware + recurring monitoring model",
    groups: [
      {
        heading: "Proposed — no revenue or pricing yet",
        status: "Proposed",
        items: [
          {
            lead: "Hardware & commissioning",
            text: "One-time sensing node + calibrated installation fee",
          },
          {
            lead: "Per-string subscription",
            text: "Recurring monitoring alerts, health audits & model updates",
          },
          {
            lead: "Air-gapped annual license",
            text: "On-premise local server license for restricted critical facilities",
          },
          {
            lead: "Paid pilots & enterprise SLAs",
            text: "Field calibration & fleet integration packages",
            stage: "S2–S3",
            stageEnd: true,
          },
        ],
      },
    ],
  },
};

export const EGYPT_ROADMAP: RoadmapPhase[] = [
  {
    step: "01",
    phase: "Phase I",
    title: "Soldered Bus & DMM Recalibration",
    stage: "S1–S2",
    target: "TUR ≥ 4 · Zero jumper drop",
    summary:
      "Replace breadboard interconnects (R_up ≈ 1.86 Ω) with a soldered Kelvin-sense power bus and re-verify under a higher-grade reference DMM.",
    deliverables: [
      "Eliminate breadboard contact resistance & wire drop",
      "Upgrade reference audit from TUR < 1 to TUR ≥ 4",
    ],
  },
  {
    step: "02",
    phase: "Phase II",
    title: "Per-Cell CUSUM & Conformal Calibration",
    stage: "S1–S2",
    target: "≤ 5% FA · Calibrated intervals",
    summary:
      "Log ≥ 14 clean endurance cycles on the physical rig to tune per-cell CUSUM thresholds and wrap TREND-W intervals with split-conformal coverage.",
    deliverables: [
      "Close cross-cell CUSUM false-alarm gap (6.9–27.8% → ≤ 5%)",
      "Guarantee finite-sample RUL interval coverage",
    ],
  },
  {
    step: "03",
    phase: "Phase III",
    title: "Pulse ΔV/ΔI & Pi Zero 2 W PCB",
    stage: "S2",
    target: "< 1,500 L.E. unit BOM",
    summary:
      "Integrate controlled pulsed-load ΔV/ΔI internal resistance probing onto a compact custom PCB powered by Raspberry Pi Zero 2 W.",
    deliverables: [
      "Cut active node BOM from 4,678 L.E. to < 1,500 L.E.",
      "Direct ohmic resistance tracking without full discharge",
    ],
  },
  {
    step: "04",
    phase: "Phase IV",
    title: "Galvanically Isolated 4S–12S Pack",
    stage: "S2–S3",
    target: "Multi-cell 14.8–48 V modules",
    summary:
      "Scale from single-cell 18650 monitoring to multiplexed, galvanically isolated 4S–12S string sensing inside an IP-rated enclosure.",
    deliverables: [
      "Isolated voltage/temperature acquisition across series strings",
      "Drop-in retrofit for industrial UPS & telecom racks",
    ],
  },
  {
    step: "05",
    phase: "Phase V",
    title: "Abuse Chamber & Arid-Climate Pilots",
    stage: "S3",
    target: "Abydos · Benban · New Capital",
    summary:
      "Validate real fault physics in a controlled thermal abuse chamber, then launch arid-climate field pilots across Egypt's flagship power assets.",
    deliverables: [
      "Target sites: Abydos 300 MWh BESS & Benban Solar Park",
      "Mission-critical UPS pilots in New Capital Data Centers",
    ],
  },
];
