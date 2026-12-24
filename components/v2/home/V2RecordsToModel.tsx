"use client";

import { useEffect, useRef } from "react";

import { cardOf, drawClock, drawSheet, SHEETS, type Rect } from "@/components/v2/home/record-sheets";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { centreOf, drawAnatomyPlant, fitScale, FORGE, project, type AnatomyView, type Finish } from "@/lib/plant/anatomy";
import { drawAssembly, preloadAssembly } from "@/lib/plant/assembly";

const FINISHES: readonly Finish[] = ["ink", "hot"];
/** Reduced motion: separate cards, one clock, the finished plant. */
const STILLS = [0, 0.36, 1] as const;
/** When the first machine starts, the gap to the next, and how long each one takes. */
const BUILD = { from: 0.52, gap: 0.052, long: 0.125 } as const;

const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

/** Six record cards open out onto one clock and lie down. Their marks clear, and the plant is put together on that ground. */
export function V2RecordsToModel() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const partRefs = useRef<(HTMLDivElement | null)[]>([]);
  usePlantSprites(trackRef, FORGE, FINISHES);
  useEffect(() => {
    if (!trackRef.current) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preloadAssembly(FORGE);
      io.disconnect();
    }, { rootMargin: "120% 0px" });
    io.observe(trackRef.current);
    return () => io.disconnect();
  }, []);

  const enter = useTrack(trackRef, undefined, { start: "top 90%", end: "top top" });
  const progress = useTrack(
    trackRef,
    (p) => {
      const windows = [[-2, -1, 0.4, 0.46], [-2, -1, 0.12, 0.18], [0.2, 0.26, 0.4, 0.46], [0.48, 0.55, 2, 3]] as const;
      partRefs.current.forEach((el, i) => {
        if (el) el.style.opacity = sampleWindow(p, windows[i]).toFixed(3);
      });
    },
    { restSteps: STILLS },
  );

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const p = progress.current;
    const wide = w >= 900;
    const font = getComputedStyle(canvasRef.current!).fontFamily;
    const gutter = wide ? Math.max(40, (w - 1400) / 2 + 40) : 20;
    const box: Rect = { x: gutter, y: h * (wide ? 0.36 : 0.31), w: w - gutter * 2, h: h * (wide ? 0.49 : 0.53) };

    // The camera stays with the machine being built, then draws back until the plant fills the screen.
    const near = step(p, 0.47, 0.56) * (1 - step(p, 0.86, 0.97));
    const turn = clamp((p - BUILD.from - BUILD.long * 0.55) / BUILD.gap + 0.5, 0, FORGE.machines.length - 1);
    const on = Math.min(FORGE.machines.length - 2, Math.floor(turn));
    const [here, next, go] = [FORGE.machines[on], FORGE.machines[on + 1], smootherstep(turn - on)];
    const [mx, my] = centreOf(FORGE);
    const full = wide ? fitScale(FORGE, w * 1.02, h * 0.95, 300) : fitScale(FORGE, w * 1.95, h * 0.85);
    const drift = Math.sin(seconds * 0.25) * 10 * step(p, 0.9, 1);
    const view: AnatomyView = {
      scale: full * lerp(1, wide ? 1.7 : 1.3, near),
      cx: w * lerp(wide ? 0.515 : 0.5, wide ? 0.62 : 0.5, near),
      cy: h * lerp(wide ? 0.575 : 0.45, wide ? 0.66 : 0.54, near),
      focus: [lerp(mx, lerp(here.x, next.x, go), near) + drift, lerp(my, lerp(here.y, next.y, go), near) - drift, 0],
    };

    const lit = step(p, 0.3, 0.36);
    const down = step(p, 0.38, 0.53);
    const labels = 1 - step(p, 0.37, 0.42);
    const marks = 1 - step(down, 0.3, 0.9);
    const run = step(p, 0.94, 0.99);

    if (down > 0.25) drawAnatomyPlant(ctx, FORGE, view, { finish: "ink", build: () => 0, floor: step(down, 0.28, 0.85), flow: seconds * 0.012, parts: run });

    if (marks > 0.004) {
      // The rows face the screen until they lie down as the ground.
      const [x0, y0, x1, y1] = FORGE.floor;
      const [o, right, front] = [project([x0, y0, 0], view), project([x1, y0, 0], view), project([x0, y1, 0], view)];
      const m = [(right.x - o.x) / box.w, (right.y - o.y) / box.w, (front.x - o.x) / box.h, (front.y - o.y) / box.h];
      const flat = [m[0], m[1], m[2], m[3], o.x - m[0] * box.x - m[2] * box.y, o.y - m[1] * box.x - m[3] * box.y];
      const mix = [1, 0, 0, 1, 0, 0].map((v, i) => lerp(v, flat[i], down));
      ctx.save();
      ctx.transform(mix[0], mix[1], mix[2], mix[3], mix[4], mix[5]);
      ctx.globalAlpha = marks;
      drawClock(ctx, box, SHEETS.length, { font, wide, show: step(p, 0.2, 0.3), labels, lit });
      const row = box.h / SHEETS.length;
      const closed = step(p, 0.05, 0.14);
      SHEETS.forEach((sheet, i) => {
        // One card after another opens out, so the eye can follow each onto the clock.
        const open = step(p, 0.14 + i * 0.015, 0.23 + i * 0.015);
        const card = cardOf(sheet, box, wide);
        // Cards come up from below, straight, one after another.
        card.y += (1 - smootherstep(enter.current * 1.5 - i * 0.1)) * h * 0.4;
        drawSheet(ctx, sheet, card, { x: box.x, y: box.y + i * row, w: box.w, h: row }, { flat: closed, open, font, wide, labels, lit });
      });
      ctx.restore();
    }

    if (p < BUILD.from) return;
    // The finished plant runs: heat moves down the line, one machine to the next.
    const beat = (seconds * 0.32) % (FORGE.machines.length + 2);
    drawAssembly(ctx, FORGE, view, {
      build: (i) => (p - BUILD.from - i * BUILD.gap) / BUILD.long,
      hot: (i) => run * 0.9 * smootherstep(1 - Math.abs(beat - i - 0.8) / 0.95),
    });
  });

  const part = (i: number) => (el: HTMLDivElement | null) => {
    partRefs.current[i] = el;
  };
  const big = "font-display text-[clamp(1.95rem,4.3vw,3.9rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface";
  const small = "absolute bottom-0 left-0 font-display text-[1.05rem] font-medium leading-snug tracking-[-0.018em] text-on-surface md:text-[1.4rem]";

  return (
    <section ref={trackRef} id="records" data-nav-theme="light" className="relative min-h-[540svh] scroll-mt-20 bg-white md:min-h-[680svh]">
      <div className="sticky top-0 h-[100svh] min-h-[620px] overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full font-display"
          role="img"
          aria-label="Six plant record cards open out onto one clock. The rows lie down and clear into a factory floor, and a forge line of seven machines is put together on it, part by part."
        />
        <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-between px-5 pb-8 pt-24 sm:px-6 md:pb-12 md:pt-28 lg:px-10">
          <div ref={part(0)}>
            <RevealHeading className={`value-proposition max-w-[18ch] ${big}`}>Your plant already keeps the records.</RevealHeading>
          </div>
          <div className="relative">
            <div ref={part(1)} className={small}>
              Charts, registers, meters, books and cards, each kept by a different team.
            </div>
            <div ref={part(2)} style={{ opacity: 0 }} className={small}>
              Stamped puts them on one clock.
            </div>
            <div ref={part(3)} style={{ opacity: 0 }}>
              <h2 className={`max-w-[13ch] text-balance ${big}`}>Stamped turns them into a world model.</h2>
              <p className="mt-3 max-w-[42ch] text-[1.02rem] leading-7 text-on-surface-variant md:mt-5 md:text-[1.12rem]">It runs the way your plant does, machine by machine.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
