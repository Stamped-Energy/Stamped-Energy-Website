import Link from "next/link";

import { FloorFigures } from "@/components/v2/home/FloorFigures";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { FaqSection } from "@/components/ui/FaqSection";
import {
  IndustryAgentsGrid,
  IndustryLossStages,
  IndustryRecordsSection,
  IndustryStartStrip,
  OtherIndustriesStrip,
} from "@/components/industries/IndustryBodySections";
import { IndustryWorkedDecision } from "@/components/industries/IndustryWorkedDecision";
import type { IndustryPageData } from "@/lib/content/industry-page-types";

type IndustryVerticalPageProps = {
  page: IndustryPageData;
};

export function IndustryVerticalPage({ page }: IndustryVerticalPageProps) {
  return (
    <>
      <EditorialPageHero
        breadcrumb={
          <p className="mb-4 font-display text-[0.95rem] text-on-surface-variant">
            <Link href="/industries" className="hover:text-on-surface">
              Industries
            </Link>
            <span aria-hidden> / </span>
            <span>{page.breadcrumbLabel}</span>
          </p>
        }
        title={page.hero.title}
        description={page.hero.lead}
        imageSrc={page.hero.imageSrc}
        imageAlt={page.hero.imageAlt}
      />
      <IndustryLossStages page={page} />
      <IndustryRecordsSection page={page} />
      <IndustryAgentsGrid page={page} />
      <IndustryWorkedDecision worked={page.worked} />
      {page.results.showFloorFigures ? (
        <>
          <FloorFigures />
          {page.results.forgingLineNote ? (
            <section data-nav-theme="light" className="bg-white px-5 pb-16 sm:px-6 lg:px-10">
              <p className="mx-auto max-w-[1400px] text-[1rem] leading-7 text-on-surface-variant">{page.results.forgingLineNote}</p>
            </section>
          ) : null}
          {page.results.howWeStart ? (
            <section data-nav-theme="light" className="bg-white py-12 md:py-16">
              <p className="mx-auto max-w-[56ch] px-5 text-[1.05rem] leading-7 text-on-surface-variant sm:px-6 lg:px-10">{page.results.howWeStart}</p>
            </section>
          ) : null}
        </>
      ) : (
        <IndustryStartStrip page={page} />
      )}
      <FaqSection
        items={[...page.faq]}
        title="Common questions"
        className="bg-white"
        footer={<OtherIndustriesStrip currentSlug={page.slug} />}
      />
      <V2ClosingBand heading={page.closing.heading} ctaLabel={page.closing.ctaLabel} />
    </>
  );
}