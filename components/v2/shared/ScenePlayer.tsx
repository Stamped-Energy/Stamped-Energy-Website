"use client";

import type { Player } from "@/lib/motion/usePlayer";
import { cn } from "@/lib/utils";

type Tone = "light" | "dark";

/** The chapters of a scene. Each line fills as its chapter goes by, and choosing one brings it on screen.
 * `steps` adds a "Next" button for visitors with reduced motion, because a timed scene does not move on by itself for them. */
export function SceneTabs({ labels, player, name, tone = "light", steps = false, className }: { labels: readonly string[]; player: Player; name: string; tone?: Tone; steps?: boolean; className?: string }) {
  const dark = tone === "dark";
  const next = (player.active + 1) % labels.length;
  return (
    <>
    <div role="group" aria-label={name} className={cn("flex gap-3 md:gap-6", className)}>
      {labels.map((label, i) => {
        const on = i === player.active;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={on}
            onClick={() => player.pick(i)}
            className={cn(
              "relative min-h-11 flex-auto border-t pt-2.5 text-left font-display text-[0.92rem] font-medium leading-tight tracking-[-0.015em] transition-colors md:flex-1 md:text-[1.05rem]",
              dark ? "border-white/25" : "border-on-surface/20",
              on ? (dark ? "text-white" : "text-on-surface") : dark ? "text-white/70 hover:text-white" : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            <span className="absolute -top-px left-0 h-0.5 w-full origin-left bg-primary" style={{ transform: `scaleX(var(--f${i}, 0))` }} aria-hidden />
            {label}
          </button>
        );
      })}
    </div>
    {steps ? (
      <button type="button" onClick={() => player.pick(next)} className="mt-3 hidden min-h-11 shrink-0 self-start border-b border-on-surface/30 font-display text-[0.98rem] font-medium text-on-surface hover:border-primary hover:text-primary motion-reduce:block">
        Next: {labels[next]}
      </button>
    ) : null}
    </>
  );
}
