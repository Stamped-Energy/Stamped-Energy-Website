import { excerptToMetaDescription } from "@/lib/seo/meta-description";

/** Metadata-only `<title>` overrides for blog posts (visible H1 unchanged). */

const MAX_BLOG_META_TITLE = 60;

export const BLOG_POST_SEO_ABSOLUTE_TITLE: Record<string, string> = {
  "shift-start-die-casting-margins": "Shift-start max demand (MD) charges in die casting | Stamped",
  "why-shift-start-kills-die-casting-margins": "Shift-start max demand (MD) charges in die casting | Stamped",
  "faridabad-precision-plant-floor-lessons":
    "Energy efficiency on a precision plant floor | Stamped",
  "weekend-furnace-holding-heat-treatment-cost":
    "Weekend furnace holding cost in heat treatment | Stamped",
  "weekend-furnace-holding-silent-cost":
    "Weekend furnace holding cost in heat treatment | Stamped",
  "metering-to-prescriptions-intelligence-gap":
    "Metering to prescriptions: the intelligence gap | Stamped",
  "from-metering-to-prescriptions-intelligence-gap":
    "Metering to prescriptions: the intelligence gap | Stamped",
  "2025-energy-reality-check-indian-manufacturers":
    "2025 energy reality for Indian manufacturers | Stamped",
};

/** Metadata-only meta descriptions (visible excerpt / card copy unchanged). */
export const BLOG_POST_SEO_META_DESCRIPTION: Record<string, string> = {
  "shift-start-die-casting-margins":
    "Billed maximum demand (MD) charges from shift-start overlap: furnace pre-heat, holding loads and the incomer spike before the first pour, in rupees.",
  "why-shift-start-kills-die-casting-margins":
    "Billed maximum demand (MD) charges from shift-start overlap: furnace pre-heat, holding loads and the incomer spike before the first pour, in rupees.",
  "weekend-furnace-holding-heat-treatment-cost":
    "Heat treatment furnace energy saving: idle weekend holding at soak with no parts scheduled can burn 15-25% of furnace energy on empty weekends.",
  "weekend-furnace-holding-silent-cost":
    "Heat treatment furnace energy saving: idle weekend holding at soak with no parts scheduled can burn 15-25% of furnace energy on empty weekends.",
  "2025-energy-reality-check-indian-manufacturers":
    "Tariffs, demand charges, and SEC pressure are reshaping unit economics. What plant heads should plan for in 2026.",
  "metering-to-prescriptions-intelligence-gap":
    "Most plants have meters. Few have intelligence that tells a shift supervisor what to do tomorrow morning.",
  "from-metering-to-prescriptions-intelligence-gap":
    "Most plants have meters. Few have intelligence that tells a shift supervisor what to do tomorrow morning.",
};

/** Fallback sitemap lastmod when metadata overrides change (ISO date, UTC). */
export const BLOG_POST_SITEMAP_LASTMOD: Record<string, string> = {
  "weekend-furnace-holding-heat-treatment-cost": "2026-11-30",
  "weekend-furnace-holding-silent-cost": "2026-11-30",
  "shift-start-die-casting-margins": "2026-11-30",
  "why-shift-start-kills-die-casting-margins": "2026-11-30",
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
