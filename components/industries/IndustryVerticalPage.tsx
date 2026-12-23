import { BeforeYouBook } from "@/components/engagement/BeforeYouBook";
import { IndustryFaq } from "@/components/industries/vertical/IndustryFaq";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { IndustryEditorialHero } from "@/components/v2/pages/IndustryEditorialHero";
import { IndustryScrollRail } from "@/components/v2/industries/IndustryScrollRail";
import { IndustryImprovementAreas } from "@/components/industries/vertical/IndustryImprovementAreas";
import { IndustryOutcomes } from "@/components/industries/vertical/IndustryOutcomes";
import { IndustryPlantZigZag } from "@/components/industries/vertical/IndustryPlantZigZag";
import { IndustryPrescriptionExamples } from "@/components/industries/vertical/IndustryPrescriptionExamples";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";

type IndustryVerticalPageProps = {
  slug: VerticalSlug;
};

export function IndustryVerticalPage({ slug }: IndustryVerticalPageProps) {
  const page = getVerticalPage(slug);

  if (!page) {
    return null;
  }

  return (
    <>
      {page.hero.seoHeadings?.length ? (
        <div className="sr-only">
          {page.hero.seoHeadings.map((heading) => (
            <h2 key={heading}>{heading}</h2>
          ))}
        </div>
      ) : null}
      <IndustryEditorialHero slug={slug} />
      <IndustryScrollRail slug={slug} />
      <IndustryImprovementAreas slug={slug} />
      <IndustryPlantZigZag slug={slug} />
      <IndustryPrescriptionExamples slug={slug} />
      <IndustryOutcomes slug={slug} />
      <BeforeYouBook />
      <IndustryFaq slug={slug} />
      <V2ClosingBand />
    </>
  );
}
