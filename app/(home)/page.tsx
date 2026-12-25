import type { Metadata } from "next";

import { FloorFigures } from "@/components/v2/home/FloorFigures";
import { V2AgentsScene } from "@/components/v2/home/V2AgentsScene";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { V2FieldNotesBento } from "@/components/v2/home/V2FieldNotesBento";
import { V2HomeFaq } from "@/components/v2/home/V2HomeFaq";
import { V2HomeHero } from "@/components/v2/home/V2HomeHero";
import { V2RecordsToModel } from "@/components/v2/home/V2RecordsToModel";
import { V2PlanScene } from "@/components/v2/home/V2PlanScene";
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
      <V2RecordsToModel />
      <V2WorldModelScroll />
      <V2PlanScene />
      <V2AgentsScene />
      <V2VerificationBand />
      <FloorFigures />
      <AskAiShowcase surface="muted" />
      <V2FieldNotesBento />
      <V2HomeFaq />
      <V2ClosingBand />
    </>
  );
}
