import { agentsSection, type SampleFinding } from "@/lib/content/agents";
import type { SolutionAreaSlug } from "@/lib/content/solutions";
import { cn } from "@/lib/utils";

import "./agents.css";

/** A crisp single-plate sample finding card. Always captioned illustrative. */
export function SampleFindingCard({
  sample,
  palette,
  className,
}: {
  sample: SampleFinding;
  palette: SolutionAreaSlug;
  className?: string;
}) {
  const { findLabels, sampleLabel, sampleCaption } = agentsSection;
  const rows = [
    { label: findLabels.found, text: sample.found },
    { label: findLabels.opportunity, text: sample.opportunity },
    { label: findLabels.capture, text: sample.capture },
  ];

  return (
    <figure className={cn(`agent-card-${palette} min-w-0 rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(11,14,17,0.12)]`, className)}>
      <div className="agent-card-inner" data-agent-card>
        <p data-agent-card-row className="flex items-center gap-2 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] agent-card-muted">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
          {sampleLabel} · {sample.tag}
        </p>
        <p data-agent-card-row className="mt-4 font-display text-[1.35rem] font-medium leading-snug tracking-[-0.02em] sm:text-[1.48rem]">
          {sample.headline}
        </p>
        <dl className="mt-6">
          {rows.map((row) => (
            <div key={row.label} data-agent-card-row className="agent-card-rule border-t py-3.5">
              <dt className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] agent-card-muted">{row.label}</dt>
              <dd className="mt-1.5 text-[0.92rem] leading-6">{row.text}</dd>
            </div>
          ))}
        </dl>
        <div data-agent-card-row className="mt-5 flex flex-wrap gap-2" aria-hidden>
          {sample.actions.map((action) => (
            <span
              key={action}
              className={cn(
                "agent-card-btn rounded-full px-4 py-1.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.12em]",
                action.toLowerCase() === "approve" ? "agent-card-btn-primary" : "",
              )}
            >
              <span>{action}</span>
            </span>
          ))}
        </div>
      </div>
      <figcaption className="mt-5 border-t border-current/10 pt-3.5 text-xs leading-5 agent-card-muted">{sampleCaption}</figcaption>
    </figure>
  );
}
