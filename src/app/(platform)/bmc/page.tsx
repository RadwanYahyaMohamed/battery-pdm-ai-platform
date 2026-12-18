import { PageHeader } from "@/components/layout/page-header";
import { BmcView } from "@/components/bmc/bmc-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Business Model Canvas",
  description:
    "The proposed business model of the edge battery monitor on one canvas: partners, value, customers, costs and revenue.",
  path: "/bmc",
});

export default function BmcPage() {
  return (
    <>
      <PageHeader
        eyebrow="BMC"
        title="Business Model Canvas"
        subtitle="Who we work with, who pays, and how the money works."
      />
      <BmcView />
    </>
  );
}
