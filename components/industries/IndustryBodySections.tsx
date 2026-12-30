import Image from "next/image";
import Link from "next/link";

import { IndustryScrollScene } from "@/components/industries/IndustryScrollScene";
import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { AgentMiniChart } from "@/components/industries/AgentMiniChart";
import { ProcessStringsVisual } from "@/components/industries/ProcessStringsVisual";
import { RecordsClockVisual } from "@/components/industries/RecordsClockVisual";
import type { IndustryPageData } from "@/lib/content/industry-page-types";
import { INDUSTRY_SLUGS, getIndustryPage } from "@/lib/content/industry-pages";
import type { IndustryFaqItem } from "@/lib/content/types";
import { v2HomeContent } from "@/lib/content/v2-home";

const DEFAULT_START_STEPS = [
  {
    title: "Site survey on your floor",
    body: "We walk the lines with your process, quality and maintenance leads and map the records you already keep.",
  },
  {
    title: "World model on your records",
    body: "We align your PLC, furnace, lab and meter logs onto one shift clock and verify the model against how the line actually runs.",
  },
  {
    title: "8 to 12 week paid pilot",
    body: "Your team sets the signed limits. The agents bring tested recommendations on one line first before expanding plant-wide.",
  },
] as const;

export function IndustryLossStages({ page }: { page: IndustryPageData }) {
  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="border-t border-[#0B0E11]/80 pt-10 md:pt-12">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,26rem)] lg:items-end lg:gap-12">
            <h2 className="max-w-[20ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11]">
              {page.loss.heading}
            </h2>
            <p className="max-w-[40ch] text-[1.05rem] leading-7 text-[#5C6168] lg:pb-1">
              {page.loss.intro}
            </p>
          </div>
        </div>

        <ProcessStringsVisual tracks={page.loss.tracks} />

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:mt-16 lg:gap-8">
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
              <ScrollDriftCard key={stage.id} className="flex flex-col" yFrom={36}>
              <article
                key={stage.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E6E8EB] bg-[#F5F5F6]"
              >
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
              </ScrollDriftCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function IndustryRecordsSection({ page }: { page: IndustryPageData }) {
  return (
    <section data-nav-theme="light" className="bg-[#F5F5F6] py-20 md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,34rem)] lg:items-end lg:gap-12">
          <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11]">
            {page.records.heading}
          </h2>
          <p className="max-w-[54ch] text-[1.05rem] leading-7 text-[#5C6168] lg:pb-1">
            {page.records.intro}
          </p>
        </div>

        <div className="mt-10 md:mt-12">
          <RecordsClockVisual rows={page.records.rows} />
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
          <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11]">
            {page.agents.heading}
          </h2>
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

                <ScrollDriftCard className={chartFirst ? "xl:order-1" : undefined} yFrom={40}>
                  <AgentMiniChart agentId={cell.id} chartConfig={cell.chartConfig} />
                </ScrollDriftCard>
              </article>
            );
          })}
        </div>

        <p className="mt-5 text-left text-[0.9rem] text-[#5C6168] sm:text-right">
          Illustrative charts. Energy is counted inside all four agents.
        </p>
      </div>
    </section>
  );
}

/**
 * Static editorial results grid matching design-library/reference/deck-results.jpg.
 */
export function IndustryResultsSection({ page }: { page: IndustryPageData }) {
  if (!page.results.showFloorFigures) return null;

  const [leadFigure, ...rawOtherFigures] = v2HomeContent.figures.items;
  const otherFigures = [...rawOtherFigures].sort((a, b) => parseInt(b.value, 10) - parseInt(a.value, 10));

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11]">
            Results from plants like yours
          </h2>
          <p className="text-[0.95rem] text-[#5C6168]">{v2HomeContent.figures.source}</p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14">
          <div className="rounded-2xl bg-[#F5F5F6] p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p className="font-display text-[clamp(3.2rem,5.2vw,4.75rem)] font-medium leading-none tracking-[-0.045em] text-[#F75440] tabular-nums">
                {leadFigure.value}
              </p>
              <div className="text-right">
                <p className="font-display text-[1.1rem] font-medium text-[#0B0E11]">
                  {leadFigure.label.charAt(0).toUpperCase() + leadFigure.label.slice(1)}, up to
                </p>
                <p className="mt-0.5 text-[0.9rem] text-[#5C6168]">Quality agent</p>
              </div>
            </div>

            <IndustryScrollScene start="top 88%" end="bottom 62%">
            <svg
              viewBox="0 0 260 260"
              className="irs-grid mt-7 block h-auto w-full"
              role="img"
              aria-label="100 parts grid: 60 black squares and 40 orange squares showing up to 40 percent less scrap"
            >
              {Array.from({ length: 100 }, (_, i) => {
                const col = i % 10;
                const row = Math.floor(i / 10);
                const isOrange = row >= 6;
                return (
                  <rect
                    key={i}
                    x={col * 26.5}
                    y={row * 26.5}
                    width={21.5}
                    height={21.5}
                    rx={1.5}
                    fill={isOrange ? "#F75440" : "#0B0E11"}
                  />
                );
              })}
            </svg>
            </IndustryScrollScene>

            <p className="mt-5 text-[0.9rem] leading-6 text-[#5C6168]">
              100 parts that used to be scrapped. The orange ones are now good.
            </p>
          </div>

          <div className="flex flex-col">
            <ul className="divide-y divide-[#E6E8EB] border-t border-b border-[#0B0E11]/80">
              {otherFigures.map((item) => (
                <li
                  key={item.label}
                  className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-6 py-6 sm:grid-cols-[8.5rem_minmax(0,1fr)] md:py-7"
                >
                  <p className="font-display text-[clamp(2.25rem,3.6vw,3.3rem)] font-medium leading-none tracking-[-0.04em] text-[#0B0E11] tabular-nums">
                    {item.value}
                  </p>
                  <div>
                    <p className="font-display text-[1.15rem] font-medium text-[#0B0E11]">
                      {item.label.charAt(0).toUpperCase() + item.label.slice(1)}, up to
                    </p>
                    <p className="mt-1 text-[0.96rem] leading-6 text-[#5C6168]">{item.note}</p>
                  </div>
                </li>
              ))}
            </ul>

            {page.results.forgingLineNote ? (
              <p className="mt-6 text-[0.96rem] leading-7 text-[#5C6168]">
                {page.results.forgingLineNote}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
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
          <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-white">
            {heading}
          </h2>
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
      </div>
    </section>
  );
}

/**
 * Industry FAQ section matched to live FaqSection, with a plain SSR h2 so headings never blank out.
 */
export function IndustryFaqSection({
  items,
  currentSlug,
}: {
  items: readonly IndustryFaqItem[];
  currentSlug: string;
}) {
  if (items.length === 0) return null;

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-24">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-10">
        <h2 className="h-fit max-w-[14ch] text-balance font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11] lg:sticky lg:top-32">
          Common questions
        </h2>
        <div>
          <ul className="group/faq divide-y divide-[#E6E8EB] border-y border-[#E6E8EB]">
            {items.map((item) => (
              <li key={item.id}>
                <details name="faq" className="group">
                  <summary className="cursor-pointer list-none py-6 font-display text-[1.1rem] font-medium text-[#0B0E11] transition-[color,opacity] duration-300 marker:content-none hover:text-[#F75440] hover:!opacity-100 focus-visible:!opacity-100 group-open:!opacity-100 group-has-[details[open]]/faq:opacity-60 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start justify-between gap-6">
                      <h3 className="min-w-0 flex-1">{item.question}</h3>
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.045] font-mono text-base leading-none text-[#0B0E11] transition-all duration-300 group-open:rotate-45 group-open:bg-[#F75440] group-open:text-white motion-reduce:transition-none"
                        aria-hidden
                      >
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="-mt-3 max-w-2xl pb-6 text-[1rem] leading-7 text-[#5C6168]">{item.answer}</p>
                </details>
              </li>
            ))}
          </ul>
          <OtherIndustriesStrip currentSlug={currentSlug} />
        </div>
      </div>
    </section>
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
