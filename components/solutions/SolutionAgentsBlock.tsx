import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { AgentJobGroups } from "@/components/agents/AgentJobGroups";
import { SampleFindingCard } from "@/components/agents/SampleFindingCard";
import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { agentsSection, type AgentArea } from "@/lib/content/agents";

/** "What Stamped's agents do here": the area's jobs by step, optionally beside a sample finding card. */
export function SolutionAgentsBlock({ area, hideSampleCard = false }: { area: AgentArea; hideSampleCard?: boolean }) {
  const sample = area.pageSample ?? area.homeSample;

  return (
    <section id="agents" data-nav-theme="light" className="bg-[#F6F6F7] py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
            {agentsSection.pageHeading}
          </RevealHeading>
        </div>

        {hideSampleCard ? (
          <div className="mt-12 max-w-5xl">
            <AgentJobGroups area={area} />
          </div>
        ) : (
          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:order-2 lg:col-span-5">
              <ScrollDriftCard yFrom={24} yTo={0} className="lg:sticky lg:top-28">
                <SampleFindingCard sample={sample} palette={area.slug} />
              </ScrollDriftCard>
            </div>
            <div className="lg:order-1 lg:col-span-7">
              <AgentJobGroups area={area} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
