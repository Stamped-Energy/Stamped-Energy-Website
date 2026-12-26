import Link from "next/link";

import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { FaqSection } from "@/components/ui/FaqSection";
import type { BuyerPageContent } from "@/lib/content/buyer-pages";

type BuyerIntentPageProps = {
  content: BuyerPageContent;
};

export function BuyerIntentPage({ content }: BuyerIntentPageProps) {
  const hasProof = content.proof.figures.length > 0;

  return (
    <>
      <EditorialPageHero title={content.h1} description={content.openingAnswer} />

      {content.bestFor ? (
        <section data-nav-theme="light" className="border-t border-outline-variant bg-white py-20 md:py-28">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
            <RevealHeading className="max-w-[18ch] font-display text-[clamp(2rem,4.8vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.038em] text-on-surface">
              Best for plants where…
            </RevealHeading>
            <ul className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
              {content.bestFor.rows.map((row) => (
                <li key={row.area} className="grid gap-2 py-7 md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] md:gap-14 md:py-9">
                  <p className="font-mono text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-primary">{row.area}</p>
                  <p className="max-w-[52ch] text-[1.02rem] leading-7 text-on-surface-variant">{row.description}</p>
                </li>
              ))}
            </ul>
            {content.bestFor.note ? (
              <p className="mt-8 max-w-[52ch] text-[1rem] leading-7 text-on-surface-variant">{content.bestFor.note}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      {content.comparison ? (
        <section data-nav-theme="light" className="border-t border-outline-variant bg-[#F6F6F7] py-20 md:py-28">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
            <RevealHeading className="max-w-[20ch] font-display text-[clamp(2rem,4.8vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.038em] text-on-surface">
              How the options compare
            </RevealHeading>
            <div className="mt-10 -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[640px] border-collapse text-left text-[0.92rem] leading-6 md:min-w-[720px] md:text-[0.98rem]">
                <thead>
                  <tr className="border-b border-outline-variant">
                    {content.comparison.columns.map((column, i) => (
                      <th
                        key={column || "row-label"}
                        scope="col"
                        className={`pb-4 pr-4 font-display font-medium text-on-surface ${i === 0 ? "w-[7.5rem] shrink-0" : "min-w-[9.5rem]"}`}
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {content.comparison.rows.map((row) => (
                    <tr key={row.label} className="border-b border-outline-variant/70 align-top">
                      <th scope="row" className="py-4 pr-4 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-on-surface-variant">
                        {row.label}
                      </th>
                      {row.cells.map((cell, i) => (
                        <td key={`${row.label}-${i}`} className="py-4 pr-4 text-on-surface-variant">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {content.evaluateCriteria ? (
        <section data-nav-theme="light" className="border-t border-outline-variant bg-white py-20 md:py-28">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
            <RevealHeading className="max-w-[16ch] font-display text-[clamp(2rem,4.8vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.038em] text-on-surface">
              How to evaluate
            </RevealHeading>
            <ol className="mt-12 space-y-5 border-t border-outline-variant pt-10">
              {content.evaluateCriteria.map((item, index) => (
                <li key={item} className="grid gap-3 md:grid-cols-[2.5rem_minmax(0,1fr)] md:gap-8">
                  <span className="font-mono text-sm font-semibold tabular-nums text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <p className="max-w-[52ch] text-[1.02rem] leading-7 text-on-surface-variant">{item}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {hasProof ? (
        <section data-nav-theme="dark" className="border-t border-outline-variant bg-secondary py-24 text-white md:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
            <RevealHeading className="max-w-[14ch] font-display text-[clamp(2.1rem,5vw,4.2rem)] font-medium leading-[1.02] tracking-[-0.04em]">
              Results measured on your baseline
            </RevealHeading>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {content.proof.figures.map((figure) => (
                <div key={figure.label} className="key-numbers">
                  <p className="font-display text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-none tracking-[-0.045em] text-primary">
                    {figure.value} <span className="text-white">{figure.label}</span>
                  </p>
                </div>
              ))}
            </div>
            {content.proof.attribution ? (
              <p className="mt-6 text-[0.92rem] text-white/72">{content.proof.attribution}</p>
            ) : null}
            {content.proof.body ? (
              <p className="mt-8 max-w-[52ch] text-[1.05rem] leading-8 text-white/82">
                {content.proof.body}{" "}
                {content.proof.blogHref && content.proof.blogLinkLabel ? (
                  <Link href={content.proof.blogHref} className="border-b border-white/40 text-white transition-colors hover:border-primary hover:text-primary">
                    {content.proof.blogLinkLabel}
                  </Link>
                ) : null}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <FaqSection items={content.faq} title="Questions plant teams ask" className="bg-white" />

      <section data-nav-theme="light" className="border-t border-outline-variant bg-[#F6F6F7] py-16 md:py-24">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-10">
          <div>
            <p className="font-mono text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-on-surface-variant">Next step</p>
            <RevealHeading className="mt-3 max-w-[16ch] font-display text-[clamp(1.8rem,4vw,2.8rem)] font-medium leading-[1.05] tracking-[-0.035em] text-on-surface">
              Book a site survey
            </RevealHeading>
            <p className="mt-4 max-w-[42ch] text-[1rem] leading-7 text-on-surface-variant">
              A few days on your floor, then a written read-out of where efficiency is lost and what to change first.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-8 py-3.5 font-display text-[1rem] font-medium text-white transition-opacity hover:opacity-90"
          >
            Book a site survey
          </Link>
        </div>
      </section>

      <V2ClosingBand />
    </>
  );
}