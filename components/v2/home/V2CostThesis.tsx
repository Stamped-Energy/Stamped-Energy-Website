import Link from "next/link";

import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";

const FRICTION_POINTS = [
  {
    num: "01",
    title: "Changes are still proven on the live line",
    detail:
      "Trying a new setting or material usually means trial batches on running equipment, risking scrap and stoppages before anyone knows how the line will react.",
  },
  {
    num: "02",
    title: "Drift hides inside limits until a batch is lost",
    detail:
      "Fixed alarms only fire after a threshold is crossed. Gradual process drift and machine wear build up quietly until parts fail inspection or a machine stops.",
  },
  {
    num: "03",
    title: "The best settings stay with the best shift",
    detail:
      "Most plants run more machines than their engineers can study continuously. Good fixes slip back as loads, raw material and ambient conditions change.",
  },
] as const;

export function V2CostThesis() {
  return (
    <section data-nav-theme="light" className="bg-white py-24 md:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
          <ScrollDriftCard yFrom={26} yTo={0} className="value-proposition">
            <h2 className="max-w-3xl text-balance font-display text-[clamp(2.15rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.032em] text-on-surface">
              Your plant already keeps the records. Turn them into a working model.
            </h2>
          </ScrollDriftCard>

          <ScrollDriftCard yFrom={40} yTo={0} className="shrink-0">
            <Link
              href="/about"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant px-5 py-2.5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-surface-low"
            >
              Our plant-floor story
              <span aria-hidden>→</span>
            </Link>
          </ScrollDriftCard>
        </div>

        <ScrollRuleDraw className="mt-16 lg:mt-20" />

        <div className="grid grid-cols-1 gap-x-12 gap-y-10 pt-12 sm:grid-cols-2 lg:grid-cols-3">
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
