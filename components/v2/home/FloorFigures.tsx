"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { v2HomeContent } from "@/lib/content";
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { drawSolid, fitView } from "@/lib/plant/scene";

const { items, source } = v2HomeContent.figures;

/** A bar cut into twenty slabs, so one slab is five per cent. */
const SLABS = 20;
const STEP = 25;
const START = (-SLABS * STEP) / 2;

/** The share that goes is lifted off the bar. The share that is gained is set down on the end. */
function Bar({ percent, gain }: { percent: number; gain: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useTrack(ref, undefined, { start: "top 88%", end: "top 38%" });
  const moved = Math.round(percent / 5);
  const total = SLABS + (gain ? moved : 0);
  const right = START + total * STEP;

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const v = fitView([[START, -32, 40], [START, 32, 0], [right, 32, 0], [right, -32, 104]], w - 4, h - 4, w / 2, h / 2);
    for (let i = 0; i < total; i += 1) {
      const n = i - (total - moved);
      const on = n < 0 ? 0 : smootherstep((clamp(progress.current) * 1.5 - n * (0.5 / moved)) / 1);
      const lift = gain ? (1 - on) * 60 : on * 60;
      drawSolid(ctx, v, { x: START + i * STEP, y: -32, z: lift, w: STEP - 4, d: 64, h: 36 }, { tone: "steel", heat: n < 0 ? 0 : 1, alpha: gain && n >= 0 ? clamp(on * 3) : 1 });
    }
  });

  return (
    <div ref={ref} className="relative h-[11rem] w-full md:h-[13rem]" aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/** The approved figures, each with the share it stands for. */
export function FloorFigures() {
  return (
    <div className="mt-20 md:mt-28">
      <ul className="key-numbers">
        {items.map((item) => (
          <li
            key={item.label}
            className="grid items-center gap-x-16 gap-y-4 border-t border-outline-variant py-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:py-6"
          >
            <div>
              <p className="font-display font-medium tracking-[-0.03em] text-on-surface">
                <span className="text-[1.15rem] tracking-[-0.02em] md:text-[1.4rem]">Up to </span>
                <span className="text-[clamp(4rem,8.6vw,8rem)] leading-[0.92] tracking-[-0.06em] text-primary">{item.value}</span>
                <span className="ml-3 text-[1.35rem] md:text-[1.9rem]">{item.label}</span>
              </p>
              <p className="mt-2 max-w-[44ch] text-[1.02rem] leading-7 text-on-surface-variant">{item.note}</p>
            </div>
            <Bar percent={parseInt(item.value, 10)} gain={item.label.includes("better")} />
          </li>
        ))}
      </ul>
      <p className="border-t border-outline-variant pt-5 text-[0.98rem] text-on-surface-variant">{source}</p>
    </div>
  );
}
