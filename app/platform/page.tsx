import type { Metadata } from "next";
import Link from "next/link";

import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { PlatformLineAgentsStage } from "@/components/v2/platform/PlatformLineAgentsStage";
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
    body: "SCADA exports, PLC logs, load cards, lab sheets and energy meters feed one timeline without hardware retrofits to get started.",
  },
  {
    num: "02",
    title: "Build the plant baseline",
    body: "Stamped calibrates machines, recipes and shifts together so losses are measured in the units your team already tracks.",
  },
  {
    num: "03",
    title: "Test before the line moves",
    body: "Every recommendation is replayed against your plant's physics and approved limits, then routed to the engineer who can act.",
  },
] as const;

const SAFETY_PILLARS = [
  {
    title: "Tested on the world model",
    detail: "Every recommendation is tested against your plant's physics and operating constraints on the world model before it ever reaches the floor.",
  },
  {
    title: "Your team approves",
    detail: "Your team approves each change, and the ones that prove themselves keep running inside your limits.",
  },
  {
    title: "Evidence with every finding",
    detail: "Every finding shows the plant records behind it, works alongside the systems you already run, and leaves critical safety and quality holds with your team.",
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
      <div className="bg-white pt-6 md:pt-8">
        <PlatformLineAgentsStage />
      </div>

      {/* Interactive Exploded Sub-Assembly Inspector */}
      <ExplodedMachineStage
        mode="interactive"
        sectionId="inspector"
        eyebrow="Sub-assembly inspector"
        title="Every part of a machine affects the next."
        description="An isolated alarm only fires after drift has already started. Stamped models how internal sub-assemblies behave together across each unit, so slow faults, thermal losses and control interactions surface while a run can still be saved."
        surface="light"
      />

      {/* Spacious sequential 3-step onboarding narrative */}
      <section data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-end lg:gap-16">
            <h2 className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              Built around the plant you already run.
            </h2>
            <p className="max-w-xl text-[1.02rem] leading-8 text-on-surface-variant lg:justify-self-end">
              Most plants already record far more than they use. Instead of replacing SCADA, ERP or shop-floor habits, Stamped connects what is already logged into one working picture measured against your own baseline.
            </p>
          </div>

          <ScrollRuleDraw className="mt-14" />

          <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
            {HOW_IT_STARTS.map((step, i) => (
              <ScrollDriftCard
                key={step.num}
                yFrom={20 + i * 10}
                yTo={0}
                className="rounded-2xl bg-[#F6F6F7] p-7 md:p-8"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white font-mono text-[0.66rem] font-semibold text-primary shadow-[0_1px_2px_rgba(11,14,17,0.06)]">
                  {step.num}
                </span>
                <h3 className="mt-5 font-display text-[1.35rem] font-medium tracking-[-0.02em] text-on-surface">
                  {step.title}
                </h3>
                <p className="mt-3 text-[0.94rem] leading-7 text-on-surface-variant">
                  {step.body}
                </p>
              </ScrollDriftCard>
            ))}
          </div>
        </div>
      </section>

      {/* Dark obsidian verification & control spread */}
      <section data-nav-theme="dark" className="mx-2 rounded-[28px] bg-secondary py-24 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <h2 className="text-balance font-display text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.03em]">
              The AI proposes. Your plant&apos;s own physics decides.
            </h2>
          </div>

          <ScrollRuleDraw className="mt-14 bg-white/[0.14]" />

          <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-3">
            {SAFETY_PILLARS.map((p, i) => (
              <ScrollDriftCard
                key={p.title}
                yFrom={18 + i * 8}
                yTo={0}
                className="flex flex-col rounded-2xl border border-white/[0.10] bg-white/[0.03] p-7"
              >
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
                <h3 className="mt-5 font-display text-[1.28rem] font-medium text-white">
                  {p.title}
                </h3>
                <p className="mt-3 text-[0.92rem] leading-7 text-white/68">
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
            <h2 className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              One timeline across every shift
            </h2>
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
