/**
 * Every image used on the site, with alt text, intrinsic size and credit.
 * Keep docs/image-credits.md in sync when adding images.
 */
export interface ImageCredit {
  author: string;
  source: "Wikimedia Commons" | "Flickr" | "Project team (self-made)";
  title: string;
  pageUrl: string;
  license: "CC0 1.0" | "Public Domain Mark 1.0" | "CC BY 2.0" | "Project asset";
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
