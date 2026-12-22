import { IndustriesHubComparison } from "@/components/industries/IndustriesHubComparison";
import { IndustriesHubFaq } from "@/components/industries/IndustriesHubFaq";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { industriesContent } from "@/lib/content";
import { IndustriesHubMatrix } from "@/components/industries/IndustriesHubMatrix";
import { IndustriesHubProcesses } from "@/components/industries/IndustriesHubProcesses";
import { IndustriesHubThesis } from "@/components/industries/IndustriesHubThesis";

export function IndustriesHubPage() {
  const { hub } = industriesContent;
  return (
    <>
      <EditorialPageHero
        index={hub.eyebrow}
        title={hub.title}
        description={hub.description}
        cta={hub.primaryCta}
        secondaryCta={hub.secondaryCta}
      />
      <IndustriesHubThesis />
      <IndustriesHubMatrix />
      <IndustriesHubComparison />
      <IndustriesHubProcesses />
      <IndustriesHubFaq />
    </>
  );
}
