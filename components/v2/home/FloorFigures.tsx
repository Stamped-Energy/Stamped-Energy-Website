"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { v2HomeContent } from "@/lib/content";
import { smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

const { items, source } = v2HomeContent.figures;

/** A hundred strokes, one for each per cent. The share a plant saves drops away; the share it gains grows on the end. */
function Strokes({ percent, gain }: { percent: number; gain: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useTrack(ref, undefined, { start: "top 92%", end: "top 48%" });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const total = gain ? 100 + percent : 100;
    // Every row uses the same spacing, so the rows can be compared.
    const pitch = w / 115;
    for (let i = 0; i < total; i += 1) {
      const n = i - (total - percent);
      const on = n < 0 ? 0 : smootherstep((progress.current * 1.7 - (gain ? n / percent : 1 - n / percent) * 0.7) / 1);
      const tall = n < 0 ? 1 : gain ? on : 1 - on * 0.78;
      ctx.fillStyle = n < 0 || (!gain && on < 0.35) ? "#0B0E11" : "#F75440";
      ctx.fillRect(i * pitch, h * (1 - tall), Math.max(1.4, pitch * 0.42), h * tall);
    }
  });

  return (
    <div ref={ref} className="relative h-14 w-full md:h-[5.5rem]" aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/** The approved figures, each drawn as its share of a hundred. */
export function FloorFigures() {
  return (
    <div className="mt-20 md:mt-32">
      <ul className="key-numbers">
        {items.map((item) => (
          <li
            key={item.label}
            className="grid items-end gap-x-16 gap-y-7 border-t border-outline-variant py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:py-10"
          >
            <div>
              <p className="font-display font-medium tracking-[-0.03em] text-on-surface">
                <span className="text-[1.15rem] tracking-[-0.02em] md:text-[1.4rem]">Up to </span>
                <span className="text-[clamp(4rem,8.2vw,7.6rem)] leading-[0.86] tracking-[-0.06em] text-primary">{item.value}</span>
                <span className="ml-3 text-[1.35rem] md:text-[1.8rem]">{item.label}</span>
              </p>
              <p className="mt-3 max-w-[44ch] text-[1.02rem] leading-7 text-on-surface-variant">{item.note}</p>
            </div>
            <Strokes percent={parseInt(item.value, 10)} gain={item.label.includes("better")} />
          </li>
        ))}
      </ul>
      <p className="border-t border-outline-variant pt-5 text-[0.98rem] text-on-surface-variant">{source}</p>
    </div>
  );
}
