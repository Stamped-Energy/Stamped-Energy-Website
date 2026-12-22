import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { getIndustryVertical, getVerticalPage, type VerticalSlug } from "@/lib/content";

const INDUSTRY_HERO_MEDIA: Record<VerticalSlug, { src: string; alt: string }> = {
  automotive: { src: "/industries/die-casting.jpeg", alt: "Die casting foundry floor in an auto-component plant" },
  steel: { src: "/industries/steel.png", alt: "Hot steel billets moving across a rolling mill line" },
  cement: { src: "/industries/cement.png", alt: "Cement plant silos and rotary kiln at twilight" },
  pharma: { src: "/industries/plant/pharma/cleanroom.jpg", alt: "Pharmaceutical cleanroom operators on shift" },
  chemical: { src: "/industries/chemical.png", alt: "Chemical process towers and industrial piping" },
};

export function IndustryEditorialHero({ slug }: { slug: VerticalSlug }) {
  const page = getVerticalPage(slug);
  const vertical = getIndustryVertical(slug);
  if (!page || !vertical) {
    return null;
  }

  const media = INDUSTRY_HERO_MEDIA[slug];

  return (
    <EditorialPageHero
      index={page.hero.eyebrow}
      title={page.hero.title}
      description={page.hero.description}
      imageSrc={media.src}
      imageAlt={media.alt}
      cta={page.hero.primaryCta}
      secondaryCta={page.hero.secondaryCta}
      note={page.hero.note}
    />
  );
}
