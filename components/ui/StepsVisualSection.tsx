import type { ReactNode } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { SolutionMediaSlot } from "@/components/solutions/SolutionMediaSlot";
import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { cn } from "@/lib/utils";

type StepsVisualSectionProps = {
  id?: string;
  badge: string;
  heading: string;
  paragraph: string;
  steps: readonly { title: string; text: string }[];
  visual: ReactNode;
  className?: string;
};

/** Sequential steps on the left, live visual plate on the right. */
export function StepsVisualSection({ id, heading, paragraph, steps, visual, className }: StepsVisualSectionProps) {
  return (
    <section id={id} data-nav-theme="light" className={cn("bg-[#F6F6F7] py-24 md:py-32", className)}>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="min-w-0">
            <RevealHeading className="max-w-xl text-balance font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-medium leading-[1.06] tracking-[-0.028em] text-on-surface">
              {heading}
            </RevealHeading>
            <p className="mt-5 max-w-xl text-[0.98rem] leading-8 text-on-surface-variant">
              {paragraph}
            </p>
            <ol className="mt-10 space-y-5">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(11,14,17,0.03)]">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF2F0] font-mono text-[0.64rem] font-semibold text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[1.06rem] font-medium tracking-[-0.015em] text-on-surface">{step.title}</p>
                    <p className="mt-1 text-[0.92rem] leading-6 text-on-surface-variant">
                      {step.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <ScrollDriftCard yFrom={22} yTo={0} className="min-w-0 overflow-hidden rounded-3xl bg-white p-3 shadow-[0_12px_40px_rgba(11,14,17,0.06)]">
            <SolutionMediaSlot label={heading}>{visual}</SolutionMediaSlot>
          </ScrollDriftCard>
        </div>
      </div>
    </section>
  );
}
