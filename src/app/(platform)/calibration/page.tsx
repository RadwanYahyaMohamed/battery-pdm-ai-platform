import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CalibrationView } from "@/components/calibration/calibration-view";

export const metadata: Metadata = { title: "Calibration Lab" };

export default function CalibrationPage() {
  return (
    <>
      <PageHeader
        title="Sensor Calibration Lab"
        subtitle="Verified 235-sample laboratory metrology for the INA219 (22 Nov 2026) with OLS software correction equations, Ohm's law consistency audit, and scheduled DS18B20 / DHT11 thermal calibration slots."
      />
      <CalibrationView />
    </>
  );
}
