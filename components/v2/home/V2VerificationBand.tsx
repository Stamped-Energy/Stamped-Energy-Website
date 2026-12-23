"use client";

import { useRef } from "react";

import { usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { drawMachine, FORGE, sizeOf, type Finish } from "@/lib/plant/anatomy";

const { verification } = v2HomeContent;

/** Four limits the plant sets. Each opening sits at `at` across the flow and is `gap` wide. */
const GATES = [
  { label: "Temperature", x: 0.22, at: 0.46, gap: 0.5 },
  { label: "Cycle time", x: 0.42, at: 0.6, gap: 0.32 },
  { label: "Part spec", x: 0.62, at: 0.42, gap: 0.19 },
  { label: "Equipment load", x: 0.82, at: 0.54, gap: 0.09 },
] as const;

const FINISHES: readonly Finish[] = ["dark", "hot"];

const TOTAL = 30;
const CHOSEN = 14;

/** Proposal i: where it crosses each gate, and the gate that stops it (4 = passes them all). */
const PROPOSALS = Array.from({ length: TOTAL }, (_, i) => {
  const lane = (i / (TOTAL - 1)) * 2 - 1;
  const chosen = i === CHOSEN;
  const cross: number[] = [];
  let stop: number = GATES.length;
  GATES.forEach((g, n) => {
    if (stop < n) return;
    const spread = chosen ? 0 : lane * [0.44, 0.34, 0.26, 0.2][n];
    const wobble = chosen ? 0 : Math.sin(i * 2.7 + n * 1.9) * 0.05;
    const y = clamp(g.at + spread + wobble, 0.03, 0.97);
    cross.push(y);
    if (!chosen && Math.abs(y - g.at) > g.gap / 2 - 0.012) stop = n;
  });
  // Nothing but the chosen change makes it through the last limit.
  if (!chosen && stop === GATES.length) stop = GATES.length - 1;
  return { start: 0.5 + lane * 0.46, cross, stop, chosen };
});

/** How many proposals are still alive after each limit. */
const LEFT = GATES.map((_, n) => PROPOSALS.filter((q) => q.stop > n).length);

export function V2VerificationBand() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  usePlantSprites(trackRef, FORGE, FINISHES);

  const progress = useTrack(trackRef, (p) => {
    if (!endRef.current) return;
    const v = smootherstep((p - 0.82) / 0.12);
    endRef.current.style.opacity = v.toFixed(3);
    endRef.current.style.transform = `translate3d(0, ${((1 - v) * 16).toFixed(1)}px, 0)`;
  });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const wide = w >= 640;
    // On phones the proposals fall from top to bottom instead of running across.
    const press = sizeOf("forging-press");
    const S = wide ? h - 58 : w;
    // The change that passes ends at the press sensor, on the real machine.
    const k = wide ? Math.min((S * 0.94) / press.h, (w * 0.3) / press.w) : 0;
    const L = wide ? w - (press.w - 406) * k : h;
    const endY = wide ? (S * 0.98 - (press.h - 15) * k) / S : 0.5;
    const at = (x: number, y: number): [number, number] => (wide ? [x * L, y * S] : [y * S, x * L]);
    const head = smootherstep(progress.current / 0.84) * 1.02;

    PROPOSALS.forEach((q) => {
      const xs = [0, ...GATES.slice(0, q.cross.length).map((g) => g.x)];
      const ys = [q.start, ...q.cross];
      if (q.chosen) {
        xs.push(1);
        ys.push(endY);
      }
      const last = q.chosen ? 1 : GATES[q.stop].x;
      const to = Math.min(head, last);
      if (to <= 0) return;
      ctx.beginPath();
      for (let n = 0; n <= 90; n += 1) {
        const x = (n / 90) * to;
        let k = 0;
        while (k < xs.length - 2 && x > xs[k + 1]) k += 1;
        const y = lerp(ys[k], ys[k + 1], smootherstep((x - xs[k]) / (xs[k + 1] - xs[k])));
        const [px, py] = at(x, y);
        if (n) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      const stopped = !q.chosen && head >= last;
      const lead = q.chosen ? smootherstep((head - 0.8) / 0.12) : 0;
      ctx.strokeStyle = q.chosen && lead > 0 ? `rgba(247,84,64,${lerp(0.7, 1, lead)})` : `rgba(255,255,255,${stopped ? 0.2 : 0.62})`;
      ctx.lineWidth = lerp(1.1, 2.6, lead);
      ctx.stroke();
      if (stopped) {
        const [px, py] = at(last, q.cross[q.stop]);
        ctx.strokeStyle = "rgba(255,255,255,0.62)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px - 4, py - 4);
        ctx.lineTo(px + 4, py + 4);
        ctx.moveTo(px + 4, py - 4);
        ctx.lineTo(px - 4, py + 4);
        ctx.stroke();
      }
    });

    const arrived = smootherstep((head - 0.97) / 0.05);
    if (wide) {
      drawMachine(ctx, "home", "forging-press", {
        finish: "dark",
        cx: L + (press.w / 2 - 406) * k,
        cy: S * 0.98 - (press.h * k) / 2,
        scale: k,
        alpha: lerp(0.55, 1, arrived),
        hot: arrived,
      });
    }

    ctx.font = `500 ${wide ? 15 : 13}px ${getComputedStyle(canvasRef.current!).fontFamily}`;
    GATES.forEach((g, n) => {
      const reached = smootherstep((head - g.x + 0.16) / 0.16);
      ctx.strokeStyle = `rgba(255,255,255,${lerp(0.25, 0.9, reached)})`;
      ctx.lineWidth = 2;
      for (const [a, b] of [[0, g.at - g.gap / 2], [g.at + g.gap / 2, 1]] as const) {
        const [x0, y0] = at(g.x, a);
        const [x1, y1] = at(g.x, b);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(255,255,255,${lerp(0.45, 0.95, reached)})`;
      ctx.textAlign = wide ? "center" : "left";
      const count = LEFT[n] === 1 ? "1 passes" : `${LEFT[n]} pass`;
      if (wide) {
        ctx.fillText(g.label, g.x * L, h - 28);
        ctx.fillStyle = `rgba(255,255,255,${(0.68 * smootherstep((head - g.x) / 0.05)).toFixed(3)})`;
        ctx.fillText(count, g.x * L, h - 6);
      } else {
        ctx.fillText(g.label, 0, g.x * L - 9);
        ctx.textAlign = "right";
        ctx.fillStyle = `rgba(255,255,255,${(0.68 * smootherstep((head - g.x) / 0.05)).toFixed(3)})`;
        ctx.fillText(count, w, g.x * L - 9);
      }
    });

    if (arrived > 0) {
      const [px, py] = at(1, endY);
      ctx.fillStyle = "#F75440";
      ctx.beginPath();
      ctx.arc(px, py - (wide ? 0 : 9), (wide ? 6 : 9) * arrived, 0, Math.PI * 2);
      ctx.fill();
    }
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
              aria-label="Example. Thirty proposed changes meet four plant limits, and the one that passes them all reaches the press."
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
