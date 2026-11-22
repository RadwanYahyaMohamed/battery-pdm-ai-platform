import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { FaultView } from "@/components/fault/fault-view";

export const metadata: Metadata = { title: "Fault Diagnosis" };

export default function FaultDiagnosisPage() {
  return (
    <>
      <PageHeader
        title="Fault Diagnosis (Track 1)"
        subtitle="Pre-registered v1 → v4 physics-informed residual & CUSUM progression across 24,988 held-out twins (Samsung 25R, NCR18650B, Samsung 30Q). Kept strictly separate from RUL prognostics."
      />
      <FaultView />
    </>
  );
}
