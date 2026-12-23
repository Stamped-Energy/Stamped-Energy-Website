import { FaqSection } from "@/components/ui/FaqSection";
import { industriesContent } from "@/lib/content";

export function IndustriesHubFaq() {
  const { faq } = industriesContent.hub;
  return <FaqSection items={faq.items} title={faq.title} />;
}
