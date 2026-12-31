import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IndustryVerticalPage } from "@/components/industries/IndustryVerticalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { getIndustryPage, INDUSTRY_SLUGS, type IndustrySlug } from "@/lib/content/industry-pages";
import { breadcrumbHome, generateBreadcrumbSchema } from "@/lib/seo/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { buildFaqSchema, buildWebPageSchema } from "@/lib/seo/schemas";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return INDUSTRY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getIndustryPage(slug);
  if (!page) {
    return {};
  }
  return buildPageMetadata({
    absoluteTitle: page.seo.absoluteTitle,
    title: page.seo.absoluteTitle,
    description: page.seo.description,
    path: page.path,
    keywords: page.seo.keywords ? [...page.seo.keywords] : undefined,
  });
}

export default async function IndustrySlugPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getIndustryPage(slug);
  if (!page) {
    notFound();
  }

  const seoConfig = {
    absoluteTitle: page.seo.absoluteTitle,
    description: page.seo.description,
    path: page.path,
    keywords: page.seo.keywords,
  };

  const breadcrumbSchema = generateBreadcrumbSchema([
    breadcrumbHome(),
    { name: "Industries", url: PAGE_SEO.industries.path },
    { name: page.breadcrumbLabel, url: page.path },
  ]);

  return (
    <>
      <JsonLd
        data={[
          buildWebPageSchema(seoConfig),
          buildFaqSchema([...page.faq]),
          breadcrumbSchema,
        ]}
      />
      <IndustryVerticalPage page={page} />
    </>
  );
}

export type { IndustrySlug };