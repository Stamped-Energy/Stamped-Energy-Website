import type { Metadata } from "next";
import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { PlatformLineAgentsStage } from "@/components/v2/platform/PlatformLineAgentsStage";
import { AskAiShowcase } from "@/components/v2/shared/AskAiShowcase";
import { ExplodedMachineStage } from "@/components/v2/shared/ExplodedMachineStage";
import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { FaqSection } from "@/components/ui/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { platformContent, v2HomeContent } from "@/lib/content";
import { breadcrumbHome, generateBreadcrumbSchema } from "@/lib/seo/breadcrumbs";
import { buildPageMetadataFromConfig } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { buildFaqSchema, buildWebPageSchema, howToSchema } from "@/lib/seo/schemas";

export const metadata: Metadata = buildPageMetadataFromConfig(PAGE_SEO.platform);

const breadcrumbSchema = generateBreadcrumbSchema([
  breadcrumbHome(),
  { name: "How it works", url: PAGE_SEO.platform.path },
]);

const HOW_IT_STARTS = [
  {
    num: "01",
    title: "Start with existing records",
    body: "SCADA exports, PLC logs, load cards, lab sheets and energy meters feed one timeline without hardware retrofits.",
  },
  {
    num: "02",
    title: "Build the plant baseline",
    body: "Machines, recipes and shifts are calibrated together so losses appear in the units your team already tracks.",
  },
  {
    num: "03",
    title: "Test before the line moves",
    body: "Every recommendation is checked against your plant physics and limits, then routed to the right engineer.",
  },
] as const;

const SAFETY_PILLARS = [
  {
    title: "Tested on the world model",
    detail: "Every recommendation is checked against process physics and operating constraints before it reaches the floor.",
  },
  {
    title: "Your team approves",
    detail: "Your engineers sign off each change. Proven changes continue running inside your approved limits.",
  },
  {
    title: "Evidence with every finding",
    detail: "Every finding cites the plant records behind it and keeps critical safety and quality holds with your team.",
  },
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

      <EditorialPageHero
        index="Platform"
        title="One world model. Specialised agents on top."
        description="Built from your plant's own records and process physics, so every change is tested on the model before anyone touches the floor."
        cta={platformContent.hero.primaryCta}
        secondaryCta={platformContent.hero.secondaryCta}
        imageSrc="/images/stock/control-panel-gauges.jpg"
        imageAlt="Industrial plant control gauges"
      />

      {/* Signature 4-machine connected production-line agent animation */}
      <PlatformLineAgentsStage />

      {/* Clapboard-inspired Ask AI showcase with live animated Stamped mascot */}
      <AskAiShowcase
        id="platform-ask-ai"
        eyebrow="Ask AI"
        heading="Ask your plant. Every answer grounded."
        body="Operators and plant heads ask plain questions and get structured evidence from SCADA, PLC, handover and lab logs. Read-only until your team approves."
        surface="muted"
      />

      {/* Interactive Exploded Sub-Assembly Inspector */}
      <ExplodedMachineStage
        mode="interactive"
        sectionId="inspector"
        eyebrow="Sub-assembly inspector"
        title="Every part of a machine affects the next."
        description="Isolated alarms fire after drift has already started. Stamped models how internal sub-assemblies interact across each unit, surfacing slow faults and thermal losses while a run can still be saved."
        surface="light"
      />

      {/* Airy hairline 3-step onboarding (zero card soup) */}
      <section data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-20">
            <RevealHeading className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              Built around the plant you already run.
            </RevealHeading>
            <p className="max-w-lg text-[1rem] leading-8 text-on-surface-variant lg:justify-self-end">
              Stamped connects the logs you already keep into one working baseline alongside SCADA, ERP and shop-floor routines.
            </p>
          </div>

          <ScrollRuleDraw className="mt-16" />

          <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-14">
            {HOW_IT_STARTS.map((step, i) => (
              <ScrollDriftCard
                key={step.num}
                yFrom={18 + i * 8}
                yTo={0}
                className="flex flex-col"
              >
                <span className="font-mono text-[0.72rem] font-semibold tracking-[0.14em] text-primary">
                  {step.num}
                </span>
                <h3 className="mt-5 font-display text-[1.45rem] font-medium leading-snug tracking-[-0.022em] text-on-surface">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-sm text-[0.95rem] leading-7 text-on-surface-variant">
                  {step.body}
                </p>
              </ScrollDriftCard>
            ))}
          </div>
        </div>
      </section>

      {/* Dark obsidian verification spread (open architectural columns) */}
      <section data-nav-theme="dark" className="mx-2 rounded-[28px] bg-secondary py-24 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <RevealHeading className="text-balance font-display text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.03em]">
              The AI proposes. Your plant&apos;s own physics decides.
            </RevealHeading>
          </div>

          <ScrollRuleDraw className="mt-16 bg-white/[0.14]" />

          <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-14">
            {SAFETY_PILLARS.map((p, i) => (
              <ScrollDriftCard
                key={p.title}
                yFrom={16 + i * 8}
                yTo={0}
                className="flex flex-col border-t border-white/[0.12] pt-7 md:border-t-0 md:pt-0"
              >
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
                <h3 className="mt-5 font-display text-[1.35rem] font-medium tracking-[-0.02em] text-white">
                  {p.title}
                </h3>
                <p className="mt-3 max-w-sm text-[0.94rem] leading-7 text-white/68">
                  {p.detail}
                </p>
              </ScrollDriftCard>
            ))}
          </div>
        </div>
      </section>

      {/* Four linked functions index */}
      <section data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              One timeline across every shift
            </RevealHeading>
            <Link
              href="/solutions"
              className="v2-cta-pill inline-flex h-10 items-center gap-2 self-start border border-outline-variant px-5 font-display text-[0.84rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-surface-low md:self-auto"
            >
              All solutions
              <span aria-hidden>→</span>
            </Link>
          </div>

          <ScrollRuleDraw className="mt-12" />

          <ul className="divide-y divide-outline-variant border-b border-outline-variant">
            {v2HomeContent.improvementAreas.map((area) => (
              <li key={area.id}>
                <Link
                  href={area.href}
                  className="group my-1 grid gap-3 rounded-2xl px-4 py-8 transition-colors hover:bg-[#F6F6F7] md:grid-cols-[16rem_1fr_auto] md:items-center md:gap-8 md:px-6"
                >
                  <span className="font-display text-2xl font-medium tracking-[-0.02em] text-on-surface md:text-[1.9rem]">
                    {area.title}
                  </span>
                  <span className="max-w-2xl text-[0.95rem] leading-7 text-on-surface-variant">
                    {area.copy}
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.04] text-on-surface transition-all group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-white" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection
        items={platformContent.faq}
        title="Questions plant heads ask"
      />

      <V2ClosingBand />
    </>
  );
}
