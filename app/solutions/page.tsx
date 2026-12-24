import type { Metadata } from "next";

import { SolutionsHub } from "@/components/solutions/SolutionsHub";
import { JsonLd } from "@/components/seo/JsonLd";
import { solutionsContent } from "@/lib/content/solutions";
import { breadcrumbHome, generateBreadcrumbSchema } from "@/lib/seo/breadcrumbs";
import { buildPageMetadataFromConfig } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { agentRows } from "@/lib/content/agent-rows";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/seo/constants";
import { buildFaqSchema, buildWebPageSchema } from "@/lib/seo/schemas";
import type { WebPage } from "schema-dts";

export const metadata: Metadata = buildPageMetadataFromConfig(PAGE_SEO.solutions);

const breadcrumbSchema = generateBreadcrumbSchema([
  breadcrumbHome(),
  { name: "Agents", url: PAGE_SEO.solutions.path },
]);

const collectionSchema = buildWebPageSchema(PAGE_SEO.solutions, {
  "@type": "CollectionPage",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: agentRows.map((agent, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        "@id": `${SITE_URL}/solutions#${agent.id}`,
        name: `${agent.name} agent`,
        serviceType: "AI agent for manufacturing plants",
        description: `${agent.promise} ${agent.how}`,
        url: `${SITE_URL}/solutions#${agent.id}`,
        provider: { "@id": ORGANIZATION_ID },
        areaServed: { "@type": "Country", name: "India" },
      },
    })),
  },
} as Partial<WebPage>);

export default function SolutionsPage() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema, collectionSchema, buildFaqSchema([...solutionsContent.hubFaq])]} />
      <SolutionsHub />
    </>
  );
}
