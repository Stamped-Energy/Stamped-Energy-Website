"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { v2HomeContent } from "@/lib/content";
import { clamp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

import { RESULT_FIGURES } from "./result-figures";

const { items, source, targetSource } = v2HomeContent.figures;

const UNITS = [
  "Example week. Each stroke is a scrapped part, and the orange ones are never made.",
  "Example week on one machine. A gap is a stop, and orange is running again.",
  "Example shift. Today's output is drawn as 100.",
  "Example day. Orange is the energy that is no longer used.",
  "Example week of twenty orders. Three more go on time.",
] as const;
/** Reduced motion: one finished picture per figure. */
const STILLS = [0.135, 0.335, 0.535, 0.735, 1] as const;

/** The approved figures and one target. Each is drawn as the record a plant keeps for it, and the share that changes turns orange. */
export function FloorFigures() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bigRefs = useRef<(HTMLDivElement | null)[]>([]);
  const listRefs = useRef<(HTMLLIElement | null)[]>([]);
  const sourceRef = useRef<HTMLDivElement>(null);

  const progress = useTrack(
    trackRef,
    (p) => {
      const x = clamp(p, 0, 0.9999) * items.length;
      items.forEach((item, i) => {
        const on = sampleWindow(x - i, [i ? -0.03 : -2, i ? 0.03 : -1, i === items.length - 1 ? 8 : 0.92, i === items.length - 1 ? 9 : 0.98]);
        const big = bigRefs.current[i];
        if (big) {
          big.style.opacity = on.toFixed(3);
          big.style.transform = `translate3d(0, ${((1 - on) * (x > i ? -18 : 18)).toFixed(1)}px, 0)`;
        }
        listRefs.current[i]?.style.setProperty("--fill", clamp(x - i).toFixed(3));
        listRefs.current[i]?.style.setProperty("--on", on.toFixed(3));
        // A target never shares the screen with the line about measured plants.
        if ("target" in item) sourceRef.current?.style.setProperty("--aim", on.toFixed(3));
      });
    },
    { restSteps: STILLS },
  );

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const x = clamp(progress.current, 0, 0.9999) * items.length;
    const pens = {
      type: getComputedStyle(canvasRef.current!).fontFamily,
      hand: getComputedStyle(document.documentElement).getPropertyValue("--font-kalam") || "cursive",
    };
    const n = Math.floor(x);
    const f = x - n;
    const last = n === items.length - 1;
    ctx.globalAlpha = 1;
    ctx.save();
    // Each sheet slides over the one before it, as papers do in a folder. Nothing dissolves.
    const cover = last ? 0 : smootherstep((f - 0.9) / 0.08);
    RESULT_FIGURES[n](ctx, w, h, smootherstep((f - 0.14) / 0.46), pens);
    ctx.restore();
    if (cover > 0) {
      const edge = w * (1 - cover);
      ctx.save();
      ctx.beginPath();
      ctx.rect(edge, 0, w - edge, h);
      ctx.clip();
      ctx.clearRect(edge, 0, w - edge, h);
      RESULT_FIGURES[n + 1](ctx, w, h, 0, pens);
      ctx.restore();
      ctx.fillStyle = "#0B0E11";
      if (cover < 1) ctx.fillRect(edge, 0, 1, h);
    }
  });

  return (
    <section ref={trackRef} id="results" data-nav-theme="light" className="relative min-h-[440svh] scroll-mt-20 bg-white md:min-h-[520svh]">
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden pb-7 pt-24 md:pb-10 md:pt-28">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 sm:px-6 lg:px-10">
          <div className="relative h-[12.6rem] shrink-0 md:h-[13.5rem]" aria-hidden>
            {items.map((item, i) => (
              <div
                key={item.label}
                ref={(el) => {
                  bigRefs.current[i] = el;
                }}
                style={{ opacity: i ? 0 : 1 }}
                className="absolute inset-0 flex flex-col justify-between gap-3 md:flex-row md:items-end md:gap-12"
              >
                <p className="font-display font-medium leading-[0.86] tracking-[-0.03em] text-on-surface">
                  <span className="block text-[1.3rem] leading-none tracking-[-0.02em] md:text-[1.8rem]">Up to</span>
                  <span className={`mt-2 inline-block text-[clamp(5.6rem,14vw,12rem)] leading-[0.82] tracking-[-0.065em] text-primary md:mt-3 ${item.value.startsWith("1") ? "-ml-[0.07em]" : ""}`}>{item.value}</span>
                  <span className="mt-3 block text-[clamp(1.45rem,3.2vw,3rem)] leading-none tracking-[-0.035em] md:ml-6 md:mt-0 md:inline">{item.label}</span>
                </p>
                <div className="text-[1rem] leading-6 md:max-w-[19rem] md:text-[1.08rem] md:leading-7">
                  <p className="text-on-surface">{item.note}</p>
                  <p className="mt-1 hidden text-on-surface-variant md:block">{UNITS[i]}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="relative my-8 min-h-0 flex-1 md:my-10">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full font-sans" role="img" aria-label="Five example records: a scrap tally, a machine run strip, an output chart, a half-hour energy meter and a dispatch register. The share that a plant saves or gains turns orange." />
          </div>
          <ul className="key-numbers grid shrink-0 grid-cols-2 gap-x-5 gap-y-3 md:grid-cols-5 md:gap-x-6">
            {items.map((item, i) => (
              <li
                key={item.label}
                ref={(el) => {
                  listRefs.current[i] = el;
                }}
                style={{ ["--on" as string]: i ? 0 : 1, ["--fill" as string]: 0 }}
                className="relative border-t border-outline-variant pt-3 last:col-span-2 md:last:col-span-1 font-display font-medium tracking-[-0.018em]"
              >
                <span className="absolute -top-px left-0 h-0.5 w-full origin-left bg-primary" style={{ transform: "scaleX(var(--fill))" }} aria-hidden />
                <p className="text-[0.95rem] leading-snug text-on-surface opacity-[calc(0.62+var(--on)*0.38)] md:text-[1.05rem]">
                  Up to {item.value} {item.label}
                </p>
                {"target" in item ? <p className="mt-0.5 text-[0.86rem] font-normal text-on-surface-variant">{targetSource}</p> : null}
              </li>
            ))}
          </ul>
          <div ref={sourceRef} className="relative mt-4 shrink-0 text-[0.95rem] text-on-surface-variant">
            <p style={{ opacity: "calc(1 - var(--aim, 0))" }}>{source}</p>
            <p className="absolute inset-x-0 top-0 text-on-surface" style={{ opacity: "var(--aim, 0)" }} aria-hidden>{targetSource}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
