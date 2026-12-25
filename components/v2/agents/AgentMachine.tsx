"use client";

import { useMemo, useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { useAssemblyPictures, useOpeningClock, usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import type { agentRows } from "@/lib/content/agent-rows";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { wander } from "@/components/v2/home/decisions/brush";
import { drawMachine, sizeOf, WORKSHOP, type Finish, type MachineId } from "@/lib/plant/anatomy";

type AgentId = (typeof agentRows)[number]["id"];
const FINISHES: readonly Finish[] = ["ink", "hot"];
/** The canvas reaches this much past its box, so a shadow is never cut off. */
const BLEED = { x: 1.05, y: 1.16 } as const;
const INK = "#0B0E11";
const HOT = "#F75440";
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

/** On a phone the machine comes up from below its text, so it starts as soon as it is in view. */
const startsAt = () => (window.innerWidth < 1024 ? "top 82%" : "top 48%");

type Card = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, s: number) => void;

/** What the agent reads from the lit sensor. Each drawing fills a card of w by h. Example data. */
const AGENTS: Record<AgentId, { machine: MachineId; title: string; done: string; card: Card }> = {
  process: {
    machine: "injection-moulding",
    title: "Barrel temperature",
    done: "Settled inside the agreed band",
    card: (ctx, w, h, p) => {
      ctx.fillStyle = "rgba(247,84,64,0.12)";
      ctx.fillRect(0, h * 0.36, w, h * 0.28);
      ctx.beginPath();
      const to = step(p, 0.1, 0.8);
      for (let i = 0; i <= 160 * to; i += 1) {
        const t = i / 160;
        // It hunts until the new setting goes in, then holds.
        const calm = smootherstep((t - 0.38) / 0.16);
        const y = h * (0.5 + wander(t * 13, 21) * lerp(0.62, 0.1, calm) - 0.12 * (1 - calm));
        if (i) ctx.lineTo(t * w, y);
        else ctx.moveTo(0, y);
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    },
  },
  quality: {
    machine: "cnc-lathe",
    title: "Lots this shift",
    done: "Lot 3307 held before hardening",
    card: (ctx, w, h, p) => {
      const found = step(p, 0.35, 0.55);
      const aside = step(p, 0.6, 0.8);
      const n = 6;
      const gap = 6;
      const bw = (w - gap * (n - 1)) / n;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < n; i += 1) {
        const bad = i === 3;
        const x = i * (bw + gap);
        const y = h * 0.34 + (bad ? aside * h * 0.32 : 0);
        ctx.globalAlpha = step(p, i * 0.04, 0.12 + i * 0.04);
        ctx.fillStyle = bad && found > 0.5 ? HOT : "#E9ECEF";
        ctx.beginPath();
        ctx.rect(x, y, bw, h * 0.36);
        ctx.fill();
        ctx.fillStyle = bad && found > 0.5 ? "#FFFFFF" : INK;
        ctx.fillText(String(3304 + i), x + bw / 2, y + h * 0.18);
      }
      ctx.globalAlpha = 1;
    },
  },
  planning: {
    machine: "conveyor",
    title: "Order of work",
    done: "Friday's order moved ahead",
    card: (ctx, w, h, p) => {
      const jobs = [
        { name: "Heavy", w: 0.4, from: 0, to: 0.56, hot: false },
        { name: "Friday", w: 0.28, from: 0.42, to: 0, hot: true },
        { name: "Light", w: 0.24, from: 0.72, to: 0.3, hot: false },
      ];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      jobs.forEach((j, i) => {
        const k = step(p, 0.3 + i * 0.05, 0.75 + i * 0.05);
        const x = lerp(j.from, j.to, k) * w;
        const y = h * 0.32 + Math.sin(k * Math.PI) * h * (j.hot ? -0.26 : 0.26);
        ctx.fillStyle = j.hot ? HOT : i === 0 ? INK : "#D5DAE0";
        ctx.beginPath();
        ctx.rect(x, y, j.w * w, h * 0.4);
        ctx.fill();
        ctx.fillStyle = i === 2 ? INK : "#FFFFFF";
        ctx.fillText(j.name, x + (j.w * w) / 2, y + h * 0.2);
      });
    },
  },
  maintenance: {
    machine: "air-compressor",
    title: "Loaded time, by day",
    done: "Longer every day, same demand",
    card: (ctx, w, h, p) => {
      const days = ["M", "T", "W", "T", "F", "S"];
      const bw = w / days.length;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      days.forEach((d, i) => {
        const up = step(p, 0.08 + i * 0.09, 0.26 + i * 0.09);
        const tall = (0.26 + (i / 5) ** 1.5 * 0.5) * h * up;
        ctx.fillStyle = i >= 3 ? HOT : INK;
        ctx.beginPath();
        ctx.rect(i * bw + bw * 0.22, h * 0.8 - tall, bw * 0.56, tall);
        ctx.fill();
        ctx.fillStyle = "#475569";
        ctx.fillText(d, i * bw + bw / 2, h);
      });
    },
  },
};

/** One machine from the line, the part its agent reads, and what the agent sees there. */
export function AgentMachine({ agent, label }: { agent: AgentId; label: string }) {
  const roomRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  usePlantSprites(wrapRef, WORKSHOP, FINISHES);
  useAssemblyPictures(wrapRef, WORKSHOP.folder, useMemo(() => [AGENTS[agent].machine], [agent]));
  // The scroll puts the machine together while it holds still, and never so fast that it cannot be followed.
  // Scrolling back never takes it apart.
  const progress = useTrack(roomRef, undefined, { start: startsAt, end: "bottom 92%", keep: true, pace: 3 });

  // After a jump straight to an agent its parts may still be on their way, so the building waits for them.
  const parts = useOpeningClock(WORKSHOP.folder, useMemo(() => [AGENTS[agent].machine], [agent]));

  usePlantCanvas(canvasRef, (ctx, across, down, seconds) => {
    const [w, h] = [across / BLEED.x, down / BLEED.y];
    const { machine, title, done, card } = AGENTS[agent];
    const at = clamp(progress.current);
    const p = at >= 0.4 || parts(seconds) > 0 ? at : 0;
    const font = getComputedStyle(canvasRef.current!).fontFamily;
    const small = w < 480;
    const size = sizeOf(machine);
    const cw = small ? 208 : 288;
    const ch = small ? 118 : 156;
    // Room on the right and below for the shadow.
    const [right, below] = [w * 0.09, h * 0.03];
    const scale = Math.min((w - right) / size.w, (h - below - ch * 0.82) / size.h);
    const lit = drawMachine(ctx, "agents", machine, {
      finish: "ink",
      cx: (w - right) / 2,
      cy: h - below - (size.h * scale) / 2,
      scale,
      build: p / 0.4,
      // Close enough that no part starts outside the picture.
      apart: 0.4,
      hot: step(p, 0.36, 0.46) * (1 - step(p, 0.52, 0.7)) * 0.7,
    });

    const show = step(p, 0.38, 0.5);
    if (show <= 0) return;
    // The card keeps to the side with room and points at the sensor.
    const x = clamp(lit.x < w / 2 ? w - cw - 2 : 2, 2, w - cw - 2);
    const y = 2 + (1 - show) * 14;
    ctx.globalAlpha = show;
    ctx.strokeStyle = HOT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const bx = clamp(lit.x, x + 18, x + cw - 18);
    const straight = Math.abs(bx - lit.x) < 1;
    if (straight || lit.y > y + ch + 24) {
      ctx.moveTo(lit.x, lit.y);
      ctx.lineTo(lit.x, straight ? y + ch : lerp(y + ch, lit.y, 0.45));
      if (!straight) {
        ctx.lineTo(bx, lerp(y + ch, lit.y, 0.45));
        ctx.lineTo(bx, y + ch);
      }
    } else {
      ctx.moveTo(lit.x, lit.y);
      ctx.lineTo(lit.x, y + ch * 0.4);
      ctx.lineTo(lit.x < x ? x : x + cw, y + ch * 0.4);
    }
    ctx.stroke();
    ctx.fillStyle = HOT;
    ctx.beginPath();
    ctx.arc(lit.x, lit.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "rgba(11,14,17,0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, 3);
    ctx.fill();
    ctx.stroke();
    const pad = small ? 13 : 18;
    ctx.fillStyle = INK;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `500 ${small ? 12.5 : 15}px ${font}`;
    ctx.fillText(title, x + pad, y + pad + (small ? 9 : 11));
    ctx.save();
    ctx.translate(x + pad, y + (small ? 32 : 42));
    ctx.font = `500 ${small ? 10 : 12.5}px ${font}`;
    card(ctx, cw - pad * 2, ch - (small ? 62 : 84), step(p, 0.4, 1), 0);
    ctx.restore();
    ctx.globalAlpha = show * step(p, 0.8, 0.94);
    ctx.fillStyle = HOT;
    ctx.font = `500 ${small ? 11.5 : 13.5}px ${font}`;
    ctx.fillText(done, x + pad, y + ch - pad + 3);
  });

  return (
    <div ref={roomRef} className="min-w-0 pb-[42svh] motion-reduce:pb-0 lg:pb-0">
    <div ref={wrapRef} className="sticky aspect-[600/560] w-full top-[max(5.5rem,calc(50svh-48vw))] lg:top-[max(5.5rem,calc(50svh-18rem))]">
      <canvas ref={canvasRef} style={{ width: `${BLEED.x * 100}%`, height: `${BLEED.y * 100}%` }} className="pointer-events-none absolute left-0 top-0 max-w-none font-display" role="img" aria-label={`${label}. Example data.`} />
    </div>
    </div>
  );
}
