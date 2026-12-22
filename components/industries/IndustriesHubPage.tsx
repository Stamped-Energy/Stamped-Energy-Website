import { IndustriesHubFaq } from "@/components/industries/IndustriesHubFaq";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { IndustriesScrollShowcase } from "@/components/v2/industries/IndustriesScrollShowcase";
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
        imageSrc="/images/stock/hot-metal-worker.jpg"
        imageAlt="Industrial plant floor operations under warm furnace glow"
        cta={hub.primaryCta}
        secondaryCta={hub.secondaryCta}
      />
      <IndustriesHubThesis />
      <IndustriesScrollShowcase />
      <IndustriesHubMatrix />
      <IndustriesHubProcesses />
      <IndustriesHubFaq />
    </>
  );
}
