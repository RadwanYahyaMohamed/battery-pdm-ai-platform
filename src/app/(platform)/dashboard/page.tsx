import { PageHeader } from "@/components/layout/page-header";
import { LiveDashboard } from "@/components/dashboard/live-dashboard";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Telemetry & Prognostics Dashboard",
  description:
    "Live read-only Appwrite Cloud battery telemetry and verified offline replays for NASA B0005 and Samsung INR18650-25R on Raspberry Pi 5.",
  path: "/dashboard",
});

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title="The Battery Monitor"
        subtitle="What the maintenance team sees: is the battery healthy, how much life is left, and is anything wrong."
      />
      <LiveDashboard />
    </>
  );
}
