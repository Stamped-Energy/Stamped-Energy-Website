import {
  IndustryAgentsGrid,
  IndustryFaqSection,
  IndustryLossStages,
  IndustryRecordsSection,
  IndustryResultsSection,
  IndustryStartBand,
} from "@/components/industries/IndustryBodySections";
import { IndustryActionCard } from "@/components/industries/IndustryActionCard";
import { IndustryVerifyScene } from "@/components/industries/IndustryVerifyScene";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import Link from "next/link";
import type { IndustryPageData } from "@/lib/content/industry-page-types";

type IndustryVerticalPageProps = {
  page: IndustryPageData;
};

export function IndustryVerticalPage({ page }: IndustryVerticalPageProps) {
  return (
    <div className="industry-page">
      <EditorialPageHero
        compactPhoneTitle
        title={page.hero.title}
        desktopBreakAfter={page.hero.desktopBreakAfter}
        description={page.hero.lead}
        imageSrc={page.hero.imageSrc}
        imageAlt={page.hero.imageAlt}
        breadcrumb={
          <nav aria-label="Breadcrumb" className="mb-5 font-display text-[0.95rem] text-on-surface-variant">
            <Link href="/industries" className="transition-colors hover:text-on-surface">
              Industries
            </Link>
            <span aria-hidden className="mx-2 text-on-surface/35">/</span>
            <span className="text-on-surface">{page.breadcrumbLabel}</span>
          </nav>
        }
      />
      <IndustryLossStages page={page} />
      <IndustryRecordsSection page={page} />
      <IndustryAgentsGrid page={page} />
      <IndustryVerifyScene worked={page.worked} />
      <IndustryActionCard card={page.worked.card} />
      <IndustryResultsSection page={page} />
      <IndustryStartBand page={page} />
      <IndustryFaqSection items={page.faq} currentSlug={page.slug} />
      <V2ClosingBand heading={page.closing.heading} ctaLabel={page.closing.ctaLabel} />
    </div>
  );
}
