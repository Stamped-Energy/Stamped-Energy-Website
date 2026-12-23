"use client";

import { useRef } from "react";

import { step } from "@/components/v2/home/decisions/brush";
import { drawEquipment } from "@/components/v2/home/decisions/equipment";
import { drawMaterial } from "@/components/v2/home/decisions/material";
import { drawOrder } from "@/components/v2/home/decisions/order";
import { drawSettings } from "@/components/v2/home/decisions/settings";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { clamp, sampleWindow } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

/**
 * Four plant-wide decisions, each a different kind and each with its own picture.
 * Bars compare the cases with each other. They are examples and carry no measured result.
 */
const DECISIONS = [
  {
    id: "order",
    kind: "Orders",
    question: "Can we take this order for Friday?",
    check: "Ready",
    cases: [
      { name: "Run it after current orders", good: 0.92, energy: 0.6, says: "Mon" },
      { name: "Add a night shift", good: 0.78, energy: 0.86, says: "Fri" },
      { name: "Re-sequence two die changes", good: 0.94, energy: 0.52, says: "Fri" },
    ],
    draw: drawOrder,
    label: "A week with a lane for each stage. The orange order moves forward and finishes on Friday.",
  },
  {
    id: "settings",
    kind: "Process settings",
    question: "Can the furnace run faster without more scrap?",
    check: "Parts come out",
    cases: [
      { name: "Today's setting", good: 0.76, energy: 0.68, says: "Sound" },
      { name: "Faster, same heat", good: 0.44, energy: 0.6, says: "Too soft" },
      { name: "Faster, slightly hotter", good: 0.93, energy: 0.54, says: "Sound" },
    ],
    draw: drawSettings,
    label: "A map of furnace heat against pace. Three settings are tried, and the last is faster and still inside the agreed limits.",
  },
  {
    id: "material",
    kind: "Material",
    question: "What if we switch to another steel supplier?",
    check: "Hardness",
    cases: [
      { name: "New steel, same recipe", good: 0.5, energy: 0.58, says: "Too high" },
      { name: "Temper much hotter", good: 0.58, energy: 0.74, says: "Too low" },
      { name: "Temper slightly hotter", good: 0.94, energy: 0.62, says: "In band" },
    ],
    draw: drawMaterial,
    label: "Sixty lots piled by hardness. The pile moves out of the allowed band, then back inside it.",
  },
  {
    id: "equipment",
    kind: "Investment",
    question: "Where should the next investment go?",
    check: "Work waits at",
    cases: [
      { name: "The line as it is", good: 0.48, energy: 0.72, says: "Press" },
      { name: "Add a second press", good: 0.64, energy: 0.7, says: "Furnace" },
      { name: "Second press, larger furnace", good: 0.95, energy: 0.55, says: "Nowhere" },
    ],
    draw: drawEquipment,
    label: "Work flowing through four stages. A second press moves the queue to the furnace, and a larger furnace clears it.",
  },
] as const;

const COUNT = DECISIONS.length;
/** Reduced motion: one finished picture per question. */
const STILLS = [0.215, 0.465, 0.715, 1] as const;

export function V2PlanScene() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const questionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const tableRefs = useRef<(HTMLDivElement | null)[]>([]);

  const progress = useTrack(trackRef, (p) => {
    DECISIONS.forEach((_, i) => {
      const local = clamp(p * COUNT - i);
      const on = sampleWindow(p * COUNT - i, [i === 0 ? -1 : 0, i === 0 ? -0.5 : 0.07, i === COUNT - 1 ? 2 : 0.91, i === COUNT - 1 ? 3 : 0.98]);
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
    const x = clamp(progress.current, 0, 0.9999) * COUNT;
    const n = Math.floor(x);
    const f = x - n;
    ctx.canvas.style.opacity = ((n === 0 ? 1 : step(f, 0, 0.07)) * (n < COUNT - 1 ? 1 - step(f, 0.93, 0.995) : 1)).toFixed(3);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    DECISIONS[n].draw(ctx, w, h, f, getComputedStyle(ctx.canvas).fontFamily);
  });

  return (
    <section
      ref={trackRef}
      id="simulate"
      data-nav-theme="light"
      className="relative min-h-[440svh] scroll-mt-20 bg-white md:min-h-[520svh]"
    >
      <div className="sticky top-0 h-[100svh] min-h-[660px] overflow-hidden pb-6 pt-20 md:pb-10 md:pt-28">
        <div className="mx-auto grid h-full max-w-[1400px] grid-rows-[auto_minmax(0,1fr)] gap-4 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-12 lg:px-10">
          <div className="flex flex-col lg:justify-between">
            <div>
              <RevealHeading className="max-w-[15ch] text-balance font-display text-[clamp(1.9rem,3.9vw,3.6rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface">
                Make the big calls with the whole plant in view.
              </RevealHeading>
              <p className="mt-4 hidden max-w-[36ch] text-[1.02rem] leading-7 text-on-surface-variant md:block">
                Orders, settings, materials or new machines: run the decision on the model first. See what each option does to good parts and energy before you commit.
              </p>
            </div>
            <ul className="relative mt-3 h-[4.6rem] lg:mt-0 lg:h-auto lg:border-t lg:border-outline-variant">
              {DECISIONS.map((d, i) => (
                <li
                  key={d.id}
                  ref={(el) => {
                    questionRefs.current[i] = el;
                  }}
                  style={{ ["--on" as string]: i === 0 ? 1 : 0 }}
                  className="absolute inset-x-0 top-0 opacity-[var(--on)] lg:relative lg:border-b lg:border-outline-variant lg:py-4 lg:opacity-100"
                >
                  <span
                    className="absolute -top-px left-0 hidden h-px w-full origin-left bg-primary lg:block"
                    style={{ transform: "scaleX(var(--on))" }}
                    aria-hidden
                  />
                  <div className="lg:opacity-[calc(0.45+var(--on)*0.55)]">
                    <p className="text-[0.92rem] text-on-surface-variant">{d.kind}</p>
                    <p className="mt-0.5 max-w-[26ch] text-balance font-display text-[1.2rem] font-medium leading-[1.2] tracking-[-0.022em] text-on-surface lg:text-[1.35rem]">{d.question}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex min-h-0 flex-col">
            <div className="relative mb-6 min-h-0 flex-1 md:mb-8">
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full font-display" role="img" aria-label={DECISIONS.map((d) => `${d.question} ${d.label}`).join(" ")} />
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
                  <div className="grid grid-cols-[minmax(0,2.1fr)_1fr_1fr_auto] md:grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto] gap-x-4 border-b border-on-surface pb-2 text-[0.78rem] text-on-surface-variant md:gap-x-8 md:text-[0.84rem]">
                    <span>Example cases</span>
                    <span>Good parts</span>
                    <span><span className="hidden md:inline">Energy per part</span><span className="md:hidden">Energy each</span></span>
                    <span className="w-[4.6rem] text-right md:w-[6.6rem]">{d.check}</span>
                  </div>
                  {d.cases.map((c, n) => {
                    const best = n === d.cases.length - 1;
                    return (
                      <div
                        key={c.name}
                        style={{ opacity: `calc(0.25 + var(--c${n}, 0) * 0.75${best ? "" : " - var(--pick, 0) * 0.45"})` }}
                        className="relative grid grid-cols-[minmax(0,2.1fr)_1fr_1fr_auto] md:grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto] items-center gap-x-4 border-b border-outline-variant py-2.5 font-display text-[0.86rem] font-medium leading-tight text-on-surface md:gap-x-8 md:py-3 md:text-[1rem]"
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
                        <span className="w-[4.6rem] text-right md:w-[6.6rem]">{c.says}</span>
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
