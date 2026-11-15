import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ModelsView } from "@/components/models/models-view";

export const metadata: Metadata = { title: "Model evaluation" };

export default function ModelsPage() {
  return (
    <>
      <PageHeader
        title="Model Evaluation"
        subtitle="Exhibition evidence: Random Forest, SVM and ANN compared on both tracks, against the 80% minimum accuracy requirement and the response-time design requirement."
      />
      <ModelsView />
    </>
  );
}
