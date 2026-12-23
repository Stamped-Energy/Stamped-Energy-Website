import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { BeforeYouBook } from "@/components/engagement/BeforeYouBook";
import { SolutionExampleCards } from "@/components/solutions/SolutionExampleCards";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { SolutionsAgentsOrbitStage } from "@/components/v2/solutions/SolutionsAgentsOrbitStage";
import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { solutionsContent } from "@/lib/content/solutions";

export function SolutionsHub() {
  const { hub, areas, energy, examplesNote } = solutionsContent;

  return (
    <>
      <EditorialPageHero
        index="Solutions"
        title={hub.title}
        description={hub.description}
        imageSrc="/images/stock/factory-hall.jpg"
        imageAlt="Modern manufacturing hall floor with steel truss structure"
        cta={hub.primaryCta}
        secondaryCta={hub.secondaryCta}
      />

      <SolutionsAgentsOrbitStage areas={areas} />

      <section data-nav-theme="light" className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="divide-y divide-outline-variant border-y border-outline-variant">
            {areas.map((area, index) => {
              const number = String(index + 1).padStart(2, "0");
              return (
                <article
                  key={area.slug}
                  id={area.slug}
                  className="scroll-mt-28 py-12 md:py-16"
                >
                  <ScrollDriftCard
                    yFrom={16}
                    yTo={0}
                    className="grid gap-6 lg:grid-cols-[12rem_minmax(0,1fr)_auto] lg:items-start lg:gap-12"
                  >
                    <div className="flex items-center gap-3 pt-1">
                      <span className="font-mono text-[0.68rem] font-semibold tracking-[0.14em] text-primary">
                        {number}
                      </span>
                      <span className="font-display text-[0.8rem] font-medium text-on-surface-variant">
                        {area.title}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <RevealHeading className="max-w-xl text-balance font-display text-[clamp(1.7rem,2.8vw,2.45rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
                        {area.heading}
                      </RevealHeading>
                      <p className="mt-3 max-w-2xl text-[0.96rem] leading-7 text-on-surface-variant">
                        {area.intro}
                      </p>
                    </div>

                    <div className="lg:pt-1">
                      <Link
                        href={area.href}
                        className="v2-cta-pill inline-flex h-11 items-center gap-2 border border-outline-variant bg-white px-6 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-primary hover:bg-primary hover:text-white"
                      >
                        {hub.areaCtaLabel}
                        <span className="sr-only"> about {area.title.toLowerCase()}</span>
                        <span aria-hidden>→</span>
                      </Link>
                    </div>
                  </ScrollDriftCard>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Unified dark obsidian energy spread (eliminates choppy extra white band) */}
      <section
        id="energy"
        data-nav-theme="dark"
        className="mx-2 rounded-[28px] bg-secondary py-24 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-32"
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <RevealHeading className="text-balance font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
              {energy.heading}
            </RevealHeading>
            <p className="max-w-xl text-[1rem] leading-8 text-white/70 lg:justify-self-end">
              {energy.intro}
            </p>
          </div>
          <ScrollRuleDraw className="mt-14 bg-white/[0.14]" />
          <SolutionExampleCards label="Example" items={energy.examples} tone="dark" className="mt-12" />
          <p className="mt-10 max-w-3xl text-xs leading-6 text-white/45">{examplesNote}</p>
        </div>
      </section>

      <BeforeYouBook />
      <V2ClosingBand />
    </>
  );
}
