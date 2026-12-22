import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { getIndustryVertical, getVerticalPage, type VerticalSlug } from "@/lib/content";

export function IndustryEditorialHero({ slug }: { slug: VerticalSlug }) {
  const page = getVerticalPage(slug);
  const vertical = getIndustryVertical(slug);
  if (!page || !vertical) {
    return null;
  }

  return (
    <EditorialPageHero
      index={page.hero.eyebrow}
      title={page.hero.title}
      description={page.hero.description}
      cta={page.hero.primaryCta}
      secondaryCta={page.hero.secondaryCta}
      note={page.hero.note}
    />
  );
}