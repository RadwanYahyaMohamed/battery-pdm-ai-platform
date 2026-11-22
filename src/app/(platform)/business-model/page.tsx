import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { BusinessModelView } from "@/components/business/business-model-view";

export const metadata: Metadata = { title: "Industrial Roadmap" };

export default function BusinessModelPage() {
  return (
    <>
      <PageHeader
        title="Industrial Commercialization & Roadmap"
        subtitle="Proposed deployment path turning the Raspberry Pi 5 edge battery monitoring architecture into an industrial condition-based maintenance service (Stage S1 → S2 → S3)."
      />
      <BusinessModelView />
    </>
  );
}
