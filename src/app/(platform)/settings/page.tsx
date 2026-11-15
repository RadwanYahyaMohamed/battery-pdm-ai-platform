import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = { title: "Settings & about" };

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
