import Link from "next/link";

import type { IndustryPageData } from "@/lib/content/industry-page-types";
import { INDUSTRY_SLUGS, getIndustryPage } from "@/lib/content/industry-pages";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ProcessStringsVisual } from "@/components/industries/ProcessStringsVisual";
import { AgentMarkCanvas } from "@/components/industries/AgentMarkCanvas";

const AGENT_INDEX: Record<IndustryPageData["agents"]["cells"][number]["id"], 0 | 1 | 2 | 3> = {
  process: 0,
  quality: 1,
  planning: 2,
  maintenance: 3,
};

export function IndustryLossStages({ page }: { page: IndustryPageData }) {
  return (
    <section data-nav-theme="light" className="border-t border-on-surface/80 bg-white py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[20ch] font-display text-[clamp(2rem,4.8vw,4.2rem)] font-medium leading-[1.02] tracking-[-0.04em] text-on-surface">
          {page.loss.heading}
        </RevealHeading>
        <p className="mt-6 max-w-[56ch] text-[1.05rem] leading-7 text-on-surface-variant">{page.loss.intro}</p>
        <ProcessStringsVisual tracks={page.loss.tracks} />
        <ol className="mt-16 divide-y divide-outline-variant border-t border-outline-variant">
          {page.loss.stages.map((stage) => (
            <li key={stage.id} className="grid gap-4 py-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)] md:gap-14 md:py-10">
              <div className="hidden md:block">
                <h3 className="font-display text-[1.45rem] font-medium tracking-[-0.025em] text-on-surface md:text-[1.75rem]">{stage.title}</h3>
                <p className="mt-3 font-mono text-[0.8rem] leading-6 text-on-surface-variant">{stage.variables}</p>
              </div>
              <div>
                <h3 className="font-display text-[1.45rem] font-medium tracking-[-0.025em] text-on-surface md:hidden">{stage.title}</h3>
                <p className="mt-2 text-[1rem] leading-7 text-on-surface-variant md:mt-0">{stage.whatGoesWrong}</p>
                <p className="mt-4 text-[1rem] leading-7 text-on-surface">
                  <span className="font-display font-medium">How we capture this: </span>
                  {stage.howWeCapture}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function IndustryRecordsSection({ page }: { page: IndustryPageData }) {
  return (
    <section data-nav-theme="light" className="bg-[#F6F6F7] py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <RevealHeading className="max-w-[18ch] font-display text-[clamp(1.9rem,4.2vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.038em]">
              {page.records.heading}
            </RevealHeading>
            <p className="mt-6 max-w-[48ch] text-[1.05rem] leading-7 text-on-surface-variant">{page.records.intro}</p>
            <div className="mt-10 flex flex-wrap gap-2">
              {page.records.sheetLabels.map((label) => (
                <span key={label} className="rounded-md border border-on-surface/15 bg-white px-3 py-2 font-mono text-[0.78rem] text-on-surface">
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[0.9rem] text-on-surface-variant">
              Aligned on one shift clock. The world model is built from process physics and these records, described on{" "}
              <Link href="/platform" className="border-b border-on-surface/25 font-medium text-on-surface hover:border-primary hover:text-primary">
                How it works
              </Link>{" "}
              and{" "}
              <Link href="/solutions" className="border-b border-on-surface/25 font-medium text-on-surface hover:border-primary hover:text-primary">
                Solutions
              </Link>
              .
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-on-surface/10 bg-white">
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
    <section data-nav-theme="light" className="bg-white py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[20ch] font-display text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          {page.agents.heading}
        </RevealHeading>
        <p className="mt-6 max-w-[52ch] text-[1.05rem] leading-7 text-on-surface-variant">{page.agents.intro}</p>
        <div className="mt-14 grid divide-outline-variant border border-outline-variant md:grid-cols-2 md:divide-x">
          {page.agents.cells.map((cell, i) => (
            <div
              key={cell.id}
              className={`border-outline-variant p-6 md:p-10 ${i < 2 ? "border-b md:border-b-0" : ""} ${i % 2 === 0 ? "md:border-r" : ""}`}
            >
              <AgentMarkCanvas agentIndex={AGENT_INDEX[cell.id]} className="mb-6 h-20 w-full max-w-[220px]" />
              <h3 className="font-display text-[1.35rem] font-medium tracking-[-0.02em]">{cell.title}</h3>
              <p className="mt-2 text-[1rem] leading-7 text-on-surface-variant">{cell.job}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-[0.98rem] leading-6 text-on-surface-variant">
                {cell.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function IndustryStartStrip({ page }: { page: IndustryPageData }) {
  if (page.results.showFloorFigures || !page.results.startSteps?.length) {
    return null;
  }
  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[22ch] font-display text-[clamp(1.9rem,4.5vw,3.8rem)] font-medium leading-[1.04] tracking-[-0.038em]">
          {page.results.heading}
        </RevealHeading>
        {page.results.howWeStart ? <p className="mt-6 max-w-[56ch] text-[1.05rem] leading-7 text-on-surface-variant">{page.results.howWeStart}</p> : null}
        <ol className="mt-12 grid gap-0 md:grid-cols-3">
          {page.results.startSteps.map((step) => (
            <li key={step.title} className="border-t border-on-surface/80 py-8 md:border-t md:px-6 md:first:pl-0 md:last:pr-0">
              <h3 className="font-display text-[1.25rem] font-medium tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-3 max-w-[36ch] text-[1rem] leading-7 text-on-surface-variant">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function OtherIndustriesStrip({ currentSlug }: { currentSlug: string }) {
  const others = INDUSTRY_SLUGS.filter((slug) => slug !== currentSlug);
  return (
    <nav aria-label="Other industries" className="mt-16 border-t border-outline-variant pt-10">
      <p className="font-display text-[1.1rem] font-medium text-on-surface">Other industries</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 md:flex md:flex-wrap md:gap-x-8">
        {others.map((slug) => {
          const other = getIndustryPage(slug);
          if (!other) return null;
          return (
            <li key={slug}>
              <Link href={other.path} className="text-[1rem] text-on-surface underline decoration-on-surface/25 underline-offset-4 hover:decoration-primary hover:text-primary">
                {other.breadcrumbLabel}
              </Link>
            </li>
          );
        })}
        <li className="col-span-2 md:col-span-1">
          <Link href="/industries" className="text-[1rem] text-on-surface underline decoration-on-surface/25 underline-offset-4 hover:decoration-primary hover:text-primary">
            All industries
          </Link>
        </li>
      </ul>
    </nav>
  );
}