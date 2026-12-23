import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { AgentPlate } from "@/components/v2/agents/AgentPlate";
import { AgentsHeroScene } from "@/components/v2/agents/AgentsHeroScene";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { agentRows } from "@/lib/content/agent-rows";

export function SolutionsHub() {
  return (
    <>
      <EditorialPageHero
        title="Four agents. One model of your plant."
        description="Each one looks for a different kind of loss, tries the fix on the same model, and brings your team only what holds up."
      >
        <AgentsHeroScene />
      </EditorialPageHero>

      <div data-nav-theme="light" className="bg-white">
        {agentRows.map((agent, i) => (
          <section key={agent.id} id={agent.id} className="scroll-mt-16 border-t border-outline-variant">
            <div className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 py-20 sm:px-6 md:py-32 lg:grid-cols-2 lg:gap-24 lg:px-10">
              <div className={i % 2 ? "lg:order-2" : undefined}>
                <RevealHeading className="font-display text-[clamp(3rem,7.4vw,7rem)] font-medium leading-[0.96] tracking-[-0.05em] text-on-surface">
                  {agent.name}
                </RevealHeading>
                <p className="mt-6 max-w-[26ch] text-balance font-display text-[1.45rem] font-medium leading-[1.22] tracking-[-0.022em] text-on-surface md:text-[1.8rem]">
                  {agent.promise}
                </p>
                <p className="mt-5 max-w-[46ch] text-[1.02rem] leading-7 text-on-surface-variant">{agent.how}</p>
                {agent.note ? <p className="mt-4 font-display text-[1.02rem] font-medium text-primary">{agent.note}</p> : null}
                <figure className="mt-9 max-w-[30rem] border-l-2 border-primary pl-5">
                  <figcaption className="text-[0.9rem] text-on-surface-variant">Example, sent to the {agent.to}</figcaption>
                  <blockquote className="mt-2 font-display text-[1.08rem] font-medium leading-[1.45] tracking-[-0.012em] text-on-surface">
                    {agent.example}
                  </blockquote>
                </figure>
              </div>
              <AgentPlate stage={i as 0 | 1 | 2 | 3} label={agent.drawing} />
            </div>
          </section>
        ))}
      </div>

      <section data-nav-theme="dark" className="bg-secondary py-28 text-white md:py-40">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-[19ch] text-balance font-display text-[clamp(2.3rem,5.6vw,5.2rem)] font-medium leading-[1] tracking-[-0.042em]">
            Energy is counted in every one of them.
          </RevealHeading>
          <p className="mt-7 max-w-[48ch] text-[1.08rem] leading-8 text-white/72">
            A furnace holding heat for nothing, a scrapped lot, a restart: each is energy that made no good part. So every option comes back with its energy per good part beside it.
          </p>
        </div>
      </section>
      <V2ClosingBand />
    </>
  );
}
