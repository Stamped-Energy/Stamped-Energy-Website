"use client";

import { useRef } from "react";

import { drawClock, drawSheet, SHEETS, type Rect } from "@/components/v2/home/record-sheets";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { useScenePictures } from "@/components/v2/plant/useScenePictures";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { project } from "@/lib/plant/anatomy";
import { drawLayer, drawSolid, fitView } from "@/lib/plant/scene";

/** Buildings on the bed, back to front, and where along the bed each one starts and ends. */
const BUILDINGS = [
  { layer: "m-tanks", from: 30, to: 150 },
  { layer: "m-hall", from: 28, to: 180 },
  { layer: "m-shed", from: 24, to: 142 },
  { layer: "m-stacks", from: 200, to: 256 },
  { layer: "m-tower", from: 296, to: 364 },
  { layer: "m-rack", from: 200, to: 400 },
  { layer: "m-silo", from: 176, to: 260 },
  { layer: "m-works", from: 284, to: 380 },
  { layer: "m-office", from: 410, to: 456 },
  { layer: "m-gate", from: 414, to: 446 },
] as const;

const NOTES = [
  "Charts, registers, meters, books and cards, each kept by a different team.",
  "Stamped puts them on one clock.",
  "Then it builds a model on them, one that runs the way your plant does.",
] as const;

/** The surface the rows are laid on, in floor units. */
const BED = { x: 0, y: -150, w: 470, d: 300 } as const;
const REACH = [[-14, -176, 200], [-14, 176, -24], [484, 176, -24], [484, -176, 200]] as const;
const BUILT = [[-14, -176, 40], [-14, 176, -24], [484, 176, -24], [484, -176, 0], [212, -104, 130]] as const;
/** The portal is the one layer without a glowing picture. */
const COLD = { portal: "ink" } as const;
/** Reduced motion: loose sheets, one clock, the finished model. */
const STILLS = [0, 0.42, 1] as const;

const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

/** Loose records straighten onto one clock, lie down as the ground of a model, and the plant is built on them. */
export function V2RecordsToModel() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noteRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  useScenePictures(trackRef, "printer");
  useScenePictures(trackRef, "printer", "hot", COLD);

  const enter = useTrack(trackRef, undefined, { start: "top 90%", end: "top top" });
  const progress = useTrack(
    trackRef,
    (p) => {
      const windows = [[-2, -1, 0.12, 0.18], [0.18, 0.25, 0.47, 0.53], [0.53, 0.6, 2, 3]] as const;
      noteRefs.current.forEach((el, i) => {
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
    const top = h * (wide ? 0.25 : 0.24);
    const room = h * (wide ? 0.9 : 0.88) - top;
    const bench = fitView(REACH, w * (wide ? 0.78 : 1.04), room, w * 0.5, top + room * 0.52);
    const built = fitView(BUILT, w * (wide ? 0.72 : 1.12), room * (wide ? 1.04 : 1), w * (wide ? 0.54 : 0.5), top + room * 0.5);
    const near = step(p, 0.78, 0.98);
    const view = { ...bench, scale: lerp(bench.scale, built.scale, near), cx: lerp(bench.cx, built.cx, near), cy: lerp(bench.cy, built.cy, near) };

    const lit = step(p, 0.32, 0.42);
    const down = step(p, 0.46, 0.62);
    const labels = 1 - step(p, 0.45, 0.52);
    const sweep = lerp(-6, 470, step(p, 0.62, 0.88));
    const run = step(p, 0.88, 0.97);

    if (down > 0.5) {
      const alpha = step(down, 0.72, 1);
      drawSolid(ctx, view, { x: -14, y: -176, z: -24, w: 498, d: 352, h: 15 }, { alpha });
      drawSolid(ctx, view, { x: BED.x, y: BED.y, z: -9, w: BED.w, d: BED.d, h: 9 }, { alpha, detail: false });
    }

    // The rows are flat to the screen until they lie down on the bed.
    const [o, right, front] = [project([BED.x, BED.y, 0], view), project([BED.x + BED.w, BED.y, 0], view), project([BED.x, BED.y + BED.d, 0], view)];
    const m = [(right.x - o.x) / box.w, (right.y - o.y) / box.w, (front.x - o.x) / box.h, (front.y - o.y) / box.h];
    const flat = [m[0], m[1], m[2], m[3], o.x - m[0] * box.x - m[2] * box.y, o.y - m[1] * box.x - m[3] * box.y];
    const mix = [1, 0, 0, 1, 0, 0].map((v, i) => lerp(v, flat[i], down));
    ctx.save();
    ctx.transform(mix[0], mix[1], mix[2], mix[3], mix[4], mix[5]);
    drawClock(ctx, box, SHEETS.length, { font, wide, show: step(p, 0.2, 0.32), labels, lit });
    const row = box.h / SHEETS.length;
    SHEETS.forEach((sheet, i) => {
      // One sheet after another, so the eye can follow each into its place.
      const k = step(p, 0.04 + i * 0.022, 0.2 + i * 0.022);
      const s = wide ? sheet.wide : sheet.small;
      const arrive = 1 - smootherstep(enter.current * 1.5 - i * 0.1);
      const sway = Math.sin(seconds * 0.55 + i * 1.7) * (1 - k);
      const loose: Rect = { x: s.x * w, y: s.y * h + arrive * h * (0.25 + i * 0.05) + sway * 4, w: s.w * w, h: s.h * h, r: (s.r ?? 0) * (1 + arrive * 1.4) + sway * 0.4 };
      drawSheet(ctx, sheet, loose, { x: box.x, y: box.y + i * row, w: box.w, h: row }, { k, font, wide, labels, lit, seed: i });
    });
    ctx.restore();

    if (p < 0.6) return;
    // The finished model runs: one moment of the shift travels across it, again and again.
    const now = ((seconds * 0.085 + 0.5) % 1) * (BED.w + 160) - 80;
    if (run > 0 && now > 0 && now < BED.w) {
      const [a, b] = [project([now, BED.y, 0], view), project([now, BED.y + BED.d, 0], view)];
      ctx.save();
      ctx.globalAlpha = run;
      ctx.strokeStyle = "#F75440";
      ctx.lineWidth = wide ? 2.5 : 1.75;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }
    BUILDINGS.forEach((b) => {
      const grown = clamp((sweep - b.from) / ((b.to - b.from) * 0.8 + 20));
      const at = [0, 0, (1 - smootherstep(grown)) * 34] as const;
      drawLayer(ctx, "printer", b.layer, view, { at, alpha: clamp(grown * 2.2) });
      const lamp = clamp(1 - Math.max(0, b.from - now, now - b.to) / 46);
      drawLayer(ctx, "printer", b.layer, view, { finish: "hot", alpha: run * smootherstep(lamp) * 0.85 });
    });
    const portal = step(p, 0.58, 0.63) * (1 - step(p, 0.87, 0.93));
    drawLayer(ctx, "printer", "portal", view, { at: [clamp(sweep, 8, 462), 0, (1 - portal) * 90], alpha: portal });
  });

  return (
    <section ref={trackRef} id="records" data-nav-theme="light" className="relative min-h-[400svh] scroll-mt-20 bg-white md:min-h-[480svh]">
      <div className="sticky top-0 flex h-[100svh] min-h-[620px] flex-col justify-between overflow-hidden pb-8 pt-24 md:pb-10 md:pt-28">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full font-display"
          role="img"
          aria-label="Six loose plant records straighten onto one clock. The rows then lie down and a small working model of the plant is built on top of them, building by building."
        />
        <div className="relative mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="font-display text-[clamp(1.75rem,4vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.036em] text-on-surface">
            <RevealHeading className="value-proposition">Your plant already keeps the records.</RevealHeading>
            <RevealHeading as="p">Stamped turns them into a world model.</RevealHeading>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="relative h-[3.4rem] font-display text-[1.05rem] font-medium leading-snug tracking-[-0.018em] text-on-surface md:h-[2.2rem] md:text-[1.4rem]">
            {NOTES.map((note, i) => (
              <p
                key={note}
                ref={(el) => {
                  noteRefs.current[i] = el;
                }}
                style={{ opacity: i === 0 ? 1 : 0 }}
                className="absolute inset-x-0 top-0"
              >
                {note}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
