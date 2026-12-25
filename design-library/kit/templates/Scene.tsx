"use client";

/** Starter scroll scene. Copy to components/v2/<page>/<Name>Scene.tsx. One headline, one picture, one line of text. */
import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { useTrack } from "@/lib/motion/useTrack";

import { drawRecorder } from "./drawing";

export function RecorderScene() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // `restSteps` lists the finished stills shown when a visitor prefers reduced motion.
  const progress = useTrack(trackRef, undefined, { restSteps: [1] });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    drawRecorder(ctx, w, h, progress.current, getComputedStyle(ctx.canvas).fontFamily);
  });

  return (
    // The section is tall and the stage inside it is sticky. Nothing above the stage may hide its overflow.
    <section ref={trackRef} id="recorder" data-nav-theme="light" className="relative min-h-[260svh] scroll-mt-20 bg-white md:min-h-[300svh]">
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden pb-6 pt-24 md:pb-10 md:pt-28">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-[19ch] text-balance font-display text-[clamp(1.75rem,4vw,3.6rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface">
            Caught before it is scrap.
          </RevealHeading>
          <div className="relative my-6 min-h-0 flex-1 md:my-9">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full font-display" role="img" aria-label="A chart recorder. The trace passes its limit, the heater is eased back, and it returns." />
          </div>
          <p className="shrink-0 text-[0.86rem] text-on-surface-variant">Example data.</p>
        </div>
      </div>
    </section>
  );
}
