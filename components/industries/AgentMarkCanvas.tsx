"use client";

import { useEffect, useRef } from "react";

import { drawAgentMarks } from "@/components/v2/agents/agent-marks";

type AgentMarkCanvasProps = {
  agentIndex: 0 | 1 | 2 | 3;
  className?: string;
};

/** Small counted-mark motif per agent cell. */
export function AgentMarkCanvas({ agentIndex, className = "h-24 w-full" }: AgentMarkCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    drawAgentMarks(ctx, rect.width, rect.height, agentIndex, () => 1, getComputedStyle(canvas).fontFamily);
  }, [agentIndex]);

  return <canvas ref={ref} className={className} role="img" aria-hidden />;
}