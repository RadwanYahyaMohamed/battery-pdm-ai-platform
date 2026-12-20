import { PageHeader } from "@/components/layout/page-header";
import { FaultTester } from "@/components/fault/fault-tester";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Fault-ID Tester",
  description:
    "Play real held-out battery runs through our Fault-ID v4 model and watch it detect a software-injected sensor fault and name the sensor, with its honest scores.",
  path: "/fault-diagnosis/tester",
});

export default function FaultTesterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Fault diagnosis"
        title="Fault-ID Tester"
        subtitle="Real runs the model never saw. Press Play and watch it decide."
      />
      <FaultTester />
    </>
  );
}
