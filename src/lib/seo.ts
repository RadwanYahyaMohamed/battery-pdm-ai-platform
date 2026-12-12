import type { Metadata } from "next";

export const SITE_URL = "https://pdm.engineer";
export const SITE_NAME = "PdM Engineer";
export const BRAND_NAME = "PdM Engineer — Battery PdM AI Platform";
export const PROJECT_TITLE =
  "A Predictive Maintenance System for Industrial Batteries Using Edge AI";
export const DEFAULT_TITLE = `${PROJECT_TITLE} | ${SITE_NAME}`;
export const PAPER_TITLE =
  "Calibration-Audited Dual-Branch Edge Diagnostics for Lithium-Ion Battery Prognostics and Fault Isolation on ARM64 Hardware";
export const DEFAULT_DESCRIPTION =
  "Edge AI predictive maintenance on Raspberry Pi 5 for industrial lithium-ion batteries: GUM-audited calibration, RUL estimation, and 99.3% fault isolation.";
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT =
  "A Predictive Maintenance System for Industrial Batteries Using Edge AI — PdM Engineer (1.17 ms RPi 5 Edge AI, 99.3% Fault Isolation, GUM-Audited Calibration)";
export const GITHUB_REPO_URL = "https://github.com/RadwanYahyaMohamed/battery-pdm-ai-platform";
export const TEAM_AFFILIATION = "Assiut STEM School (Group 14335)";

export const AUTHORS = [
  { name: "Amr Mousa Abdel-Haii" },
  { name: "Radwan Yahia Mohamed", url: "https://github.com/RadwanYahyaMohamed" },
  { name: "Abdalrhman Mohamed Adel" },
];

export const SEO_KEYWORDS = [
  "A Predictive Maintenance System for Industrial Batteries Using Edge AI",
  "Battery PdM",
  "pdm.engineer",
  "Edge AI Battery Prognostics",
  "Remaining Useful Life Estimation",
  "RUL Estimation",
  "Battery Fault Diagnosis",
  "Lithium-Ion Battery PHM",
  "Raspberry Pi 5 Edge AI",
  "Samsung INR18650-25R",
  "Industrial Battery Health Monitoring",
  "Calibration-Audited Dual-Branch Edge Diagnostics",
];

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
}

export function buildPageMetadata({ title, description, path }: PageMetadataOptions): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const canonicalUrl = `${SITE_URL}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: OG_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}

const PERSON_AUTHORS = AUTHORS.map((author) => ({
  "@type": "Person",
  name: author.name,
  ...(author.url ? { url: author.url } : {}),
  affiliation: {
    "@type": "EducationalOrganization",
    name: "Assiut STEM School",
  },
}));

export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Assiut STEM School — Group 14335",
      alternateName: [SITE_NAME, "Battery PdM AI Platform"],
      url: SITE_URL,
      sameAs: [GITHUB_REPO_URL],
      member: PERSON_AUTHORS,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: BRAND_NAME,
      alternateName: [SITE_NAME, "Battery PdM", PROJECT_TITLE],
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      inLanguage: "en-US",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: BRAND_NAME,
      alternateName: PROJECT_TITLE,
      applicationCategory: "EngineeringApplication",
      operatingSystem: "Web, Linux (ARM64 / Raspberry Pi 5)",
      url: SITE_URL,
      codeRepository: GITHUB_REPO_URL,
      image: OG_IMAGE_URL,
      description: DEFAULT_DESCRIPTION,
      author: PERSON_AUTHORS,
      featureList: [
        "Raspberry Pi 5 (ARM64) low-cost industrial battery monitoring station for Samsung INR18650-25R cells",
        "Inverse OLS sensor calibration for INA219, DS18B20, and DHT11 with formal GUM uncertainty budget",
        "Track A SOH & Remaining Useful Life (RUL) estimation: 735 B refusal-guarded TREND-W at 1.17 ms/discharge and 1,387/1,387 cross-ISA parity",
        "Track B 1 Hz real-time Fault-ID v4 (1-RC ECM/EKF + CUSUM + Random Forest) achieving up to 99.3% sensor-fault isolation",
        "Offline-resilient Appwrite Cloud telemetry & live read-only Next.js dashboard",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "TechArticle",
      "@id": `${SITE_URL}/#article`,
      headline: PAPER_TITLE,
      alternativeHeadline: PROJECT_TITLE,
      url: SITE_URL,
      mainEntityOfPage: SITE_URL,
      image: OG_IMAGE_URL,
      inLanguage: "en-US",
      author: PERSON_AUTHORS,
      publisher: { "@id": `${SITE_URL}/#organization` },
      keywords: SEO_KEYWORDS,
      about: [
        "Predictive Maintenance",
        "Edge AI",
        "Lithium-Ion Battery Prognostics",
        "Remaining Useful Life Estimation",
        "Battery Fault Isolation",
      ],
    },
    {
      "@type": "ResearchProject",
      "@id": `${SITE_URL}/#project`,
      name: PROJECT_TITLE,
      alternateName: "Assiut STEM School Capstone — Group 14335",
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      member: PERSON_AUTHORS,
      parentOrganization: {
        "@type": "EducationalOrganization",
        name: "Assiut STEM School",
      },
    },
  ],
};
