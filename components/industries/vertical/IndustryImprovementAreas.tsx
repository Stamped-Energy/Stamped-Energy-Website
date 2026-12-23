import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";
import { IMPROVEMENT_AREA_LABELS } from "@/lib/content/industries";

type IndustryImprovementAreasProps = {
  slug: VerticalSlug;
};

/** Open 2x2 architectural hairline grid for one industry's four improvement areas. */
export function IndustryImprovementAreas({ slug }: IndustryImprovementAreasProps) {
  const page = getVerticalPage(slug);
  const areas = page?.improvementAreas;

  if (!areas) {
    return null;
  }

  return (
    <section id="four-areas" data-nav-theme="light" className="scroll-mt-28 bg-[#F6F6F7] py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
            {areas.title}
          </RevealHeading>
          {areas.description ? (
            <p className="mt-4 text-[0.98rem] leading-7 text-on-surface-variant">
              {areas.description}
            </p>
          ) : null}
        </div>

        <ol className="mt-14 grid gap-x-14 gap-y-12 md:grid-cols-2">
          {areas.items.map((item, index) => {
            const meta = IMPROVEMENT_AREA_LABELS[item.area];
            return (
              <li key={item.area} className="h-full">
                <ScrollDriftCard
                  yFrom={12 + (index % 2) * 8}
                  yTo={0}
                  className="flex h-full flex-col border-t border-outline-variant pt-7"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-primary">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                      {meta.label}
                    </span>
                    <Link
                      href={meta.href}
                      className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-on-surface-variant transition-colors hover:text-primary"
                      aria-label={`Learn more about ${meta.label}`}
                    >
                      Explore →
                    </Link>
                  </div>
                  <h3 className="mt-5 font-display text-[1.45rem] font-medium leading-snug tracking-[-0.022em] text-on-surface">
                    {item.title}
                  </h3>
                  <p className="mt-3 flex-1 max-w-lg text-[0.95rem] leading-7 text-on-surface-variant">
                    {item.description}
                  </p>
                  <p className="mt-6 flex items-baseline gap-2.5 text-[0.88rem] leading-6 text-on-surface-variant">
                    <span className="shrink-0 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                      Energy
                    </span>
                    <span>{item.energy}</span>
                  </p>
                </ScrollDriftCard>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
