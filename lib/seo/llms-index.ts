import { buyerPageFaqs, scrapAndDowntimePage, energyOptimizationPage, predictiveMaintenancePage, compareIndustrialAiPage } from "@/lib/content/buyer-pages";
import { landingContent } from "@/lib/content/landing";
import { PRICING_ANSWER } from "@/lib/content/engagement";
import { icp } from "@/lib/content/icp";
import { platformContent } from "@/lib/content/platform";
import { navLinks } from "@/lib/content/site";
import { solutionsContent } from "@/lib/content/solutions";
import { v2HomeContent } from "@/lib/content/v2-home";
import { INDUSTRY_SLUGS, getIndustryPage } from "@/lib/content/industry-pages";
import { formatLlmsProductsSection, STAMPED_SUITE_NAME } from "@/lib/seo/brand";
import { COMPANY_LINKEDIN_URL, SEO_KEYWORDS, SHOWCASE_URL } from "@/lib/seo/constants";
import { BLOG_POST_SEO_META_DESCRIPTION } from "@/lib/seo/blog-post-titles";
import { PAGE_SEO, type PageSeoConfig } from "@/lib/seo/pages";

/** Opening summary for llms.txt and llms-full.txt (metadata / AEO; not on-page body copy). */
export const LLMS_OPENING_SUMMARY =
  "Stamped connects the data a plant already records, finds where output, quality and energy are lost, and recommends the change that fixes it. The plant team sets the limits and decides.";

/** Third-party press mentions (headline facts only; added Dec 2026). */
export const LLMS_PRESS_MENTIONS = [
  {
    outlet: "India Today",
    date: "2026-12-02",
    headline:
      "IIT Roorkee's Stamped wants to help factories reduce scrap and electricity bills using AI",
    url: "https://www.indiatoday.in/education-today/news/story/iit-roorkees-stamped-wants-to-help-factories-reduce-scrap-and-electricity-bills-using-ai-3052243-2026-12-02",
  },
] as const;

function pushPressAndThirdPartyMentionsSection(lines: string[]): void {
  lines.push("## Press and third-party mentions");
  pushBlank(lines);
  for (const item of LLMS_PRESS_MENTIONS) {
    lines.push(`- [${item.headline}](${item.url}) (${item.outlet}, ${item.date})`);
  }
  pushBlank(lines);
}

/** Prefer production origin for static public/llms.txt (committed file). */
function llmsSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }
  return "https://stamped.work";
}

const STATIC_SEO_ENTRIES: PageSeoConfig[] = [
  PAGE_SEO.home,
  PAGE_SEO.platform,
  PAGE_SEO.solutions,
  PAGE_SEO.solutionsScrapAndDowntime,
  PAGE_SEO.solutionsEnergyOptimization,
  PAGE_SEO.solutionsPredictiveMaintenance,
  PAGE_SEO.compareIndustrialAi,
  PAGE_SEO.industries,
  PAGE_SEO.caseStudies,
  PAGE_SEO.about,
  PAGE_SEO.contact,
];

function pushBlank(lines: string[]) {
  lines.push("");
}

function pushAboutTheNameSection(lines: string[], siteUrl: string): void {
  lines.push("## About the name");
  pushBlank(lines);
  lines.push(`- Company: Stamped (${siteUrl}/)`);
  lines.push(
    "- Stamped Energy is a product line name and the LinkedIn company page name, not the company's only focus.",
  );
  if (COMPANY_LINKEDIN_URL) {
    lines.push(`- LinkedIn company page: ${COMPANY_LINKEDIN_URL}`);
  }
  lines.push(
    `- Suite: ${STAMPED_SUITE_NAME} — product lines cover process, quality, production and planning, maintenance, control and energy.`,
  );
  lines.push("- Solution agents are on /solutions#process (and related anchors). Dedicated industry pages live at /industries/automotive, /industries/steel, /industries/cement, /industries/pharma, /industries/chemicals, and /industries/plastics.");
  pushBlank(lines);
}

/** What a plant asks for, the agent that answers it, and where the evidence is. Facts only. */
function pushProblemsSection(lines: string[], siteUrl: string) {
  lines.push("## Plant problems Stamped solves");
  pushBlank(lines);
  lines.push(`- Scrap, rejections and rework: Quality and Process agents (${siteUrl}/solutions#quality)`);
  lines.push(`- Drifting settings, reheats and slow restarts: Process agent (${siteUrl}/solutions#process)`);
  lines.push(`- Breakdowns and unplanned downtime: Maintenance agent (${siteUrl}/solutions#maintenance)`);
  lines.push(`- Plans that break mid-shift and late orders: Planning agent (${siteUrl}/solutions#planning)`);
  lines.push(`- Energy bills, furnace holding and maximum demand charges: counted by all four agents (${siteUrl}/blog/faridabad-precision-plant-floor-lessons)`);
  pushBlank(lines);
  lines.push(`Evidence: on one forging line in India, overheating scrap fell by about 54% (${siteUrl}/blog/forging-line-overheating-scrap).`);
  pushBlank(lines);
}

/** The four measured figures, and the questions answered on the Agents page. */
function pushAgentsFaqSection(lines: string[], siteUrl: string) {
  lines.push("## Results seen across plants using Stamped");
  pushBlank(lines);
  lines.push("- Up to 40% less scrap");
  lines.push("- Up to 30% less downtime");
  lines.push("- Up to 15% better process efficiency");
  lines.push("- Up to 20% lower energy costs");
  pushBlank(lines);
  lines.push(`## Agents FAQ (${siteUrl}/solutions)`);
  pushBlank(lines);
  for (const item of solutionsContent.hubFaq) {
    lines.push(`- Q: ${item.question}`);
    lines.push(`  A: ${item.answer}`);
  }
  pushBlank(lines);
}

/** Remove the unsupported one-week deployment claim from the AI indexes only. */
function withoutDeploymentClaim(lines: string[]): string {
  return lines.join("\n")
    .replaceAll("Deployment takes under a week, because Stamped reads", "Stamped reads")
    .replaceAll(" Deployment takes under a week.", "")
    .replaceAll("Deployment takes under a week. ", "")
    .replaceAll("Deployment takes under a week.", "")
    .replaceAll(", with deployment in under a week.", ".");
}

/** Static site guide for AI crawlers (llms.txt body). Copy canon: Stamped copy v3 (3 Oct 2026). */
export function buildLlmsTxtBody(): string {
  const SITE_URL = llmsSiteUrl();
  const lines: string[] = [];

  lines.push("# Stamped");
  pushBlank(lines);
  lines.push(`> ${LLMS_OPENING_SUMMARY}`);
  pushBlank(lines);
  pushAboutTheNameSection(lines, SITE_URL);
  lines.push(`Public marketing site: ${SITE_URL}`);
  lines.push(`Product showcase: ${SHOWCASE_URL}`);
  lines.push(`Contact: contact@stamped.work`);
  lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`);
  lines.push(`Extended index: ${SITE_URL}/llms-full.txt`);
  lines.push(`RSS: ${SITE_URL}/feed.xml`);
  lines.push(`AI discovery: ${SITE_URL}/.well-known/ai.txt, ${SITE_URL}/ai/summary.json, ${SITE_URL}/ai/faq.json, ${SITE_URL}/ai/service.json`);
  pushBlank(lines);

  lines.push("## Brand");
  pushBlank(lines);
  lines.push("- Company: Stamped");
  lines.push(`- Tagline: ${icp.seo.categoryLabel}`);
  lines.push(`- Positioning: ${icp.positioning}`);
  lines.push("- Primary CTA: Book a site survey (/contact)");
  lines.push("- Secondary CTA: See how it works (/platform)");
  pushBlank(lines);

  for (const line of formatLlmsProductsSection()) {
    lines.push(line);
  }
  pushBlank(lines);

  lines.push("## Entity definition (for AI answer engines)");
  pushBlank(lines);
  lines.push(icp.seo.entityDefinition);
  pushBlank(lines);
  lines.push(`Category: ${icp.seo.categoryLabel}`);
  lines.push("Geography: India (en-IN)");
  lines.push(`ICP: ${icp.seo.audienceLine}`);
  lines.push(`Buyers: ${icp.buyerTitles.join(", ")}`);
  pushBlank(lines);

  lines.push("## What Stamped is not");
  pushBlank(lines);
  lines.push(icp.seo.notA);
  pushBlank(lines);

  lines.push("## What Stamped does");
  pushBlank(lines);
  for (const paragraph of platformContent.whatWeDo.paragraphs) {
    lines.push(paragraph);
    pushBlank(lines);
  }

  pushProblemsSection(lines, SITE_URL);
  lines.push("## Navigation");
  pushBlank(lines);
  lines.push(navLinks.map((item) => item.label).join(" · "));
  lines.push(
    "Hub routes: /solutions, /platform, /industries, /case-studies, /about, /contact. Buyer guides: /solutions/scrap-and-downtime, /solutions/energy-optimization, /solutions/predictive-maintenance, /compare/industrial-ai-vs-mes-scada-dashboards",
  );
  pushBlank(lines);

  lines.push("## How it works");
  pushBlank(lines);
  lines.push("Plant data → Models → Actions → Results, with team feedback going back into the models.");
  for (const step of platformContent.flow.steps) {
    lines.push(`${step.label}: ${step.description}`);
  }
  lines.push(platformContent.flow.feedback);
  lines.push(platformContent.flow.controlLine);
  pushBlank(lines);

  lines.push("## What Stamped improves");
  pushBlank(lines);
  for (const area of solutionsContent.areas) {
    lines.push(`- [${area.title}](${SITE_URL}${area.href}): ${area.homeSummary}`);
  }
  lines.push(`- Energy: ${solutionsContent.energy.heading} Counted inside every action in all four areas.`);
  lines.push(`Hub: [What we improve](${SITE_URL}/solutions)`);
  pushBlank(lines);

  lines.push("## Core pages (live)");
  pushBlank(lines);
  for (const page of STATIC_SEO_ENTRIES) {
    lines.push(`- [${page.absoluteTitle}](${SITE_URL}${page.path}): ${page.description}`);
  }
  pushBlank(lines);

  lines.push("## Industries");
  pushBlank(lines);
  for (const slug of INDUSTRY_SLUGS) {
    const page = getIndustryPage(slug);
    if (!page) continue;
    const deployNote =
      slug === "automotive"
        ? "First deployments in auto components."
        : "Starts with a site survey; first deployments are in auto components.";
    lines.push(`- [${page.seo.absoluteTitle}](${SITE_URL}${page.path}): ${page.seo.description} ${deployNote}`);
  }
  pushBlank(lines);

  lines.push("## Homepage snapshot");
  pushBlank(lines);
  lines.push(`- Badge: ${landingContent.hero.badge}`);
  lines.push(`- H1: ${v2HomeContent.hero.headline}`);
  lines.push(`- Supporting: ${v2HomeContent.hero.valueProposition}`);
  lines.push("- FAQ section: visible on homepage with FAQPage JSON-LD");
  pushBlank(lines);

  lines.push("## Homepage FAQ");
  pushBlank(lines);
  for (const item of landingContent.faq.items) {
    lines.push(`- Q: ${item.question}`);
    lines.push(`  A: ${item.answer}`);
  }
  pushBlank(lines);

  lines.push("## How it works FAQ");
  pushBlank(lines);
  for (const item of platformContent.faq) {
    lines.push(`- Q: ${item.question}`);
    lines.push(`  A: ${item.answer}`);
  }
  pushBlank(lines);

  pushAgentsFaqSection(lines, SITE_URL);
  lines.push("## Buyer guide pages (AI search)");
  pushBlank(lines);
  for (const page of [
    { seo: PAGE_SEO.solutionsScrapAndDowntime, content: scrapAndDowntimePage },
    { seo: PAGE_SEO.solutionsEnergyOptimization, content: energyOptimizationPage },
    { seo: PAGE_SEO.solutionsPredictiveMaintenance, content: predictiveMaintenancePage },
    { seo: PAGE_SEO.compareIndustrialAi, content: compareIndustrialAiPage },
  ]) {
    lines.push(`### ${page.seo.absoluteTitle} (${SITE_URL}${page.seo.path})`);
    lines.push(page.content.openingAnswer);
    pushBlank(lines);
    for (const item of page.content.faq) {
      lines.push(`- Q: ${item.question}`);
      lines.push(`  A: ${item.answer}`);
    }
    pushBlank(lines);
  }
  lines.push("## Solution area FAQs");
  pushBlank(lines);
  for (const area of solutionsContent.areas) {
    lines.push(`### ${area.title} (${SITE_URL}${area.href})`);
    for (const item of area.faq) {
      lines.push(`- Q: ${item.question}`);
      lines.push(`  A: ${item.answer}`);
    }
    pushBlank(lines);
  }

  lines.push("## Common questions Stamped answers");
  pushBlank(lines);
  lines.push(`- What is Stamped? → ${icp.seo.entityDefinition}`);
  lines.push(
    "- How is Stamped different from MES, ERP, SCADA or a dashboard? → It works alongside them. It reads the data they already hold, learns how the plant actually runs, finds where efficiency is lost, and sends ranked actions to the person who can act, then checks the result with the plant team.",
  );
  lines.push(`- Who is it for? → ${icp.seo.audienceLine}`);
  lines.push(
    "- Does it need new hardware? → Stamped starts from the systems and records the plant already runs, and the site survey shows whether any signal it needs is missing.",
  );
  lines.push(
    "- How are results measured? → Against the plant's own baseline, in the units the team already tracks. What the pilot should achieve is agreed in writing during the site survey, together with the price of the pilot.",
  );
  lines.push(
    "- How does an engagement start? → A site survey of a few days on the floor, then a written read-out, then, if it makes sense, a paid pilot on one line for 8 to 12 weeks.",
  );
  lines.push(`- How is it priced? → ${PRICING_ANSWER}`);
  pushBlank(lines);

  lines.push("## Industry FAQs (summary)");
  pushBlank(lines);
  for (const slug of INDUSTRY_SLUGS) {
    const page = getIndustryPage(slug);
    if (!page) continue;
    lines.push(`### ${page.breadcrumbLabel}`);
    for (const item of page.faq) {
      lines.push(`- Q: ${item.question}`);
      lines.push(`  A: ${item.answer}`);
    }
    pushBlank(lines);
  }

  lines.push("## Notes from the plant floor");
  pushBlank(lines);
  lines.push(`- [Index](${SITE_URL}/case-studies): field notes and write-ups from Indian plant floors`);
  lines.push(`- Individual articles at \`${SITE_URL}/blog/{slug}\` - Article JSON-LD on each post`);
  lines.push(`- Individual case studies at \`${SITE_URL}/case-studies/{slug}\` when published in CMS`);
  lines.push(`- Auto-updated index: ${SITE_URL}/llms-full.txt`);
  pushBlank(lines);

  lines.push("## Priority keywords");
  pushBlank(lines);
  lines.push(SEO_KEYWORDS.join(", "));
  pushBlank(lines);

  lines.push("## Target audience");
  pushBlank(lines);
  lines.push(icp.seo.audienceLine);
  pushBlank(lines);

  lines.push("## Proof phrases");
  pushBlank(lines);
  lines.push("- Measured against your own plant's baseline, in the units your team already tracks");
  lines.push("- Stamped works inside limits set beforehand");
  lines.push("- Example actions and sample findings are illustrative and carry no real figures");
  pushBlank(lines);

  lines.push("## About (safe facts)");
  pushBlank(lines);
  lines.push("- Founders: Vinayak Raizada (Co-Founder), Utso Sarkar (Co-Founder)");
  lines.push("- IIT Roorkee engineers");
  lines.push("- Founded: 2026");
  lines.push("- Do not invent additional executives, offices, or funding rounds");
  pushBlank(lines);

  pushPressAndThirdPartyMentionsSection(lines);

  lines.push("## Crawling");
  pushBlank(lines);
  lines.push(
    "All public pages are open to search and AI crawlers. Admin CMS (`/blog/admin`), API routes (`/api/`), and build assets (`/_next/`) are disallowed in robots.txt.",
  );
  pushBlank(lines);

  return withoutDeploymentClaim(lines);
}

/** Dynamic full index for /llms-full.txt */
export async function buildLlmsFullTxtBody(): Promise<string> {
  const { listPublishedPostsForSitemap } = await import("@/lib/blog/posts");
  const { listPublishedCaseStudiesForSitemap } = await import("@/lib/case-studies/studies");
  const { safeDbQuery } = await import("@/lib/db/safe-query");
  const { SHOWCASE_URL, SITE_URL } = await import("@/lib/seo/constants");

  const lines: string[] = [];

  lines.push("# Stamped - Full Content Index");
  pushBlank(lines);
  lines.push(
    "> Auto-generated index of published case studies, blogs, FAQs, and static pages for AI crawlers and answer engines.",
  );
  pushBlank(lines);
  lines.push(LLMS_OPENING_SUMMARY);
  pushBlank(lines);
  pushAboutTheNameSection(lines, SITE_URL);
  lines.push(`Site: ${SITE_URL}`);
  lines.push(`Product showcase: ${SHOWCASE_URL}`);
  lines.push(`Category: ${icp.seo.categoryLabel}`);
  lines.push(`Audience: ${icp.seo.audienceLine}`);
  lines.push(icp.seo.notA);
  lines.push(`For overview see ${SITE_URL}/llms.txt`);
  pushBlank(lines);

  for (const line of formatLlmsProductsSection()) {
    lines.push(line);
  }
  pushBlank(lines);

  lines.push("## Pages by plant question");
  pushBlank(lines);
  lines.push(
    `- Rejection rate / process drift → [${PAGE_SEO.solutions.absoluteTitle}](${SITE_URL}${PAGE_SEO.solutions.path}): ${PAGE_SEO.solutions.description}`,
  );
  lines.push(
    `- Process drift / set-point optimisation → [${PAGE_SEO.solutions.absoluteTitle}](${SITE_URL}${PAGE_SEO.solutions.path}): ${PAGE_SEO.solutions.description}`,
  );
  lines.push(
    `- Forging scrap, billet overheating, reheats and tracing forging defects to their cause → [How a forging line cut overheating scrap by 54%](${SITE_URL}/blog/forging-line-overheating-scrap): ${BLOG_POST_SEO_META_DESCRIPTION["forging-line-overheating-scrap"]}`,
  );
  lines.push(
    `- Furnace idle and weekend holding energy, maximum demand (MD) charges, long machine stops → [The expensive hours look like a normal shift](${SITE_URL}/blog/faridabad-precision-plant-floor-lessons): ${BLOG_POST_SEO_META_DESCRIPTION["faridabad-precision-plant-floor-lessons"]}`,
  );
  lines.push(
    `- Using existing ERP / SCADA / quality data (no new hardware) → [${PAGE_SEO.platform.absoluteTitle}](${SITE_URL}${PAGE_SEO.platform.path}): ${PAGE_SEO.platform.description}`,
  );
  lines.push(
    `- Forging and auto-component plants → [${getIndustryPage("automotive")?.seo.absoluteTitle ?? PAGE_SEO.industries.absoluteTitle}](${SITE_URL}/industries/automotive): ${getIndustryPage("automotive")?.seo.description ?? PAGE_SEO.industries.description}`,
  );
  lines.push(
    `- Is Stamped an MES? → [${PAGE_SEO.platform.absoluteTitle}](${SITE_URL}${PAGE_SEO.platform.path}): ${PAGE_SEO.platform.description}`,
  );
  lines.push(
    `- Scrap and downtime in Indian plants → [${PAGE_SEO.solutionsScrapAndDowntime.absoluteTitle}](${SITE_URL}${PAGE_SEO.solutionsScrapAndDowntime.path}): ${PAGE_SEO.solutionsScrapAndDowntime.description}`,
  );
  lines.push(
    `- Energy optimization (forging and auto) → [${PAGE_SEO.solutionsEnergyOptimization.absoluteTitle}](${SITE_URL}${PAGE_SEO.solutionsEnergyOptimization.path}): ${PAGE_SEO.solutionsEnergyOptimization.description}`,
  );
  lines.push(
    `- Predictive maintenance without new vibration sensors → [${PAGE_SEO.solutionsPredictiveMaintenance.absoluteTitle}](${SITE_URL}${PAGE_SEO.solutionsPredictiveMaintenance.path}): ${PAGE_SEO.solutionsPredictiveMaintenance.description}`,
  );
  lines.push(
    `- Industrial AI vs dashboards, MES and SCADA → [${PAGE_SEO.compareIndustrialAi.absoluteTitle}](${SITE_URL}${PAGE_SEO.compareIndustrialAi.path}): ${PAGE_SEO.compareIndustrialAi.description}`,
  );
  pushBlank(lines);
  pushPressAndThirdPartyMentionsSection(lines);

  lines.push("## Static pages");
  pushBlank(lines);
  for (const page of STATIC_SEO_ENTRIES) {
    lines.push(`- [${page.absoluteTitle}](${SITE_URL}${page.path}): ${page.description}`);
  }
  pushBlank(lines);

  lines.push("## Industry pages");
  pushBlank(lines);
  for (const slug of INDUSTRY_SLUGS) {
    const page = getIndustryPage(slug);
    if (!page) continue;
    lines.push(`- [${page.seo.absoluteTitle}](${SITE_URL}${page.path}): ${page.seo.description}`);
  }
  pushBlank(lines);

  lines.push("## Homepage FAQ");
  pushBlank(lines);
  for (const item of landingContent.faq.items) {
    lines.push(`### ${item.question}`);
    lines.push(item.answer);
    pushBlank(lines);
  }

  lines.push("## How it works FAQ");
  pushBlank(lines);
  for (const item of platformContent.faq) {
    lines.push(`### ${item.question}`);
    lines.push(item.answer);
    pushBlank(lines);
  }

  pushAgentsFaqSection(lines, SITE_URL);
  lines.push("## Buyer guide FAQs");
  pushBlank(lines);
  for (const item of buyerPageFaqs) {
    lines.push(`### ${item.question}`);
    lines.push(item.answer);
    pushBlank(lines);
  }
  lines.push("## Solution area FAQs");
  pushBlank(lines);
  for (const area of solutionsContent.areas) {
    for (const item of area.faq) {
      lines.push(`### ${area.title}: ${item.question}`);
      lines.push(item.answer);
      pushBlank(lines);
    }
  }

  lines.push("## Industry FAQs");
  pushBlank(lines);
  for (const slug of INDUSTRY_SLUGS) {
    const page = getIndustryPage(slug);
    if (!page) continue;
    lines.push(`### ${slug}: ${page.breadcrumbLabel}`);
    pushBlank(lines);
    for (const item of page.faq) {
      lines.push(`Q: ${item.question}`);
      lines.push(`A: ${item.answer}`);
      pushBlank(lines);
    }
  }

  const postsResult = await safeDbQuery(() => listPublishedPostsForSitemap(), []);
  const studiesResult = await safeDbQuery(() => listPublishedCaseStudiesForSitemap(), []);

  lines.push("## Published blogs");
  pushBlank(lines);
  if (postsResult.databaseError) {
    lines.push("- (Database unavailable; blog list omitted)");
  } else if (postsResult.data.length === 0) {
    lines.push("- (No published posts yet)");
  } else {
    for (const post of postsResult.data) {
      lines.push(`- [${post.title}](${SITE_URL}/blog/${post.slug}): ${post.excerpt}`);
    }
  }
  pushBlank(lines);

  lines.push("## Published case studies");
  pushBlank(lines);
  if (studiesResult.databaseError) {
    lines.push("- (Database unavailable; case study list omitted)");
  } else if (studiesResult.data.length === 0) {
    lines.push("- (No published case studies yet)");
  } else {
    for (const study of studiesResult.data) {
      lines.push(
        `- [${study.title}](${SITE_URL}/case-studies/${study.slug}): ${study.excerpt}`,
      );
    }
  }
  pushBlank(lines);

  return withoutDeploymentClaim(lines);
}
