import { icp } from "@/lib/content/icp";
import { SITE_ORIGIN } from "@/lib/config/admin-host";
import { SHARE_ORIGIN } from "@/lib/config/site-preview";

export const SITE_URL = SITE_ORIGIN.replace(/\/$/, "");

export const DEFAULT_OG_IMAGE_PATH = "/og-default.png";

/** Made by `share-image/render.mjs` in the design library. Bump when replacing public/og-default.png so social crawlers refetch the asset. */
export const DEFAULT_OG_IMAGE_VERSION = "20261224-light";

export const DEFAULT_OG_IMAGE = `${SHARE_ORIGIN}${DEFAULT_OG_IMAGE_PATH}?v=${DEFAULT_OG_IMAGE_VERSION}`;

export const DEFAULT_OG_IMAGE_ALT =
  "Stamped. Find and test better ways to run your plant. A billet heater and a forging press, with a working model of both above them.";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Last substantive edit to the static marketing pages. Bump with copy changes; feeds sitemap lastmod and WebPage dateModified. */
export const CONTENT_UPDATED = "2026-12-22";

export const GEO_METADATA = {
  "geo.region": "IN",
  "geo.placename": "India",
  "content-language": "en-IN",
} as const;

/**
 * Target keywords for the metadata `keywords` field (website update plan, section 5).
 * Hypotheses with no volume data yet; check in Search Console after launch.
 */
export const SEO_KEYWORDS = [
  "stamped",
  "AI for plant operations",
  "manufacturing operational efficiency India",
  "AI for manufacturing India",
  "reduce rejection in forging",
  "rejection reduction auto component",
  "predictive quality manufacturing",
  "heat treatment quench delay",
  "CQI-9 heat treatment records",
  "process optimisation manufacturing",
  "induction billet heater temperature control",
  "reduce downtime CNC machining",
  "8D root cause data",
  "production planning and scheduling",
  "machine utilisation and idle time",
  "throughput and bottleneck reduction",
  "predictive maintenance manufacturing",
  "plant data and industrial intelligence",
  "AI agents for manufacturing",
  "energy and load optimisation",
  "power quality and utilities",
  "MES ERP SCADA convergence",
  "plant-floor decision-making",
] as const;

/** LinkedIn Company Page URL for Organization sameAs / GEO (per the website update plan, section 5). */
export const COMPANY_LINKEDIN_URL = "https://www.linkedin.com/company/stamped-ai";

/** Public product showcase / live dashboard (formerly demo.stamped.work). */
export const SHOWCASE_URL = "https://showcase.stamped.work";

/** Re-export for llms.txt generation and docs - single positioning source */
export const SEO_ENTITY_DEFINITION = icp.seo.entityDefinition;
export const SEO_CATEGORY_LABEL = icp.seo.categoryLabel;
