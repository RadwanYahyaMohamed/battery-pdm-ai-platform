import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CalibrationView } from "@/components/calibration/calibration-view";

export const metadata: Metadata = { title: "Sensor calibration" };

export default function CalibrationPage() {
  return (
    <>
      <PageHeader
        title="Sensor Calibration"
        subtitle="Calibration evidence for the INA219 (voltage, current), DS18B20 (cell surface temperature) and DHT11 (ambient temperature): reference vs. measured values, error and correction factor."
      />
      <CalibrationView />
    </>
  );
}
