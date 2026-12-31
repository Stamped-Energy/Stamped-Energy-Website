"use client";

import { useId, useRef } from "react";

import { SIGNATURE } from "@/components/v2/home/signature";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { usePlayer } from "@/lib/motion/usePlayer";

const { verification } = v2HomeContent;

/** Four limits the plant sets. Each opening sits at `at` across the flow and is `gap` wide. */
const GATES = [
  { label: "Temperature", x: 0.22, at: 0.46, gap: 0.5 },
  { label: "Cycle time", x: 0.42, at: 0.6, gap: 0.32 },
  { label: "Part spec", x: 0.62, at: 0.42, gap: 0.19 },
  { label: "Equipment load", x: 0.82, at: 0.54, gap: 0.09 },
] as const;

/** Width kept clear on the right for the signed slip. */
const SLIP = 340;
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

/** The simulations are already on their way when the scene arrives. */
const headAt = (p: number) => lerp(0.17, 1.02, smootherstep(p / 0.82));

/** The running count beside the headline: how many simulations are left, and what they are. */
const countAt = (head: number) => {
  const passed = GATES.filter((g) => head >= g.x + 0.01).length;
  const left = passed ? LEFT[passed - 1] : TOTAL;
  return { left, says: left === TOTAL ? "simulations run" : left > 1 ? "still inside your limits" : "best change for you" };
};

/** When each stroke is written, as shares of `--sign`: the name, a lift of the pen, then the line under it. */
const STROKES = [[0, 0.74], [0.84, 1]] as const;

export function Signature({ className = "-mt-[4.6rem] mb-[-0.55rem] ml-1 h-[5rem] w-auto" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox={`0 0 ${SIGNATURE.w} ${SIGNATURE.h}`} className={className} fill="none" aria-hidden>
      {SIGNATURE.strokes.map(({ ink, pen }, i) => {
        const [from, to] = STROKES[i];
        const written = `clamp(0, (var(--sign, 1) - ${from}) / ${(to - from).toFixed(2)}, 1)`;
        return (
          <g key={i}>
            <mask id={`${id}-${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={SIGNATURE.w} height={SIGNATURE.h}>
              <path d={pen} pathLength={1} stroke="#fff" strokeWidth={7} strokeLinejoin="round" style={{ strokeDasharray: "1 2", strokeDashoffset: `calc(1.02 - 1.02 * ${written})` }} />
            </mask>
            <path d={ink} fill="#0B0E11" mask={`url(#${id}-${i})`} />
          </g>
        );
      })}
    </svg>
  );
}

export function V2VerificationBand() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const saysRef = useRef<HTMLSpanElement>(null);

  // It plays once when it comes into view, to the end even if the visitor scrolls on, and stays on the signed slip.
  const player = usePlayer(trackRef, { seconds: [4.6], stills: [1], loop: false, apply: (p) => {
    if (trackRef.current) {
      trackRef.current.style.setProperty("--in", smootherstep((p - 0.78) / 0.08).toFixed(3));
      trackRef.current.style.setProperty("--sign", clamp((p - 0.86) / 0.11).toFixed(3));
    }
    const { left, says } = countAt(headAt(p));
    if (countRef.current && saysRef.current && countRef.current.textContent !== String(left)) {
      countRef.current.textContent = String(left);
      saysRef.current.textContent = says;
      countRef.current.style.color = left === 1 ? "var(--color-primary)" : "";
    }
    if (!endRef.current) return;
    const v = smootherstep((p - 0.82) / 0.12);
    endRef.current.style.opacity = v.toFixed(3);
    endRef.current.style.transform = `translate3d(0, ${((1 - v) * 16).toFixed(1)}px, 0)`;
  } });
  const { progress } = player;

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    // The same width at which the slip moves beside the drawing.
    const wide = window.innerWidth >= 768;
    // On phones the proposals fall from top to bottom instead of running across.
    const S = wide ? h - 58 : w;
    // The change that passes runs on to the slip your team signs.
    const L = wide ? w - SLIP : h;
    const endY = 0.5;
    const at = (x: number, y: number): [number, number] => (wide ? [x * L, y * S] : [y * S, x * L]);
    const head = headAt(progress.current);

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
      // A rule beside each limit, and a clear mark where it opens.
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(255,255,255,${lerp(0.12, 0.34, reached)})`;
      ctx.beginPath();
      for (let i = 0; i <= 50; i += 1) {
        const y = i / 50;
        if (Math.abs(y - g.at) < g.gap / 2) continue;
        const [tx, ty] = at(g.x, y);
        const long = i % 5 ? 5 : 10;
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - (wide ? long : 0), ty - (wide ? 0 : long));
      }
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(247,84,64,${reached.toFixed(3)})`;
      for (const y of [g.at - g.gap / 2, g.at + g.gap / 2]) {
        const [tx, ty] = at(g.x, y);
        ctx.beginPath();
        ctx.moveTo(tx - (wide ? 9 : 0), ty - (wide ? 0 : 9));
        ctx.lineTo(tx + (wide ? 9 : 0), ty + (wide ? 0 : 9));
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(255,255,255,${lerp(0.45, 0.95, reached)})`;
      ctx.textAlign = wide ? "center" : "left";
      const count = `${LEFT[n]} left`;
      if (wide) {
        // On a tablet the limits stand too close for two words.
        ctx.fillText(L < 560 ? g.label.split(" ").pop()!.replace(/^./, (c) => c.toUpperCase()) : g.label, g.x * L, h - 28);
        ctx.fillStyle = `rgba(255,255,255,${(0.68 * smootherstep((head - g.x) / 0.05)).toFixed(3)})`;
        ctx.fillText(count, g.x * L, h - 6);
      } else {
        ctx.fillText(g.label, 0, g.x * L - 19);
        ctx.textAlign = "right";
        ctx.fillStyle = `rgba(255,255,255,${(0.68 * smootherstep((head - g.x) / 0.05)).toFixed(3)})`;
        ctx.fillText(count, w, g.x * L - 19);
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
    <div ref={trackRef} id="verification" data-nav-theme="dark" className="relative bg-secondary text-white">
      <div className="flex min-h-[min(100svh,1100px)] flex-col overflow-hidden pb-6 pt-20 md:pb-12 md:pt-28 md:[@media(max-height:820px)]:pb-6 md:[@media(max-height:820px)]:pt-20">
        <div className="mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
          <RevealHeading bySentence className="max-w-[19ch] text-balance font-display text-[clamp(2.1rem,4.6vw,4.1rem)] md:[@media(max-height:820px)]:text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-[1.02] tracking-[-0.038em]">
            {verification.title}
          </RevealHeading>
          {/* Many are tried, one is given: the count falls at every limit. */}
          <p className="flex items-baseline gap-2.5 font-display font-medium md:w-[316px] md:shrink-0 md:flex-col md:gap-1" aria-hidden>
            <span ref={countRef} className="text-[2.1rem] leading-none tracking-[-0.045em] tabular-nums transition-colors duration-300 md:text-[clamp(4rem,6.6vw,6.2rem)] md:leading-[0.86] md:[@media(max-height:820px)]:text-[4rem]">{TOTAL}</span>
            <span ref={saysRef} className="text-[1.1rem] tracking-[-0.018em] md:mt-2 md:text-[1.35rem]">simulations run</span>
          </p>
          </div>
          <div className="relative mt-7 min-h-[250px] flex-1 opacity-[var(--veil,1)] md:mt-10 md:min-h-[350px] md:[@media(max-height:820px)]:mt-6">
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full font-display"
              role="img"
              aria-label="Example. Thirty simulated changes meet four plant limits, and the best one, which passes them all, is signed off by the process engineer."
            />
            <div
              className="absolute right-0 top-[calc(50%-29px)] hidden w-[316px] -translate-y-1/2 rounded-[14px] bg-white p-6 text-on-surface opacity-[var(--in,1)] md:block"
            >
              <p className="text-[0.95rem] text-on-surface-variant">Best of {TOTAL} simulations</p>
              <p className="mt-2 font-display text-[1.45rem] font-medium leading-[1.16] tracking-[-0.025em]">Load furnace 2 six minutes earlier.</p>
              <div className="mt-20 border-t border-on-surface/25 pt-3">
                <Signature />
                <p className="mt-4 text-[0.95rem] text-on-surface-variant">Approved by the process engineer</p>
              </div>
            </div>
          </div>
          {/* On a phone the line runs down into the slip. */}
          <div className="flex shrink-0 items-end justify-between gap-4 rounded-[12px] bg-white px-4 py-3.5 text-on-surface opacity-[var(--in,1)] md:hidden">
            <div>
              <p className="font-display text-[1.08rem] font-medium leading-tight tracking-[-0.02em]">Load six minutes earlier.</p>
              <p className="mt-1 text-[0.86rem] text-on-surface-variant">Approved by the process engineer</p>
            </div>
            <Signature className="h-12 w-auto shrink-0" />
          </div>
          {/* The full sentence waits for a wider screen: the drawing needs the room. */}
          <div ref={endRef} style={{ opacity: 0 }} className="key-numbers mt-5 flex flex-col gap-1 md:mt-7 md:flex-row md:items-baseline md:justify-between md:gap-10">
            <p className="font-display text-[1.35rem] font-medium tracking-[-0.022em] md:text-[1.8rem]">Your team approves it.</p>
            <p className="max-w-[46ch] text-[0.98rem] leading-7 text-white/72"><span className="hidden md:inline">{verification.body} </span><span className="text-white/60">Example drawing.</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
