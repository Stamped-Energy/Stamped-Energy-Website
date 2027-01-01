/** Canonical title tags, meta descriptions, and per-page keywords. Copy canon: Stamped copy v3 (3 Oct 2026). */

import { SOLUTION_AREA_PRODUCT_LINE_TITLE } from "@/lib/seo/brand";

export type PageSeoConfig = {
  absoluteTitle: string;
  description: string;
  path: string;
  keywords?: readonly string[];
};

const HOW_IT_WORKS_SEO = {
  absoluteTitle: "AI Alongside Existing SCADA, MES and ERP | Stamped",
  description:
    "Industrial AI that works alongside existing SCADA, MES and ERP, without new sensors. It reads the records your plant already keeps. Your team decides.",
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
    absoluteTitle: "Stamped | Industrial AI for Plant Operations in India",
    description:
      "Stamped is industrial AI for plant operations in India. It reads SCADA, MES, ERP and quality records a plant already keeps and recommends the fix.",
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
    absoluteTitle: "AI Agents for Process, Quality and Maintenance | Stamped",
    description:
      "Four AI agents for process, quality, planning and maintenance in manufacturing plants. Each tests a change on a model of the plant before the line changes.",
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
    absoluteTitle: "About Stamped | Industrial AI Built at IIT Roorkee",
    description:
      "Stamped is industrial AI for plant operations, built by IIT Roorkee engineers Vinayak Raizada and Utso Sarkar for Indian forging and auto-component plants.",
    path: "/about",
    keywords: ["Stamped founders", "IIT Roorkee manufacturing software", "AI for plant operations"],
  },
  blog: {
    absoluteTitle: "Plant Floor Notes on Forging Scrap and Energy | Stamped",
    description:
      "Field notes from Indian plant floors on forging overheating scrap, furnace holding and maximum demand charges, for plant heads and line engineers.",
    path: "/case-studies",
    keywords: ["manufacturing operational efficiency India", "reduce rejection manufacturing", "plant floor notes"],
  },
  caseStudies: {
    absoluteTitle: "Plant Floor Notes on Forging Scrap and Energy | Stamped",
    description:
      "Field notes from Indian plant floors on forging overheating scrap, furnace holding and maximum demand charges, for plant heads and line engineers.",
    path: "/case-studies",
    keywords: ["manufacturing operational efficiency India", "reduce rejection manufacturing", "plant floor notes"],
  },
  contact: {
    absoluteTitle: "Book a Site Survey for Your Manufacturing Plant | Stamped",
    description:
      "Book a site survey with Stamped. A few days on your floor with plant, quality and maintenance teams, then a written read-out of what to change first.",
    path: "/contact",
    keywords: ["book a site survey", "manufacturing efficiency survey India", "AI for plant operations"],
  },
  industries: {
    absoluteTitle: "Industries we serve: AI for plant operations | Stamped",
    description:
      "AI for plant operations across auto components, steel, cement, pharma, chemicals and plastics moulding, with one dedicated page per industry.",
    path: "/industries",
    keywords: [
      "industrial AI companies in India",
      "auto component manufacturing software",
      "forging plant software India",
      "heat treatment software India",
      "steel cement pharma chemical plant software",
      "plastics injection molding plant software",
    ],
  },
  solutionsScrapAndDowntime: {
    absoluteTitle: "AI to Reduce Scrap and Downtime in Indian Plants | Stamped",
    description:
      "AI for Indian manufacturing plants that finds where scrap and downtime start, using the SCADA, MES, ERP and quality data the plant already records.",
    path: "/solutions/scrap-and-downtime",
    keywords: [
      "reduce scrap manufacturing India",
      "reduce downtime manufacturing",
      "AI for plant operations",
      "predictive quality manufacturing India",
    ],
  },
  solutionsEnergyOptimization: {
    absoluteTitle: "Energy Optimization for Forging and Auto Plants | Stamped",
    description:
      "Manufacturing energy optimization for forging and auto-component plants: furnace holding, reheats, compressed air and demand peaks, from data you already log.",
    path: "/solutions/energy-optimization",
    keywords: [
      "manufacturing energy optimization",
      "forging plant energy",
      "energy efficiency manufacturing India",
    ],
  },
  solutionsPredictiveMaintenance: {
    absoluteTitle: "Predictive Maintenance for Forging and Auto Plants | Stamped",
    description:
      "Predictive maintenance for auto-component and forging plants, with no new vibration sensors. Stamped reads existing PLC, SCADA and maintenance logs.",
    path: "/solutions/predictive-maintenance",
    keywords: ["predictive maintenance manufacturing", "forging plant maintenance", "AI for plant operations"],
  },
  compareIndustrialAi: {
    absoluteTitle: "Industrial AI vs Dashboards vs MES and SCADA | Stamped",
    description:
      "A buyer's guide comparing dashboards and BI, MES and SCADA, point predictive maintenance sensors and industrial AI that works alongside existing systems.",
    path: "/compare/industrial-ai-vs-mes-scada-dashboards",
    keywords: [
      "industrial AI vs MES",
      "AI vs SCADA",
      "manufacturing dashboards vs AI",
      "MES ERP SCADA convergence",
    ],
  },
} as const satisfies Record<string, PageSeoConfig>;

