import { agentStepLabels, type AgentArea } from "@/lib/content/agents";
import { cn } from "@/lib/utils";

/** Agent jobs grouped by the three steps. Shared by the homepage picker and the solution pages. */
export function AgentJobGroups({ area, className }: { area: AgentArea; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="space-y-9">
        {area.groups.map((group) => (
          <div key={group.step} data-agent-group className="rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(11,14,17,0.03)] sm:p-8">
            <p className="flex items-center gap-2.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              {agentStepLabels[group.step]}
            </p>
            <ul className="mt-4 divide-y divide-outline-variant">
              {group.jobs.map((job) => (
                <li key={job.id} data-agent-job className="grid gap-1.5 py-4 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-6">
                  <span className="font-display text-[1.04rem] font-medium leading-snug tracking-[-0.015em] text-on-surface">
                    {job.name}
                  </span>
                  <span className="text-[0.92rem] leading-6 text-on-surface-variant">{job.line}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p data-agent-group className="mt-6 px-2 text-[0.92rem] leading-7 text-on-surface">
        {area.ownership}
      </p>
    </div>
  );
}
