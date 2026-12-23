"use client";

import Link from "next/link";
import { useRef } from "react";

import { drawAgentMarks } from "@/components/v2/agents/agent-marks";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { clamp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

const AREAS = v2HomeContent.improvementAreas;

/** What the marks stand for, and what the agent says once it has read them. */
const READS = [
  { title: "Heater readings, one shift", says: "Back inside the agreed band" },
  { title: "Forty-eight parts from lot 3307", says: "Five held back before quench" },
  { title: "Four machines, one night of work", says: "Friday's order moved ahead" },
  { title: "Press bearing, vibration", says: "One band is growing. Fix it on Sunday" },
] as const;

/** Reduced motion: one finished picture per agent. */
const STILLS = [0.19, 0.44, 0.69, 1] as const;

/** Holds on each agent, then moves to the next in the last fifth of its share of the scroll. */
function readStage(p: number) {
  const x = clamp(p, 0, 0.9999) * AREAS.length;
  const i = Math.floor(x);
  const f = x - i;
  const move = i < AREAS.length - 1 ? smootherstep((f - 0.8) / 0.2) : 0;
  return { stage: i + move, local: clamp(f / 0.72) };
}

export function V2AgentsScene() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nameRefs = useRef<(HTMLLIElement | null)[]>([]);
  const copyRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const readRefs = useRef<(HTMLDivElement | null)[]>([]);

  const progress = useTrack(trackRef, (p) => {
    const { stage, local } = readStage(p);
    readRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = sampleWindow(stage - i, [-0.4, -0.06, 0.06, 0.4]).toFixed(3);
      el.style.setProperty("--says", (Math.round(stage) === i ? smootherstep((local - 0.72) / 0.2) : 0).toFixed(3));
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
  }, { restSteps: STILLS });

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const { stage, local } = readStage(progress.current);
    drawAgentMarks(ctx, w, h, stage, local, seconds);
  });

  return (
    <section
      ref={trackRef}
      id="agents"
      data-nav-theme="light"
      className="relative min-h-[360svh] scroll-mt-20 bg-[#F6F6F7] md:min-h-[400svh]"
    >
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden pb-8 pt-20 md:pb-12 md:pt-28">
        <div className="mx-auto grid h-full max-w-[1400px] grid-rows-[auto_minmax(0,1fr)] gap-6 px-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1 lg:gap-16 lg:px-10">
          <div className="flex flex-col lg:justify-between">
            <RevealHeading className="max-w-[20ch] text-balance font-display text-[1.35rem] font-medium leading-[1.2] tracking-[-0.022em] text-on-surface md:text-[1.7rem]">
              Four agents work on that model, every shift.
            </RevealHeading>
            <div className="mt-5 lg:mt-0">
              <ul>
                {AREAS.map((area, i) => (
                  <li
                    key={area.id}
                    ref={(el) => {
                      nameRefs.current[i] = el;
                    }}
                    style={{ ["--on" as string]: i === 0 ? 1 : 0 }}
                  >
                    <Link
                      href={area.href}
                      className="block w-fit font-display text-[clamp(2.3rem,6.4vw,6rem)] font-medium leading-[1.02] tracking-[-0.045em] text-on-surface opacity-[calc(0.16+var(--on)*0.84)] hover:text-primary"
                    >
                      {area.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="relative mt-5 h-[5.4rem] md:mt-8 md:h-[4.2rem]">
                {AREAS.map((area, i) => (
                  <p
                    key={area.id}
                    ref={(el) => {
                      copyRefs.current[i] = el;
                    }}
                    style={{ opacity: i === 0 ? 1 : 0 }}
                    className="absolute inset-x-0 top-0 max-w-[44ch] text-[1.02rem] leading-7 text-on-surface-variant md:text-[1.12rem]"
                  >
                    {area.copy}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-col rounded-[24px] border border-black/[0.08] bg-white p-5 shadow-[0_30px_70px_-34px_rgba(11,14,17,0.28)] md:p-8 lg:my-auto lg:h-[min(100%,40rem)]">
            <div className="relative min-h-0 flex-1">
              <canvas ref={canvasRef} className="absolute inset-x-0 bottom-9 top-9 h-[calc(100%-4.5rem)] w-full md:bottom-14 md:top-12 md:h-[calc(100%-6.5rem)]" role="img" aria-label="Marks that rearrange into what each agent watches" />
              {READS.map((r, i) => (
                <div
                  key={r.title}
                  ref={(el) => {
                    readRefs.current[i] = el;
                  }}
                  style={{ opacity: i === 0 ? 1 : 0, ["--says" as string]: 0 }}
                  className="pointer-events-none absolute inset-0 flex flex-col justify-between font-display font-medium tracking-[-0.015em]"
                >
                  <p className="flex justify-between gap-4 text-[0.92rem] text-on-surface md:text-[1.15rem]">
                    <span>{r.title}</span>
                    <span className="whitespace-nowrap font-normal text-on-surface-variant">Example data</span>
                  </p>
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
