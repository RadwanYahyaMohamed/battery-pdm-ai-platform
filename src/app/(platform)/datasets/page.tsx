import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DatasetsView } from "@/components/datasets/datasets-view";

export const metadata: Metadata = { title: "Datasets & rubric" };

export default function DatasetsPage() {
  return (
    <>
      <PageHeader
        title="Datasets & Rubric"
        subtitle="The datasets behind both ML tracks and the rubric used to evaluate the models. Both are required at the exhibition. Sizes and weights are placeholders until finalised."
      />
      <DatasetsView />
    </>
  );
}
