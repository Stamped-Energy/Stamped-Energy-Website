import { agentStepLabels, type AgentArea } from "@/lib/content/agents";
import { cn } from "@/lib/utils";

/** Agent jobs grouped by step in a calm editorial accordion (all text stays in DOM for SEO). */
export function AgentJobGroups({ area, className }: { area: AgentArea; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="divide-y divide-outline-variant border-y border-outline-variant">
        {area.groups.map((group, gIdx) => (
          <details key={group.step} open={gIdx === 0} data-agent-group className="group py-7">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 [&::-webkit-details-marker]:hidden">
              <div className="flex items-center gap-4">
                <span className="font-mono text-[0.68rem] font-semibold tracking-[0.14em] text-primary">
                  0{gIdx + 1}
                </span>
                <span className="font-display text-[clamp(1.35rem,2.1vw,1.75rem)] font-medium tracking-[-0.02em] text-on-surface">
                  {agentStepLabels[group.step]}
                </span>
                <span className="hidden rounded-full bg-white px-2.5 py-0.5 font-mono text-[0.58rem] text-on-surface-variant sm:inline-flex">
                  {group.jobs.length}
                </span>
              </div>
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-white text-base text-on-surface-variant transition-transform duration-300 group-open:rotate-45 group-open:border-primary group-open:text-primary"
                aria-hidden
              >
                +
              </span>
            </summary>

            <ul className="mt-6 divide-y divide-outline-variant/70 pl-0 sm:pl-9">
              {group.jobs.map((job) => (
                <li
                  key={job.id}
                  data-agent-job
                  className="grid gap-1.5 py-4 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-8"
                >
                  <span className="font-display text-[1.02rem] font-medium leading-snug tracking-[-0.015em] text-on-surface">
                    {job.name}
                  </span>
                  <span className="text-[0.92rem] leading-7 text-on-surface-variant">
                    {job.line}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      <p data-agent-group className="mt-7 max-w-2xl text-[0.92rem] leading-7 text-on-surface-variant">
        {area.ownership}
      </p>
    </div>
  );
}
