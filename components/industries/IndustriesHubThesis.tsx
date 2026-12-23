import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { industriesContent } from "@/lib/content";

export function IndustriesHubThesis() {
  const { thesis } = industriesContent.hub;

  return (
    <section data-nav-theme="light" className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end lg:gap-16">
          <RevealHeading className="max-w-xl text-balance font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
            {thesis.title}
          </RevealHeading>
          <p className="max-w-2xl text-[1.02rem] leading-8 text-on-surface-variant lg:justify-self-end">
            {thesis.body}
          </p>
        </div>
        <ScrollRuleDraw className="mt-14" />
      </div>
    </section>
  );
}
