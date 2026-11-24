import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CalibrationView } from "@/components/calibration/calibration-view";

export const metadata: Metadata = { title: "Calibration Lab" };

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
