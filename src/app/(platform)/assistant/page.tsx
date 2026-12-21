import { AssistantChat } from "@/components/assistant/assistant-chat";
import { PageHeader } from "@/components/layout/page-header";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Ask the Project",
  description:
    "Ask questions about the Battery PdM project in English or Arabic. Answers come only from our paper, reports, result files and the live station, with sources.",
  path: "/assistant",
});

export default function AssistantPage() {
  return (
    <>
      <PageHeader
        eyebrow="AI assistant"
        title="Ask the Project"
        subtitle="Questions about the station, the models or the results, answered from our own documents."
      />
      <AssistantChat />
    </>
  );
}
