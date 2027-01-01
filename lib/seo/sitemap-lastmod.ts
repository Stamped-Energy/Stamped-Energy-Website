import { execSync } from "node:child_process";

/** ISO date fallback when git file history is unavailable at build (e.g. shallow Vercel clone). */
export const STATIC_PAGE_LAST_MODIFIED_FALLBACK: Record<string, string> = {
  "/": "2027-01-01",
  "/platform": "2027-01-01",
  "/solutions": "2027-01-01",
  "/solutions/scrap-and-downtime": "2027-01-01",
  "/solutions/energy-optimization": "2026-12-26",
  "/solutions/predictive-maintenance": "2026-12-26",
  "/compare/industrial-ai-vs-mes-scada-dashboards": "2026-12-26",
  "/about": "2027-01-01",
  "/case-studies": "2027-01-01",
  "/contact": "2027-01-01",
  "/industries": "2027-01-01",
  "/industries/automotive": "2026-12-30",
  "/industries/steel": "2026-12-30",
  "/industries/cement": "2026-12-30",
  "/industries/pharma": "2026-12-30",
  "/industries/chemicals": "2026-12-30",
  "/industries/plastics": "2026-12-31",
};

const PAGE_SEO_SOURCE = "lib/seo/pages.ts";

/** Source files used to derive git last-modified for static marketing routes. */
const STATIC_PAGE_SOURCES: Record<string, string[]> = {
  "/": ["app/(home)/page.tsx", "lib/content/landing.ts", "lib/content/v2-home.ts", PAGE_SEO_SOURCE],
  "/platform": ["app/platform/page.tsx", "lib/content/platform.ts", PAGE_SEO_SOURCE],
  "/solutions": ["app/solutions/page.tsx", "lib/content/solutions.ts", PAGE_SEO_SOURCE],
  "/about": ["app/about/page.tsx", "lib/content/about.ts", PAGE_SEO_SOURCE],
  "/case-studies": ["app/case-studies/page.tsx", "lib/content/caseStudies.ts", PAGE_SEO_SOURCE],
  "/contact": ["app/contact/page.tsx", PAGE_SEO_SOURCE],
  "/industries": ["app/industries/page.tsx", "lib/content/industry-rows.ts", PAGE_SEO_SOURCE],
  "/industries/automotive": ["app/industries/[slug]/page.tsx", "lib/content/industry-pages/automotive.ts", PAGE_SEO_SOURCE],
  "/industries/steel": ["app/industries/[slug]/page.tsx", "lib/content/industry-pages/steel.ts", PAGE_SEO_SOURCE],
  "/industries/cement": ["app/industries/[slug]/page.tsx", "lib/content/industry-pages/cement.ts", PAGE_SEO_SOURCE],
  "/industries/pharma": ["app/industries/[slug]/page.tsx", "lib/content/industry-pages/pharma.ts", PAGE_SEO_SOURCE],
  "/industries/chemicals": ["app/industries/[slug]/page.tsx", "lib/content/industry-pages/chemicals.ts", PAGE_SEO_SOURCE],
  "/industries/plastics": ["app/industries/[slug]/page.tsx", "lib/content/industry-pages/plastics.ts", PAGE_SEO_SOURCE],
  "/solutions/scrap-and-downtime": ["app/solutions/scrap-and-downtime/page.tsx", "lib/content/buyer-pages.ts", PAGE_SEO_SOURCE],
  "/solutions/energy-optimization": ["app/solutions/energy-optimization/page.tsx", "lib/content/buyer-pages.ts", PAGE_SEO_SOURCE],
  "/solutions/predictive-maintenance": ["app/solutions/predictive-maintenance/page.tsx", "lib/content/buyer-pages.ts", PAGE_SEO_SOURCE],
  "/compare/industrial-ai-vs-mes-scada-dashboards": [
    "app/compare/industrial-ai-vs-mes-scada-dashboards/page.tsx",
    "lib/content/buyer-pages.ts",
    PAGE_SEO_SOURCE,
  ],
};

function gitLastModifiedForPath(filePath: string): Date | null {
  try {
    const iso = execSync(`git log -1 --format=%cI -- "${filePath}"`, {
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();
    if (!iso) {
      return null;
    }
    const parsed = new Date(iso);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  } catch {
    return null;
  }
}

/** App-route shell file — avoids identical lastmod when one commit touches shared `lib/content/*` across routes. */
function lastModifiedFromGit(path: string): Date | null {
  const sources = STATIC_PAGE_SOURCES[path];
  if (!sources?.length) {
    return null;
  }

  const appSource = sources.find((source) => source.startsWith("app/"));
  if (appSource) {
    return gitLastModifiedForPath(appSource);
  }

  let latest: Date | null = null;
  for (const source of sources) {
    const date = gitLastModifiedForPath(source);
    if (date && (!latest || date > latest)) {
      latest = date;
    }
  }

  return latest;
}

/** Truthful lastmod for static sitemap entries: git history at build, else maintained fallback map. */
export function getStaticPageLastModified(path: string): Date | undefined {
  const fromGit = lastModifiedFromGit(path);
  const fallback = STATIC_PAGE_LAST_MODIFIED_FALLBACK[path];
  const fallbackDate = fallback ? new Date(`${fallback}T00:00:00.000Z`) : undefined;

  if (fromGit && fallbackDate) {
    return fromGit > fallbackDate ? fromGit : fallbackDate;
  }

  return fromGit ?? fallbackDate;
}
