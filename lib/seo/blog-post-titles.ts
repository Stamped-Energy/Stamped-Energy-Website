import { excerptToMetaDescription } from "@/lib/seo/meta-description";

/** Metadata-only `<title>` overrides for blog posts (visible H1 unchanged). */

const MAX_BLOG_META_TITLE = 60;

export const BLOG_POST_SEO_ABSOLUTE_TITLE: Record<string, string> = {
  "forging-line-overheating-scrap": "Forging Overheating Scrap, Cut by About 54% | Stamped",
  "faridabad-precision-plant-floor-lessons": "Heat Treatment Furnace Holding and Demand Charges | Stamped",
};

/** Metadata-only meta descriptions (visible excerpt / card copy unchanged). */
export const BLOG_POST_SEO_META_DESCRIPTION: Record<string, string> = {
  "forging-line-overheating-scrap":
    "How one forging line cut billet overheating scrap by about 54%, by catching hot spells, cutting reheats, and tracing defects back to their process causes.",
  "faridabad-precision-plant-floor-lessons":
    "What a heat-treatment furnace held hot over an empty weekend costs, and how a crowded shift start raises maximum demand charges in an Indian plant.",
};

/** Fallback sitemap lastmod when metadata overrides change (ISO date, UTC). */
export const BLOG_POST_SITEMAP_LASTMOD: Record<string, string> = {
  "forging-line-overheating-scrap": "2027-01-01",
  "faridabad-precision-plant-floor-lessons": "2027-01-01",
};

export function resolveBlogPostSitemapLastModified(slug: string, updatedAt: string | null | undefined): Date {
  const parsedDb = updatedAt ? new Date(updatedAt) : new Date();
  const dbTime = Number.isNaN(parsedDb.getTime()) ? new Date() : parsedDb;
  const override = BLOG_POST_SITEMAP_LASTMOD[slug];
  if (!override) {
    return dbTime;
  }
  const forced = new Date(`${override}T12:00:00.000Z`);
  return forced > dbTime ? forced : dbTime;
}

export function buildBlogPostMetaDescription(slug: string, excerpt: string): string {
  const override = BLOG_POST_SEO_META_DESCRIPTION[slug];
  if (override) {
    return override;
  }
  return excerptToMetaDescription(excerpt);
}

export function buildBlogPostAbsoluteTitle(slug: string, postTitle: string): string {
  const override = BLOG_POST_SEO_ABSOLUTE_TITLE[slug];
  if (override) {
    return override;
  }
  const fallback = `${postTitle} | Stamped`;
  if (fallback.length <= MAX_BLOG_META_TITLE) {
    return fallback;
  }
  const suffix = " | Stamped";
  const maxTitleLen = MAX_BLOG_META_TITLE - suffix.length;
  const trimmed = postTitle.slice(0, maxTitleLen).replace(/\s+\S*$/, "").trim();
  return `${trimmed}${suffix}`;
}
