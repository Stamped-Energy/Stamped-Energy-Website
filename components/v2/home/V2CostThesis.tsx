import Link from "next/link";

const FRICTION_POINTS = [
  {
    num: "01",
    title: "Records live in silos",
    detail: "SCADA, load cards, lab sheets and meters rarely share one timeline.",
  },
  {
    num: "02",
    title: "Alarms arrive without cause",
    detail: "A threshold trips, yet teams still hunt across shifts for what moved first.",
  },
  {
    num: "03",
    title: "Fixes walk out with people",
    detail: "When a senior engineer changes shift, the reasoning leaves with them.",
  },
  {
    num: "04",
    title: "Local wins hide plant cost",
    detail: "One section optimizes in isolation while scrap or power loss lands next door.",
  },
] as const;

export function V2CostThesis() {
  return (
    <section data-nav-theme="light" className="bg-white py-28 md:py-36 lg:py-44">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
          <div>
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              02 / THE GAP
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.15rem,4vw,3.45rem)] font-normal leading-[1.06] tracking-[-0.03em] text-on-surface">
              One department&apos;s fix often becomes another department&apos;s cost.
            </h2>
          </div>

          <div className="flex flex-col justify-end">
            <p className="value-proposition max-w-lg text-[1.05rem] leading-8 text-on-surface-variant">
              Process, quality, planning and maintenance each guard their own sheet. Energy shows up in every one. When decisions run without a shared view of the whole plant, small losses hide between handovers.
            </p>
            <Link
              href="/about"
              className="group mt-8 inline-flex w-fit items-center gap-2 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-primary"
            >
              <span className="border-b border-primary/40 pb-0.5 transition-colors group-hover:border-primary">
                Our plant-floor story
              </span>
              <span className="transition-transform group-hover:translate-x-1" aria-hidden>
                →
              </span>
            </Link>
          </div>
        </div>

        {/* Spacious 4-column hairline tension index — zero cards */}
        <div className="mt-20 grid grid-cols-1 gap-x-10 gap-y-10 border-t border-outline-variant pt-12 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
          {FRICTION_POINTS.map((item) => (
            <div key={item.num} className="flex flex-col">
              <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-on-surface-variant/70">
                {item.num}
              </span>
              <h3 className="mt-3 font-display text-[1.2rem] font-medium tracking-[-0.015em] text-on-surface">
                {item.title}
              </h3>
              <p className="mt-2.5 text-[0.9rem] leading-6 text-on-surface-variant">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
