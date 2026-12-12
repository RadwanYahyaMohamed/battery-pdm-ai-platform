import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/components/settings/settings-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "System Settings & Hardware Spec",
  description:
    "Appwrite Cloud connection diagnostics, Raspberry Pi 5 ARM64 sensor station specifications, theme settings, and project attribution.",
  path: "/settings",
});

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings & About"
        subtitle="Cloud connection health, appearance, device information, project details and image credits."
        showDate={false}
      />
      <SettingsView />
    </>
  );
}
