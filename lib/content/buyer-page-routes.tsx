import type { Metadata } from "next";

import { BuyerIntentPage } from "@/components/v2/pages/BuyerIntentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import type { BuyerPageContent } from "@/lib/content/buyer-pages";
import { breadcrumbHome, generateBreadcrumbSchema } from "@/lib/seo/breadcrumbs";
import { buildPageMetadataFromConfig } from "@/lib/seo/metadata";
import type { PageSeoConfig } from "@/lib/seo/pages";
import { buildFaqSchema, buildWebPageSchema } from "@/lib/seo/schemas";

type BuyerRouteOptions = {
  seo: PageSeoConfig;
  content: BuyerPageContent;
  breadcrumbSegment: string;
};

export function buildBuyerPageMetadata(seo: PageSeoConfig): Metadata {
  return buildPageMetadataFromConfig(seo);
}

export function BuyerPageRoute({ seo, content, breadcrumbSegment }: BuyerRouteOptions) {
  const breadcrumbSchema = generateBreadcrumbSchema([
    breadcrumbHome(),
    { name: breadcrumbSegment, url: seo.path },
  ]);

  return (
    <>
      <JsonLd data={[buildWebPageSchema(seo), buildFaqSchema([...content.faq]), breadcrumbSchema]} />
      <BuyerIntentPage content={content} />
    </>
  );
}