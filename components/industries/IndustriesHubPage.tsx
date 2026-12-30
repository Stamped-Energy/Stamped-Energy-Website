import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { BuyerGuidesStrip } from "@/components/v2/pages/BuyerGuidesStrip";
import { IndustriesIndex } from "@/components/industries/IndustriesIndex";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { FaqSection } from "@/components/ui/FaqSection";
import { industriesFaq } from "@/lib/content/industry-rows";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";

export function IndustriesHubPage() {
  return (
    <>
      <EditorialPageHero
        title="Different plants. The same way in."
        description="We start with auto components. Any plant that records its process can be modelled the same way."
        imageSrc="/images/industries-opener.webp"
        imageAlt="Columns, stacks and pipework of a large process plant"
      />
      <IndustriesIndex />
      <section data-nav-theme="light" className="bg-white pb-28 pt-8 md:pb-40">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-[22ch] text-balance font-display text-[clamp(2.1rem,5vw,4.6rem)] font-medium leading-[1.01] tracking-[-0.04em] text-on-surface">
            Not on the list? Show us what you record.
          </RevealHeading>
        </div>
      </section>
      <BuyerGuidesStrip />
      <FaqSection id="faq" items={industriesFaq} title="Before you decide it fits" className="bg-[#F6F6F7]" />
      <V2ClosingBand />
    </>
  );
}
