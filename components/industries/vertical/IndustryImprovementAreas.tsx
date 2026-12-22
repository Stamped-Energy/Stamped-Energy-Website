import Link from "next/link";

import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";
import { IMPROVEMENT_AREA_LABELS } from "@/lib/content/industries";

type IndustryImprovementAreasProps = {
  slug: VerticalSlug;
};

/** The four improvement areas for one industry, with energy counted inside each. */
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
          <h2 className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
            {areas.title}
          </h2>
          {areas.description ? (
            <p className="mt-4 text-[0.98rem] leading-8 text-on-surface-variant">
              {areas.description}
            </p>
          ) : null}
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-2">
          {areas.items.map((item, index) => {
            const meta = IMPROVEMENT_AREA_LABELS[item.area];
            return (
              <li key={item.area} className="h-full">
                <ScrollDriftCard
                  yFrom={14 + (index % 2) * 10}
                  yTo={0}
                  className="flex h-full flex-col rounded-3xl bg-white p-7 shadow-[0_1px_3px_rgba(11,14,17,0.03)] md:p-8"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF2F0] px-3 py-1 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-primary">
                      {meta.label}
                    </span>
                    <Link
                      href={meta.href}
                      className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-on-surface-variant transition-colors hover:text-primary"
                      aria-label={`Learn more about ${meta.label}`}
                    >
                      Explore →
                    </Link>
                  </div>
                  <h3 className="mt-5 font-display text-[1.45rem] font-medium leading-snug tracking-[-0.02em] text-on-surface">
                    {item.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[0.94rem] leading-7 text-on-surface-variant">
                    {item.description}
                  </p>
                  <p className="mt-6 flex gap-2.5 border-t border-outline-variant pt-4 text-[0.9rem] leading-6 text-on-surface">
                    <span className="shrink-0 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-primary pt-0.5">
                      Energy
                    </span>
                    <span className="text-on-surface/82">{item.energy}</span>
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
