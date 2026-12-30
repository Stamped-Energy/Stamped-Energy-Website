import {
  IndustryAgentsGrid,
  IndustryFaqSection,
  IndustryLossStages,
  IndustryRecordsSection,
  IndustryResultsSection,
  IndustryStartBand,
} from "@/components/industries/IndustryBodySections";
import { IndustryHero } from "@/components/industries/IndustryHero";
import { IndustryWorkedDecision } from "@/components/industries/IndustryWorkedDecision";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import type { IndustryPageData } from "@/lib/content/industry-page-types";

type IndustryVerticalPageProps = {
  page: IndustryPageData;
};

export function IndustryVerticalPage({ page }: IndustryVerticalPageProps) {
  return (
    <>
      <IndustryHero
        breadcrumbLabel={page.breadcrumbLabel}
        title={page.hero.title}
        lead={page.hero.lead}
        imageSrc={page.hero.imageSrc}
        imageAlt={page.hero.imageAlt}
      />
      <IndustryLossStages page={page} />
      <IndustryRecordsSection page={page} />
      <IndustryAgentsGrid page={page} />
      <IndustryWorkedDecision worked={page.worked} />
      <IndustryResultsSection page={page} />
      <IndustryStartBand page={page} />
      <IndustryFaqSection items={page.faq} currentSlug={page.slug} />
      <V2ClosingBand heading={page.closing.heading} ctaLabel={page.closing.ctaLabel} />
    </>
  );
}
