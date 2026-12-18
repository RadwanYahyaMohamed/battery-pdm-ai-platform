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
        eyebrow="Life prediction"
        title="How Much Life Is Left?"
        subtitle="How we measure a battery's health, predict its remaining life, and know when not to guess."
      />
      <RulView />
    </>
  );
}
