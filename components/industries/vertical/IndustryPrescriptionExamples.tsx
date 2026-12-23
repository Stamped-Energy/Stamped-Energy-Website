import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";

type IndustryPrescriptionExamplesProps = {
  slug: VerticalSlug;
};

/** De-densified editorial accordion for illustrative industry examples (full SEO text kept in DOM). */
export function IndustryPrescriptionExamples({ slug }: IndustryPrescriptionExamplesProps) {
  const page = getVerticalPage(slug);

  if (!page) {
    return null;
  }

  const { prescriptionExamples } = page;

  return (
    <section data-nav-theme="light" className="bg-[#F6F6F7] py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.3vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              {prescriptionExamples.title}
            </RevealHeading>
            {prescriptionExamples.description ? (
              <p className="mt-4 text-[0.95rem] leading-7 text-on-surface-variant">
                {prescriptionExamples.description}
              </p>
            ) : null}
            <p className="mt-6 text-xs leading-5 text-on-surface-variant/75">
              {prescriptionExamples.footnote}
            </p>
          </div>

          <div className="divide-y divide-outline-variant border-y border-outline-variant lg:col-span-8">
            {prescriptionExamples.items.map((item, idx) => (
              <details key={item.id} open={idx === 0} className="group py-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {item.area ? (
                        <span className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                          {item.area}
                        </span>
                      ) : null}
                      <span className="font-mono text-[0.54rem] uppercase tracking-[0.12em] text-on-surface-variant/70">
                        Illustrative
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-[1.22rem] font-medium leading-snug tracking-[-0.015em] text-on-surface">
                      {item.title}
                    </h3>
                  </div>
                  <span
                    className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-white text-base text-on-surface-variant transition-transform duration-300 group-open:rotate-45 group-open:border-primary group-open:text-primary"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>

                <div className="mt-4 max-w-2xl pr-8">
                  <p className="text-[0.94rem] leading-7 text-on-surface-variant">
                    {item.description}
                  </p>
                  {item.assignee ? (
                    <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-on-surface-variant">
                      Owner: {item.assignee}
                    </p>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </div>

        {prescriptionExamples.attribution ? (
          <p className="mt-8 max-w-3xl text-xs leading-5 text-on-surface-variant/80">
            {prescriptionExamples.attribution.text}{" "}
            <span className="italic">[{prescriptionExamples.attribution.source}]</span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
