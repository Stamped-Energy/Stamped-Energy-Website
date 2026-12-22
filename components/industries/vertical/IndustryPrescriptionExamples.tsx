import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";

type IndustryPrescriptionExamplesProps = {
  slug: VerticalSlug;
};

export function IndustryPrescriptionExamples({ slug }: IndustryPrescriptionExamplesProps) {
  const page = getVerticalPage(slug);

  if (!page) {
    return null;
  }

  const { prescriptionExamples } = page;

  return (
    <section data-nav-theme="light" className="bg-[#F6F6F7] py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
            {prescriptionExamples.title}
          </h2>
          {prescriptionExamples.description ? (
            <p className="mt-4 text-[0.98rem] leading-8 text-on-surface-variant">
              {prescriptionExamples.description}
            </p>
          ) : null}
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {prescriptionExamples.items.map((item, idx) => (
            <ScrollDriftCard
              key={item.id}
              yFrom={14 + (idx % 3) * 8}
              yTo={0}
              className="flex flex-col rounded-3xl bg-white p-7 shadow-[0_1px_3px_rgba(11,14,17,0.03)]"
            >
              <div className="flex flex-wrap items-center gap-2">
                {item.area ? (
                  <span className="rounded-full bg-[#FFF2F0] px-3 py-1 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                    {item.area}
                  </span>
                ) : null}
                <span className="rounded-full border border-outline-variant px-2.5 py-0.5 font-mono text-[0.54rem] uppercase tracking-[0.12em] text-on-surface-variant">
                  Illustrative
                </span>
              </div>
              <h3 className="mt-5 font-display text-[1.18rem] font-medium leading-snug tracking-[-0.015em] text-on-surface">
                {item.title}
              </h3>
              <p className="mt-2.5 flex-1 text-[0.92rem] leading-7 text-on-surface-variant">
                {item.description}
              </p>
              {item.assignee ? (
                <p className="mt-5 border-t border-outline-variant pt-4 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-on-surface-variant">
                  Owner: {item.assignee}
                </p>
              ) : null}
            </ScrollDriftCard>
          ))}
        </div>

        {prescriptionExamples.attribution ? (
          <p className="mt-8 max-w-3xl text-xs leading-5 text-on-surface-variant">
            {prescriptionExamples.attribution.text}{" "}
            <span className="italic">[{prescriptionExamples.attribution.source}]</span>
          </p>
        ) : null}

        <p className="mt-3 max-w-3xl text-xs leading-5 text-on-surface-variant">
          {prescriptionExamples.footnote}
        </p>
      </div>
    </section>
  );
}
