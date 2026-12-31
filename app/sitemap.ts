import type { MetadataRoute } from "next";

import { listPublishedPostsForSitemap } from "@/lib/blog/posts";
import { listPublishedCaseStudiesForSitemap } from "@/lib/case-studies/studies";
import { safeDbQuery } from "@/lib/db/safe-query";
import { resolveBlogPostSitemapLastModified } from "@/lib/seo/blog-post-titles";
import { absoluteUrl } from "@/lib/seo/metadata";
import { INDUSTRY_SLUGS } from "@/lib/content/industry-pages";
import { getStaticPageLastModified } from "@/lib/seo/sitemap-lastmod";

export const revalidate = 3600;

const STATIC_PATHS = [
  "/",
  "/platform",
  "/solutions",
  "/solutions/scrap-and-downtime",
  "/solutions/energy-optimization",
  "/solutions/predictive-maintenance",
  "/compare/industrial-ai-vs-mes-scada-dashboards",
  "/about",
  "/case-studies",
  "/contact",
  "/industries",
  ...INDUSTRY_SLUGS.map((slug) => `/industries/${slug}` as const),
] as const;

const STATIC_PRIORITIES: Record<string, number> = {
  "/": 1.0,
  "/platform": 0.9,
  "/solutions": 0.95,
  "/solutions/scrap-and-downtime": 0.88,
  "/solutions/energy-optimization": 0.88,
  "/solutions/predictive-maintenance": 0.88,
  "/compare/industrial-ai-vs-mes-scada-dashboards": 0.87,
  "/about": 0.8,
  "/case-studies": 0.85,
  "/industries": 0.8,
  "/industries/automotive": 0.85,
  "/industries/steel": 0.85,
  "/industries/cement": 0.8,
  "/industries/pharma": 0.8,
  "/industries/chemicals": 0.8,
  "/industries/plastics": 0.8,
  "/contact": 0.75,
};

function safeLastModified(value: string | null | undefined): Date {
  if (!value) {
    return new Date();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const postsResult = await safeDbQuery(() => listPublishedPostsForSitemap(), []);
  const studiesResult = await safeDbQuery(() => listPublishedCaseStudiesForSitemap(), []);

  if (postsResult.databaseError) {
    console.error("[sitemap] database error loading blog posts; returning static + empty posts");
  }
  if (studiesResult.databaseError) {
    console.error("[sitemap] database error loading case studies; returning static + empty studies");
  }

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => {
    const lastModified = getStaticPageLastModified(path);
    return {
      url: absoluteUrl(path),
      changeFrequency: "weekly",
      priority: STATIC_PRIORITIES[path] ?? 0.7,
      ...(lastModified ? { lastModified } : {}),
    };
  });

  const blogEntries: MetadataRoute.Sitemap = postsResult.data.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: resolveBlogPostSitemapLastModified(post.slug, post.updatedAt),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const caseStudyEntries: MetadataRoute.Sitemap = studiesResult.data.map((study) => ({
    url: absoluteUrl(`/case-studies/${study.slug}`),
    lastModified: safeLastModified(study.updatedAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticEntries, ...blogEntries, ...caseStudyEntries];
}
