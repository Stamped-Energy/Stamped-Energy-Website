"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { useScenePictures } from "@/components/v2/plant/useScenePictures";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { project } from "@/lib/plant/anatomy";
import { drawLayer, drawLevel, drawSolid, fitView } from "@/lib/plant/scene";
import { drawTag } from "@/lib/plant/tag";

const { verification } = v2HomeContent;

/** Four limits the plant sets, as walls across a bench. `open` is the gap in each wall. */
const GATES = [
  { label: "Temperature", x: -330, open: [-66, 52] },
  { label: "Cycle time", x: -170, open: [-34, 70] },
  { label: "Part spec", x: -10, open: [-62, 10] },
  { label: "Equipment load", x: 150, open: [-20, 16] },
] as const;
const HALF = 118;
const COLUMNS = 6;
/** How many of each column's five changes get through each limit. */
const THROUGH = [[3, 3, 3, 3, 3, 3], [2, 1, 2, 1, 2, 1], [1, 1, 0, 1, 0, 1], [0, 0, 0, 1, 0, 0]] as const;
const LEFT = THROUGH.map((row) => row.reduce<number>((a, b) => a + b, 0));
const FINAL = { x: 304, y: 0 };
const PEG = 10;

/** Thirty proposed changes: where each starts, where it crosses each wall, and the wall that stops it. */
type Peg = { x: number; ys: number[]; stop: number };
const PEGS: Peg[] = (() => {
  const pegs = Array.from({ length: 30 }, (_, i) => {
    const column = Math.floor(i / 5);
    const order = [2, 1, 3, 0, 4].indexOf(i % 5);
    const stop = THROUGH.findIndex((row) => order >= row[column]);
    return { x: -520 + column * 22, ys: [(i % 5) * 44 - 88], stop: stop < 0 ? GATES.length : stop, column };
  });
  GATES.forEach((g, n) => {
    const [a, b] = g.open;
    // Those that pass share the gap within their column.
    for (let c = 0; c < COLUMNS; c += 1) {
      const pass = pegs.filter((q) => q.column === c && q.stop > n).sort((p, q) => p.ys[n] - q.ys[n]);
      pass.forEach((q, i) => q.ys.push(lerp(a + 11, b - 11, pass.length === 1 ? 0.5 : i / (pass.length - 1))));
    }
    // Those that do not are spread along the wall on either side of it.
    const held = pegs.filter((q) => q.stop === n).sort((p, q) => p.ys[n] - q.ys[n]);
    const [left, right] = [a + HALF - 22, HALF - b - 22];
    held.forEach((q, i) => {
      const along = ((i + 0.5) / held.length) * (left + right);
      q.ys.push(along < left ? -HALF + 11 + along : b + 11 + (along - left));
    });
  });
  return pegs;
})();

const FRAME = [[-545, -140, 40], [-545, 140, -48], [474, 140, -48], [474, -140, 10], [374, 0, 190]] as const;
const FINISH_FOR = { stamp: "ink" } as const;

export function V2VerificationBand() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useScenePictures(trackRef, "gates", "dark", FINISH_FOR);

  const progress = useTrack(trackRef, (p) => {
    if (!endRef.current) return;
    const v = smootherstep((p - 0.82) / 0.12);
    endRef.current.style.opacity = v.toFixed(3);
    endRef.current.style.transform = `translate3d(0, ${((1 - v) * 16).toFixed(1)}px, 0)`;
  });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const p = progress.current;
    const wide = w >= 640;
    const gone = smootherstep(p / 0.8) * 760;
    let v = fitView(FRAME, w * (wide ? 1 : 2.1), h * (wide ? 1 : 0.92), w / 2, h / 2);
    if (!wide) {
      // On phones the camera walks along the bench with the changes that are left.
      const here = project([clamp(gone - 420, -400, 340), 0, 20], v);
      v = { ...v, cx: v.cx + w * 0.5 - here.x, cy: v.cy + h * 0.52 - here.y };
    }
    drawLayer(ctx, "gates", "bench", v, { finish: "dark" });

    // The stamp comes down on the change that is left, then lifts to show the mark.
    const press = smootherstep((p - 0.8) / 0.08);
    const lift = smootherstep((p - 0.9) / 0.08);
    drawLevel(ctx, v, { x: 352, y: -14, w: 60, d: 60, z: 6 }, { alpha: lift, fill: 0.9 });

    const pegs = PEGS.map((q) => {
      const to = q.stop === GATES.length ? FINAL.x : GATES[q.stop].x - 9 - PEG - 2;
      const x = Math.min(to, q.x + gone);
      const xs = [q.x, ...q.ys.slice(1).map((_, n) => (n === q.stop ? to : GATES[n].x))];
      const ys = [...q.ys];
      if (q.stop === GATES.length) {
        xs.push(FINAL.x);
        ys.push(FINAL.y);
      }
      let n = 0;
      while (n < xs.length - 2 && x > xs[n + 1]) n += 1;
      const y = lerp(ys[n], ys[n + 1], smootherstep((x - xs[n]) / (xs[n + 1] - xs[n])));
      return { x, y, held: q.stop < GATES.length && x >= to - 0.01, chosen: q.stop === GATES.length };
    }).sort((a, b) => a.x + a.y - b.x - b.y);
    const last = smootherstep((gone - 590) / 60);
    const peg = (q: (typeof pegs)[number]) =>
      drawSolid(ctx, v, { x: q.x, y: q.y - PEG / 2, w: PEG, d: PEG, h: 30 }, { tone: q.held ? "steel" : "ink", heat: q.chosen ? last : 0 });

    let from = -Infinity;
    GATES.forEach((g, n) => {
      const [near, past] = [g.x - 9 - PEG, g.x + 9];
      pegs.filter((q) => q.x >= from && q.x < near).forEach(peg);
      drawLayer(ctx, "gates", `back-${n}`, v, { at: [g.x, 0, 0], finish: "dark" });
      pegs.filter((q) => q.x >= near && q.x < past).forEach(peg);
      drawLayer(ctx, "gates", `front-${n}`, v, { at: [g.x, 0, 0], finish: "dark" });
      from = past;
    });
    pegs.filter((q) => q.x >= from).forEach(peg);
    drawLayer(ctx, "gates", "stamp", v, { at: [382, 16, 6 + (1 - press) * 74 + lift * 58] });

    const font = getComputedStyle(canvasRef.current!).fontFamily;
    GATES.forEach((g, n) => {
      const crossed = smootherstep((gone - (g.x + 470)) / 90);
      const count = LEFT[n] === 1 ? "1 passes" : `${LEFT[n]} pass`;
      drawTag(ctx, project([g.x, -HALF + 8, 27], v), crossed > 0.5 ? `${g.label}: ${count}` : g.label, { font, size: wide ? 15 : 12, stem: wide ? 34 : 22, show: 1, tone: "white" });
    });
  });

  return (
    <div ref={trackRef} id="verification" data-nav-theme="dark" className="relative min-h-[250svh] scroll-mt-20 motion-reduce:min-h-0 bg-secondary text-white md:min-h-[280svh]">
      <div className="sticky top-0 flex h-[100svh] min-h-[640px] flex-col overflow-hidden pb-8 pt-24 md:pb-12 md:pt-28">
        <div className="mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col px-5 sm:px-6 lg:px-10">
          <RevealHeading bySentence className="max-w-[24ch] text-balance font-display text-[clamp(2.1rem,4.6vw,4.1rem)] font-medium leading-[1.02] tracking-[-0.038em]">
            {verification.title}
          </RevealHeading>
          <div className="relative mt-10 min-h-0 flex-1">
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full font-display"
              role="img"
              aria-label="Example. Thirty proposed changes meet four plant limits. One gets through them all, and your team stamps it approved."
            />
          </div>
          <div ref={endRef} style={{ opacity: 0 }} className="key-numbers mt-7 flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-10">
            <p className="font-display text-[1.35rem] font-medium tracking-[-0.022em] md:text-[1.8rem]">Your team approves what is left.</p>
            <p className="max-w-[46ch] text-[0.98rem] leading-7 text-white/72">{verification.body} <span className="text-white/60">Example drawing.</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
