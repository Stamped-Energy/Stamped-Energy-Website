import type { Metadata } from "next";
import Link from "next/link";

import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { ExplodedMachineStage } from "@/components/v2/shared/ExplodedMachineStage";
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
    body: "SCADA exports, PLC logs, load cards, lab sheets and energy meters feed one timeline. Zero hardware retrofits to get started.",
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
    code: "01",
    title: "Read-only to PLCs",
    detail: "Stamped reads operational data. It never writes directly to PLCs or safety interlocks.",
  },
  {
    code: "02",
    title: "Limits set beforehand",
    detail: "Your plant head defines thermal, quality and load boundaries before recommendations go live.",
  },
  {
    code: "03",
    title: "Evidence with every call",
    detail: "Related signals, shift context and baseline checks sit alongside every proposed action.",
  },
  {
    code: "04",
    title: "One-step rollback",
    detail: "Every accepted change is tracked against baseline and can be reversed cleanly by your team.",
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
        index="01 / PLATFORM"
        title="From plant records to verified floor actions."
        description="Stamped links the data your plant already records, builds a physics-grounded model of how it runs, and surfaces clear, checked actions across process, quality, planning and maintenance."
        cta={platformContent.hero.primaryCta}
        secondaryCta={{ label: "Inspect machine layers", href: "#inspector" }}
        imageSrc="/images/stock/control-panel-gauges.jpg"
        imageAlt="Industrial plant control gauges"
      />

      {/* Interactive Exploded Sub-Assembly Inspector */}
      <ExplodedMachineStage
        mode="interactive"
        sectionId="inspector"
        eyebrow="02 / SUB-ASSEMBLY INSPECTOR"
        title="Open any machine to inspect its signal layers."
        description="Switch machines, scrub the explosion slider or hover any layer to see how Stamped watches internal sub-assemblies together instead of isolated alarms."
        surface="light"
      />

      {/* Spacious 3-step onboarding narrative */}
      <section data-nav-theme="light" className="bg-white py-28 md:py-36">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-16">
            <div>
              <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
                03 / HOW IT STARTS
              </p>
              <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.03em] text-on-surface">
                Built around the plant you already run.
              </h2>
            </div>
            <p className="self-end text-[1.02rem] leading-8 text-on-surface-variant">
              Most plants already record far more than they use. Instead of replacing SCADA, ERP or shop-floor habits, Stamped connects what is already logged into one working picture measured against your own baseline.
            </p>
          </div>

          <div className="mt-16 grid gap-10 border-t border-outline-variant pt-12 md:grid-cols-3 md:gap-12">
            {HOW_IT_STARTS.map((step) => (
              <div key={step.num}>
                <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-primary">
                  {step.num}
                </span>
                <h3 className="mt-4 font-display text-[1.45rem] font-normal tracking-[-0.02em] text-on-surface">
                  {step.title}
                </h3>
                <p className="mt-3 text-[0.94rem] leading-7 text-on-surface-variant">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark obsidian read-only safety & control spread */}
      <section data-nav-theme="dark" className="bg-secondary py-28 text-white md:py-36">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              04 / CONTROL &amp; SAFETY
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-normal leading-[1.06] tracking-[-0.03em]">
              Fits into your plant. Never takes control of it.
            </h2>
          </div>

          <div className="mt-16 grid gap-x-10 gap-y-12 border-t border-white/[0.12] pt-12 sm:grid-cols-2 lg:grid-cols-4">
            {SAFETY_PILLARS.map((p) => (
              <div key={p.code}>
                <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/40">
                  {p.code}
                </span>
                <h3 className="mt-3 font-display text-[1.25rem] font-medium text-white">
                  {p.title}
                </h3>
                <p className="mt-2.5 text-[0.9rem] leading-7 text-white/62">
                  {p.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Four linked functions index */}
      <section data-nav-theme="light" className="bg-white py-28 md:py-36">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
                05 / FOUR FUNCTIONS
              </p>
              <h2 className="mt-4 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-normal leading-[1.06] tracking-[-0.03em] text-on-surface">
                One timeline across every shift
              </h2>
            </div>
            <Link
              href="/solutions"
              className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-primary hover:opacity-75"
            >
              All solutions →
            </Link>
          </div>

          <ul className="mt-14 divide-y divide-outline-variant border-y border-outline-variant">
            {v2HomeContent.improvementAreas.map((area) => (
              <li key={area.id}>
                <Link
                  href={area.href}
                  className="group grid gap-3 px-2 py-8 transition-colors hover:bg-surface-low/80 md:grid-cols-[5rem_16rem_1fr_auto] md:items-center md:gap-8"
                >
                  <span className="font-mono text-xs font-semibold text-on-surface-variant group-hover:text-primary">
                    {area.code}
                  </span>
                  <span className="font-display text-2xl font-normal text-on-surface md:text-3xl">
                    {area.title}
                  </span>
                  <span className="text-sm leading-7 text-on-surface-variant">
                    {area.copy}
                  </span>
                  <span className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-primary group-hover:translate-x-1 transition-transform">
                    Open →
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
