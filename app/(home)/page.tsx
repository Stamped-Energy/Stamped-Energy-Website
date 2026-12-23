import type { Metadata } from "next";

import { V2AgentsStackingCards } from "@/components/v2/home/V2AgentsStackingCards";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { V2FieldNotesBento } from "@/components/v2/home/V2FieldNotesBento";
import { V2HomeFaq } from "@/components/v2/home/V2HomeFaq";
import { V2HomeHero } from "@/components/v2/home/V2HomeHero";
import { V2RecordsScatter } from "@/components/v2/home/V2RecordsScatter";
import { V2VerificationBand } from "@/components/v2/home/V2VerificationBand";
import { V2WorldModelScroll } from "@/components/v2/home/V2WorldModelScroll";
import { AskAiShowcase } from "@/components/v2/shared/AskAiShowcase";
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
      <V2RecordsScatter />
      <V2WorldModelScroll />
      <ExplodedMachineStage
        mode="scroll"
        sectionId="machine-anatomy"
        title="Every part of a machine affects the next."
        description="An isolated alarm only fires after drift has already started. Stamped models how internal sub-assemblies behave together across each unit, so slow faults, thermal losses and control interactions surface while a run can still be saved."
        surface="light"
      />
      <V2AgentsStackingCards />
      <V2VerificationBand />
      <AskAiShowcase surface="muted" />
      <V2FieldNotesBento />
      <V2HomeFaq />
      <V2ClosingBand />
    </>
  );
}
