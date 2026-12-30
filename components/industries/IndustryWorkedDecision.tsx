import type { IndustryWorkedDecision as WorkedData } from "@/lib/content/industry-page-types";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";

type IndustryWorkedDecisionProps = {
  worked: WorkedData;
};

const ILLUSTRATIVE = "Illustrative example of a tested decision, not a measured customer result.";

/** Dark-band action card + counted verification chart (always readable without JS). */
export function IndustryWorkedDecision({ worked }: IndustryWorkedDecisionProps) {
  const safeWidth = (worked.passed / worked.tested) * 100;
  const stoppedWidth = (worked.stopped / worked.tested) * 100;

  return (
    <section data-nav-theme="dark" className="bg-secondary py-24 text-white md:py-36">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[22ch] font-display text-[clamp(2rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          {worked.sectionHeading}
        </RevealHeading>
        <p className="mt-6 max-w-[52ch] text-[1.05rem] leading-7 text-white/72">{worked.sectionIntro}</p>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <article className="rounded-2xl bg-white p-6 text-on-surface shadow-[0_24px_80px_rgba(0,0,0,0.35)] md:p-8">
            <h3 className="font-display text-[1.35rem] font-medium leading-snug tracking-[-0.02em] md:text-[1.55rem]">{worked.headline}</h3>
            <p className="mt-3 font-mono text-[0.78rem] text-on-surface-variant">{worked.tag}</p>
            <dl className="mt-6 space-y-5 text-[0.98rem] leading-6">
              <div>
                <dt className="font-display font-medium text-on-surface">What we found</dt>
                <dd className="mt-1 text-on-surface-variant">{worked.found}</dd>
              </div>
              <div>
                <dt className="font-display font-medium text-on-surface">The opportunity</dt>
                <dd className="mt-1 text-on-surface-variant">{worked.opportunity}</dd>
              </div>
              <div>
                <dt className="font-display font-medium text-on-surface">How we capture it</dt>
                <dd className="mt-1 text-on-surface-variant">{worked.capture}</dd>
              </div>
            </dl>
            <div className="mt-6 border-t border-outline-variant pt-5">
              <p className="font-display text-[0.95rem] font-medium text-on-surface">Signed limits checked</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.92rem] leading-6 text-on-surface-variant">
                {worked.limits.map((limit) => (
                  <li key={limit}>{limit}</li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {(["Evidence", "Approve", "Comment"] as const).map((label) => (
                <span key={label} className="rounded-full border border-on-surface/20 px-4 py-2 font-display text-[0.85rem] font-medium text-on-surface">
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-6 text-[0.88rem] leading-6 text-on-surface-variant">{ILLUSTRATIVE}</p>
          </article>

          <div className="flex flex-col justify-center rounded-2xl border border-white/15 bg-white/5 p-6 md:p-8">
            <h3 className="font-display text-[1.2rem] font-medium tracking-[-0.02em]">Counted on the world model</h3>
            <ul className="mt-6 space-y-4 font-mono text-[0.9rem] leading-6 text-white/88">
              <li>
                <span className="text-[1.4rem] font-display font-medium text-white">{worked.tested}</span> candidate profiles tested
              </li>
              <li>
                <span className="text-[1.4rem] font-display font-medium text-white">{worked.stopped}</span> stopped by signed limits
              </li>
              <li>
                <span className="text-[1.4rem] font-display font-medium text-primary">{worked.passed}</span> passed every signed limit
              </li>
              <li className="pt-2 font-display text-[1.05rem] font-medium text-white">{worked.bestLabel} selected for approval</li>
            </ul>
            <div className="mt-8 h-3 w-full overflow-hidden rounded-full bg-white/10">
              <div className="flex h-full w-full">
                <div className="h-full bg-white/25" style={{ width: `${stoppedWidth}%` }} title="Stopped by limits" />
                <div className="h-full bg-primary" style={{ width: `${safeWidth}%` }} title="Passed limits" />
              </div>
            </div>
            <p className="mt-3 text-[0.85rem] text-white/60">Grey: stopped by limits. Orange: safe candidates.</p>
            <p className="mt-4 text-[0.85rem] leading-6 text-white/72">{ILLUSTRATIVE}</p>
          </div>
        </div>
      </div>
    </section>
  );
}