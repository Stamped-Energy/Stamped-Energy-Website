"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { useScenePictures } from "@/components/v2/plant/useScenePictures";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import type { AnatomyView } from "@/lib/plant/anatomy";
import { project } from "@/lib/plant/anatomy";
import { drawLayer, fitView } from "@/lib/plant/scene";
import { drawTag } from "@/lib/plant/tag";

/** Six records on the rollers, first in line on the right. */
const RECORDS = [
  { layer: "rec-chart", name: "Heater chart" },
  { layer: "rec-register", name: "Stop register" },
  { layer: "rec-meter", name: "Energy meter" },
  { layer: "rec-handover", name: "Handover book" },
  { layer: "rec-lab", name: "Lab sheet" },
  { layer: "rec-cards", name: "Load cards" },
] as const;
const FIRST = -478;
const GAP = 68;
/** A record this far along is inside the reader. */
const SLOT = -72;

/** Buildings on the bed, back to front, and where along the bed each one starts. */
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
  "Stamped reads them together.",
  "Out comes a model that runs the way your plant does.",
] as const;

const ALL = [[-520, -70, 0], [-520, 70, -40], [-520, -70, 40], [484, -176, 200], [484, 176, -40], [0, 176, -40], [0, -176, 200]] as const;
const TRAY = [[-530, -80, 60], [-530, 80, -40], [90, 100, -40], [90, -100, 90]] as const;
const BED = [[-60, -176, 120], [-60, 176, -30], [490, 176, -40], [490, -176, 190], [0, -176, 200]] as const;

const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const between = (a: AnatomyView, b: AnatomyView, t: number): AnatomyView => ({ scale: lerp(a.scale, b.scale, t), cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), focus: [0, 0, 0] });

export function V2RecordsPrinter() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noteRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  useScenePictures(trackRef, "printer");

  const progress = useTrack(trackRef, (p) => {
    const windows = [[-2, -1, 0.2, 0.27], [0.27, 0.34, 0.62, 0.69], [0.69, 0.76, 2, 3]] as const;
    noteRefs.current.forEach((el, i) => {
      if (el) el.style.opacity = sampleWindow(p, windows[i]).toFixed(3);
    });
  });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const p = progress.current;
    const wide = w >= 900;
    const whole = fitView(ALL, w * (wide ? 0.9 : 1.7), h * 0.96, w * 0.5, h * 0.5);
    const tray = fitView(TRAY, w * (wide ? 0.82 : 1.2), h * 0.9, w * 0.5, h * 0.52);
    const bed = fitView(BED, w * (wide ? 0.74 : 1.02), h * (wide ? 1.02 : 0.9), w * 0.5, h * 0.52);
    const v = between(between(tray, whole, step(p, 0.12, 0.34)), bed, step(p, 0.58, 0.9));
    const px = v;

    const travel = lerp(0, 440, clamp((p - 0.14) / 0.5));
    const sweep = lerp(14, 462, step(p, 0.24, 0.92));

    drawLayer(ctx, "printer", "bench", px);
    // Last in line first: the ones nearer the reader sit in front.
    RECORDS.forEach((r, i) => {
      const x = FIRST + i * GAP + travel;
      if (x > SLOT) return;
      drawLayer(ctx, "printer", r.layer, px, { at: [x, 0, 0] });
    });
    drawLayer(ctx, "printer", "reader", px);
    BUILDINGS.forEach((b) => {
      const rise = clamp((sweep - b.from) / (b.to - b.from + 26));
      drawLayer(ctx, "printer", b.layer, px, { at: [0, 0, (1 - smootherstep(rise)) * 46], alpha: clamp(rise * 2.2) });
    });
    drawLayer(ctx, "printer", "portal", px, { at: [sweep, 0, 0] });

    const font = getComputedStyle(canvasRef.current!).fontFamily;
    RECORDS.forEach((r, i) => {
      const show = step(p, -0.06 + i * 0.012, 0.012 + i * 0.012) * (1 - step(p, 0.14, 0.2));
      const x = FIRST + i * GAP + travel;
      drawTag(ctx, project([x, -14, 10], px), r.name, { font, size: wide ? 15 : 11, stem: wide ? 46 : 24, show, tone: "dark" });
    });
  });

  return (
    <section
      ref={trackRef}
      id="records"
      data-nav-theme="light"
      className="relative min-h-[320svh] scroll-mt-20 bg-white motion-reduce:min-h-0 md:min-h-[380svh]"
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[620px] flex-col overflow-hidden pb-8 pt-24 md:pb-10 md:pt-28">
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="font-display text-[clamp(1.75rem,4vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.036em] text-on-surface">
            <RevealHeading className="value-proposition">Your plant already keeps the records.</RevealHeading>
            <RevealHeading as="p">Stamped turns them into a world model.</RevealHeading>
          </div>
        </div>
        <div className="relative min-h-0 flex-1">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full font-display"
            role="img"
            aria-label="Six plant records roll into a reader. On the other side a printer builds a small working model of the plant, building by building."
          />
        </div>
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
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
