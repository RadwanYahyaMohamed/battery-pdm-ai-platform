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
        title="Sensor Calibration Lab"
        subtitle="Complete 3 / 3 verified laboratory calibration (1,022 logged readings across INA219, DS18B20, and DHT11) with interactive regression curves, error comparisons, authentic bench photography, and full 6-page PDF reports."
      />
      <CalibrationView />
    </>
  );
}
