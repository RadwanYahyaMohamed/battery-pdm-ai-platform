/**
 * Business Model Canvas content, from the team's ISEF 2026 BMC
 * (docs/source/isef-bmc.pdf). Wording kept as on the canvas; only the mentors line
 * now reads "STEM school mentors". This is a PROPOSED model: no customers, partners or
 * revenue exist yet.
 */

export type Stage = "S1" | "S1–S2" | "S2" | "S2–S3" | "S3";
export type BmcStatus = "Current" | "Potential" | "Proposed" | "Demonstrated" | "Expected";

export interface BmcItem {
  /** Bold lead-in, if any (e.g. "Data acquisition"). */
  lead?: string;
  text: string;
  stage?: Stage;
  /** Put the stage pill after the text instead of after the lead-in. */
  stageEnd?: boolean;
  /** Separator between lead-in and text (default ": "). */
  sep?: string;
}

export interface BmcGroup {
  /** Optional sub-heading with a status word (e.g. "Current (academic, not commercial)"). */
  heading?: string;
  status?: BmcStatus;
  /** Plain paragraph shown instead of / before a list. */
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
  { code: "S1", title: "Prototype validation", current: true },
  { code: "S2", title: "Pilot deployment" },
  { code: "S3", title: "Commercial expansion" },
];

export const PROPOSED_NOTE = "Proposed model: no customers, partners or revenue yet.";

export const BMC: Record<BmcBlock["key"], BmcBlock> = {
  partners: {
    key: "partners",
    title: "Key Partnerships",
    groups: [
      {
        heading: "Current (academic, not commercial)",
        status: "Current",
        items: [
          {
            lead: "University supervision",
            text: "(Assiut University) and STEM school mentors",
            sep: " ",
          },
        ],
      },
      {
        heading: "Potential — none confirmed",
        status: "Potential",
        items: [
          {
            lead: "Li-ion battery & UPS suppliers",
            text: "cell datasheets and aging data; sales channel",
          },
          {
            lead: "Industrial sites",
            text: "pilot access to real duty cycles",
            stage: "S2",
            stageEnd: true,
          },
          {
            lead: "Battery maintenance firms",
            text: "installation and field service",
            stage: "S2–S3",
            stageEnd: true,
          },
          {
            lead: "AGV makers & integrators",
            text: "fleet access, bundling",
            stage: "S3",
            stageEnd: true,
          },
          {
            lead: "Universities & test labs",
            text: "independent validation and aging data (e.g. Aalborg University, suggested; not yet contacted)",
          },
          {
            lead: "Cloud / IoT providers",
            text: "hosted dashboard and secure telemetry, only where sites allow it",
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
            lead: "Data acquisition",
            stage: "S1",
            text: "V, I, T logging on the Pi 5 with data-quality checks",
          },
          { lead: "Sensor calibration", stage: "S1", text: "INA219, DS18B20, DHT11" },
          {
            lead: "RUL model",
            stage: "S1",
            text: "developed and evaluated offline; next, improve generalization on independent aging data",
          },
          {
            lead: "Fault diagnosis",
            stage: "S1",
            text: "taxonomy and dataset screening done; class selection and training in progress",
          },
          {
            lead: "Edge deployment",
            stage: "S1",
            text: "inference on the Pi 5; measure latency and memory",
          },
          { lead: "Dashboard", stage: "S1–S2", text: "history, alerts, health reports" },
          { lead: "Pilot installation", stage: "S2", text: "per-battery baseline on site" },
          { lead: "Scale-up", stage: "S3", text: "multi-cell hardware, safety certification" },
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
          "Problem: backup batteries fail without warning or are replaced while still healthy; alarms protect but cannot explain causes or forecast life.",
        items: [
          {
            lead: "Early abnormality detection",
            text: "flags abnormal conditions and probable type (in development)",
          },
          { lead: "Health & RUL", text: "remaining life as a range for replacement planning" },
          { lead: "Condition-based maintenance", text: "instead of fixed calendars" },
          { lead: "Edge inference on site", text: "no continuous cloud link needed" },
          { lead: "Retrofit add-on", text: "independent of the battery vendor" },
        ],
      },
      {
        heading: "Demonstrated (offline, NASA data)",
        status: "Demonstrated",
        paragraph:
          "Health within ≈ 0.5 percentage points; RUL error 8.7 vs 12.6 cycles (baseline) on similar cells; not yet transferable to differently aged cells.",
      },
      {
        heading: "Expected (to verify in pilots)",
        status: "Expected",
        paragraph: "Fewer unplanned outages and premature replacements.",
      },
    ],
  },
  relationships: {
    key: "relationships",
    title: "Customer Relationships",
    groups: [
      {
        items: [
          { lead: "Assisted onboarding", text: "installation, calibration, baseline cycles" },
          { lead: "Dashboard", text: "alerts, periodic health reports" },
          { lead: "Support contract", text: "remote updates" },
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
            text: "industrial sites with Li-ion UPS or backup power for critical loads, without per-battery analytics",
          },
          {
            lead: "Payer",
            text: "plant maintenance / facility manager; operations and safety leads influence; technicians use it",
          },
          { lead: "Next", stage: "S2–S3", text: "battery maintenance service providers" },
          {
            lead: "Future",
            stage: "S3",
            text: "Li-ion AGV and forklift fleets; data centres (incumbent systems, high entry bar)",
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
          { lead: "Demonstrations", stage: "S1", text: "ISEF and industry events" },
          {
            lead: "Direct B2B pilots",
            stage: "S2",
            text: "with plant maintenance teams",
            sep: " ",
          },
          {
            lead: "Resellers / installers",
            stage: "S2–S3",
            text: "maintenance providers, UPS integrators",
          },
          { lead: "OEM bundling", stage: "S3", text: "AGV integrators" },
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
          { lead: "One-time", text: "monitoring hardware + installation and calibration fee" },
          {
            lead: "Recurring (core)",
            text: "subscription per monitored battery or string (dashboard, alerts, reports, model updates)",
          },
          { lead: "Annual licence", text: "on-premise software for sites without cloud" },
          {
            lead: "Service contracts",
            sep: "; ",
            text: "paid pilots and enterprise packages",
            stage: "S2–S3",
            stageEnd: true,
          },
          { lead: "R&D grants", text: "", stage: "S1" },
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
            lead: "R&D, one-time",
            stage: "S1",
            text: "components and test cells, MATLAB licence, sensor calibration, safety testing",
          },
          {
            lead: "Product engineering",
            stage: "S2–S3",
            text: "industrial sensors, enclosure, fusing and protection, multi-cell scaling, electrical-safety certification",
          },
          { lead: "Per-unit cost of goods", text: "edge computer, sensors, enclosure, wiring" },
          { lead: "Deployment", text: "installation, calibration, site visits, training" },
          {
            lead: "Recurring operations",
            text: "support, model updates, hosting where cloud is used",
          },
          { lead: "Go-to-market", text: "demonstrations, pilots, documentation" },
          {
            lead: "Main cost driver",
            text: "field service grows with installed sites; the subscription must cover each site's cost to serve",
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
            lead: "Hardware",
            text: "Raspberry Pi 5 (4 GB) edge unit; INA219 (V, I), DS18B20 (cell temperature), DHT11 (ambient); single-cell 18650 test rig with protected charging",
          },
          {
            lead: "Models & data",
            text: "Random Forest RUL model (offline, NASA aging data); fault-diagnosis model in development; screened fault datasets",
          },
          {
            lead: "Software",
            text: "edge acquisition and inference pipeline; web IoT dashboard",
          },
          {
            lead: "People",
            text: "battery, machine-learning and embedded-systems skills; academic supervision",
          },
          {
            lead: "Know-how",
            text: "two-model pipeline (diagnosis and RUL kept separate), sensor calibration procedure, leakage-safe validation",
          },
          {
            lead: "Still needed",
            stage: "S2–S3",
            text: "pilot site access, multi-cell hardware, certification know-how, B2B sales",
          },
        ],
      },
    ],
  },
};
