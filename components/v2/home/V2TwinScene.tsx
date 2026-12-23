"use client";

import { useRef } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { centreOf, drawAnatomyPlant, fitScale, FORGE, type AnatomyView, type Finish, type MachineId, type Plant } from "@/lib/plant/anatomy";

/**
 * Three decisions tried on the plant model before anyone commits.
 * Bars compare the cases with each other. They are examples and carry no measured result.
 */
const DECISIONS = [
  {
    id: "order",
    question: "Can we take this order for Friday?",
    cases: [
      { name: "Run it after current orders", good: 0.92, energy: 0.6, ready: "Mon" },
      { name: "Add a night shift", good: 0.78, energy: 0.86, ready: "Fri" },
      { name: "Re-sequence two die changes", good: 0.94, energy: 0.52, ready: "Fri" },
    ],
    best: 2,
  },
  {
    id: "line",
    question: "What would a second line give us?",
    cases: [
      { name: "One line, as today", good: 0.5, energy: 0.62, ready: "6 weeks" },
      { name: "Second press, shared furnace", good: 0.66, energy: 0.7, ready: "5 weeks" },
      { name: "Full second line", good: 0.95, energy: 0.56, ready: "3 weeks" },
    ],
    best: 2,
  },
  {
    id: "recover",
    question: "The furnace tripped. How do we recover the shift?",
    cases: [
      { name: "Wait, then run as planned", good: 0.48, energy: 0.9, ready: "Night" },
      { name: "Run the light parts first", good: 0.86, energy: 0.58, ready: "Evening" },
      { name: "Hold everything until morning", good: 0.62, energy: 0.72, ready: "Tomorrow" },
    ],
    best: 1,
  },
] as const;

const LINE: readonly MachineId[] = FORGE.machines.map((m) => m.id);
const FINISHES: readonly Finish[] = ["ink", "hot"];
/** The second line stands behind the first, on its own floor. */
const BEHIND = 1130;
const SECOND: Plant = {
  ...FORGE,
  floor: [FORGE.floor[0], FORGE.floor[1] - BEHIND, FORGE.floor[2], FORGE.floor[3] - BEHIND],
  machines: FORGE.machines.map((m) => ({ ...m, y: m.y - BEHIND })),
  route: FORGE.route.map(([x, y]) => [x, y - BEHIND] as const),
};
const mix = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => lerp(v, b[i], t)) as [number, number, number];
/** Reduced motion: one finished picture per question. */
const STILLS = [0.28, 0.61, 1] as const;
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

export function V2TwinScene() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const questionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const tableRefs = useRef<(HTMLDivElement | null)[]>([]);

  usePlantSprites(trackRef, FORGE, FINISHES);

  const progress = useTrack(trackRef, (p) => {
    DECISIONS.forEach((_, i) => {
      const local = clamp(p * 3 - i);
      const on = sampleWindow(p * 3 - i, [i === 0 ? -1 : 0, i === 0 ? -0.5 : 0.07, i === 2 ? 2 : 0.91, i === 2 ? 3 : 0.98]);
      const q = questionRefs.current[i];
      if (q) q.style.setProperty("--on", on.toFixed(3));
      const table = tableRefs.current[i];
      if (!table) return;
      table.style.opacity = on.toFixed(3);
      table.style.visibility = on < 0.01 ? "hidden" : "visible";
      for (let c = 0; c < 3; c += 1) table.style.setProperty(`--c${c}`, step(local, 0.14 + c * 0.17, 0.32 + c * 0.17).toFixed(3));
      table.style.setProperty("--pick", step(local, 0.7, 0.8).toFixed(3));
    });
  }, { restSteps: STILLS });

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const p = progress.current * 3;
    const second = step(p, 1, 1.4) * (1 - step(p, 1.96, 2.12));
    const tripped = step(p, 2.05, 2.2) * (1 - step(p, 2.7, 2.85));
    // Each case is one pass of the order through the line, and the camera walks along with it.
    const local = p % 1;
    const trial = sampleWindow(local, [0.1, 0.16, 0.62, 0.7]) * (1 - tripped);
    const pass = clamp((local - 0.14) / 0.51) * 3 * LINE.length;
    const walking = p < 1 ? sampleWindow(local, [0.06, 0.2, 0.6, 0.74]) : 0;
    const f = (pass % LINE.length) - 0.5;
    const from = FORGE.machines[clamp(Math.floor(f), 0, LINE.length - 1)];
    const to = FORGE.machines[clamp(Math.floor(f) + 1, 0, LINE.length - 1)];
    const k = smootherstep(f - Math.floor(f));
    const centre = centreOf(FORGE);
    const furnace = FORGE.machines[3];
    let focus = mix(centre, [lerp(from.x, to.x, k), lerp(from.y, to.y, k), 60], walking * 0.42);
    focus = mix(focus, [centre[0], centre[1] - BEHIND / 2, 0], second);
    focus = mix(focus, [furnace.x - 60, furnace.y - 40, 90], tripped);
    const fit = fitScale(FORGE, w * 1.04, h * 1.04);
    const view: AnatomyView = {
      scale: fit * lerp(1 + walking * 0.42, 0.7, second) * lerp(1, 1.75, tripped),
      cx: w * 0.5,
      cy: h * 0.56,
      focus,
    };
    if (second > 0) {
      drawAnatomyPlant(ctx, SECOND, view, {
        finish: "ink",
        floor: second,
        build: (_, i) => step(p, 1.08 + i * 0.03, 1.3 + i * 0.03) * (1 - step(p, 1.96, 2.1)),
        hot: (_, i) => sampleWindow(p, [1.1 + i * 0.03, 1.3 + i * 0.03, 1.42 + i * 0.03, 1.6 + i * 0.03]) * 0.8,
        flow: seconds * 0.014,
        parts: step(p, 1.5, 1.62) * second,
      });
    }
    drawAnatomyPlant(ctx, FORGE, view, {
      finish: "ink",
      flow: tripped > 0.5 ? 0 : seconds * 0.014,
      parts: 1 - tripped,
      hot: (id, i) => {
        if (id === "bogie-furnace" && tripped > 0) return tripped * (0.72 + Math.sin(seconds * 3) * 0.28);
        const d = (((pass % LINE.length) - i) % LINE.length + LINE.length) % LINE.length;
        return p < 1 ? trial * Math.max(0, 1 - Math.min(d, LINE.length - d) / 1.1) : 0;
      },
      strength: (id) => (tripped > 0 && id !== "bogie-furnace" ? lerp(1, 0.45, tripped) : 1),
    });
  });

  return (
    <section
      ref={trackRef}
      id="simulate"
      data-nav-theme="light"
      className="relative min-h-[360svh] scroll-mt-20 bg-white md:min-h-[400svh]"
    >
      <div className="sticky top-0 h-[100svh] min-h-[660px] overflow-hidden pb-6 pt-20 md:pb-10 md:pt-28">
        <div className="mx-auto grid h-full max-w-[1400px] grid-rows-[auto_minmax(0,1fr)] gap-4 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-12 lg:px-10">
          <div className="flex flex-col lg:justify-between">
            <div>
              <RevealHeading className="max-w-[12ch] text-balance font-display text-[clamp(2rem,4.3vw,3.9rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface">
                Try it on the model first.
              </RevealHeading>
              <p className="mt-4 hidden max-w-[36ch] text-[1.02rem] leading-7 text-on-surface-variant md:block">
                Run a plant-wide decision beside every order already promised, and see good parts, energy and dates before you commit.
              </p>
            </div>
            <ul className="relative mt-3 h-[3.6rem] lg:mt-0 lg:h-auto lg:border-t lg:border-outline-variant">
              {DECISIONS.map((d, i) => (
                <li
                  key={d.id}
                  ref={(el) => {
                    questionRefs.current[i] = el;
                  }}
                  style={{ ["--on" as string]: i === 0 ? 1 : 0 }}
                  className="absolute inset-x-0 top-0 opacity-[var(--on)] lg:relative lg:border-b lg:border-outline-variant lg:py-5 lg:opacity-100"
                >
                  <span
                    className="absolute -top-px left-0 hidden h-px w-full origin-left bg-primary lg:block"
                    style={{ transform: "scaleX(var(--on))" }}
                    aria-hidden
                  />
                  <p className="max-w-[24ch] text-balance font-display text-[1.25rem] font-medium leading-[1.2] tracking-[-0.022em] text-on-surface lg:text-[1.45rem] lg:opacity-[calc(0.42+var(--on)*0.58)]">
                    {d.question}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex min-h-0 flex-col">
            <div className="relative min-h-0 flex-1">
              <canvas ref={canvasRef} className="absolute -left-6 -top-6 h-[calc(100%+1.5rem)] w-[calc(100%+3rem)] [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_9%,#000_94%,transparent),linear-gradient(to_top,transparent,#000_9%,#000_84%,transparent)] lg:-top-16 lg:h-[calc(100%+4rem)]" role="img" aria-label="A detailed model of a forge line, used to try decisions" />
            </div>
            <div className="relative h-[13.6rem] shrink-0 md:h-[13rem]">
              {DECISIONS.map((d, i) => (
                <div
                  key={d.id}
                  ref={(el) => {
                    tableRefs.current[i] = el;
                  }}
                  style={{ opacity: i === 0 ? 1 : 0 }}
                  className="absolute inset-0"
                >
                  <div className="grid grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto] gap-x-4 border-b border-on-surface pb-2 text-[0.78rem] text-on-surface-variant md:gap-x-8 md:text-[0.84rem]">
                    <span>Example cases</span>
                    <span>Good parts</span>
                    <span>Energy per part</span>
                    <span className="w-[4.6rem] text-right">Ready</span>
                  </div>
                  {d.cases.map((c, n) => {
                    const best = n === d.best;
                    return (
                      <div
                        key={c.name}
                        style={{ opacity: `calc(0.25 + var(--c${n}, 0) * 0.75${best ? "" : " - var(--pick, 0) * 0.45"})` }}
                        className="relative grid grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto] items-center gap-x-4 border-b border-outline-variant py-2.5 font-display text-[0.86rem] font-medium leading-tight text-on-surface md:gap-x-8 md:py-3 md:text-[1rem]"
                      >
                        <span>{c.name}</span>
                        {[c.good, c.energy].map((v, k) => (
                          <span key={k} className="h-1.5 overflow-hidden rounded-full bg-black/[0.07]" aria-hidden>
                            <span
                              className={`block h-full origin-left rounded-full ${best ? "bg-primary" : "bg-on-surface/70"}`}
                              style={{ width: `${v * 100}%`, transform: `scaleX(var(--c${n}, 0))` }}
                            />
                          </span>
                        ))}
                        <span className="w-[4.6rem] text-right">{c.ready}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
