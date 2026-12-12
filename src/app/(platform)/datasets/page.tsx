import { PageHeader } from "@/components/layout/page-header";
import { DatasetsView } from "@/components/datasets/datasets-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Battery Datasets & Evaluation Protocol",
  description:
    "Samsung INR18650-25R, NASA PCoE, multi-lab LODO pool, and fault twin cohorts with pre-registered evaluation metrics for battery PHM.",
  path: "/datasets",
});

export default function DatasetsPage() {
  return (
    <>
      <PageHeader
        title="Datasets & Evaluation"
        subtitle="The datasets behind both models, with their status, and the evaluation protocol and metrics used to test them."
      />
      <DatasetsView />
    </>
  );
}
