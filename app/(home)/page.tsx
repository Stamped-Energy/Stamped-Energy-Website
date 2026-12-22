import type { Metadata } from "next";

import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { V2CostThesis } from "@/components/v2/home/V2CostThesis";
import { V2FieldNotesBento } from "@/components/v2/home/V2FieldNotesBento";
import { V2HomeFaq } from "@/components/v2/home/V2HomeFaq";
import { V2HomeHero } from "@/components/v2/home/V2HomeHero";
import { V2ImprovementRows } from "@/components/v2/home/V2ImprovementRows";
import { V2IndustriesMatrix } from "@/components/v2/home/V2IndustriesMatrix";
import { V2VerificationBand } from "@/components/v2/home/V2VerificationBand";
import { V2WorldModelScroll } from "@/components/v2/home/V2WorldModelScroll";
import { ExplodedMachineStage } from "@/components/v2/shared/ExplodedMachineStage";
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
      <V2CostThesis />
      <V2WorldModelScroll />
      <ExplodedMachineStage
        mode="scroll"
        sectionId="machine-anatomy"
        eyebrow="Inside the machine"
        title="Every machine opens into the signals that matter."
        description="Stamped reads every sub-assembly layer together, from drive and thermal load to sensor drift, so an internal fault surfaces before it becomes scrap or downtime."
        surface="light"
      />
      <V2ImprovementRows />
      <V2VerificationBand />
      <V2IndustriesMatrix />
      <V2FieldNotesBento />
      <V2HomeFaq />
      <V2ClosingBand />
    </>
  );
}
