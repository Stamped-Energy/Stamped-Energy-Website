import Link from "next/link";

import { BeforeYouBook } from "@/components/engagement/BeforeYouBook";
import { AgentJobGroups } from "@/components/agents/AgentJobGroups";
import { SolutionAgentsBlock } from "@/components/solutions/SolutionAgentsBlock";
import { SolutionExampleCards } from "@/components/solutions/SolutionExampleCards";
import { SolutionMethodSection } from "@/components/solutions/SolutionMethodSection";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { Container } from "@/components/ui/Container";
import { FaqSection } from "@/components/ui/FaqSection";
import { Reveal } from "@/components/ui/Reveal";
import { SectionBadge } from "@/components/ui/SectionBadge";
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
        <section className="border-b border-outline-variant/30 bg-surface section-y">
          <Container>
            <Reveal>
              <SectionBadge label={area.method.heading} />
              <p className="mt-5 max-w-3xl text-base leading-8 text-on-surface md:text-lg">{area.method.paragraph}</p>
            </Reveal>
            {agentArea ? (
              <Reveal>
                <AgentJobGroups area={agentArea} className="mt-10 max-w-4xl" />
              </Reveal>
            ) : null}
            <Reveal>
              <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
                {otherAreas.map((item) => (
                  <li key={item.slug}>
                    <Link href={item.href} className="inline-flex items-center gap-2 border border-outline-variant px-4 py-2.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-on-surface transition-colors hover:border-primary hover:text-primary">
                      {item.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </Container>
        </section>
        <BeforeYouBook />
      </>
    );
  }

  return (
    <>
      {hero}
      {agentArea ? <SolutionAgentsBlock area={agentArea} /> : null}

      <section className="border-b border-outline-variant/30 bg-surface section-y">
        <Container>
          <Reveal>
            <SectionBadge label={examplesLabel} />
            <h2 className="mt-5 max-w-2xl font-display text-2xl font-bold tracking-tight text-on-surface md:text-3xl">
              What the people who own the problem receive
            </h2>
          </Reveal>
          <SolutionExampleCards items={area.examples} className="mt-8 md:mt-10" />
          {area.note ? (
            <p className="mt-6 max-w-3xl text-sm leading-7 text-on-surface-variant md:text-base">{area.note}</p>
          ) : null}
          <p className="mt-4 max-w-3xl text-xs leading-6 text-on-surface-variant">{examplesNote}</p>
        </Container>
      </section>

      <SolutionMethodSection area={area} />

      <section className="border-b border-outline-variant/30 bg-surface section-y">
        <Container>
          <Reveal>
            <SectionBadge label={energy.eyebrow} />
            <h2 className="mt-5 max-w-2xl font-display text-2xl font-bold tracking-tight text-on-surface md:text-3xl">
              {energy.heading}
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-on-surface-variant md:text-base md:leading-8">
              {energy.intro}
            </p>
            <p className="mt-6 max-w-3xl border-t border-outline-variant pt-5 text-sm leading-7 text-on-surface md:text-base md:leading-8">
              <span className="font-semibold">In {area.title.toLowerCase()}: </span>
              {area.energyNote}
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="border-b border-outline-variant/30 bg-surface-low section-y">
        <Container>
          <Reveal>
            <SectionBadge label="By industry" />
            <h2 className="mt-5 max-w-2xl font-display text-2xl font-bold tracking-tight text-on-surface md:text-3xl">
              What {area.title.toLowerCase()} looks at in each industry
            </h2>
          </Reveal>
          <ul className="mt-8 divide-y divide-outline-variant/40 border-y border-outline-variant/40">
            {industriesContent.hub.matrix.rows.map((row) => (
              <li key={row.id}>
                <Link
                  href={row.href}
                  className="group grid gap-1 py-4 md:grid-cols-[14rem_1fr_auto] md:items-center md:gap-6"
                >
                  <span className="font-display text-base font-bold text-on-surface transition-colors group-hover:text-primary">
                    {row.name}
                  </span>
                  <span className="text-sm leading-6 text-on-surface-variant md:text-base">{row.cells[area.slug]}</span>
                  <span className="hidden text-sm font-semibold text-primary md:inline" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-surface section-y">
        <Container>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
              Also across the plant
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
              {otherAreas.map((item) => (
                <li key={item.slug}>
                  <Link href={item.href} className="font-display text-lg font-semibold text-primary hover:underline">
                    {item.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>
      <FaqSection
        items={area.faq}
        title={`Questions about ${area.title.toLowerCase()}`}
        className="border-t border-outline-variant/30 bg-surface-low"
      />
      <BeforeYouBook />
    </>
  );
}
