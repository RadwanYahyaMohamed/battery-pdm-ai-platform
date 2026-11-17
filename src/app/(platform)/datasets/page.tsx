import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DatasetsView } from "@/components/datasets/datasets-view";

export const metadata: Metadata = { title: "Datasets & evaluation" };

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
