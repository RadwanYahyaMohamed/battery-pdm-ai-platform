/**
 * Every image used on the site, with alt text, intrinsic size and credit.
 * Keep docs/image-credits.md in sync when adding images.
 */
export interface ImageCredit {
  author: string;
  source: "Wikimedia Commons" | "Flickr" | "Unsplash" | "Project team (self-made)";
  title: string;
  pageUrl: string;
  license:
    | "CC0 1.0"
    | "Public Domain Mark 1.0"
    | "CC BY 2.0"
    | "CC BY 4.0"
    | "Unsplash License"
    | "Project asset";
  licenseUrl?: string;
  /** True when the license asks for attribution (shown on the About page). */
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
  author: "Project team",
  source: "Project team (self-made)",
  title: "Self-made SVG",
  pageUrl: "",
  license: "Project asset",
  attributionRequired: false,
};

export const IMAGES = {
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
    src: "/images/sections/raspberry-pi-5-board.webp",
    alt: "Raspberry Pi 5 single-board computer seen from above at an angle",
    width: 1000,
    height: 800,
    credit: {
      author: "SparkFun Electronics",
      source: "Wikimedia Commons",
      title: "23551-raspberry-pi-5",
      pageUrl: "https://commons.wikimedia.org/w/index.php?curid=138514068",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      attributionRequired: true,
    },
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
    src: "/images/sections/agv-automated-guided-vehicle.webp",
    alt: "Low-profile orange automated guided vehicle with a green status light on the polished floor of a factory",
    width: 2000,
    height: 1334,
    credit: unsplash(
      "Homa Appliances",
      "An orange and black vehicle in a garage (automated guided vehicle)",
      "https://unsplash.com/photos/an-orange-and-black-vehicle-in-a-garage-nGhInlMrSWs",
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
    src: "/images/calibration/ina219-bench-wiring.webp",
    alt: "Overhead photograph of the Raspberry Pi 5 INA219 calibration bench with GW Instek DC power supply, breadboard, and 47 ohm ceramic load resistor",
    width: 960,
    height: 1280,
    credit: {
      author: "Project team",
      source: "Project team (self-made)",
      title: "INA219 Calibration Bench & Wiring (22 Nov 2026)",
      pageUrl: "",
      license: "Project asset",
      attributionRequired: false,
    },
  },
  calibPicalibLive: {
    src: "/images/calibration/picalib-plateau5-live.webp",
    alt: "Live PiCalib acquisition dashboard at Plateau P5 showing 11.692 V, 238.0 mA, and 49.1 ohm beside the GW Instek 12.1 V / 0.24 A laboratory power supply",
    width: 1800,
    height: 1350,
    credit: {
      author: "Project team",
      source: "Project team (self-made)",
      title: "Live PiCalib Acquisition at Plateau P5 (22 Nov 2026)",
      pageUrl: "",
      license: "Project asset",
      attributionRequired: false,
    },
  },
  calibBusSweep: {
    src: "/images/calibration/picalib-bus-acquisition.webp",
    alt: "Operator logging calibration snapshots on PiCalib with the Raspberry Pi 5 I2C 0x40 INA219 bus monitor active and live dual-axis traces",
    width: 720,
    height: 1280,
    credit: {
      author: "Project team",
      source: "Project team (self-made)",
      title: "PiCalib Sweep Acquisition & I²C Bus Monitor (22 Nov 2026)",
      pageUrl: "",
      license: "Project asset",
      attributionRequired: false,
    },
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

/** Third-party images only (for the credits list). */
export const CREDITED_IMAGES = (Object.values(IMAGES) as SiteImage[]).filter(
  (img) => img.credit.source !== "Project team (self-made)",
);
