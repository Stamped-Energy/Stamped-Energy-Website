"use client";

import type { Player } from "@/lib/motion/usePlayer";
import { cn } from "@/lib/utils";

type Tone = "light" | "dark";

/** Pauses a scene that plays by itself, or plays it again. */
export function PlayButton({ player, tone = "light", className }: { player: Player; tone?: Tone; className?: string }) {
  const { playing, ended, toggle } = player;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pause the animation" : ended ? "Play the animation again" : "Play the animation"}
      className={cn(
        "relative grid size-11 shrink-0 place-items-center rounded-full border transition-colors motion-reduce:hidden",
        tone === "dark" ? "border-white/30 text-white hover:border-white" : "border-on-surface/25 text-on-surface hover:border-on-surface",
        className,
      )}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
        {playing ? (
          <path d="M4 3h3v10H4zM9 3h3v10H9z" />
        ) : ended ? (
          <path d="M8 2.6V.4L4.4 3.5 8 6.6V4.3a4.1 4.1 0 1 1-4.1 4.1H2.2A5.8 5.8 0 1 0 8 2.6z" />
        ) : (
          <path d="M4.5 2.5v11l9-5.5z" />
        )}
      </svg>
    </button>
  );
}

/** The chapters of a scene. Each line fills while its chapter plays, and choosing one keeps it on screen. */
export function SceneTabs({ labels, player, name, tone = "light", className }: { labels: readonly string[]; player: Player; name: string; tone?: Tone; className?: string }) {
  const dark = tone === "dark";
  return (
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
  );
}
