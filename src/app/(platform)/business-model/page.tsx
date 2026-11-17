import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { BusinessModelView } from "@/components/business/business-model-view";

export const metadata: Metadata = { title: "Business Model Canvas" };

export default function BusinessModelPage() {
  return (
    <>
      <PageHeader
        title="Business Model Canvas"
        subtitle="How the edge-AI battery monitor could become a service, from prototype validation (S1) to pilot deployment (S2) and commercial expansion (S3). A proposed model, built for ISEF 2026."
      />
      <BusinessModelView />
    </>
  );
}
