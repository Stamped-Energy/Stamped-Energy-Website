/** Canonical title tags, meta descriptions, and per-page keywords. Copy canon: Stamped copy v3 (3 Oct 2026). */

import { SOLUTION_AREA_PRODUCT_LINE_TITLE } from "@/lib/seo/brand";

export type PageSeoConfig = {
  absoluteTitle: string;
  description: string;
  path: string;
  keywords?: readonly string[];
};

const HOW_IT_WORKS_SEO = {
  absoluteTitle: "How it works on ERP, SCADA and quality data | Stamped",
  description:
    "Stamped connects to the ERP, SCADA/MES and quality records your plant already runs. No hardware retrofit. Stamped recommends and your team decides.",
  path: "/platform",
  keywords: [
    "AI for plant operations",
    "plant data and industrial intelligence",
    "AI agents for manufacturing",
    "plant-floor decision-making",
    "MES ERP SCADA convergence",
    "automation and factory systems",
    "machine learning for manufacturing",
    "digital twin manufacturing",
  ],
} as const satisfies PageSeoConfig;

export const PAGE_SEO = {
  home: {
    absoluteTitle: "Stamped | Industrial AI from monitoring to improving",
    description:
      "Stamped models your processes and equipment from the data you already log, finds where output, quality and energy are lost, and recommends the fix.",
    path: "/",
    keywords: [
      "AI for plant operations",
      "industrial AI companies in India",
      "manufacturing operational efficiency India",
      "reduce rejection manufacturing",
      "predictive quality manufacturing India",
      "process optimisation manufacturing",
      "throughput and bottleneck reduction",
      "AI agents for manufacturing",
      "plant-floor decision-making",
      "auto component manufacturing software",
    ],
  },
  platform: HOW_IT_WORKS_SEO,
  /** @deprecated Use PAGE_SEO.platform. Kept for transitional imports. */
  howItWorks: HOW_IT_WORKS_SEO,
  solutions: {
    absoluteTitle: "AI agents for manufacturing plants | Stamped",
    description:
      "Four AI agents for process, quality, planning and maintenance. Each tries its fix on a model of your plant first, inside limits your team sets.",
    path: "/solutions",
    keywords: [
      "process optimisation manufacturing",
      "predictive quality manufacturing India",
      "production re-planning software",
      "maintenance stop ranking",
      "energy and load optimisation",
      "utilities energy manufacturing",
      "decarbonisation manufacturing",
    ],
  },
  about: {
    absoluteTitle: "About Stamped | Built by IIT Roorkee engineers",
    description:
      "Stamped is built by IIT Roorkee engineers Vinayak Raizada and Utso Sarkar. We turn plant data into actions across process, quality and planning.",
    path: "/about",
    keywords: ["Stamped founders", "IIT Roorkee manufacturing software", "AI for plant operations"],
  },
  blog: {
    absoluteTitle: "Notes from the plant floor | Stamped",
    description:
      "Notes from Indian plant floors on overheating scrap, reheats, defect causes, furnace holding and maximum demand charges, for plant heads and line engineers.",
    path: "/case-studies",
    keywords: ["manufacturing operational efficiency India", "reduce rejection manufacturing", "plant floor notes"],
  },
  caseStudies: {
    absoluteTitle: "Notes from the plant floor | Stamped",
    description:
      "Notes from Indian plant floors on overheating scrap, reheats, defect causes, furnace holding and maximum demand charges, for plant heads and line engineers.",
    path: "/case-studies",
    keywords: ["manufacturing operational efficiency India", "reduce rejection manufacturing", "plant floor notes"],
  },
  contact: {
    absoluteTitle: "Book a site survey | Stamped",
    description:
      "A few days on your floor with your plant head, quality and maintenance teams, then a written read-out of where efficiency is lost and what to change first.",
    path: "/contact",
    keywords: ["book a site survey", "manufacturing efficiency survey India", "AI for plant operations"],
  },
  industries: {
    absoluteTitle: "Industries we serve: AI for plant operations | Stamped",
    description:
      "AI for plant operations across auto components, steel, cement, pharma and chemicals. One dedicated page per industry; each starts with the records the plant already keeps.",
    path: "/industries",
    keywords: [
      "industrial AI companies in India",
      "auto component manufacturing software",
      "forging plant software India",
      "heat treatment software India",
      "steel cement pharma chemical plant software",
    ],
  },
} as const satisfies Record<string, PageSeoConfig>;

