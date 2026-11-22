import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const SITE_TITLE = "Battery PdM · Industrial Battery Predictive Maintenance & Edge AI";
const SITE_DESCRIPTION =
  "Industrial Battery Predictive Maintenance & Edge AI Engineering Platform: calibrated INA219/DS18B20/DHT11 sensing on Raspberry Pi 5, physics-informed fault diagnosis, and RUL prognostics.";

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: "%s · Battery PdM",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Industrial Lithium-ion Batteries",
    "Predictive Maintenance",
    "Edge AI",
    "Fault Diagnosis",
    "Remaining Useful Life",
    "State of Health",
    "Raspberry Pi 5",
    "INA219 Calibration",
    "UPS Backup Power",
    "Warehouse AGVs",
  ],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Battery PdM",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e7e7e4" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
