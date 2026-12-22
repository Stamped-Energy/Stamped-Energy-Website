import Link from "next/link";

import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { v2HomeContent } from "@/lib/content";

export function V2ImprovementRows() {
  return (
    <section data-nav-theme="light" className="bg-white py-24 md:py-32 lg:py-36">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <ScrollDriftCard yFrom={22} yTo={0}>
            <h2 className="max-w-2xl text-balance font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.06] tracking-[-0.032em] text-on-surface">
              Four linked functions across the whole plant
            </h2>
          </ScrollDriftCard>
          <Link
            href="/solutions"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant px-5 py-2.5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-surface-low"
          >
            All solutions
            <span aria-hidden>→</span>
          </Link>
        </div>

        <ScrollRuleDraw className="mt-14" />
        <ul className="divide-y divide-outline-variant border-b border-outline-variant">
          {v2HomeContent.improvementAreas.map((row, idx) => (
            <li key={row.id}>
              <ScrollDriftCard yFrom={16 + idx * 6} yTo={0} start="top 96%" end="top 56%">
                <Link
                  href={row.href}
                  className="group my-1 grid gap-4 rounded-2xl px-3 py-8 transition-colors duration-200 hover:bg-[#F6F6F8] md:grid-cols-[19rem_1fr_auto] md:items-center md:gap-8 md:px-6 md:py-10"
                >
                  <h3 className="font-display text-[1.85rem] font-medium tracking-[-0.025em] text-on-surface md:text-[2.15rem]">
                    {row.title}
                  </h3>
                  <p className="max-w-lg text-[0.96rem] leading-7 text-on-surface-variant">
                    {row.copy}
                  </p>
                  <span className="inline-flex h-10 w-fit items-center rounded-full bg-black/[0.045] px-4 font-display text-[0.82rem] font-medium text-on-surface transition-all duration-200 group-hover:bg-on-surface group-hover:text-white">
                    Explore
                  </span>
                </Link>
              </ScrollDriftCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
