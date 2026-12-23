import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";

type IndustryOutcomesProps = {
  slug: VerticalSlug;
};

export function IndustryOutcomes({ slug }: IndustryOutcomesProps) {
  const page = getVerticalPage(slug);

  if (!page) {
    return null;
  }

  const { outcomes } = page;
  const gainItems = outcomes.items.slice(0, 4);

  return (
    <section
      data-nav-theme="dark"
      className="mx-2 rounded-[28px] bg-secondary py-24 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <RevealHeading className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
            {outcomes.title}
          </RevealHeading>
          <p className="max-w-xl text-[0.96rem] leading-7 text-white/65 lg:justify-self-end">
            {outcomes.disclaimer}
          </p>
        </div>

        <ScrollRuleDraw className="mt-14 bg-white/[0.14]" />

        <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {gainItems.map((item, idx) => (
            <ScrollDriftCard
              key={item.id}
              yFrom={14 + idx * 6}
              yTo={0}
              className="flex flex-col border-t border-white/[0.12] pt-6 md:border-t-0 md:pt-0"
            >
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
              <h3 className="mt-5 font-display text-[1.24rem] font-medium tracking-[-0.015em] text-white">
                {item.title}
              </h3>
              <p className="mt-2.5 text-[0.92rem] leading-7 text-white/68">
                {item.description}
              </p>
            </ScrollDriftCard>
          ))}
        </div>
      </div>
    </section>
  );
}
