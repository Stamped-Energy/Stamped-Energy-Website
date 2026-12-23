"use client";

import { useRef } from "react";

import { drawAgentMarks } from "@/components/v2/agents/agent-marks";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { clamp } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

/** One agent's drawing. It plays its story as the row crosses the screen. */
export function AgentPlate({ stage, label }: { stage: 0 | 1 | 2 | 3; label: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useTrack(wrapRef, undefined, { start: "top 78%", end: "center 60%" });

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    drawAgentMarks(ctx, w, h, stage, clamp(progress.current), seconds);
  });

  return (
    <div ref={wrapRef} className="aspect-[600/440] w-full">
      <canvas ref={canvasRef} className="h-full w-full" role="img" aria-label={label} />
    </div>
  );
}
