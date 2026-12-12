import { PageHeader } from "@/components/layout/page-header";
import { RulView } from "@/components/rul/rul-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "SOH & Remaining Useful Life (RUL) Estimation",
  description:
    "Track A SOH & RUL prognostics using 735 B refusal-guarded TREND-W at 1.17 ms/discharge with 1,387/1,387 cross-ISA parity on ARM64 hardware.",
  path: "/rul",
});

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
