import { PageHeader } from "@/components/layout/page-header";
import { ModelsView } from "@/components/models/models-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Edge AI Model Benchmarks & Parity",
  description:
    "Pre-registered Samsung 25R 28-cell LOCO, NASA LOBO SOH, cross-lab LODO, Fault-ID v1–v4, and 1,387/1,387 cross-ISA edge parity benchmarks.",
  path: "/models",
});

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
