import { IndustriesHubFaq } from "@/components/industries/IndustriesHubFaq";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { IndustriesScrollShowcase } from "@/components/v2/industries/IndustriesScrollShowcase";
import { industriesContent } from "@/lib/content";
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
      <IndustriesHubProcesses />
      <IndustriesHubFaq />
      <V2ClosingBand />
    </>
  );
}
