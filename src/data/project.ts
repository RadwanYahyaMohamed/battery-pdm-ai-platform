/**
 * REAL PROJECT CONTENT (not demo data).
 * Single source of truth: the ISEF 2026 poster, project EBED-10
 * (docs/source/isef-poster-EBED-10.pdf). Do not add numbers that are not on the poster.
 */

export type Status =
  "completed" | "in-progress" | "planned" | "partially-evidenced" | "planned-verify" | "pending";

export const PROJECT = {
  code: "EBED-10",
  fair: "ISEF 2026",
  category: "Embedded Systems",
  title:
    "A Predictive Maintenance System for Industrial Batteries Using Edge AI for Fault Diagnosis and Remaining Useful Life Estimation",
  keywords: [
    "Lithium-Ion Batteries",
    "Predictive Maintenance",
    "Fault Diagnosis",
    "Remaining Useful Life (RUL)",
    "Edge Computing",
    "Internet of Things (IoT)",
    "MATLAB",
    "Information and Communication Technology (ICT)",
  ],
  team: ["Radwan Yahia Mohamed", "Amr Mousa"],
  supervision: {
    institution: "Assiut University",
    /** Placeholder until the supervisor's name is confirmed. */
    supervisor: null as string | null,
  },
} as const;

/** Text with optional reference markers. `refs` are 1-based poster reference numbers. */
export interface CitedText {
  text: string;
  refs?: number[];
}

export const ABSTRACT: CitedText[] = [
  {
    text: "Battery reliability matters as industrial equipment is electrified.",
    refs: [1],
  },
  {
    text: "Reactive maintenance acts after failure, scheduled replacement ignores each battery's condition, and fixed thresholds cannot identify fault causes or forecast remaining life.",
  },
  {
    text: "A single-cell 18650 test station was built around a Raspberry Pi 5 to measure voltage, current and cell-surface temperature (ambient temperature for context), and to run two separately trained models at the edge: fault diagnosis and remaining useful life (RUL) estimation.",
  },
  {
    text: "The RUL track was trained and tested offline on NASA aging data with leave-one-battery-out validation.",
    refs: [2],
  },
  {
    text: "A Random Forest reduced the mean absolute error from 12.6 to 8.7 cycles versus a trend baseline (3 cells) and estimated state of health within 0.5 percentage points on 5 cells, but did not generalize to a cell from a different test campaign.",
  },
  { text: "Fault-model training and on-device timing tests are in progress." },
];

export const RESEARCH_PROBLEM: CitedText[] = [
  {
    text: "Threshold-based protection reacts only after a limit is crossed; by design, it neither classifies the cause of an abnormal signal nor forecasts remaining life.",
  },
  {
    text: "Meeting both needs requires two different tasks: fault diagnosis, which classifies the present condition, and remaining useful life (RUL) estimation, which predicts the cycles left before a declared end-of-life threshold.",
    refs: [3],
  },
  { text: "RUL is harder because cells from one batch can age at different rates.", refs: [4] },
];

export const TWO_TASKS = [
  {
    key: "fault",
    title: "Fault diagnosis",
    kind: "Classification",
    question: "What is the cell's condition right now?",
    output: "A fault class for the present data window",
    href: "/fault-diagnosis",
  },
  {
    key: "rul",
    title: "RUL estimation",
    kind: "Regression",
    question: "How many cycles are left before end of life?",
    output: "Cycles left to a declared capacity threshold (1.4 Ah or 1.6 Ah)",
    href: "/rul",
  },
] as const;

/** Word for word from the poster. */
export const RESEARCH_QUESTION =
  "Can a Raspberry Pi 5 edge system, using voltage, current and surface-temperature measurements from a single 18650 lithium-ion cell, run two independently trained models that (1) classify documented fault conditions with at least 80% accuracy and (2) estimate remaining useful life to a declared capacity threshold with quantified error, each returning a result within two seconds of a complete data window?";

export const QUESTION_TARGETS = [
  { value: "≥ 80%", label: "fault-classification accuracy" },
  { value: "Quantified", label: "RUL error to a capacity threshold" },
  { value: "≤ 2 s", label: "per result, after a complete data window" },
] as const;

export const BACKGROUND: { stat: string; statLabel: string; text: string; refs: number[] }[] = [
  {
    stat: "45%",
    statLabel: "of impactful data-center outages in 2025 were power-related",
    text: "Power-related incidents caused 45% of impactful data-center outages in 2025, UPS failures were the most-cited cause, and lithium-ion UPS batteries are a contributing factor in rising fire incidents, partly reflecting rapid build-out.",
    refs: [5],
  },
  {
    stat: "8–12%",
    statLabel: "estimated saving of condition-based over preventive maintenance",
    text: "Condition-based maintenance is estimated to save 8–12% over preventive maintenance alone. This is a general estimate, not a battery-specific result.",
    refs: [6],
  },
  {
    stat: "Edge",
    statLabel: "processing near the data source",
    text: "Edge computing processes data near its source, reducing response time and bandwidth use, which suits local battery monitoring.",
    refs: [7],
  },
  {
    stat: "RF",
    statLabel: "random-forest frameworks for battery PdM",
    text: "Random-forest frameworks have been proposed for lithium-ion battery predictive maintenance.",
    refs: [8],
  },
];

export const DATA_PREPARATION = [
  {
    step: 1,
    title: "Source data (RUL)",
    text: "NASA PCoE aging set: all 34 cells inspected; 5 match the rig conditions (24 °C, 2 A constant-current discharge).",
    chips: ["B0005", "B0006", "B0007", "B0018", "B0036"],
    refs: [2],
  },
  {
    step: 2,
    title: "Cleaning & labels",
    text: "One row per discharge cycle. Capacity outliers (> 0.15 Ah from the 6-neighbour median) removed: 3 readings. Label = cycles left until end of life (1.4 Ah or 1.6 Ah).",
    chips: ["1 row / cycle", "3 outliers removed", "EOL 1.4 Ah · 1.6 Ah"],
  },
  {
    step: 3,
    title: "Features (V, I, T, time)",
    text: "6 per-cycle features. Cycle index, capacity and impedance are excluded to prevent leakage.",
    chips: [
      "4.0 → 3.0 V time",
      "3.8 → 3.4 V time",
      "Voltage slope",
      "Temperature rise",
      "Time to peak T",
      "Energy",
    ],
  },
  {
    step: 4,
    title: "Split & fault data",
    text: "Leave-one-battery-out: the test cell is never seen in training. Fault-diagnosis data are prepared separately; the class set is in progress.",
    chips: ["Leave-one-battery-out", "Fault data separate"],
  },
] as const;

export const TRAINING_STEPS = [
  {
    step: 1,
    title: "Split by cell",
    text: "Each cell is held out once; no cycle of the test cell is used in training (no row-level leakage).",
  },
  {
    step: 2,
    title: "Baseline first",
    text: "The Random Forest is compared with a linear fit of the test cell's own capacity history, extrapolated to end of life. Feature sets were fixed before each test.",
  },
  {
    step: 3,
    title: "Evaluate",
    text: "Per held-out cell: MAE, RMSE, R², bias (pred − true), and MAE in early, mid and late life.",
  },
] as const;

export const MODEL_SPEC = {
  name: "Random Forest regressor",
  details: ["200 bagged trees", "Minimum leaf size 5", "Seed 42", "MATLAB fitrensemble"],
  folds: [
    { eol: "EOL 1.4 Ah", folds: 3 },
    { eol: "EOL 1.6 Ah", folds: 5 },
  ],
  faultPlan:
    "Fault model (planned): same protocol with a run-wise split; confusion matrix, macro-F1, balanced accuracy.",
} as const;

export const HARDWARE_STEPS = [
  {
    step: 1,
    title: "Protected charging",
    text: "TP4056 module, CC/CV to 4.2 V",
  },
  {
    step: 2,
    title: "Switched load",
    text: "5 Ω discharge load, switched by relay + MOSFET",
  },
  {
    step: 3,
    title: "Sensing",
    text: "INA219 V/I · DS18B20 cell temperature · DHT11 ambient temperature",
  },
  {
    step: 4,
    title: "IoT monitoring dashboard",
    text: "History and results on this web dashboard",
  },
] as const;

export const WORKFLOW = {
  acquisition: {
    title: "Data acquisition",
    text: "INA219 and DS18B20 sensors measure the voltage, current and surface temperature of a single 18650 cell.",
  },
  preprocessing: {
    title: "Preprocessing",
    text: "The Raspberry Pi 5 timestamps, cleans and checks the readings, then extracts features.",
  },
  fault: {
    title: "Fault diagnosis model",
    text: "A classifier trained on documented datasets identifies battery fault conditions.",
  },
  rul: {
    title: "RUL estimation model",
    text: "A separate regression model, trained offline on NASA data, estimates remaining useful cycles.",
  },
  edge: {
    title: "Edge inference",
    text: "The two trained models run locally on the Raspberry Pi 5 to produce diagnostic and RUL outputs.",
  },
  dashboard: {
    title: "Dashboard",
    text: "The results are displayed on a dashboard, with optional cloud connectivity.",
  },
} as const;

export interface Material {
  item: string;
  spec?: string;
  quantity: string;
  usage: string;
  /** Price as printed on the poster, in Egyptian pounds (L.E). */
  price: string;
  source: "RAM Electronics" | "Makers Electronics";
}

/**
 * Poster Table 1. Item, quantity, price and source match the poster exactly.
 * On the poster the usage column is shifted by one row from the DS18B20 row down; the usage
 * texts here are re-aligned to their items (MOSFET usage per the team's correction).
 */
export const MATERIALS: Material[] = [
  {
    item: "Raspberry Pi 5",
    spec: "4 GB RAM (used)",
    quantity: "1 board",
    usage:
      "Acquires sensor data, computes condition indicators, executes model inference locally, logs records.",
    price: "4000 L.E",
    source: "RAM Electronics",
  },
  {
    item: "18650 Li-ion battery",
    spec: "3.7 V, 2000 mAh",
    quantity: "1 cell",
    usage: "Test cell for all live measurement, calibration, and monitoring.",
    price: "95 L.E",
    source: "RAM Electronics",
  },
  {
    item: "INA219 DC current and voltage sensor",
    quantity: "1 module",
    usage: "Measures cell current and voltage during charge and discharge.",
    price: "110 L.E",
    source: "Makers Electronics",
  },
  {
    item: "DS18B20 waterproof temperature sensor",
    quantity: "2 probes",
    usage: "One probe measures cell surface temperature; the second measures ambient temperature.",
    price: "85 L.E",
    source: "RAM Electronics",
  },
  {
    item: "TP4056 charging module with protection",
    quantity: "3 modules",
    usage:
      "Charges the cell within manufacturer limits; three units are purchased so the one with the lowest termination voltage can be selected.",
    price: "15 L.E each",
    source: "Makers Electronics",
  },
  {
    item: "Power resistor",
    spec: "10 Ω, 5 W",
    quantity: "4 resistors",
    usage:
      "Two in parallel form the 5 Ω discharge load; two held as spares or for an optional higher-current configuration.",
    price: "4 L.E each",
    source: "Makers Electronics",
  },
  {
    item: "Relay module",
    spec: "1 channel, 5 V",
    quantity: "1 module",
    usage:
      "Isolates the charger input from the supply during discharge, so cycling proceeds unattended.",
    price: "30 L.E",
    source: "Makers Electronics",
  },
  {
    item: "IRLZ44N N-channel MOSFET",
    quantity: "1 transistor",
    usage: "Switches the discharge load.",
    price: "75 L.E",
    source: "RAM Electronics",
  },
];

export const MATERIALS_NOTE =
  "The DHT11 ambient sensor used on the rig is not itemised in Table 1.";

export const APPLICATIONS = {
  intro:
    "Intended use cases are industrial battery systems where unexpected battery loss interrupts operation and replacement timing matters.",
  cases: [
    {
      title: "UPS and backup-power batteries",
      text: "In data centers, UPS failures are the most-cited cause of power-related outages.",
      refs: [5],
    },
    {
      title: "Battery-powered material handling",
      text: "Vehicles such as automated guided vehicles (AGVs) that stop when their battery fails.",
    },
  ],
  benefits: [
    "Condition-based replacement",
    "Earlier recognition of abnormal behavior",
    "Local alerts with dashboard history",
  ],
  limitation:
    "The current prototype monitors one 18650 cell on a test station; scaling to battery packs and industrial batteries is a future step that has not been demonstrated.",
} as const;

export const RELEVANCE = {
  grandChallenge: "Increase the industrial and agricultural base of Egypt",
  goals: [
    {
      code: "SDG 9",
      title: "Industry, innovation and infrastructure",
      text: "More resource-efficient, technology-upgraded industry.",
    },
    {
      code: "SDG 12",
      title: "Responsible consumption and production",
      text: "Less battery waste through better-informed replacement.",
    },
  ],
  agenda: "Egypt's National Agenda for Sustainable Development (Egypt Vision 2030)",
  refs: [9],
} as const;

export const PROJECT_STATUS: { title: string; status: Status; label: string; text: string }[] = [
  {
    title: "Offline models on public data",
    status: "partially-evidenced",
    label: "Partially evidenced",
    text: "RUL and health results on NASA aging data with leave-one-battery-out validation. The fault classifier is not trained yet.",
  },
  {
    title: "Sensor calibration",
    status: "completed",
    label: "Completed",
    text: "INA219 (V, I), DS18B20 and DHT11 calibrated against reference instruments; 3 calibration sheets.",
  },
  {
    title: "Rig measurements on one cell",
    status: "planned-verify",
    label: "Planned / verify",
    text: "Live cycling of the 18650 test cell on the rig.",
  },
  {
    title: "Edge deployment and latency test on the Pi",
    status: "planned-verify",
    label: "Planned / verify",
    text: "Run both models on the Raspberry Pi 5 and measure timing and memory.",
  },
];

export const PURPOSE =
  "To evaluate, on low-cost edge hardware, whether raw cell measurements can yield a fault diagnosis and a separate RUL estimate, and to report where each works and where it does not.";

export const NEXT_STEPS: CitedText[] = [
  { text: "Fix the fault classes and train and test the classifier." },
  { text: "Measure latency, throughput and memory on the Raspberry Pi 5." },
  { text: "Track health live on the rig cell against coulomb-counted capacity." },
  {
    text: "Select the RUL forecaster on independent aging data, for example an Aalborg University dataset (candidate, not yet obtained).",
    refs: [13],
  },
  { text: "Report RUL as a narrowing range with an “insufficient data” state." },
];

export const CONCLUSION: string[] = [
  "Two separate models were defined, each with its own data, labels and metrics.",
  "Offline, health was estimated from V/I/T features within about 0.5 percentage points, and a Random Forest beat a trend baseline on similar cells (MAE 8.7 vs 12.6 cycles).",
  "Remaining cycles did not transfer to a cell aged differently, so RUL will be reported as a range from the cell's own trend.",
  "Fault diagnosis and edge timing are not yet evaluated; no industrial performance is claimed.",
];

export interface Reference {
  n: number;
  text: string;
  url?: string;
}

/** Poster references, same order and numbering. */
export const REFERENCES: Reference[] = [
  {
    n: 1,
    text: "International Energy Agency, “Global EV Outlook 2026,” IEA, Paris, France, 2026.",
    url: "https://www.iea.org/reports/global-ev-outlook-2026",
  },
  {
    n: 2,
    text: "B. Saha and K. Goebel, “Battery Data Set,” NASA Prognostics Data Repository, NASA Ames Research Center, 2007.",
    url: "https://data.nasa.gov/dataset/li-ion-battery-aging-datasets",
  },
  {
    n: 3,
    text: "J. Kong et al., “Review on lithium-ion battery PHM from the perspective of key PHM steps,” Chin. J. Mech. Eng., vol. 37, Art. no. 71, 2024.",
    url: "https://doi.org/10.1186/s10033-024-01055-z",
  },
  {
    n: 4,
    text: "A. Devie, G. Baure, and M. Dubarry, “Intrinsic variability in the degradation of a batch of commercial 18650 lithium-ion cells,” Energies, vol. 11, no. 5, Art. no. 1031, 2018.",
    url: "https://doi.org/10.3390/en11051031",
  },
  {
    n: 5,
    text: "D. Donnellan, A. Lawrence, and R. Weinschenk, “Annual Outage Analysis 2026,” Uptime Institute Intelligence, Report 201, May 2026.",
    url: "https://intelligence.uptimeinstitute.com/resource/annual-outage-analysis-2026",
  },
  {
    n: 6,
    text: "G. P. Sullivan et al., “Operations & Maintenance Best Practices, Release 3.0,” PNNL for U.S. DOE FEMP, Aug. 2010.",
    url: "https://www.osti.gov/biblio/1220381",
  },
  {
    n: 7,
    text: "W. Shi, J. Cao, Q. Zhang, Y. Li, and L. Xu, “Edge computing: Vision and challenges,” IEEE Internet Things J., vol. 3, no. 5, pp. 637–646, 2016.",
    url: "https://doi.org/10.1109/JIOT.2016.2579198",
  },
  {
    n: 8,
    text: "R. S. Kumar et al., “Hybrid machine learning framework for predictive maintenance and anomaly detection in lithium-ion batteries using enhanced random forest,” Sci. Rep., vol. 15, Art. no. 5810, 2025.",
    url: "https://doi.org/10.1038/s41598-025-90810-w",
  },
  {
    n: 9,
    text: "United Nations, “The 17 Goals,” Dept. of Economic and Social Affairs.",
    url: "https://sdgs.un.org/goals",
  },
  {
    n: 10,
    text: "Texas Instruments, “INA219 zero-drift, bidirectional current/power monitor with I2C interface,” datasheet, Rev. G, 2015.",
    url: "https://www.ti.com/lit/ds/symlink/ina219.pdf",
  },
  {
    n: 11,
    text: "Maxim Integrated, “DS18B20 programmable resolution 1-Wire digital thermometer,” datasheet, 2019.",
    url: "https://www.analog.com/media/en/technical-documentation/datasheets/ds18b20.pdf",
  },
  {
    n: 12,
    // The poster gives no URL for this datasheet.
    text: "Aosong Electronics, “DHT11 humidity & temperature sensor,” datasheet, n.d.",
  },
  {
    n: 13,
    text: "S. B. Vilsen and D.-I. Stroe, “Lithium-ion battery degradation dataset based on a realistic forklift operation profile,” Mendeley Data, v2, Aalborg University, 2023.",
    url: "https://doi.org/10.17632/yz4pttm73n.2",
  },
];
