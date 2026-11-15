import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { FaultView } from "@/components/fault/fault-view";

export const metadata: Metadata = { title: "Fault diagnosis" };

export default function FaultDiagnosisPage() {
  return (
    <>
      <PageHeader
        title="Fault Diagnosis"
        subtitle="Track 1: battery fault identification (classification) at the edge. Predictions are produced on the Raspberry Pi 5 and kept fully separate from RUL estimation."
      />
      <FaultView />
    </>
  );
}
