import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RulView } from "@/components/rul/rul-view";

export const metadata: Metadata = { title: "RUL estimation" };

export default function RulPage() {
  return (
    <>
      <PageHeader
        title="RUL Estimation"
        subtitle="Track 2: Remaining Useful Life estimation (regression), trained primarily on the NASA Li-ion Battery Aging Dataset. Kept fully separate from fault diagnosis."
      />
      <RulView />
    </>
  );
}
