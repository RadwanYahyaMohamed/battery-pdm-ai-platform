import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RulView } from "@/components/rul/rul-view";

export const metadata: Metadata = { title: "RUL Prognostics" };

export default function RulPage() {
  return (
    <>
      <PageHeader
        title="SOH & RUL Prognostics (Track 2)"
        subtitle="Relative voltage-timing SOH estimation, deployed TREND-W (W = 10 EFC) own-trend forecasting with refusal codes, and matched 28-cell Samsung INR18650-25R LOCO proof. Strictly isolated from Track 1."
      />
      <RulView />
    </>
  );
}
