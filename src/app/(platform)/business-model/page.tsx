import { PageHeader } from "@/components/layout/page-header";
import { BusinessModelView } from "@/components/business/business-model-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Industrial Commercialization Roadmap",
  description:
    "Stage S1–S3 deployment roadmap transforming Raspberry Pi 5 edge battery monitoring into an industrial condition-based maintenance platform.",
  path: "/business-model",
});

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
