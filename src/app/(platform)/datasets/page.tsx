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
        eyebrow="How we tested it"
        title="Datasets and Fair Testing"
        subtitle="The data behind both models, the rules that stop them from cheating, and what each score means."
      />
      <DatasetsView />
    </>
  );
}
