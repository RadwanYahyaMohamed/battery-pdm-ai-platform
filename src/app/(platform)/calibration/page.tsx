import { PageHeader } from "@/components/layout/page-header";
import { CalibrationView } from "@/components/calibration/calibration-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "GUM-Audited Sensor Calibration Lab",
  description:
    "Inverse OLS calibration and formal GUM uncertainty budgets across 1,022 INA219, DS18B20, and DHT11 laboratory readings with 6-page PDF reports.",
  path: "/calibration",
});

export default function CalibrationPage() {
  return (
    <>
      <PageHeader
        eyebrow="Hardware & calibration"
        title="Sensor Calibration Lab"
        subtitle="Our test station, how we corrected its three cheap sensors, and the signed school-lab proof."
      />
      <CalibrationView />
    </>
  );
}
