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
        title="Fault Diagnosis (Track 1)"
        subtitle="Pre-registered v1 → v4 physics-informed residual & CUSUM progression across 24,988 held-out twins (Samsung 25R, NCR18650B, Samsung 30Q). Kept strictly separate from RUL prognostics."
      />
      <FaultView />
    </>
  );
}
