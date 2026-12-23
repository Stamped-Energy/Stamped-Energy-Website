"use client";

import { useRef } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { useScenePictures } from "@/components/v2/plant/useScenePictures";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { drawLayer, drawSolid, fitView } from "@/lib/plant/scene";

/**
 * Three plant-wide decisions played out on a planning board: a week across, one lane for each stage.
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
      { name: "One line, as today", good: 0.5, energy: 0.62, ready: "Sat" },
      { name: "Second press, shared furnace", good: 0.66, energy: 0.7, ready: "Sat" },
      { name: "Full second line", good: 0.95, energy: 0.56, ready: "Fri" },
    ],
    best: 2,
  },
  {
    id: "recover",
    question: "The furnace tripped. How do we recover the week?",
    cases: [
      { name: "Wait, then run as planned", good: 0.48, energy: 0.9, ready: "Sat" },
      { name: "Run the light parts first", good: 0.86, energy: 0.58, ready: "Fri" },
      { name: "Hold everything until morning", good: 0.62, energy: 0.72, ready: "Mon" },
    ],
    best: 1,
  },
] as const;

/** The board's own measures, in floor units. Lanes run Heat, Press, Treat, Check; the second line has four more behind. */
const DAY = 96;
const MONDAY = -300;
const LANE = 52;
const TOP = -112;
const laneY = (lane: number) => (lane >= 0 ? TOP + lane * LANE : TOP - 26 + lane * LANE);

type Slot = readonly [lane: number, start: number, days: number];
type Job = { id: string; hot?: boolean; before: readonly Slot[]; after: readonly Slot[] };
type Play = { jobs: readonly Job[]; ends: readonly [number, number]; stop?: readonly [lane: number, start: number, days: number] };

/** Each job is four blocks, one for each stage. `before` is the plan as it stands, `after` the better one. */
const PLAYS: readonly Play[] = [
  {
    ends: [5.98, 5.02],
    jobs: [
      { id: "A", before: [[0, 0, 0.95], [1, 1, 0.8], [2, 1.85, 0.95], [3, 2.85, 0.5]], after: [[0, 0, 0.95], [1, 1, 0.8], [2, 1.85, 0.95], [3, 2.85, 0.5]] },
      { id: "B", before: [[0, 1, 1.15], [1, 2.2, 0.95], [2, 3.2, 0.95], [3, 4.2, 0.5]], after: [[0, 1, 1.15], [1, 2.2, 0.95], [2, 3.2, 0.95], [3, 4.2, 0.4]] },
      { id: "C", before: [[0, 2.2, 0.75], [1, 3.2, 0.75], [2, 4.2, 0.75], [3, 5, 0.4]], after: [[0, 2.8, 0.75], [1, 3.8, 0.75], [2, 4.65, 0.75], [3, 5.45, 0.4]] },
      { id: "N", hot: true, before: [[0, 3, 0.55], [1, 4, 0.55], [2, 5, 0.5], [3, 5.55, 0.4]], after: [[0, 2.2, 0.55], [1, 3.2, 0.55], [2, 4.2, 0.4], [3, 4.65, 0.34]] },
    ],
  },
  {
    ends: [5.98, 4.2],
    jobs: [
      { id: "A", before: [[0, 0, 0.95], [1, 1, 0.8], [2, 1.85, 0.95], [3, 2.85, 0.5]], after: [[0, 0, 0.95], [1, 1, 0.8], [2, 1.85, 0.95], [3, 2.85, 0.5]] },
      { id: "B", hot: true, before: [[0, 1, 1.15], [1, 2.2, 0.95], [2, 3.2, 0.95], [3, 4.2, 0.5]], after: [[-4, 0, 1.15], [-3, 1.2, 0.95], [-2, 2.2, 0.95], [-1, 3.2, 0.5]] },
      { id: "C", before: [[0, 2.2, 0.75], [1, 3.2, 0.75], [2, 4.2, 0.75], [3, 5, 0.4]], after: [[0, 1, 0.75], [1, 1.85, 0.75], [2, 2.85, 0.75], [3, 3.65, 0.4]] },
      { id: "N", hot: true, before: [[0, 3, 0.55], [1, 4, 0.55], [2, 5, 0.5], [3, 5.55, 0.4]], after: [[-4, 1.2, 0.55], [-3, 2.2, 0.55], [-2, 3.2, 0.5], [-1, 3.75, 0.4]] },
    ],
  },
  {
    ends: [5.98, 4.1],
    stop: [2, 1.8, 1.35],
    jobs: [
      { id: "A", before: [[0, 0, 0.95], [1, 1, 0.8], [2, 3.2, 0.95], [3, 4.2, 0.45]], after: [[0, 0, 0.95], [1, 1, 0.75], [2, 3.7, 0.95], [3, 4.7, 0.45]] },
      { id: "B", before: [[0, 1, 1.15], [1, 2.2, 0.95], [2, 4.2, 0.95], [3, 5.2, 0.35]], after: [[0, 1.55, 1.15], [1, 2.75, 0.95], [2, 4.7, 0.95], [3, 5.65, 0.33]] },
      { id: "N", hot: true, before: [[0, 2.2, 0.5], [1, 3.2, 0.5], [2, 5.2, 0.42], [3, 5.63, 0.35]], after: [[0, 1, 0.5], [1, 1.8, 0.5], [2, 3.2, 0.45], [3, 3.7, 0.36]] },
    ],
  },
];
const BOARD = [[-384, -120, 20], [-384, 130, -34], [318, 130, -34], [318, -120, 0], [180, -130, 70]] as const;
const BOTH = [[-384, -354, 20], [-384, 130, -34], [318, 130, -34], [318, -354, 0]] as const;
/** Reduced motion: one finished picture per question. */
const STILLS = [0.28, 0.61, 1] as const;
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

export function V2PlanScene() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const questionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const tableRefs = useRef<(HTMLDivElement | null)[]>([]);

  useScenePictures(trackRef, "board");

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

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const p = clamp(progress.current, 0, 0.9999) * 3;
    const n = Math.floor(p);
    const f = p - n;
    const second = step(p, 0.98, 1.24) * (1 - step(p, 1.94, 2.06));
    const one = fitView(BOARD, w * 0.98, h * 0.94, w * 0.5, h * 0.5);
    const two = fitView(BOTH, w * 0.98, h * 0.96, w * 0.5, h * 0.5);
    const v = { scale: lerp(one.scale, two.scale, second), cx: lerp(one.cx, two.cx, second), cy: lerp(one.cy, two.cy, second), focus: [0, 0, 0] as const };
    const play = PLAYS[n];

    // The new line slides in from behind and docks with the first.
    if (second > 0) drawLayer(ctx, "board", "second", v, { at: [0, -(1 - second) * 120, 0], alpha: second });
    drawLayer(ctx, "board", "base", v);

    const change = n < 2 ? 1 - step(f, 0.93, 1) : 1;
    const arrive = n === 0 ? 1 : step(f, 0.02, 0.12);
    const seen = arrive * change;
    const blocks = play.jobs.flatMap((job, j) =>
      job.before.map((from, k) => {
        const to = job.after[k];
        const go = step(f, 0.24 + k * 0.07 + j * 0.02, 0.5 + k * 0.07 + j * 0.02);
        const lifts = from[0] !== to[0] || Math.abs(from[1] - to[1]) > 0.05;
        const hop = lifts ? Math.sin(go * Math.PI) * 46 : 0;
        return {
          x: MONDAY + lerp(from[1], to[1], go) * DAY,
          y: lerp(laneY(from[0]), laneY(to[0]), go) + 12,
          z: 1.2 + hop + (1 - seen) * 26,
          w: lerp(from[2], to[2], go) * DAY - 3,
          d: LANE - 25,
          h: 17,
          hot: job.hot ? 1 : 0,
        };
      }),
    );
    const end = MONDAY + lerp(play.ends[0], play.ends[1], step(f, 0.4, 0.74)) * DAY;
    const sorted = blocks.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x).sort((a, b) => (Math.abs(a.y - b.y) > 20 ? a.y - b.y : a.x - b.x));
    if (play.stop) {
      const [lane, start, days] = play.stop;
      drawSolid(ctx, v, { x: MONDAY + start * DAY, y: laneY(lane) + 10, z: 1.2, w: days * DAY - 4, d: LANE - 21, h: 30 * step(f, 0.04, 0.16) + 0.5 }, { tone: "black", alpha: step(f, 0.04, 0.1) });
    }
    const paint = (front: boolean) =>
      sorted.filter((b) => b.x + b.w / 2 > end === front).forEach((b) => drawSolid(ctx, v, b, { tone: "steel", heat: b.hot, alpha: seen }));
    paint(false);
    drawLayer(ctx, "board", "marker", v, { at: [end, 0, 0], alpha: seen });
    paint(true);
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
              <RevealHeading className="max-w-[15ch] text-balance font-display text-[clamp(1.9rem,3.9vw,3.6rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface">
                Make the big calls with the whole plant in view.
              </RevealHeading>
              <p className="mt-4 hidden max-w-[36ch] text-[1.02rem] leading-7 text-on-surface-variant md:block">
                Run a decision against every order already promised. See good parts, energy and dates for each option before you commit.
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
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label="A planning board for one week, with a lane for heating, pressing, treating and checking. Orange blocks move to a better place in the plan and finish earlier." />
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
