import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ModelsView } from "@/components/models/models-view";

export const metadata: Metadata = { title: "Model Benchmarks" };

export default function ModelsPage() {
  return (
    <>
      <PageHeader
        title="Model Evaluation & Benchmarks"
        subtitle="Verified pre-registered benchmarks for Track 2 (Samsung 25R 28-cell LOCO, NASA LOBO SOH & cross-lab LODO), Track 1 (Fault v1 → v4 across 24,988 twins), MATLAB-to-NumPy parity, and pending Pi 5 runtime metrics."
      />
      <ModelsView />
    </>
  );
}
