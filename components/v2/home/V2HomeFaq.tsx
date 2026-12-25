import { FaqSection } from "@/components/ui/FaqSection";
import { v2HomeContent } from "@/lib/content";

export function V2HomeFaq() {
  const { faq } = v2HomeContent;
  return <FaqSection id="faq" items={faq.items} title={faq.title} />;
}
