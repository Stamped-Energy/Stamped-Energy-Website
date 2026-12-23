import type { Metadata } from "next";

import { V2AgentsScene } from "@/components/v2/home/V2AgentsScene";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { V2FieldNotesBento } from "@/components/v2/home/V2FieldNotesBento";
import { V2HomeFaq } from "@/components/v2/home/V2HomeFaq";
import { V2HomeHero } from "@/components/v2/home/V2HomeHero";
import { V2RecordsScatter } from "@/components/v2/home/V2RecordsScatter";
import { V2TwinScene } from "@/components/v2/home/V2TwinScene";
import { V2VerificationBand } from "@/components/v2/home/V2VerificationBand";
import { V2WorldModelScroll } from "@/components/v2/home/V2WorldModelScroll";
import { AskAiShowcase } from "@/components/v2/shared/AskAiShowcase";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbHome, generateBreadcrumbSchema } from "@/lib/seo/breadcrumbs";
import { buildPageMetadataFromConfig } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import {
  buildWebPageSchema,
  homepageFaqSchema,
  homepageSpeakable,
  softwareApplicationSchema,
} from "@/lib/seo/schemas";

export const metadata: Metadata = buildPageMetadataFromConfig(PAGE_SEO.home);

const homeBreadcrumbSchema = generateBreadcrumbSchema([breadcrumbHome()]);

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageSchema(PAGE_SEO.home, homepageSpeakable),
          softwareApplicationSchema,
          homepageFaqSchema,
          homeBreadcrumbSchema,
        ]}
      />
      <V2HomeHero />
      <V2RecordsScatter />
      <V2WorldModelScroll />
      <V2TwinScene />
      <V2AgentsScene />
      <V2VerificationBand />
      <AskAiShowcase surface="muted" />
      <V2FieldNotesBento />
      <V2HomeFaq />
      <V2ClosingBand />
    </>
  );
}
