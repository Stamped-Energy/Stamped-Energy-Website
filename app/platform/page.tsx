import type { Metadata } from "next";

import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { BuyerGuidesStrip } from "@/components/v2/pages/BuyerGuidesStrip";
import { DriftScene } from "@/components/v2/platform/DriftScene";
import { PlugInScene } from "@/components/v2/platform/PlugInScene";
import { PlatformPlantStage } from "@/components/v2/platform/PlatformPlantStage";
import { TryList } from "@/components/v2/platform/TryList";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { FaqSection } from "@/components/ui/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { platformContent } from "@/lib/content";
import { breadcrumbHome, generateBreadcrumbSchema } from "@/lib/seo/breadcrumbs";
import { buildPageMetadataFromConfig } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { buildFaqSchema, buildWebPageSchema, howToSchema } from "@/lib/seo/schemas";

export const metadata: Metadata = buildPageMetadataFromConfig(PAGE_SEO.platform);

const breadcrumbSchema = generateBreadcrumbSchema([
  breadcrumbHome(),
  { name: "How it works", url: PAGE_SEO.platform.path },
]);

const START = [
  { title: "We read what you have", body: "Exports, meters, load cards, lab sheets, registers. No new hardware to begin." },
  { title: "We build the model with you", body: "Your engineers check that it behaves the way the line does." },
  { title: "You set the limits", body: "Then the agents start work, one line first." },
] as const;

export default function PlatformPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageSchema(PAGE_SEO.platform),
          howToSchema,
          buildFaqSchema(platformContent.faq),
          breadcrumbSchema,
        ]}
      />

      <PlatformPlantStage />
      <DriftScene />
      <TryList />
      <PlugInScene />

      <section data-nav-theme="dark" className="bg-secondary py-28 text-white md:py-44">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <RevealHeading
            bySentence
            className="max-w-[17ch] text-balance font-display text-[clamp(2.5rem,6.6vw,6.2rem)] font-medium leading-[0.98] tracking-[-0.046em]"
          >
            Start with one line and the records you have.
          </RevealHeading>
          <ol className="mt-16 md:mt-28">
            {START.map((step) => (
              <li key={step.title} className="grid gap-2 border-t border-white/20 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-baseline md:gap-14 md:py-9">
                <h3 className="font-display text-[1.5rem] font-medium tracking-[-0.026em] md:text-[2rem]">{step.title}</h3>
                <p className="max-w-[44ch] text-[1.05rem] leading-7 text-white/72">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FaqSection
        items={platformContent.faq}
        title="How it fits your plant"
      />

      <BuyerGuidesStrip />

      <V2ClosingBand />
    </>
  );
}
