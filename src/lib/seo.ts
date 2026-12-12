import type { Metadata } from "next";

export const SITE_URL = "https://pdm.engineer";
export const SITE_NAME = "PdM Engineer";
export const BRAND_NAME = "PdM Engineer — Battery PdM AI Platform";
export const PROJECT_TITLE =
  "A Predictive Maintenance System for Industrial Batteries Using Edge AI";
export const DEFAULT_TITLE = `${PROJECT_TITLE} | ${SITE_NAME}`;
export const PAPER_TITLE =
  "Calibration-Audited Dual-Branch Edge Diagnostics for Lithium-Ion Battery Prognostics and Fault Isolation on ARM64 Hardware";
export const PAPER_DOI = "10.13140/RG.2.2.26464.32009";
export const PAPER_DOI_URL = `https://doi.org/${PAPER_DOI}`;
export const PAPER_PDF_PATH = "/paper/calibration-audited-edge-battery-diagnostics.pdf";
export const PAPER_PDF_URL = `${SITE_URL}${PAPER_PDF_PATH}`;
export const DEFAULT_DESCRIPTION =
  "Edge AI predictive maintenance on Raspberry Pi 5 (4,678 L.E. / ≈ $94) for industrial lithium-ion batteries: GUM-audited calibration, 1.17 ms TREND-W RUL, and up to 99.3% fault isolation.";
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
        "Raspberry Pi 5 (4 GB, ARM64) low-cost industrial battery monitoring station (4,678 L.E. / ≈ US$94 active BOM) for Samsung INR18650-25R cells",
        "Inverse OLS sensor calibration across INA219, DS18B20, and DHT11 (n = 929 steady / 1,022 logged, 63.1–89.3% MAE drop) with formal GUM uncertainty budget (U95 = 0.21–0.26 V)",
        "Track A SOH & RUL estimation: 735 B refusal-guarded TREND-W at 1.17 ms/discharge, 1,387/1,387 exact cross-ISA parity (1.14e-12 EFC), NASA LOBO MAE 46.27 -> 15.76 EFC (-65.9%), and 28-cell Samsung 25R LOCO ANN 21.91 +/- 0.83 EFC (p = 7.45e-9)",
        "Track B 1 Hz real-time Fault-ID v4 (0.302–0.913 ms/reading, <= 1.42 MB heap) achieving 99.3% (SAM 25R), 89.7% (ARTS 30Q), and 85.1% (CAT NCR) conditional isolation plus 92.9–98.0% E-CUI soft-short detection (10–100 ohm)",
        "Offline-resilient Appwrite Cloud TablesDB telemetry & live read-only Next.js 16 dashboard",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": ["TechArticle", "ScholarlyArticle"],
      "@id": `${SITE_URL}/#article`,
      headline: PAPER_TITLE,
      alternativeHeadline: PROJECT_TITLE,
      url: PAPER_DOI_URL,
      sameAs: [PAPER_DOI_URL],
      identifier: {
        "@type": "PropertyValue",
        propertyID: "DOI",
        value: PAPER_DOI,
      },
      isAccessibleForFree: true,
      encoding: {
        "@type": "MediaObject",
        contentUrl: PAPER_PDF_URL,
        encodingFormat: "application/pdf",
        name: PAPER_TITLE,
      },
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
