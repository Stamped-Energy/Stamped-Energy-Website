"use client";

import Link from "next/link";
import { useRef } from "react";

import { drawAgentMarks } from "@/components/v2/agents/agent-marks";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { clamp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useChapters } from "@/lib/motion/useChapters";

const AREAS = v2HomeContent.improvementAreas;

/** What the marks stand for, and what the agent says once it has read them. */
const READS = [
  { title: "Heater readings, one shift", says: "Back inside the agreed band" },
  { title: "Forty-eight parts from lot 3307", says: "Five held back before hardening" },
  { title: "Four machines, one night of work", says: "Shafts moved to Press 1" },
  { title: "Press bearing, vibration each day", says: "Wearing out. Change it on Sunday" },
] as const;

/** One finished picture per agent. */
const STILLS = [0.19, 0.44, 0.69, 1] as const;

/** The link and the line change with the name, half way through each move. */
const MARKS = [0, 0.225, 0.475, 0.725] as const;

/** Holds on each agent, then moves to the next in the last fifth of its share of the scroll. */
function readStage(p: number) {
  const x = clamp(p, 0, 0.9999) * AREAS.length;
  const i = Math.floor(x);
  const f = x - i;
  const move = i < AREAS.length - 1 ? smootherstep((f - 0.8) / 0.2) : 0;
  // An agent that is still arriving has not started, so nothing of its ending shows early.
  const played = (n: number) => (n < i ? 1 : n > i ? 0 : clamp(f / 0.72));
  return { stage: i + move, played };
}

export function V2AgentsScene() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nameRefs = useRef<(HTMLLIElement | null)[]>([]);
  const copyRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const readRefs = useRef<(HTMLDivElement | null)[]>([]);

  const player = useChapters(trackRef, { stills: STILLS, marks: MARKS, apply: (p) => {
    const { stage, played } = readStage(p);
    readRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = sampleWindow(stage - i, [-0.4, -0.06, 0.06, 0.4]).toFixed(3);
      el.style.setProperty("--says", smootherstep((played(i) - 0.72) / 0.2).toFixed(3));
    });
    AREAS.forEach((_, i) => {
      const on = clamp(1 - Math.abs(stage - i) * 1.6);
      nameRefs.current[i]?.style.setProperty("--on", on.toFixed(3));
      const copy = copyRefs.current[i];
      if (copy) {
        const show = sampleWindow(stage - i, [-0.45, -0.05, 0.05, 0.45]);
        copy.style.opacity = show.toFixed(3);
        copy.style.transform = `translate3d(0, ${((1 - show) * 10).toFixed(1)}px, 0)`;
      }
    });
  } });
  const { progress, active, pick } = player;

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const { stage, played } = readStage(progress.current);
    drawAgentMarks(ctx, w, h, stage, played, getComputedStyle(canvasRef.current!).fontFamily);
  });

  return (
    <section
      ref={trackRef}
      id="agents"
      data-nav-theme="light"
      className="relative min-h-[330svh] scroll-mt-0 bg-[#F6F6F7] md:min-h-[360svh] motion-reduce:min-h-[290svh]!"
    >
      <div className="sticky top-0 h-[100dvh] min-h-[600px] overflow-hidden pb-5 pt-20 md:min-h-[640px] md:pb-12 md:pt-28">
        <div className="mx-auto grid h-full max-w-[1400px] grid-rows-[auto_minmax(0,1fr)] gap-4 md:gap-10 px-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1 lg:gap-16 lg:px-10">
          <div className="flex flex-col lg:justify-between">
            <RevealHeading className="max-w-[20ch] text-balance font-display text-[1.35rem] font-medium leading-[1.2] tracking-[-0.022em] text-on-surface md:text-[1.7rem]">
              Four agents work on that model, every shift.
            </RevealHeading>
            <div className="mt-3 md:mt-5 lg:mt-0">
              {/* Two by two on a phone, which leaves the drawing under it enough height to read. */}
              <ul className="grid w-fit grid-cols-[auto_auto] gap-x-7 gap-y-1 sm:block">
                {AREAS.map((area, i) => (
                  <li
                    key={area.id}
                    ref={(el) => {
                      nameRefs.current[i] = el;
                    }}
                    style={{ ["--on" as string]: i === 0 ? 1 : 0 }}
                  >
                    <button
                      type="button"
                      aria-pressed={i === active}
                      onClick={() => pick(i)}
                      className="block w-fit cursor-pointer text-left font-display text-[clamp(1.72rem,7.4vw,3.5rem)] lg:text-[clamp(2.3rem,6.4vw,6rem)] font-medium leading-[1.02] tracking-[-0.045em] text-on-surface opacity-[calc(0.46+var(--on)*0.54)] transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100"
                    >
                      {area.title}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="relative mt-3 h-[4.6rem] md:mt-5 md:h-[3.6rem] lg:mt-8 lg:h-[4.2rem]">
                {AREAS.map((area, i) => (
                  <p
                    key={area.id}
                    ref={(el) => {
                      copyRefs.current[i] = el;
                    }}
                    style={{ opacity: i === 0 ? 1 : 0 }}
                    className="absolute inset-x-0 top-0 max-w-[44ch] text-[1rem] leading-6 text-on-surface-variant md:text-[1.12rem] md:leading-7"
                  >
                    {area.copy}
                  </p>
                ))}
              </div>
              <div className="mt-3 lg:mt-5">
                <Link href={AREAS[active].href} className="border-b border-on-surface/30 pb-0.5 font-display text-[0.95rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary">
                  See the {AREAS[active].title.toLowerCase()} agent
                </Link>
              </div>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-col border-t border-on-surface/25 pt-4 md:pt-5">
            <span className="absolute -top-px left-0 h-0.5 w-full origin-left bg-primary" style={{ transform: "scaleX(calc(var(--f0, 0) + var(--f1, 0) + var(--f2, 0) + var(--f3, 0)))" }} aria-hidden />
            <div className="relative min-h-0 flex-1">
              <canvas ref={canvasRef} className="font-display absolute inset-x-0 bottom-10 top-10 h-[calc(100%-5rem)] w-full md:bottom-16 md:top-14 md:h-[calc(100%-7.5rem)]" role="img" aria-label="Forty-eight marks that rearrange into what each agent watches" />
              {READS.map((r, i) => (
                <div
                  key={r.title}
                  ref={(el) => {
                    readRefs.current[i] = el;
                  }}
                  style={{ opacity: i === 0 ? 1 : 0, ["--says" as string]: 0 }}
                  className="pointer-events-none absolute inset-0 flex flex-col justify-between font-display font-medium tracking-[-0.015em]"
                >
                  <p className="text-[0.98rem] text-on-surface md:text-[1.2rem]">{r.title}</p>
                  <p className="text-[1rem] text-primary opacity-[var(--says)] md:text-[1.5rem] md:tracking-[-0.025em]">{r.says}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
