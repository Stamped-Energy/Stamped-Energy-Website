import Link from "next/link";

import { AgentMiniChart } from "@/components/industries/AgentMiniChart";
import { ProcessStringsVisual } from "@/components/industries/ProcessStringsVisual";
import type { IndustryPageData } from "@/lib/content/industry-page-types";
import { INDUSTRY_SLUGS, getIndustryPage } from "@/lib/content/industry-pages";
import type { IndustryFaqItem } from "@/lib/content/types";
import { v2HomeContent } from "@/lib/content/v2-home";

const AGENT_STATUS: Record<IndustryPageData["agents"]["cells"][number]["id"], string> = {
  process: "Setting check",
  quality: "Drift flagged",
  planning: "Order updated",
  maintenance: "Wear watch",
};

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
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="border-t border-on-surface/80 pt-10 md:pt-14">
          <h2 className="max-w-[20ch] font-display text-[clamp(2rem,4.5vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-on-surface">
            {page.loss.heading}
          </h2>
          <p className="mt-5 max-w-[58ch] text-[1.05rem] leading-7 text-on-surface-variant">{page.loss.intro}</p>
        </div>

        <ProcessStringsVisual tracks={page.loss.tracks} />

        <ol className="mt-16 divide-y divide-outline-variant border-y border-outline-variant">
          {page.loss.stages.map((stage) => {
            const cleanVars = stage.variables.replace(/\s*·\s*/g, ", ");
            return (
              <li
                key={stage.id}
                className="grid gap-4 py-8 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.45fr)] md:gap-14 md:py-10"
              >
                <div>
                  <h3 className="font-display text-[1.4rem] font-medium leading-snug tracking-[-0.025em] text-on-surface md:text-[1.65rem]">
                    {stage.title}
                  </h3>
                  <p className="mt-3 font-mono text-[0.78rem] leading-6 text-[#5C6168]">{cleanVars}</p>
                </div>
                <div className="space-y-4">
                  <p className="text-[1rem] leading-7 text-on-surface-variant">{stage.whatGoesWrong}</p>
                  <p className="text-[1rem] leading-7 text-on-surface">
                    <span className="font-display font-medium">How we capture this: </span>
                    {stage.howWeCapture}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function IndustryRecordsSection({ page }: { page: IndustryPageData }) {
  return (
    <section data-nav-theme="light" className="bg-[#F6F6F7] py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="max-w-[18ch] font-display text-[clamp(1.95rem,4.2vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.038em] text-on-surface">
              {page.records.heading}
            </h2>
            <p className="mt-5 max-w-[50ch] text-[1.05rem] leading-7 text-on-surface-variant">{page.records.intro}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {page.records.sheetLabels.map((label) => (
                <span
                  key={label}
                  className="rounded-md border border-outline-variant bg-white px-3 py-1.5 font-mono text-[0.78rem] text-on-surface"
                >
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-5 max-w-[48ch] text-[0.92rem] leading-6 text-on-surface-variant">
              Aligned on one shift clock. Read more on{" "}
              <Link
                href="/platform"
                className="border-b border-on-surface/30 font-medium text-on-surface transition-colors hover:border-primary hover:text-primary"
              >
                How it works
              </Link>{" "}
              and{" "}
              <Link
                href="/solutions"
                className="border-b border-on-surface/30 font-medium text-on-surface transition-colors hover:border-primary hover:text-primary"
              >
                Solutions
              </Link>
              .
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-outline-variant bg-white">
            <table className="w-full text-left text-[0.95rem] leading-6">
              <thead>
                <tr className="border-b border-outline-variant bg-white">
                  <th scope="col" className="px-5 py-4 font-display font-medium text-on-surface md:px-6">
                    Record your plant already keeps
                  </th>
                  <th scope="col" className="px-5 py-4 font-display font-medium text-on-surface md:px-6">
                    What it tells the world model
                  </th>
                </tr>
              </thead>
              <tbody>
                {page.records.rows.map((row) => (
                  <tr key={row.record} className="border-b border-outline-variant last:border-0">
                    <td className="px-5 py-4 align-top font-medium text-on-surface md:px-6">{row.record}</td>
                    <td className="px-5 py-4 align-top text-on-surface-variant md:px-6">{row.tellsModel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export function IndustryAgentsGrid({ page }: { page: IndustryPageData }) {
  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <h2 className="max-w-[20ch] font-display text-[clamp(2rem,4.5vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-on-surface">
          {page.agents.heading}
        </h2>
        <p className="mt-5 max-w-[56ch] text-[1.05rem] leading-7 text-on-surface-variant">{page.agents.intro}</p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {page.agents.cells.map((cell) => (
            <article key={cell.id} className="flex flex-col rounded-2xl bg-[#F6F6F7] p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-[1.45rem] font-medium tracking-[-0.025em] text-on-surface">
                  {cell.title}
                </h3>
                <span className="font-display text-[0.85rem] font-medium text-[#C2361F]">
                  {AGENT_STATUS[cell.id]}
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-outline-variant bg-white p-4">
                <AgentMiniChart agentId={cell.id} />
              </div>

              <p className="mt-5 font-display text-[1.05rem] font-medium leading-6 text-on-surface">{cell.job}</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-[0.95rem] leading-6 text-on-surface-variant">
                {cell.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="mt-4 text-right text-[0.85rem] text-[#5C6168]">
          Illustrative charts. Energy is counted inside all four agents.
        </p>
      </div>
    </section>
  );
}

/**
 * Static editorial results grid matching design-library/reference/deck-results.jpg.
 * Replaces the 3870px sticky FloorFigures runway so there is zero dead white space.
 */
export function IndustryResultsSection({ page }: { page: IndustryPageData }) {
  if (!page.results.showFloorFigures) return null;

  const [leadFigure, ...rawOtherFigures] = v2HomeContent.figures.items;
  const otherFigures = [...rawOtherFigures].sort((a, b) => parseInt(b.value, 10) - parseInt(a.value, 10));

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4.5vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-on-surface">
            Results from plants like yours
          </h2>
          <p className="text-[0.95rem] text-[#5C6168]">{v2HomeContent.figures.source}</p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14">
          <div className="rounded-2xl bg-[#F6F6F7] p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p className="font-display text-[clamp(3.2rem,5.2vw,4.75rem)] font-medium leading-none tracking-[-0.045em] text-primary">
                {leadFigure.value}
              </p>
              <div className="text-right">
                <p className="font-display text-[1.1rem] font-medium text-on-surface">
                  {leadFigure.label.charAt(0).toUpperCase() + leadFigure.label.slice(1)}, up to
                </p>
                <p className="mt-0.5 text-[0.9rem] text-[#5C6168]">Quality agent</p>
              </div>
            </div>

            <svg
              viewBox="0 0 260 260"
              className="mt-7 block h-auto w-full"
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

            <p className="mt-5 text-[0.9rem] leading-6 text-[#5C6168]">
              100 parts that used to be scrapped. The orange ones are now good.
            </p>
          </div>

          <ul className="divide-y divide-outline-variant border-t border-on-surface/80">
            {otherFigures.map((item) => (
              <li
                key={item.label}
                className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-6 py-6 sm:grid-cols-[8.5rem_minmax(0,1fr)] md:py-7"
              >
                <p className="font-display text-[clamp(2.25rem,3.6vw,3.3rem)] font-medium leading-none tracking-[-0.04em] text-on-surface">
                  {item.value}
                </p>
                <div>
                  <p className="font-display text-[1.15rem] font-medium text-on-surface">
                    {item.label.charAt(0).toUpperCase() + item.label.slice(1)}, up to
                    {"target" in item && item.target ? (
                      <span className="ml-2 font-mono text-[0.75rem] font-normal text-[#5C6168]">Target</span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-[0.96rem] leading-6 text-on-surface-variant">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {page.results.forgingLineNote ? (
          <p className="mt-10 border-t border-outline-variant pt-6 text-[0.98rem] leading-7 text-on-surface-variant">
            {page.results.forgingLineNote}
          </p>
        ) : null}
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
    <section data-nav-theme="dark" className="bg-secondary py-20 text-white md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4.8vw,4.2rem)] font-medium leading-[1.02] tracking-[-0.04em] text-white">
          {heading}
        </h2>
        {page.results.howWeStart ? (
          <p className="mt-5 max-w-[58ch] text-[1.05rem] leading-7 text-white/70">{page.results.howWeStart}</p>
        ) : null}

        <ol className="mt-12 divide-y divide-white/15 border-y border-white/15">
          {steps.map((step) => (
            <li
              key={step.title}
              className="grid gap-3 py-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-baseline md:gap-12 md:py-8"
            >
              <h3 className="font-display text-[1.35rem] font-medium tracking-[-0.02em] text-white md:text-[1.5rem]">
                {step.title}
              </h3>
              <p className="max-w-[52ch] text-[1rem] leading-7 text-white/70">{step.body}</p>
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
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-10">
        <h2 className="h-fit max-w-[14ch] text-balance font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface lg:sticky lg:top-32">
          Common questions
        </h2>
        <div>
          <ul className="group/faq divide-y divide-outline-variant border-y border-outline-variant">
            {items.map((item) => (
              <li key={item.id}>
                <details name="faq" className="group">
                  <summary className="cursor-pointer list-none py-6 font-display text-[1.1rem] font-medium text-on-surface transition-[color,opacity] duration-300 marker:content-none hover:text-primary hover:!opacity-100 focus-visible:!opacity-100 group-open:!opacity-100 group-has-[details[open]]/faq:opacity-60 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start justify-between gap-6">
                      <h3 className="min-w-0 flex-1">{item.question}</h3>
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.045] font-mono text-base leading-none text-on-surface transition-all duration-300 group-open:rotate-45 group-open:bg-primary group-open:text-white motion-reduce:transition-none"
                        aria-hidden
                      >
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="-mt-3 max-w-2xl pb-6 text-[1rem] leading-7 text-on-surface-variant">{item.answer}</p>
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
    <nav aria-label="Other industries" className="mt-14 border-t border-outline-variant pt-9">
      <p className="font-display text-[1.05rem] font-medium text-on-surface">Other industries</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 md:flex md:flex-wrap md:gap-x-8">
        {others.map((slug) => {
          const other = getIndustryPage(slug);
          if (!other) return null;
          return (
            <li key={slug}>
              <Link
                href={other.path}
                className="text-[1rem] text-on-surface underline decoration-on-surface/25 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
              >
                {other.breadcrumbLabel}
              </Link>
            </li>
          );
        })}
        <li className="col-span-2 md:col-span-1">
          <Link
            href="/industries"
            className="text-[1rem] text-on-surface underline decoration-on-surface/25 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            All industries
          </Link>
        </li>
      </ul>
    </nav>
  );
}
