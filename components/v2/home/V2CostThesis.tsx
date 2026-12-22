import Link from "next/link";

import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";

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
    <section data-nav-theme="light" className="bg-white py-24 md:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
          <ScrollDriftCard yFrom={26} yTo={0}>
            <h2 className="max-w-2xl text-balance font-display text-[clamp(2.15rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.032em] text-on-surface">
              One department&apos;s fix often becomes another department&apos;s cost.
            </h2>
          </ScrollDriftCard>

          <ScrollDriftCard yFrom={40} yTo={0} className="flex flex-col justify-end">
            <p className="value-proposition max-w-lg text-[1.04rem] leading-8 text-on-surface-variant">
              Process, quality, planning and maintenance each guard their own sheet. Energy shows up in every one. When decisions run without a shared view of the whole plant, small losses hide between handovers.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant px-5 py-2.5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-surface-low"
            >
              Our plant-floor story
              <span aria-hidden>→</span>
            </Link>
          </ScrollDriftCard>
        </div>

        <ScrollRuleDraw className="mt-16 lg:mt-20" />

        <div className="grid grid-cols-1 gap-x-12 gap-y-10 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {FRICTION_POINTS.map((item, idx) => (
            <ScrollDriftCard key={item.num} yFrom={18 + idx * 14} yTo={0} start="top 95%" end="top 42%">
              <div className="flex flex-col">
                <h3 className="font-display text-[1.22rem] font-medium tracking-[-0.018em] text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[0.92rem] leading-6 text-on-surface-variant">
                  {item.detail}
                </p>
              </div>
            </ScrollDriftCard>
          ))}
        </div>
      </div>
    </section>
  );
}
