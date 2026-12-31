import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";

import { FloorFigures } from "@/components/v2/home/FloorFigures";
import { DriftScene } from "@/components/v2/platform/DriftScene";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { AgentMiniChart } from "@/components/industries/AgentMiniChart";
import { RecordsClockVisual, type RecordsIndustry } from "@/components/industries/RecordsClockVisual";
import { FaqSection } from "@/components/ui/FaqSection";
import type { IndustryPageData } from "@/lib/content/industry-page-types";
import { INDUSTRY_SLUGS, getIndustryPage } from "@/lib/content/industry-pages";
import type { IndustryFaqItem } from "@/lib/content/types";

const DEFAULT_START_STEPS = [
  {
    title: "Site survey on your floor",
    body: "We walk the lines with your process, quality and maintenance leads and map the records you already keep.",
  },
  {
    title: "Plan for the world model",
    body: "We agree with your engineers which records the pilot will use and how the model will be checked against your line.",
  },
  {
    title: "8 to 12 week paid pilot",
    body: "Your team sets the signed limits. The agents bring tested recommendations on one line first before expanding plant-wide.",
  },
] as const;

/** "Billet heating (stops hold billets hot)" into the station name and what happens there. */
function station(text: string) {
  const [, name = text, what = ""] = text.match(/^(.*?)\s*\((.*)\)$/) ?? [];
  return { name, what: what.charAt(0).toUpperCase() + what.slice(1) };
}

export function IndustryLossStages({ page }: { page: IndustryPageData }) {
  const [drifting, caught] = page.loss.tracks;
  const points = drifting.stages.map((text, i) => ({
    name: station(text).name,
    before: station(text).what,
    after: station(caught.stages[i] ?? text).what,
  }));

  return (
    <>
      <DriftScene
        id="where-losses-begin"
        titles={[page.loss.heading, page.loss.caughtHeading ?? `${caught.label}, the line stays inside its limits.`]}
        points={points}
        caughtAt={0.12}
        lead={page.loss.intro}
        note={`Each line shows one ${page.loss.stringUnit ?? "part"}.`}
      />
      <section data-nav-theme="light" className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {page.loss.stages.map((stage) => {
            const variablesList =
              stage.chips ??
              stage.variables
                .split(/,|·/)
                .map((s) => s.trim())
                .filter(Boolean)
                .slice(0, 4);
            const summary = stage.summary ?? stage.whatGoesWrong;
            const action = stage.captureShort ?? stage.howWeCapture;

            return (
              <article key={stage.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#E6E8EB] bg-[#F5F5F6]">
                {stage.visualSrc ? (
                  <div className="relative flex h-[250px] items-center justify-center border-b border-[#E6E8EB] bg-white px-6 py-5 sm:h-[280px] md:h-[300px]">
                    <div className="relative h-full w-full max-w-[460px]">
                      <Image
                        src={stage.visualSrc}
                        alt={stage.visualAlt ?? stage.title}
                        fill
                        quality={95}
                        sizes="(min-width: 1024px) 520px, (min-width: 768px) 44vw, 90vw"
                        className="object-contain"
                      />
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col p-6 md:p-8">
                  <h3 className="font-display text-[1.4rem] font-medium leading-snug tracking-[-0.025em] text-[#0B0E11] md:text-[1.55rem]">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 max-w-[46ch] text-[0.98rem] leading-6 text-[#5C6168]">{summary}</p>
                  <p className="mt-3 max-w-[46ch] text-[0.95rem] font-medium leading-6 text-[#0B0E11]">{action}</p>

                  <p className="mt-auto border-t border-[#E6E8EB] pt-4 text-[0.84rem] leading-5 text-[#5C6168]">
                    {variablesList.map((item, idx) => (
                      <span key={item}>
                        {idx > 0 ? <span className="mx-2 text-[#B8BCC2]" aria-hidden>/</span> : null}
                        <span>{item}</span>
                      </span>
                    ))}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
    </>
  );
}

export function IndustryRecordsSection({ page }: { page: IndustryPageData }) {
  return (
    <section data-nav-theme="light" className="bg-[#F5F5F6] py-20 md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:gap-16">
          <RevealHeading className="max-w-[16ch] lg:w-[16ch] lg:min-w-0 font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11]">
            {page.records.heading}
          </RevealHeading>
          <p className="min-w-0 max-w-[64ch] text-[1.05rem] leading-7 text-[#5C6168] lg:flex-1 lg:pb-1">
            {page.records.intro.split(/(?<=\.)\s+/).map((sentence, i) => {
              const words = sentence.split(/\s+/);
              const groups: string[] = [];
              let current = "";
              words.forEach((word, j) => {
                current = current ? current + " " + word : word;
                if (!/^(a|an|the|of|in|on|your|from)$/i.test(word) || j === words.length - 1) {
                  groups.push(current);
                  current = "";
                }
              });
              return (
                <Fragment key={i}>
                  {i > 0 ? " " : null}
                  <span className="block text-balance">
                    {groups.map((group, j) => (
                      <Fragment key={j}>
                        {j > 0 ? " " : null}
                        {group.includes(" ") ? <span className="whitespace-nowrap">{group}</span> : group}
                      </Fragment>
                    ))}
                  </span>
                </Fragment>
              );
            })}
          </p>
        </div>

        <div className="mt-10 md:mt-12">
          <RecordsClockVisual
            rows={page.records.rows}
            industry={page.slug as RecordsIndustry}
            eventTime={page.records.eventTime}
            modelStates={page.records.modelStates}
          />
        </div>
      </div>
    </section>
  );
}

export function IndustryAgentsGrid({ page }: { page: IndustryPageData }) {
  return (
    <section id="industry-agents" data-nav-theme="light" className="bg-white py-20 md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,26rem)] lg:items-end lg:gap-12">
          <RevealHeading className="max-w-[18ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11]">
            {page.agents.heading}
          </RevealHeading>
          <p className="max-w-[42ch] text-[1.05rem] leading-7 text-[#5C6168] lg:pb-1">
            {page.agents.intro}
          </p>
        </div>

        <div className="mt-12 divide-y divide-[#E6E8EB] border-t border-b border-[#E6E8EB]">
          {page.agents.cells.map((cell, idx) => {
            const chartFirst = idx % 2 === 1;
            return (
              <article
                key={cell.id}
                data-agent-row={cell.id}
                className={`grid gap-8 py-10 sm:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)] sm:items-center min-[51.25rem]:grid-cols-1 min-[51.25rem]:gap-10 lg:py-12 xl:gap-14 ${chartFirst ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,0.44fr)]" : "xl:grid-cols-[minmax(0,0.44fr)_minmax(0,1fr)]"}`}
              >
                <div
                  className={`min-[51.25rem]:grid min-[51.25rem]:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] min-[51.25rem]:gap-10 xl:block ${chartFirst ? "xl:order-2" : ""}`}
                >
                  <h3 className="font-display text-[clamp(2.25rem,3.6vw,3.5rem)] font-medium leading-[1.0] tracking-[-0.04em] text-[#0B0E11]">
                    {cell.title}
                  </h3>
                  <div className="mt-4 min-[51.25rem]:mt-0 xl:mt-5">
                    <p className="max-w-[26ch] font-display text-[clamp(1.18rem,1.5vw,1.38rem)] font-medium leading-[1.28] tracking-[-0.018em] text-[#0B0E11]">
                      {cell.job}
                    </p>
                    <p className="mt-3 max-w-[34ch] text-[1rem] leading-[1.55] text-[#5C6168]">
                      {cell.shortAction ?? cell.bullets[0]}
                    </p>
                  </div>
                </div>

                <div className={chartFirst ? "xl:order-1" : undefined}>
                  <AgentMiniChart agentId={cell.id} chartConfig={cell.chartConfig} />
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-5 text-left text-[0.9rem] text-[#5C6168] sm:text-right">
          Each recommendation weighs energy against scrap, output and delivery dates.
        </p>
      </div>
    </section>
  );
}

/** The five approved figures, shown the same way as on the homepage. */
export function IndustryResultsSection({ page }: { page: IndustryPageData }) {
  if (!page.results.showFloorFigures) return null;

  return <FloorFigures note={page.results.forgingLineNote} sourceNote={page.results.sourceNote} />;
}

/**
 * Obsidian dark chapter matching live stamped.work/platform ("Start with one line and the records you have.").
 * Strictly white and neutral grey on #0B0E11 — zero orange on obsidian.
 */
export function IndustryStartBand({ page }: { page: IndustryPageData }) {
  const steps = page.results.startSteps?.length ? page.results.startSteps : DEFAULT_START_STEPS;
  const heading = page.results.showFloorFigures
    ? "Start with one line and the records you have."
    : page.results.heading;

  return (
    <section data-nav-theme="dark" className="bg-[#0B0E11] py-20 text-white md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,26rem)] lg:items-end lg:gap-12">
          <RevealHeading className="max-w-[18ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-white">
            {heading}
          </RevealHeading>
          {page.results.howWeStart ? (
            <p className="max-w-[42ch] text-[1.05rem] leading-7 text-white/75 lg:pb-1">
              {page.results.howWeStart}
            </p>
          ) : null}
        </div>

        <ol className="mt-12 divide-y divide-white/15 border-y border-white/15">
          {steps.map((step) => (
            <li
              key={step.title}
              className="grid gap-3 py-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-baseline md:gap-12 md:py-8"
            >
              <h3 className="font-display text-[1.35rem] font-medium tracking-[-0.02em] text-white md:text-[1.5rem]">
                {step.title}
              </h3>
              <p className="max-w-[52ch] text-[1rem] leading-7 text-white/75">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <Link
            href="/contact"
            className="inline-flex border-b border-white/40 pb-0.5 font-display text-[0.95rem] font-medium text-white transition-colors hover:border-white hover:text-white md:text-[1.02rem]"
          >
            Book a site survey
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * Shared FaqSection used across the site, with an other-industries strip in the footer.
 * RevealHeading keeps SSR-readable text (hidden only by script while below the fold).
 */
export function IndustryFaqSection({
  items,
  currentSlug,
}: {
  items: readonly IndustryFaqItem[];
  currentSlug: string;
}) {
  return (
    <FaqSection
      items={items}
      title="Common questions"
      className="bg-white"
      footer={<OtherIndustriesStrip currentSlug={currentSlug} />}
    />
  );
}

export function OtherIndustriesStrip({ currentSlug }: { currentSlug: string }) {
  const others = INDUSTRY_SLUGS.filter((slug) => slug !== currentSlug);
  return (
    <nav aria-label="Other industries" className="mt-12 border-t border-[#E6E8EB] pt-8">
      <p className="font-display text-[1.05rem] font-medium text-[#0B0E11]">Other industries</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 md:flex md:flex-wrap md:gap-x-8">
        {others.map((slug) => {
          const other = getIndustryPage(slug);
          if (!other) return null;
          return (
            <li key={slug}>
              <Link
                href={other.path}
                className="text-[1rem] text-[#0B0E11] underline decoration-[#0B0E11]/25 underline-offset-4 transition-colors hover:text-[#F75440] hover:decoration-[#F75440]"
              >
                {other.breadcrumbLabel}
              </Link>
            </li>
          );
        })}
        <li className="col-span-2 md:col-span-1">
          <Link
            href="/industries"
            className="text-[1rem] text-[#0B0E11] underline decoration-[#0B0E11]/25 underline-offset-4 transition-colors hover:text-[#F75440] hover:decoration-[#F75440]"
          >
            All industries
          </Link>
        </li>
      </ul>
    </nav>
  );
}
