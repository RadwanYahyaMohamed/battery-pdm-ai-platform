/**
 * Every image used on the site, with alt text, intrinsic size and credit.
 * Keep docs/image-credits.md in sync when adding images.
 */
export interface ImageCredit {
  author: string;
  source:
    | "Wikimedia Commons"
    | "Flickr"
    | "Unsplash"
    | "Project Reference Library"
    | "Project team (self-made)";
  title: string;
  pageUrl: string;
  license:
    | "CC0 1.0"
    | "Public Domain Mark 1.0"
    | "CC BY 2.0"
    | "CC BY 4.0"
    | "Unsplash License"
    | "Editorial / Reference"
    | "Project asset";
  licenseUrl?: string;
  /** True when the license asks for attribution (shown on the Settings page). */
  attributionRequired: boolean;
}

export interface SiteImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit: ImageCredit;
}

const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/";
const PDM = "https://creativecommons.org/publicdomain/mark/1.0/";
const UNSPLASH = "https://unsplash.com/license";

/** Unsplash License: free to use, attribution appreciated but not required. */
const unsplash = (author: string, title: string, pageUrl: string): ImageCredit => ({
  author,
  source: "Unsplash",
  title,
  pageUrl,
  license: "Unsplash License",
  licenseUrl: UNSPLASH,
  attributionRequired: false,
});

const TEAM: ImageCredit = {
  author: "Battery PdM Engineering Lab",
  source: "Project team (self-made)",
  title: "Self-made asset",
  pageUrl: "",
  license: "Project asset",
  attributionRequired: false,
};

const labCredit = (title: string): ImageCredit => ({
  author: "Battery PdM Engineering Lab",
  source: "Project team (self-made)",
  title,
  pageUrl: "",
  license: "Project asset",
  attributionRequired: false,
});

const referenceCredit = (title: string, author = "Curated Technical Reference"): ImageCredit => ({
  author,
  source: "Project Reference Library",
  title,
  pageUrl: "",
  license: "Editorial / Reference",
  attributionRequired: false,
});

export const IMAGES = {
  /* ── Curated Reference Hardware & Industrial Photography ── */
  curatedSamsung25r: {
    src: "/images/curated/samsung-inr18650-25r.webp",
    alt: "Two green Samsung SDI INR18650-25R cylindrical lithium-ion cells on a clean studio backdrop",
    width: 600,
    height: 600,
    credit: referenceCredit(
      "Samsung SDI INR18650-25R Cylindrical Cells",
      "Samsung SDI / Reference",
    ),
  },
  curatedRpi5: {
    src: "/images/curated/raspberry-pi-5-board.webp",
    alt: "Top-down view of the Raspberry Pi 5 single-board computer showing Broadcom BCM2712 SoC, 40-pin GPIO header, RP1 controller, and PCIe lane",
    width: 1280,
    height: 946,
    credit: referenceCredit(
      "Raspberry Pi 5 Single-Board Computer (Top View)",
      "Raspberry Pi / Reference",
    ),
  },
  curatedTesvoltBess: {
    src: "/images/curated/tesvolt-bess.webp",
    alt: "Two containerized Tesvolt utility-scale lithium-ion battery energy storage system enclosures installed on concrete pads",
    width: 1280,
    height: 720,
    credit: referenceCredit(
      "Tesvolt Containerized Battery Energy Storage System",
      "Tesvolt / Reference",
    ),
  },
  curatedAgvFleet: {
    src: "/images/curated/warehouse-agv-fleet.webp",
    alt: "Autonomous guided vehicle towing stacked industrial pallet carts across an automated logistics warehouse floor",
    width: 1280,
    height: 853,
    credit: referenceCredit(
      "Industrial Autonomous Guided Vehicle (AGV) Fleet",
      "Reference Archive",
    ),
  },
  curatedDatacenterAisle: {
    src: "/images/curated/datacenter-white-aisle.webp",
    alt: "Bright modern white data-center aisle lined with perforated high-density server and backup power cabinets",
    width: 1280,
    height: 854,
    credit: referenceCredit("Modern Data-Center White Server Cabinet Aisle", "Reference Archive"),
  },
  curatedDatacenterHall: {
    src: "/images/curated/datacenter-power-hall.webp",
    alt: "Wide data-center infrastructure hall with overhead busways, server frames, and modular UPS power enclosures",
    width: 1280,
    height: 719,
    credit: referenceCredit("Industrial Data-Center Power & Server Hall", "Reference Archive"),
  },
  curatedUpsPdu: {
    src: "/images/curated/ups-pdu-rack.webp",
    alt: "Uninterruptible power supply battery backup units wired to a rack-mounted power distribution unit",
    width: 848,
    height: 1110,
    credit: referenceCredit("Rack UPS Battery Backup & PDU Distribution", "Reference Archive"),
  },
  curatedBatteryCabinets: {
    src: "/images/curated/industrial-battery-cabinets.webp",
    alt: "Rows of clean white modular industrial battery storage cabinets under suspended power bus bars",
    width: 764,
    height: 955,
    credit: referenceCredit("Modular Industrial Battery Storage Cabinets", "Reference Archive"),
  },
  curatedDesertBess: {
    src: "/images/curated/utility-bess-desert-panoramic.webp",
    alt: "Aerial panoramic photograph of a utility-scale desert solar farm and containerized battery energy storage station",
    width: 1280,
    height: 720,
    credit: {
      author: "Bureau of Land Management California",
      source: "Wikimedia Commons",
      title: "Desert Sunlight / Blythe Utility-Scale Battery Energy Storage System",
      pageUrl: "https://www.flickr.com/photos/50976304@N07/52945816430",
      license: "Public Domain Mark 1.0",
      licenseUrl: PDM,
      attributionRequired: false,
    },
  },
  curatedSolarBess: {
    src: "/images/curated/solar-bess-plant.webp",
    alt: "Wide aerial view of utility-scale photovoltaic arrays paired with rows of containerized battery energy storage units",
    width: 1280,
    height: 720,
    credit: {
      author: "Bureau of Land Management California",
      source: "Wikimedia Commons",
      title: "Utility-Scale Solar PV & BESS Station (Aerial Overview)",
      pageUrl: "https://www.flickr.com/photos/50976304@N07/52945816430",
      license: "Public Domain Mark 1.0",
      licenseUrl: PDM,
      attributionRequired: false,
    },
  },

  /* ── Real Laboratory Calibration Photos (9 verified photos across 3 sensors) ── */
  labIna219_1: {
    src: "/images/lab/ina219-1.webp",
    alt: "Overhead view of the INA219 calibration bench showing GW Instek DC power supply, Raspberry Pi 5, breadboard, INA219 I2C breakout, and 47 ohm 5 watt ceramic load resistor",
    width: 960,
    height: 1280,
    credit: labCredit("INA219 Hardware Wiring & Breadboard Bench (22 Nov 2026)"),
  },
  labIna219_2: {
    src: "/images/lab/ina219-2.webp",
    alt: "Live PiCalib acquisition dashboard at Plateau P5 reading 11.692 V, 238.0 mA, and 49.1 ohm beside the GW Instek 12.1 V / 0.24 A laboratory power supply",
    width: 1600,
    height: 1200,
    credit: labCredit("INA219 Bench DC Power Supply & Live Plateau P5 Measurement (22 Nov 2026)"),
  },
  labIna219_3: {
    src: "/images/lab/ina219-3.webp",
    alt: "Real-time PiCalib dual-axis calibration dashboard logging INA219 step sweeps at 8.592 V and 103.0 mA over Raspberry Pi 5 I2C 0x40",
    width: 720,
    height: 1280,
    credit: labCredit("INA219 Real-Time PiCalib Dual-Axis Sweep Capture (22 Nov 2026)"),
  },
  labDs18b20_1: {
    src: "/images/lab/ds18b20-1.webp",
    alt: "Top-down view of the DS18B20 1-Wire hardware calibration bench showing Raspberry Pi 5, breadboard with 4.7 kilohm pull-up resistor, waterproof stainless-steel probe, and 0.0 C crushed ice-water bath",
    width: 1600,
    height: 1200,
    credit: labCredit("DS18B20 1-Wire Ice-Bath Calibration Bench (23 Nov 2026)"),
  },
  labDs18b20_2: {
    src: "/images/lab/ds18b20-2.webp",
    alt: "Upper fixed-point calibration setup with DS18B20 stainless-steel tip suspended mid-vessel in boiling water (99.5 to 99.8 C) while PiCalib records 99.31 C",
    width: 1600,
    height: 900,
    credit: labCredit("DS18B20 Boiling-Water Fixed-Point Calibration (23 Nov 2026)"),
  },
  labDs18b20_3: {
    src: "/images/lab/ds18b20-3.webp",
    alt: "Real-time Raspberry Pi 5 PiCalib thermal calibration dashboard capturing steady-state DS18B20 ice-bath equilibrium at 0.56 C with sigma 0.022 C across 130 logged samples",
    width: 1600,
    height: 939,
    credit: labCredit("DS18B20 PiCalib Ice-Bath Equilibrium Dashboard (23 Nov 2026)"),
  },
  labDht11_1: {
    src: "/images/lab/dht11-1.webp",
    alt: "Top-down view of the Raspberry Pi 5 dry-air thermal calibration bench showing DHT11 sensor on GPIO17 positioned side-by-side with the calibrated DS18B20 reference probe",
    width: 1600,
    height: 1200,
    credit: labCredit("DHT11 & Calibrated DS18B20 Co-Located Dry-Air Bench (23 Nov 2026)"),
  },
  labDht11_2: {
    src: "/images/lab/dht11-2.webp",
    alt: "Complete side-by-side dry-air calibration setup with co-located DHT11 and DS18B20 sensors alongside the workstation logging live paired telemetry (290 samples; 27.50 C vs 27.9 C, 39.0% RH)",
    width: 1600,
    height: 1200,
    credit: labCredit("DHT11 Complete Dry-Air Calibration Setup & Live Stream (23 Nov 2026)"),
  },
  labDht11_3: {
    src: "/images/lab/dht11-3.webp",
    alt: "Close-up of PiCalib thermal calibration dashboard showing steady-state ambient equilibrium between DS18B20 reference (27.50 C) and DHT11 (27.9 C, 39.0% RH, dew point 12.7 C, 287 logged)",
    width: 1600,
    height: 1200,
    credit: labCredit("DHT11 PiCalib Steady-State Paired Equilibrium Capture (23 Nov 2026)"),
  },

  /* ── Existing Verified Stock Assets (preserved for full compatibility) ── */
  heroCells: {
    src: "/images/hero/18650-lithium-ion-cells.webp",
    alt: "Two cylindrical lithium-ion cells (18650 and 21700 format) resting in a yellow holder",
    width: 1600,
    height: 1200,
    credit: {
      author: "Sevenethics",
      source: "Wikimedia Commons",
      title: "18650 and 21700 lithium ion battery cell",
      pageUrl: "https://commons.wikimedia.org/w/index.php?curid=161583411",
      license: "CC0 1.0",
      licenseUrl: CC0,
      attributionRequired: false,
    },
  },
  heroEnergy: {
    src: "/images/hero/plasma-energy-abstract.webp",
    alt: "Violet electric filaments reaching out from the centre of a plasma globe",
    width: 1023,
    height: 677,
    credit: {
      author: "romainguy",
      source: "Flickr",
      title: "Electric Storm",
      pageUrl: "https://www.flickr.com/photos/24046097@N00/3712378856",
      license: "CC0 1.0",
      licenseUrl: CC0,
      attributionRequired: false,
    },
  },
  bess: {
    src: "/images/sections/battery-energy-storage-system.webp",
    alt: "Aerial view of rows of containerised battery energy storage units in a desert solar plant",
    width: 1024,
    height: 576,
    credit: {
      author: "Bureau of Land Management California (blmcalifornia)",
      source: "Flickr",
      title: "Desert Sunlight Battery Energy Storage System",
      pageUrl: "https://www.flickr.com/photos/50976304@N07/52945816430",
      license: "Public Domain Mark 1.0",
      licenseUrl: PDM,
      attributionRequired: false,
    },
  },
  factory: {
    src: "/images/sections/industrial-factory-hall.webp",
    alt: "Wide industrial factory hall with a steel roof truss and tall windows",
    width: 1024,
    height: 683,
    credit: {
      author: "kasuog",
      source: "Flickr",
      title: "the factory hall",
      pageUrl: "https://www.flickr.com/photos/145427818@N02/41300396520",
      license: "Public Domain Mark 1.0",
      licenseUrl: PDM,
      attributionRequired: false,
    },
  },
  raspberryPi: {
    src: "/images/curated/raspberry-pi-5-board.webp",
    alt: "Top-down view of the Raspberry Pi 5 single-board computer showing Broadcom BCM2712 SoC and 40-pin GPIO header",
    width: 1280,
    height: 946,
    credit: referenceCredit(
      "Raspberry Pi 5 Single-Board Computer (Top View)",
      "Raspberry Pi / Reference",
    ),
  },
  circuit: {
    src: "/images/sections/circuit-board-macro.webp",
    alt: "Macro photograph of a dark circuit board with gold pads and small resistors",
    width: 1024,
    height: 680,
    credit: {
      author: "D Coetzee",
      source: "Flickr",
      title: "Macro shot of a circuit board",
      pageUrl: "https://www.flickr.com/photos/29507259@N02/3777753546",
      license: "CC0 1.0",
      licenseUrl: CC0,
      attributionRequired: false,
    },
  },
  bms: {
    src: "/images/sections/battery-bms-boards.webp",
    alt: "Three green battery management system boards for lithium cells on a grey background",
    width: 1200,
    height: 1200,
    credit: {
      author: "Retired electrician",
      source: "Wikimedia Commons",
      title: "Generic Chinese 3S, 4S, 6S BMS boards for lithium batteries 01",
      pageUrl: "https://commons.wikimedia.org/w/index.php?curid=112489499",
      license: "CC0 1.0",
      licenseUrl: CC0,
      attributionRequired: false,
    },
  },
  labBench: {
    src: "/images/sections/electronics-lab-bench.webp",
    alt: "Electronics workbench with bench instruments, storage drawers and a window",
    width: 1024,
    height: 683,
    credit: {
      author: "geekabit",
      source: "Flickr",
      title: "electronics-workbench",
      pageUrl: "https://www.flickr.com/photos/184075130@N04/52512158193",
      license: "CC0 1.0",
      licenseUrl: CC0,
      attributionRequired: false,
    },
  },
  appBackupPower: {
    src: "/images/sections/ups-backup-battery-bank.webp",
    alt: "Close-up of a long row of industrial valve-regulated lead-acid backup batteries with red and blue terminal caps",
    width: 2000,
    height: 1333,
    credit: unsplash(
      "Vanya Smythe",
      "Rows of batteries with red and blue terminals",
      "https://unsplash.com/photos/rows-of-batteries-with-red-and-blue-terminals-CH7kRmyBQ4I",
    ),
  },
  appAgv: {
    src: "/images/curated/warehouse-agv-fleet.webp",
    alt: "Autonomous guided vehicle towing stacked industrial pallet carts across an automated logistics warehouse floor",
    width: 1280,
    height: 853,
    credit: referenceCredit(
      "Industrial Autonomous Guided Vehicle (AGV) Fleet",
      "Reference Archive",
    ),
  },
  bizHero: {
    src: "/images/business/heavy-industry-factory-hero.webp",
    alt: "Dim interior of a large heavy-industry plant with steel gantries, overhead crane hooks and warm work lights",
    width: 2400,
    height: 1595,
    credit: unsplash(
      "Ant Rozetsky",
      "Interior of large industrial factory",
      "https://unsplash.com/photos/interior-of-large-industrial-factory-SLIFI67jv5k",
    ),
  },
  bizSwitchgear: {
    src: "/images/business/switchgear-cabinet-aisle.webp",
    alt: "Long aisle between rows of grey electrical control cabinets in a factory hall",
    width: 2000,
    height: 1150,
    credit: unsplash(
      "İsmail Enes Ayhan",
      "Electric Control Cabinet Production Factory",
      "https://unsplash.com/photos/server-room-aisle-with-metal-equipment-racks-lVZjvw-u9V8",
    ),
  },
  bizTechnician: {
    src: "/images/business/technician-electrical-panel-testing.webp",
    alt: "Gloved technician testing contactors inside an electrical control panel with multimeter probes",
    width: 1800,
    height: 1350,
    credit: unsplash(
      "Toolmash Expo",
      "Electrician testing electrical panel with multimeter",
      "https://unsplash.com/photos/electrician-testing-electrical-panel-with-multimeter-PkHf7BUWbtk",
    ),
  },
  bizDataCenter: {
    src: "/images/business/data-center-server-cabinets.webp",
    alt: "Rows of white server cabinets under suspended cable trays in a large data center hall",
    width: 1500,
    height: 1875,
    credit: unsplash(
      "Tony Marinescu",
      "Modern data center with rows of white server cabinets",
      "https://unsplash.com/photos/modern-data-center-with-rows-of-white-server-cabinets-fImCPTZ026U",
    ),
  },
  bizMicrochip: {
    src: "/images/business/microchip-macro-abstract.webp",
    alt: "Macro view of an intricate metallic microchip surface that resembles a city skyline",
    width: 2400,
    height: 1350,
    credit: unsplash(
      "Zach M",
      "Intricate metallic surface resembling a microchip or cityscape",
      "https://unsplash.com/photos/intricate-metallic-surface-resembling-a-microchip-or-cityscape-IeNCTos8cGw",
    ),
  },
  oscilloscope: {
    src: "/images/sections/oscilloscope-instrumentation.webp",
    alt: "Mixed-signal digital oscilloscope displaying a crisp lime waveform trace on a dark bench",
    width: 1600,
    height: 984,
    credit: {
      author: "Ordercrazy",
      source: "Wikimedia Commons",
      title: "Hameg Oscilloscope HMO3004 Series",
      pageUrl: "https://commons.wikimedia.org/wiki/File:Hameg_Oscilloscope_HMO3004_Series.jpg",
      license: "CC0 1.0",
      licenseUrl: CC0,
      attributionRequired: false,
    },
  },
  calibBenchWiring: {
    src: "/images/lab/ina219-1.webp",
    alt: "Overhead photograph of the Raspberry Pi 5 INA219 calibration bench with GW Instek DC power supply, breadboard, and 47 ohm ceramic load resistor",
    width: 960,
    height: 1280,
    credit: labCredit("INA219 Calibration Bench & Wiring (22 Nov 2026)"),
  },
  calibPicalibLive: {
    src: "/images/lab/ina219-2.webp",
    alt: "Live PiCalib acquisition dashboard at Plateau P5 showing 11.692 V, 238.0 mA, and 49.1 ohm beside the GW Instek 12.1 V / 0.24 A laboratory power supply",
    width: 1600,
    height: 1200,
    credit: labCredit("Live PiCalib Acquisition at Plateau P5 (22 Nov 2026)"),
  },
  calibBusSweep: {
    src: "/images/lab/ina219-3.webp",
    alt: "Operator logging calibration snapshots on PiCalib with the Raspberry Pi 5 I2C 0x40 INA219 bus monitor active and live dual-axis traces",
    width: 720,
    height: 1280,
    credit: labCredit("PiCalib Sweep Acquisition & I²C Bus Monitor (22 Nov 2026)"),
  },
  problemSocVsSoh: {
    src: "/images/problem/soc-vs-soh-cells.webp",
    alt: "Four 18650 lithium-ion cells in a four-slot charger showing full 100 percent charge indicator LEDs",
    width: 1200,
    height: 1680,
    credit: {
      author: "Retired electrician",
      source: "Wikimedia Commons",
      title: "Four 18650 lithium cells in a Liitokala PL4 charger",
      pageUrl:
        "https://commons.wikimedia.org/wiki/File:Four_18650_lithium_cells_in_a_Liitokala_PL4_charger.jpg",
      license: "CC0 1.0",
      licenseUrl: CC0,
      attributionRequired: false,
    },
  },
  problemAmbiguousAlarms: {
    src: "/images/problem/ambiguous-electrical-cabinet.webp",
    alt: "Gloved electrical technician probing industrial cabinet contactors with multimeter test leads",
    width: 1400,
    height: 1050,
    credit: unsplash(
      "Toolmash Expo",
      "Electrician testing electrical panel with multimeter",
      "https://unsplash.com/photos/electrician-testing-electrical-panel-with-multimeter-PkHf7BUWbtk",
    ),
  },
  problemUpsForesight: {
    src: "/images/problem/ups-rack-foresight.webp",
    alt: "High-density data center server and power equipment racks illuminated by status LEDs",
    width: 1400,
    height: 933,
    credit: {
      author: "NOIRLab/NSF/AURA/T. Slovinský",
      source: "Wikimedia Commons",
      title: "NOIRLab HQ Server Racks (6V6A0404-CC)",
      pageUrl: "https://commons.wikimedia.org/wiki/File:NOIRLab_HQ_Server_Racks_(6V6A0404-CC).jpg",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      attributionRequired: true,
    },
  },
  rigPlaceholder: {
    src: "/images/placeholders/test-rig-photo-placeholder.svg",
    alt: "Placeholder where a real photo of our 18650 test rig will be added",
    width: 1200,
    height: 800,
    credit: TEAM,
  },
  avatarPlaceholder: {
    src: "/images/placeholders/team-avatar.svg",
    alt: "Neutral silhouette placeholder for a team member photo",
    width: 160,
    height: 160,
    credit: TEAM,
  },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof IMAGES;

/** Third-party & reference images (deduplicated by src for the credits list). */
export const CREDITED_IMAGES: SiteImage[] = Array.from(
  new Map(
    (Object.values(IMAGES) as SiteImage[])
      .filter((img) => img.credit.source !== "Project team (self-made)")
      .map((img) => [img.src, img]),
  ).values(),
);
