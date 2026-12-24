"use client";

import { useRef } from "react";

import { step } from "@/components/v2/home/decisions/brush";
import { drawEquipment } from "@/components/v2/home/decisions/equipment";
import { drawMaterial } from "@/components/v2/home/decisions/material";
import { drawOrder } from "@/components/v2/home/decisions/order";
import { drawSettings } from "@/components/v2/home/decisions/settings";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { PlayButton, SceneTabs } from "@/components/v2/shared/ScenePlayer";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { clamp, sampleWindow } from "@/lib/motion/scroll-curve";
import { usePlayer } from "@/lib/motion/usePlayer";

/** Four kinds of plant-wide decision, each drawn as the document it is usually argued over. All of them are examples. */
const DECISIONS = [
  {
    id: "order",
    kind: "Orders",
    question: "Can we take this order for Friday?",
    cases: [
      { name: "After current orders", says: "Ready on Monday" },
      { name: "Run it on overtime", says: "Friday, at extra cost" },
      { name: "Between die changes", says: "Friday, no overtime" },
    ],
    draw: drawOrder,
    label: "A week of orders drawn as lines through six stages. The new order first ends on Monday, then finds a gap and ends on Friday.",
  },
  {
    id: "settings",
    kind: "Process",
    question: "Can the furnace run faster without more scrap?",
    cases: [
      { name: "Today's setting", says: "Sound, but slow" },
      { name: "10% faster, same heat", says: "Parts come out soft" },
      { name: "10% faster, 15 °C hotter", says: "Sound, and quicker" },
    ],
    draw: drawSettings,
    label: "A grid of furnace runs at different heat and pace, filled where the parts are sound. The setting moves up, then across to the first sound one, inside the limits the team set.",
  },
  {
    id: "material",
    kind: "Material",
    question: "What if we switch to another steel supplier?",
    cases: [
      { name: "New steel, same recipe", says: "Too hard" },
      { name: "Cool 30% slower", says: "Too soft" },
      { name: "Cool 10% slower", says: "Within the drawing" },
    ],
    draw: drawMaterial,
    label: "Steel grains under a microscope. Their bands tighten and open as each recipe is tried, until hardness is back in the allowed range.",
  },
  {
    id: "equipment",
    kind: "Investment",
    question: "Where should the next investment go?",
    cases: [
      { name: "The line as it is", says: "Work waits at the press" },
      { name: "Add a second press", says: "Work waits at the furnace" },
      { name: "And a longer furnace", says: "Nothing waits long" },
    ],
    draw: drawEquipment,
    label: "Forty-eight trays stacked at five stages. A second press moves the stack to the furnace, and a longer furnace lets it through to dispatch.",
  },
] as const;

const COUNT = DECISIONS.length;
const KINDS = DECISIONS.map((d) => d.kind);
/** When each case plays within its question. */
const CASES = [[0.1, 0.3], [0.34, 0.51], [0.57, 0.77]] as const;
/** Seconds each question plays. */
const LENGTHS = [9.5, 9.5, 9.5, 10.5] as const;
/** One finished picture per question. */
const STILLS = [0.215, 0.465, 0.715, 1] as const;

export function V2PlanScene() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const questionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tableRefs = useRef<(HTMLDivElement | null)[]>([]);

  const player = usePlayer(trackRef, { seconds: LENGTHS, stills: STILLS, apply: (p) => {
    DECISIONS.forEach((_, i) => {
      const local = clamp(p * COUNT - i);
      const on = sampleWindow(p * COUNT - i, [i === 0 ? -1 : 0, i === 0 ? -0.5 : 0.07, i === COUNT - 1 ? 2 : 0.91, i === COUNT - 1 ? 3 : 0.98]);
      const q = questionRefs.current[i];
      if (q) q.style.opacity = on.toFixed(3);
      const table = tableRefs.current[i];
      if (!table) return;
      table.style.opacity = on.toFixed(3);
      table.style.visibility = on < 0.01 ? "hidden" : "visible";
      CASES.forEach(([from, to], c) => table.style.setProperty(`--c${c}`, step(local, from, to).toFixed(3)));
      table.style.setProperty("--pick", step(local, 0.74, 0.8).toFixed(3));
    });
  } });
  const { progress, paused } = player;

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const x = clamp(progress.current, 0, 0.9999) * COUNT;
    const n = Math.floor(x);
    const f = x - n;
    ctx.canvas.style.opacity = ((n === 0 ? 1 : step(f, 0, 0.07)) * (n < COUNT - 1 ? 1 - step(f, 0.93, 0.995) : 1)).toFixed(3);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    DECISIONS[n].draw(ctx, w, h, f, getComputedStyle(ctx.canvas).fontFamily);
  }, paused);

  return (
    <section
      ref={trackRef}
      id="simulate"
      data-nav-theme="light"
      className="relative scroll-mt-0 bg-white"
    >
      <div className="h-[100svh] max-h-[1100px] min-h-[620px] overflow-hidden pb-5 pt-20 md:min-h-[660px] md:pb-10 md:pt-28">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 sm:px-6 lg:px-10">
          <div className="flex shrink-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <RevealHeading className="max-w-[19ch] text-balance font-display text-[clamp(1.75rem,4vw,3.6rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface">
              Make the big calls with the whole plant in view.
            </RevealHeading>
            <div className="relative h-[2.9rem] opacity-[var(--veil,1)] lg:h-[3.9rem] lg:w-[25rem] lg:shrink-0">
              {DECISIONS.map((d, i) => (
                <div
                  key={d.id}
                  ref={(el) => {
                    questionRefs.current[i] = el;
                  }}
                  style={{ opacity: i === 0 ? 1 : 0 }}
                  className="absolute inset-x-0 bottom-0"
                >
                  <h3 className="text-balance font-display text-[1.2rem] font-medium leading-[1.18] tracking-[-0.022em] text-on-surface lg:text-[1.6rem]">{d.question}</h3>
                </div>
              ))}
            </div>
          </div>

          <SceneTabs name="Kinds of decision" labels={KINDS} player={player} className="mt-5 shrink-0 md:mt-8" />

          <div className="relative mb-5 mt-2 min-h-0 flex-1 opacity-[var(--veil,1)] md:mb-8 md:mt-5">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full font-display" role="img" aria-label={DECISIONS.map((d) => `${d.question} ${d.label}`).join(" ")} />
          </div>

          <div className="relative h-[9.6rem] shrink-0 opacity-[var(--veil,1)] md:h-[5.4rem]">
            {DECISIONS.map((d, i) => (
              <div
                key={d.id}
                ref={(el) => {
                  tableRefs.current[i] = el;
                }}
                style={{ opacity: i === 0 ? 1 : 0 }}
                className="absolute inset-0 grid grid-rows-3 md:grid-cols-3 md:grid-rows-1 md:gap-x-8"
              >
                {d.cases.map((c, n) => {
                  const best = n === d.cases.length - 1;
                  return (
                    <div key={c.name} className="relative border-t border-outline-variant pt-2.5 md:pt-4">
                      <span className={`absolute -top-px left-0 h-0.5 w-full origin-left ${best ? "bg-primary" : "bg-on-surface"}`} style={{ transform: `scaleX(var(--c${n}, 0))` }} aria-hidden />
                      <div className="flex items-baseline justify-between gap-3 md:block" style={{ opacity: `calc(0.62 + var(--c${n}, 0) * 0.38${best ? "" : " - var(--pick, 0) * 0.02"})` }}>
                        <p className="whitespace-nowrap font-display text-[0.95rem] font-medium leading-tight md:whitespace-normal tracking-[-0.018em] text-on-surface md:text-[1.2rem]">{c.name}</p>
                        <p className="shrink-0 text-right text-[0.9rem] leading-tight text-on-surface-variant md:mt-1.5 md:text-left md:text-[1rem]">{c.says}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mt-1 flex shrink-0 items-center justify-between">
            <p className="text-[0.88rem] text-on-surface-variant">Example cases</p>
            <PlayButton player={player} />
          </div>
        </div>
      </div>
    </section>
  );
}
