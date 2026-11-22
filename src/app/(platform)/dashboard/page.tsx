import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LiveDashboard } from "@/components/dashboard/live-dashboard";

export const metadata: Metadata = { title: "Telemetry Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Telemetry & Prognostics Dashboard"
        subtitle="Inspect verified offline benchmark replays (NASA B0005 & Samsung INR18650-25R) or check live Raspberry Pi 5 Appwrite ingestion readiness."
      />
      <LiveDashboard />
    </>
  );
}
