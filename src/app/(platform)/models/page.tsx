import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ModelsView } from "@/components/models/models-view";

export const metadata: Metadata = { title: "Model evaluation" };

export default function ModelsPage() {
  return (
    <>
      <PageHeader
        title="Model Evaluation"
        subtitle="Offline results of the RUL track on NASA PCoE aging data (leave-one-battery-out), the planned evaluation of the fault classifier, and the pending edge tests on the Raspberry Pi 5."
      />
      <ModelsView />
    </>
  );
}
