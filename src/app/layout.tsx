import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const SITE_TITLE = "Battery PdM · Edge AI for Fault Diagnosis and RUL · ISEF 2026 (EBED-10)";
const SITE_DESCRIPTION =
  "ISEF 2026 research project EBED-10: a predictive maintenance system for industrial batteries using edge AI on a Raspberry Pi 5 for fault diagnosis and remaining useful life (RUL) estimation.";

export const metadata: Metadata = {
  metadataBase: new URL("https://battery-pdm-dashboard.appwrite.network"),
  title: {
    default: SITE_TITLE,
    template: "%s · Battery PdM · ISEF 2026 (EBED-10)",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "ISEF 2026",
    "EBED-10",
    "Embedded Systems",
    "Lithium-ion batteries",
    "Predictive maintenance",
    "Fault diagnosis",
    "Remaining useful life",
    "Edge computing",
    "Raspberry Pi 5",
    "IoT",
  ],
  authors: [{ name: "Radwan Yahia Mohamed" }, { name: "Amr Mousa" }],
  openGraph: {
    type: "website",
    siteName: "Battery PdM",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e7e7e4" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
