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
        eyebrow="Models and results"
        title="Which Models Won, and Why"
        subtitle="Try the models on cells they never saw, see how we chose them, and how fast they run on the Pi."
      />
      <ModelsView />
    </>
  );
}
