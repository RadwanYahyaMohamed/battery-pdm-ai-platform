import { PageHeader } from "@/components/layout/page-header";
import { FaultView } from "@/components/fault/fault-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Real-Time Battery Fault Diagnosis",
  description:
    "1 Hz Fault-ID v4 combining 1-RC ECM/EKF residuals, CUSUM, and Random Forest isolation for up to 99.3% sensor-fault accuracy across 24,988 twins.",
  path: "/fault-diagnosis",
});

export default function FaultDiagnosisPage() {
  return (
    <>
      <PageHeader
        eyebrow="Fault diagnosis"
        title="What Is Wrong, Right Now?"
        subtitle="How the Pi spots a lying sensor or a hidden short every second, and how it keeps the cell safe."
      />
      <FaultView />
    </>
  );
}
