"use client";

import Image from "next/image";
import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { v2HomeContent } from "@/lib/content";
import { clamp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { drawMachine, FORGE, sizeOf, type Finish } from "@/lib/plant/anatomy";

const { items, source } = v2HomeContent.figures;
const FINISHES: readonly Finish[] = ["ink", "hot"];
/** Reduced motion: one finished picture per figure. */
const STILLS = [0.13, 0.38, 0.63, 0.88] as const;

/** The approved figures, each beside the machine where that loss shows up. */
export function FloorFigures() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  usePlantSprites(trackRef, FORGE, FINISHES);

  const progress = useTrack(
    trackRef,
    (p) => {
      rowRefs.current.forEach((el, i) => {
        if (!el) return;
        const x = p * items.length - i;
        el.style.setProperty("--on", sampleWindow(x, [i ? -0.12 : -2, i ? 0.12 : -1, i === 3 ? 2 : 0.88, i === 3 ? 3 : 1.12]).toFixed(3));
      });
    },
    { restSteps: STILLS },
  );

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const x = clamp(progress.current, 0, 0.9999) * items.length;
    items.forEach((item, i) => {
      const local = x - i;
      const seen = sampleWindow(local, [i ? -0.14 : -2, i ? 0.06 : -1, i === 3 ? 2 : 0.94, i === 3 ? 3 : 1.14]);
      if (seen <= 0) return;
      const size = sizeOf(item.machine);
      const scale = Math.min(w / size.w, h / size.h);
      drawMachine(ctx, "home", item.machine, {
        finish: "ink",
        cx: w / 2,
        cy: h / 2,
        scale,
        alpha: local > 0.5 ? seen : 1,
        build: i === 0 ? 1 : smootherstep((local + 0.12) / 0.4),
        hot: sampleWindow(local, [0.12, 0.34, 0.5, 0.8]) * 0.9,
      });
    });
  });

  return (
    <div ref={trackRef} className="relative mt-20 md:mt-28 lg:min-h-[320svh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:min-h-[640px] lg:items-center">
        <div className="grid w-full gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <ul className="key-numbers lg:pt-16">
            {items.map((item, i) => (
              <li
                key={item.label}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                style={{ ["--on" as string]: i === 0 ? 1 : 0 }}
                className="relative border-t border-outline-variant py-7 last:border-b lg:py-[clamp(0.9rem,2.1svh,1.5rem)]"
              >
                <span
                  className="absolute -top-px left-0 hidden h-px w-full origin-left bg-primary lg:block"
                  style={{ transform: "scaleX(var(--on))" }}
                  aria-hidden
                />
                <div className="lg:opacity-[calc(0.34+var(--on)*0.66)]">
                  <p className="font-display font-medium tracking-[-0.03em] text-on-surface">
                    <span className="text-[1.15rem] tracking-[-0.02em] md:text-[1.4rem]">Up to </span>
                    <span className="text-[clamp(3.6rem,7.2vw,6.6rem)] leading-[0.92] tracking-[-0.06em] text-primary">{item.value}</span>
                    <span className="ml-3 text-[1.35rem] md:text-[1.8rem]">{item.label}</span>
                  </p>
                </div>
                <div className="overflow-hidden lg:max-h-[calc(var(--on)*4rem)] lg:opacity-[var(--on)]">
                  <p className="max-w-[44ch] pt-2 text-[1.02rem] leading-7 text-on-surface-variant">{item.note}</p>
                </div>
                <Image
                  src={`/brand/v2/plant/home/${item.machine}-ink.webp`}
                  alt=""
                  width={sizeOf(item.machine).w}
                  height={sizeOf(item.machine).h}
                  className="mx-auto mt-5 h-[16rem] w-auto object-contain lg:hidden"
                />
              </li>
            ))}
            <li className="pt-5 text-[0.98rem] text-on-surface-variant">{source}</li>
          </ul>
          <div className="relative hidden h-[72svh] lg:block">
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label="The machine behind each figure: an inspection station, a forging press, an induction heater and a furnace"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
