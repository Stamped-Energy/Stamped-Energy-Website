import type { IndustryPageData } from "../industry-page-types";
import { automotiveIndustryPage } from "./automotive";
import { cementIndustryPage } from "./cement";
import { chemicalsIndustryPage } from "./chemicals";
import { pharmaIndustryPage } from "./pharma";
import { plasticsIndustryPage } from "./plastics";
import { steelIndustryPage } from "./steel";

/** Canonical industry page slugs (200 URLs under /industries/<slug>). */
export const INDUSTRY_SLUGS = ["automotive", "steel", "cement", "pharma", "chemicals", "plastics"] as const;
export type IndustrySlug = (typeof INDUSTRY_SLUGS)[number];

/** @deprecated Use INDUSTRY_SLUGS — kept for SEO/llms imports during migration. */
export const VERTICAL_SLUGS = INDUSTRY_SLUGS;
export type VerticalSlug = IndustrySlug;

const pages: Record<IndustrySlug, IndustryPageData> = {
  automotive: automotiveIndustryPage,
  steel: steelIndustryPage,
  cement: cementIndustryPage,
  pharma: pharmaIndustryPage,
  chemicals: chemicalsIndustryPage,
  plastics: plasticsIndustryPage,
};

export function isIndustrySlug(slug: string): slug is IndustrySlug {
  return INDUSTRY_SLUGS.includes(slug as IndustrySlug);
}

export function getIndustryPage(slug: string): IndustryPageData | undefined {
  if (!isIndustrySlug(slug)) {
    return undefined;
  }
  return pages[slug];
}

/** @deprecated Use getIndustryPage */
export function getVerticalPage(slug: string): IndustryPageData | undefined {
  return getIndustryPage(slug);
}

export const industryPages = pages;

export { automotiveIndustryPage, steelIndustryPage, cementIndustryPage, pharmaIndustryPage, chemicalsIndustryPage, plasticsIndustryPage };