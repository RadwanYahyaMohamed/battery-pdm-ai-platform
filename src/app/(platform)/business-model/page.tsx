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
        eyebrow="From project to product"
        title="Why This Is a Business"
        subtitle="Who would pay for it, what we sell, and how it grows from one cell on our bench to whole plants."
      />
      <BusinessModelView />
    </>
  );
}
