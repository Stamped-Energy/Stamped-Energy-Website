import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { BuyerGuidesStrip } from "@/components/v2/pages/BuyerGuidesStrip";
import { AgentMachine } from "@/components/v2/agents/AgentMachine";
import { AgentsHeroScene } from "@/components/v2/agents/AgentsHeroScene";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { FaqSection } from "@/components/ui/FaqSection";
import { agentRows } from "@/lib/content/agent-rows";
import { solutionsContent } from "@/lib/content/solutions";
import { cn } from "@/lib/utils";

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
            {/* On a wide screen the row is taller than the screen and both halves hold still, so the machine has time to come together. */}
            <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 sm:px-6 md:py-28 lg:min-h-[190svh] motion-reduce:min-h-0! lg:grid-cols-2 lg:gap-24 lg:px-10">
              <div className={cn("lg:sticky lg:top-[max(5.5rem,calc(50svh-21rem))] lg:self-start", i % 2 === 1 && "lg:order-2")}>
                <RevealHeading className="font-display text-[clamp(3rem,7.4vw,7rem)] font-medium leading-[0.96] tracking-[-0.05em] text-on-surface">
                  {agent.name}
                </RevealHeading>
                <p className="mt-6 max-w-[26ch] text-balance font-display text-[1.45rem] font-medium leading-[1.22] tracking-[-0.022em] text-on-surface md:text-[1.8rem]">
                  {agent.promise}
                </p>
                <p className="mt-5 max-w-[46ch] text-[1.02rem] leading-7 text-on-surface-variant">{agent.how}</p>
                <div className="key-numbers mt-8">
                    <p className="font-display text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-none tracking-[-0.045em] text-primary">
                      {agent.figure.value} <span className="text-on-surface">{agent.figure.label}</span>
                    </p>
                    {"target" in agent.figure ? null : <p className="mt-3 text-[0.92rem] text-on-surface-variant">Seen across plants using Stamped.</p>}
                </div>
                <figure className="mt-9 max-w-[30rem]">
                  <figcaption className="text-[0.9rem] text-on-surface-variant">Example, sent to the {agent.to}</figcaption>
                  <blockquote className="mt-2 font-display text-[1.08rem] font-medium leading-[1.45] tracking-[-0.012em] text-on-surface">
                    {agent.example}
                  </blockquote>
                </figure>
              </div>
              <AgentMachine agent={agent.id} label={agent.drawing} />
            </div>
          </section>
        ))}
      </div>

      <section data-nav-theme="dark" className="bg-secondary py-24 text-white md:py-32">
        <div className="mx-auto grid max-w-[1400px] items-end gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-24 lg:px-10">
          <RevealHeading className="max-w-[13ch] text-balance font-display text-[clamp(2.3rem,5.6vw,5.2rem)] font-medium leading-[1] tracking-[-0.042em]">
            Energy is counted in every one of them.
          </RevealHeading>
          <div className="key-numbers">
            <p className="font-display text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-none tracking-[-0.045em] text-primary">
              Up to 20% <span className="text-white">lower energy costs</span>
            </p>
            <p className="mt-3 text-[0.92rem] text-white/72">Seen across plants using Stamped.</p>
            <p className="mt-8 max-w-[44ch] border-t border-white/20 pt-6 text-[1.08rem] leading-8 text-white/80">
              A furnace holding heat for nothing, a scrapped lot, a restart: each is energy that made no good part. So every option comes back with its energy per good part beside it.
            </p>
          </div>
        </div>
      </section>
      <BuyerGuidesStrip />
      <FaqSection id="faq" items={solutionsContent.hubFaq} title="What plants ask about the agents" />
      <V2ClosingBand />
    </>
  );
}
