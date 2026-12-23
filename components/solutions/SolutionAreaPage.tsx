import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { BeforeYouBook } from "@/components/engagement/BeforeYouBook";
import { AgentJobGroups } from "@/components/agents/AgentJobGroups";
import { SolutionAgentsBlock } from "@/components/solutions/SolutionAgentsBlock";
import { SolutionExampleCards } from "@/components/solutions/SolutionExampleCards";
import { SolutionMethodSection } from "@/components/solutions/SolutionMethodSection";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { SolutionMachineScrollStage } from "@/components/v2/solutions/SolutionMachineScrollStage";
import { ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { FaqSection } from "@/components/ui/FaqSection";
import { getAgentArea } from "@/lib/content/agents";
import { industriesContent } from "@/lib/content/industries";
import { solutionsContent, type SolutionArea } from "@/lib/content/solutions";

export function SolutionAreaPage({ area }: { area: SolutionArea }) {
  const { energy, examplesLabel, examplesNote, primaryCta, secondaryCta, areas } = solutionsContent;
  const otherAreas = areas.filter((item) => item.slug !== area.slug);
  const agentArea = getAgentArea(area.slug);
  const comingSoon = area.status === "coming-soon";

  const SOLUTION_HERO_MEDIA: Record<string, { src: string; alt: string }> = {
    process: { src: "/images/stock/control-panel-gauges.jpg", alt: "Industrial process control panel and analog gauges" },
    quality: { src: "/images/stock/caliper-inspection.jpg", alt: "Precision shaft inspection with vernier caliper" },
    planning: { src: "/images/stock/factory-floor-crates.jpg", alt: "Production floor bays and queued batch crates" },
    maintenance: { src: "/images/stock/kw-volt-amp-meters.jpg", alt: "Electrical metering rack monitoring machine load" },
  };
  const heroMedia = SOLUTION_HERO_MEDIA[area.slug] ?? SOLUTION_HERO_MEDIA.process;

  const hero = (
    <EditorialPageHero
      index={comingSoon ? `${area.title} · ${solutionsContent.comingSoonLabel}` : area.title}
      title={area.heading}
      description={area.intro}
      imageSrc={heroMedia.src}
      imageAlt={heroMedia.alt}
      cta={primaryCta}
      secondaryCta={secondaryCta}
    />
  );

  if (comingSoon) {
    return (
      <>
        {hero}
        <section data-nav-theme="light" className="bg-white py-24 md:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
            <RevealHeading className="max-w-2xl font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium tracking-[-0.028em] text-on-surface">
              {area.method.heading}
            </RevealHeading>
            <p className="mt-5 max-w-3xl text-[1rem] leading-8 text-on-surface-variant">{area.method.paragraph}</p>
            {agentArea ? <AgentJobGroups area={agentArea} className="mt-12 max-w-4xl" /> : null}
            <ul className="mt-12 flex flex-wrap gap-3">
              {otherAreas.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    className="v2-cta-pill inline-flex h-10 items-center gap-2 border border-outline-variant bg-white px-5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary"
                  >
                    {item.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <BeforeYouBook />
      </>
    );
  }

  return (
    <>
      {hero}
      {agentArea ? <SolutionMachineScrollStage area={agentArea} /> : null}
      {agentArea ? <SolutionAgentsBlock area={agentArea} hideSampleCard /> : null}

      <section data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-2xl text-balance font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
            What the people who own the problem receive
          </RevealHeading>
          <SolutionExampleCards label={examplesLabel} items={area.examples} className="mt-10 md:mt-12" />
          {area.note ? (
            <p className="mt-6 max-w-3xl text-[0.94rem] leading-7 text-on-surface-variant">{area.note}</p>
          ) : null}
          <p className="mt-4 max-w-3xl text-xs leading-6 text-on-surface-variant">{examplesNote}</p>
        </div>
      </section>

      <SolutionMethodSection area={area} />

      <section
        data-nav-theme="dark"
        className="mx-2 rounded-[28px] bg-secondary py-20 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-28"
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
              {energy.heading}
            </RevealHeading>
            <p className="max-w-xl text-[0.98rem] leading-8 text-white/70 lg:justify-self-end">
              {energy.intro}
            </p>
          </div>
          <ScrollRuleDraw className="mt-12 bg-white/[0.14]" />
          <p className="mt-8 max-w-3xl text-[1.02rem] leading-8 text-white/88">
            <span className="font-medium text-primary">In {area.title.toLowerCase()}: </span>
            {area.energyNote}
          </p>
        </div>
      </section>

      <section data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-2xl text-balance font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
            What {area.title.toLowerCase()} looks at in each industry
          </RevealHeading>
          <ScrollRuleDraw className="mt-10" />
          <ul className="divide-y divide-outline-variant border-b border-outline-variant">
            {industriesContent.hub.matrix.rows.map((row) => (
              <li key={row.id}>
                <Link
                  href={row.href}
                  className="group my-1 grid gap-2 rounded-2xl px-4 py-6 transition-colors hover:bg-[#F6F6F7] md:grid-cols-[15rem_1fr_auto] md:items-center md:gap-8 md:px-6"
                >
                  <span className="font-display text-xl font-medium tracking-[-0.015em] text-on-surface transition-colors group-hover:text-primary">
                    {row.name}
                  </span>
                  <span className="text-[0.94rem] leading-7 text-on-surface-variant">{row.cells[area.slug]}</span>
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.04] text-on-surface transition-all group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-white"
                    aria-hidden
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant pt-8">
            <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant">
              Also across the plant
            </span>
            <ul className="flex flex-wrap gap-2.5">
              {otherAreas.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    className="v2-cta-pill inline-flex h-10 items-center gap-2 border border-outline-variant bg-white px-5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-primary hover:bg-primary hover:text-white"
                  >
                    {item.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <FaqSection
        items={area.faq}
        title={`Questions about ${area.title.toLowerCase()}`}
        className="bg-[#F6F6F7]"
      />
      <BeforeYouBook />
    </>
  );
}
