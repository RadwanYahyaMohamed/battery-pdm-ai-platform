import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { FaultView } from "@/components/fault/fault-view";

export const metadata: Metadata = { title: "Fault diagnosis" };

export default function FaultDiagnosisPage() {
  return (
    <>
      <PageHeader
        title="Fault Diagnosis"
        subtitle="Track 1: classifying the cell's present condition. Taxonomy review and dataset screening are completed; class selection is in progress; the classifier is not trained yet. Kept fully separate from RUL estimation."
      />
      <FaultView />
    </>
  );
}
