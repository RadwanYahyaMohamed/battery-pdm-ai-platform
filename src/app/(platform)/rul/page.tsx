import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RulView } from "@/components/rul/rul-view";

export const metadata: Metadata = { title: "RUL estimation" };

export default function RulPage() {
  return (
    <>
      <PageHeader
        title="RUL Estimation"
        subtitle="Track 2: remaining useful life (regression), the cycles left before a declared capacity threshold of 1.4 Ah or 1.6 Ah. Trained and tested offline on NASA PCoE aging data; kept fully separate from fault diagnosis."
      />
      <RulView />
    </>
  );
}
