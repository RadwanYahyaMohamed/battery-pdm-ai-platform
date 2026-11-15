import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LiveDashboard } from "@/components/dashboard/live-dashboard";

export const metadata: Metadata = { title: "Live monitoring" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Live Monitoring"
        subtitle="Real-time voltage, current and temperature from the single-cell 18650 rig. INA219, DS18B20 and DHT11 readings are streamed by the Raspberry Pi 5 to Appwrite."
      />
      <LiveDashboard />
    </>
  );
}
