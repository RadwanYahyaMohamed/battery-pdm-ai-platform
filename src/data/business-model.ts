/**
 * Industrial Deployment & Commercialization Roadmap (Business Model Canvas).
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
  groups: BmcGroup[];
}

export const STAGES: { code: "S1" | "S2" | "S3"; title: string; current?: boolean }[] = [
  { code: "S1", title: "Bench & Edge Validation", current: true },
  { code: "S2", title: "Industrial Pilot Deployment" },
  { code: "S3", title: "Commercial Fleet Expansion" },
];

export const PROPOSED_NOTE =
  "Proposed industrial commercialization model: currently in Stage S1 (engineering & bench validation). No commercial customers or revenue exist yet.";

export const BMC: Record<BmcBlock["key"], BmcBlock> = {
  partners: {
    key: "partners",
    title: "Key Partnerships",
    groups: [
      {
        heading: "Current (technical validation)",
        status: "Current",
        items: [
          {
            lead: "Independent lab & engineering advisors",
            text: "metrology verification, electrical safety review, and dataset benchmarking",
          },
        ],
      },
      {
        heading: "Potential — none confirmed",
        status: "Potential",
        items: [
          {
            lead: "Li-ion battery & UPS suppliers",
            text: "cell datasheets, aging data, and retrofit channel partnerships",
          },
          {
            lead: "Industrial facility operators",
            text: "pilot access to real UPS and backup duty cycles",
            stage: "S2",
            stageEnd: true,
          },
          {
            lead: "Battery maintenance firms",
            text: "field installation, calibration, and preventive service",
            stage: "S2–S3",
            stageEnd: true,
          },
          {
            lead: "AGV & mobile robotics integrators",
            text: "fleet telemetry access and hardware bundling",
            stage: "S3",
            stageEnd: true,
          },
          {
            lead: "Cloud / IoT infrastructure providers",
            text: "hosted Appwrite telemetry and operator alert routing where site policy permits",
          },
        ],
      },
    ],
  },
  activities: {
    key: "activities",
    title: "Key Activities",
    groups: [
      {
        items: [
          {
            lead: "Calibrated acquisition",
            stage: "S1",
            text: "V, I, T logging on Raspberry Pi 5 with hardware interlock and software stops",
          },
          {
            lead: "Sensor metrology & GUM budget",
            stage: "S1",
            text: "3/3 sensors calibrated (n = 929 steady / 1,022 logged): 63.1–89.3% MAE drop; GUM U95 = 0.21–0.26 V (TUR < 1), R_up ≈ 1.86 ± 0.36 Ω",
          },
          {
            lead: "RUL & SOH prognostics",
            stage: "S1",
            text: "TREND-W (735 B, 1.17 ms, NASA 46.27 → 15.76 EFC, −65.9%) + Samsung 25R 28-cell LOCO ANN 21.91 ± 0.83 EFC (p = 7.45×10⁻⁹)",
          },
          {
            lead: "Fault diagnosis (v1–v4 & E-CUI)",
            stage: "S1",
            text: "0.302–0.913 ms/reading (≤ 1.42 MB heap); 99.3% SAM 25R / 89.7% ARTS 30Q / 85.1% CAT NCR isolation; per-cell CUSUM tuning next",
          },
          {
            lead: "Edge deployment",
            stage: "S1",
            text: "1,387/1,387 exact cross-ISA parity (1.14×10⁻¹² EFC) and full RPi 5 (4 GB, ARM64) runtime/memory benchmarks verified",
          },
          {
            lead: "IoT Platform",
            stage: "S1–S2",
            text: "Appwrite persistence, risk alerts, calibration audit trail",
          },
          {
            lead: "Pilot installation",
            stage: "S2",
            text: "on-site per-string baseline and CUSUM calibration",
          },
          {
            lead: "Scale-up",
            stage: "S3",
            text: "multi-cell sensing, industrial enclosure, safety certification",
          },
        ],
      },
    ],
  },
  value: {
    key: "value",
    title: "Value Propositions",
    groups: [
      {
        paragraph:
          "Industrial backup and mobile-fleet batteries fail without warning or are replaced early on rigid calendars; basic BMS alarms protect hardware but cannot isolate fault causes or forecast remaining life.",
        items: [
          {
            lead: "Physics-informed fault isolation",
            text: "Stage-0 limits + 1-RC/thermal residuals + CUSUM + ML classification",
          },
          {
            lead: "Honest SOH & RUL prognostics",
            text: "remaining life as a 5–95% interval with explicit refusal codes (HISTORY / TREND / TEMP / RANGE)",
          },
          {
            lead: "Condition-based maintenance",
            text: "replaces blind calendar swaps with measured cell health",
          },
          {
            lead: "Local edge inference",
            text: "runs on-site on Raspberry Pi 5 without constant cloud dependency",
          },
          {
            lead: "Vendor-agnostic retrofit",
            text: "monitors existing battery strings independently of BMS vendor",
          },
        ],
      },
      {
        heading: "Demonstrated (verified on ARM64 Pi 5 & lab bench)",
        status: "Demonstrated",
        paragraph:
          "4,678 L.E. (≈ US$94) RPi 5 station; 63.1–89.3% calibration MAE drop (n = 929 steady); TREND-W 735 B at 1.17 ms/discharge with 1,387/1,387 parity and NASA MAE 46.27 → 15.76 EFC (−65.9%); Samsung 25R 28-cell LOCO ANN 21.91 ± 0.83 EFC vs. 90.31 BASE (28/28, p = 7.45×10⁻⁹, EOL error 8.16% → 3.68%); Fault-ID v4 0.302–0.913 ms/reading and up to 99.3% isolation.",
      },
      {
        heading: "Expected (to verify in field pilots)",
        status: "Expected",
        paragraph: "Fewer unplanned UPS/AGV outages and lower battery replacement waste.",
      },
    ],
  },
  relationships: {
    key: "relationships",
    title: "Customer Relationships",
    groups: [
      {
        items: [
          {
            lead: "Assisted onboarding",
            text: "sensor installation, bench calibration, and baseline cycling",
          },
          {
            lead: "Operator platform",
            text: "risk alerts (OK / WATCH / REPLACE-SOON) and health audit logs",
          },
          { lead: "Maintenance contract", text: "remote model calibration and firmware updates" },
          { lead: "Co-development pilots", text: "", stage: "S2" },
        ],
      },
    ],
  },
  segments: {
    key: "segments",
    title: "Customer Segments",
    groups: [
      {
        items: [
          {
            lead: "Beachhead",
            stage: "S2",
            text: "industrial sites with Li-ion UPS or backup power for critical loads lacking per-battery analytics",
          },
          {
            lead: "Decision makers",
            text: "plant reliability / facility managers; operations & safety leads influence; maintenance technicians operate",
          },
          {
            lead: "Next",
            stage: "S2–S3",
            text: "industrial battery maintenance & UPS service contractors",
          },
          {
            lead: "Future",
            stage: "S3",
            text: "warehouse AGV and autonomous mobile robot fleets; enterprise data centers",
          },
        ],
      },
    ],
  },
  channels: {
    key: "channels",
    title: "Channels",
    groups: [
      {
        items: [
          {
            lead: "Technical demonstrations",
            stage: "S1",
            text: "engineering showcases and live replay benchmarks",
          },
          {
            lead: "Direct B2B pilots",
            stage: "S2",
            text: "with industrial reliability and facility teams",
            sep: " ",
          },
          {
            lead: "Channel integrators",
            stage: "S2–S3",
            text: "UPS service providers and electrical contractors",
          },
          { lead: "OEM bundling", stage: "S3", text: "AGV and mobile robotics manufacturers" },
        ],
      },
    ],
  },
  revenue: {
    key: "revenue",
    title: "Revenue Streams",
    groups: [
      {
        heading: "Proposed — no revenue or pricing yet",
        status: "Proposed",
        items: [
          {
            lead: "One-time hardware & commissioning",
            text: "edge sensing node + calibration and installation fee",
          },
          {
            lead: "Recurring monitoring subscription",
            text: "per monitored battery string (platform alerts, health reports, model updates)",
          },
          {
            lead: "On-premise annual license",
            text: "air-gapped local deployment for restricted facilities",
          },
          {
            lead: "Paid pilot & enterprise SLAs",
            sep: "; ",
            text: "field calibration and fleet integration packages",
            stage: "S2–S3",
            stageEnd: true,
          },
        ],
      },
    ],
  },
  costs: {
    key: "costs",
    title: "Cost Structure",
    groups: [
      {
        items: [
          {
            lead: "R&D & bench validation",
            stage: "S1",
            text: "test cells, calibrated sensing hardware, offline training compute, safety interlock components",
          },
          {
            lead: "Productization",
            stage: "S2–S3",
            text: "industrial-grade sensors, enclosures, multi-cell isolation, electrical safety certification",
          },
          {
            lead: "Verified Prototype BOM",
            stage: "S1",
            text: "4,678 L.E. (≈ US$94) active RPi 5 (4 GB) station BOM (4,898 L.E. including 2 spare Samsung 25R cells)",
          },
          {
            lead: "Deployment",
            text: "site commissioning, reference calibration, operator training",
          },
          {
            lead: "Operations",
            text: "Appwrite cloud hosting, remote diagnostics, model maintenance",
          },
          {
            lead: "Primary cost driver",
            text: "field commissioning scales with installed sites; recurring subscription must cover service cost",
          },
        ],
      },
    ],
  },
  resources: {
    key: "resources",
    title: "Key Resources",
    groups: [
      {
        items: [
          {
            lead: "Edge & sensing stack",
            text: "Raspberry Pi 5 (4 GB, ARM64), 4,678 L.E. (≈ US$94) active BOM: GUM-audited INA219 (V/I), DS18B20 (cell T, τ = 38.5 s), DHT11 (ambient T, GPIO22), 4 A fuse + relay/MOSFET interlock",
          },
          {
            lead: "Verified models & benchmarks",
            text: "MATLAB-to-NumPy SOH/RUL (TREND-W + 25R ANN/RF/SVR/Ensemble) and Fault Track v4 physics-residual + CUSUM pipeline",
          },
          {
            lead: "Platform software",
            text: "Next.js 16 engineering platform integrated with Appwrite TablesDB and Realtime",
          },
          {
            lead: "Engineering methodology",
            text: "strict track isolation, cell-wise pre-registered splits, independent metrology verification, honest refusal logic",
          },
          {
            lead: "Required for scale",
            stage: "S2–S3",
            text: "industrial pilot access, multi-cell pack hardware, safety certification, B2B field service",
          },
        ],
      },
    ],
  },
};
