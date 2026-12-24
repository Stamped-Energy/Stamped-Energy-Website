"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { PlayButton } from "@/components/v2/shared/ScenePlayer";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { usePlayer } from "@/lib/motion/usePlayer";

/**
 * Six records of one morning. Each keeps time in its own way, so the same moment sits in a different
 * place on each. `off` is how far out it starts, as a share of the strip.
 */
const SOURCES = [
  { name: "Controllers and SCADA", gives: "Temperatures, loads and speeds", clock: "11:40:07", reads: "Furnace temperature dips", off: 0.13 },
  { name: "MES and ERP", gives: "Orders, batches and dispatch dates", clock: "11:52", reads: "Order 3307 stops short", off: -0.17 },
  { name: "Energy meters", gives: "Power, gas and steam by machine", clock: "11.30 to 12.00", reads: "Press load falls away", off: 0.22 },
  { name: "Lab and inspection sheets", gives: "Hardness, dimensions and scrap", clock: "Sample 14", reads: "One sample comes out soft", off: -0.09 },
  { name: "Load cards and Excel", gives: "What went in, and when", clock: "Tray 6", reads: "Tray 6 waits outside", off: 0.17 },
  { name: "Paper registers", gives: "Stops, handovers and reasons", clock: "Before lunch", reads: "Die change, ran long", off: -0.24 },
] as const;

/** Where the shared moment ends up on the strip. */
const MOMENT = 0.56;
const MOMENT_SMALL = 0.4;
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const noise = (i: number) => {
  const v = Math.sin(i * 91.7 + 3.1) * 43758.5453;
  return v - Math.floor(v);
};

type Face = (ctx: CanvasRenderingContext2D, x: (t: number) => number, y: number, h: number, hot: string) => void;
const INK = "#0B0E11";

/** What is written on each strip. `t` is time around the moment, which is 0. */
const FACES: readonly Face[] = [
  // A temperature trace with one dip.
  (ctx, x, y, h, hot) => {
    const at = (t: number) => y + h * (0.36 + Math.sin(t * 31) * 0.05 + (noise(Math.round(t * 160)) - 0.5) * 0.07 + 0.4 * Math.exp(-(((t - 0.02) / 0.035) ** 2)));
    for (const [from, to, colour] of [[-1, -0.07, INK], [-0.07, 0.11, hot], [0.11, 1, INK]] as const) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (let t = from; t <= to + 0.001; t += 1 / 160) ctx.lineTo(x(t), at(t));
      ctx.stroke();
    }
  },
  // Orders on the press, back to back, until one is cut short.
  (ctx, x, y, h, hot) => {
    [[-0.92, 0.2, 3303], [-0.7, 0.24, 3304], [-0.44, 0.19, 3305], [-0.23, 0.22, 3307], [0.16, 0.26, 3308], [0.44, 0.3, 3309]].forEach(([t, w, id]) => {
      ctx.fillStyle = id === 3307 ? hot : INK;
      ctx.beginPath();
      ctx.roundRect(x(t), y + h * 0.22, x(t + w) - x(t) - 3, h * 0.56, 4);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(String(id), x(t) + 9, y + h * 0.5 + 1);
    });
  },
  // Half-hour meter readings.
  (ctx, x, y, h, hot) => {
    for (let i = -16; i < 17; i += 1) {
      const low = i >= 0 && i < 4;
      const v = low ? 0.2 + noise(i) * 0.06 : 0.58 + noise(i) * 0.24;
      ctx.fillStyle = low ? hot : INK;
      ctx.fillRect(x(i * 0.058), y + h * (0.86 - v), x(0.04) - x(0), h * v);
    }
  },
  // Lab samples against the line they must clear.
  (ctx, x, y, h, hot) => {
    ctx.strokeStyle = "rgba(11,14,17,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x(-1), y + h * 0.6);
    ctx.lineTo(x(1), y + h * 0.6);
    ctx.stroke();
    for (let i = -8; i < 9; i += 1) {
      ctx.fillStyle = i ? INK : hot;
      ctx.beginPath();
      ctx.arc(x(i * 0.115), y + h * (i ? 0.28 + noise(i + 40) * 0.2 : 0.8), i ? 3.6 : 5, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  // Load cards, one for each tray.
  (ctx, x, y, h, hot) => {
    for (let i = -6; i < 7; i += 1) {
      const left = x(i * 0.155 - 0.03);
      const w = x(0.105) - x(0);
      ctx.strokeStyle = i ? "rgba(11,14,17,0.45)" : hot;
      ctx.lineWidth = i ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(left, y + h * 0.18, w, h * 0.64, 3);
      ctx.stroke();
      ctx.fillStyle = i ? INK : hot;
      for (let b = 0, q = left + 6; q < left + w - 7; b += 1) {
        const bar = 1 + Math.round(noise(i * 31 + b) * 2);
        ctx.fillRect(q, y + h * 0.32, bar, h * 0.36);
        q += bar + 1.6 + noise(i * 17 + b) * 2;
      }
    }
  },
  // Handwriting in a register.
  (ctx, x, y, h, hot) => {
    ctx.strokeStyle = "rgba(11,14,17,0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x(-1), y + h * 0.68);
    ctx.lineTo(x(1), y + h * 0.68);
    ctx.stroke();
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    [[-0.93, 0.16], [-0.7, 0.1], [-0.52, 0.2], [-0.24, 0.13], [0, 0.24], [0.33, 0.12], [0.52, 0.2]].forEach(([t, w], n) => {
      ctx.strokeStyle = t ? INK : hot;
      ctx.beginPath();
      const steps = Math.round((x(w) - x(0)) / 2);
      for (let i = 0; i <= steps; i += 1) {
        const gap = noise(n * 13 + Math.floor(i / 11)) > 0.82;
        const tall = 0.1 + noise(n * 7 + Math.floor(i / 5)) * 0.2;
        const py = y + h * (0.56 + Math.sin(i * 1.25 + n) * tall * 0.62);
        if (gap) ctx.moveTo(x(t) + i * 2, py);
        else ctx.lineTo(x(t) + i * 2 + Math.cos(i * 1.25) * 1.8, py);
      }
      ctx.stroke();
    });
  },
];

/** The plant's own records slide until one moment sits under one line on all of them. */
export function PlugInScene() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const endRef = useRef<HTMLParagraphElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);

  // It plays once when it comes into view and stays lined up.
  const player = usePlayer(trackRef, {
    seconds: [8],
    stills: [1],
    loop: false,
    apply: (p) => {
      if (endRef.current) endRef.current.style.opacity = step(p, 0.72, 0.84).toFixed(3);
    },
  });
  const { progress } = player;

  usePlantCanvas(canvasRef, (ctx, w) => {
    const stage = stageRef.current?.getBoundingClientRect();
    if (!stage) return;
    const p = progress.current;
    const wide = w >= 900;
    const font = getComputedStyle(canvasRef.current!).fontFamily;
    // The marks leave first, then the words arrive.
    const cleared = step(p, 0.6, 0.68);
    const joined = step(p, 0.69, 0.77);
    ctx.textBaseline = "middle";
    const moment = wide ? MOMENT : MOMENT_SMALL;
    const cells: [number, number][] = [];
    let line = 0;
    let top = 0;
    let foot = 0;

    SOURCES.forEach((s, i) => {
      const cell = cellRefs.current[i]?.getBoundingClientRect();
      if (!cell) return;
      const [cx, cy, cw, ch] = [cell.left - stage.left, cell.top - stage.top + 40, cell.width, cell.height];
      line = cx + cw * moment;
      cells.push([cy, cy + ch]);
      if (!i) top = cy;
      foot = cy + ch;
      const fit = step(p, 0.08 + i * 0.075, 0.28 + i * 0.075);
      // The strip overshoots nothing: it slides home and stops.
      const shift = lerp(s.off, 0, fit) * cw;
      const span = cw * 0.62;
      const x = (t: number) => line + shift + t * span;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.clip();
      const hot = fit > 0.92 ? "#F75440" : INK;
      ctx.save();
      // Once the moment is found, what came after it steps back so the finding can be read.
      if (cleared > 0) {
        ctx.beginPath();
        ctx.rect(cx, cy, cw * moment - 1, ch);
        ctx.clip();
      }
      ctx.font = `500 ${wide ? 14 : 11}px ${font}`;
      ctx.textAlign = "left";
      FACES[i](ctx, x, cy, ch * 0.84, hot);
      ctx.restore();
      if (cleared > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(line - 1, cy, cw, ch);
        ctx.clip();
        ctx.globalAlpha = 1 - cleared;
        FACES[i](ctx, x, cy, ch * 0.84, hot);
        ctx.globalAlpha = joined;
        ctx.fillStyle = INK;
        ctx.font = `500 ${wide ? 19 : 12.5}px ${font}`;
        ctx.fillText(s.reads, line + (wide ? 22 : 10) + (1 - joined) * 14, cy + ch / 2 + 1);
        ctx.restore();
      }
      // Each record's own clock.
      ctx.strokeStyle = "rgba(11,14,17,0.3)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const gap = 0.031 + i * 0.0045;
      for (let n = -40; n <= 40; n += 1) {
        const tx = x(n * gap);
        if (cleared > 0.5 && tx > line) continue;
        ctx.moveTo(tx, cy + ch);
        ctx.lineTo(tx, cy + ch - (n % 4 ? 3 : 7));
      }
      ctx.stroke();
      ctx.restore();

      const flag = 1 - step(p, 0.08 + i * 0.075 + 0.14, 0.28 + i * 0.075);
      if (flag > 0.01) {
        ctx.globalAlpha = flag;
        ctx.font = `500 ${wide ? 13 : 10.5}px ${font}`;
        const tw = ctx.measureText(s.clock).width + 16;
        const tall = wide ? 24 : 18;
        ctx.fillStyle = INK;
        ctx.fillRect(x(0) - 1, cy, 2, ch);
        ctx.beginPath();
        ctx.roundRect(x(0) - 1, cy, tw, tall, [0, 5, 5, 0]);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(s.clock, x(0) + 7, cy + tall / 2 + 1);
        ctx.globalAlpha = 1;
      }
    });

    // One line, one moment.
    const drop = step(p, 0.06, 0.3);
    ctx.strokeStyle = "#F75440";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const reach = lerp(top - 12, foot + 6, drop);
    if (wide) {
      ctx.moveTo(line, top - 12);
      ctx.lineTo(line, reach);
    } else {
      // On phones the names sit between the strips, so the line only crosses the strips.
      cells.filter(([a]) => reach > a).forEach(([a, b]) => {
        ctx.moveTo(line, a);
        ctx.lineTo(line, Math.min(b, reach));
      });
    }
    ctx.stroke();
    const pill = top - (wide ? 38 : 58);
    ctx.font = `500 ${wide ? 15 : 13}px ${font}`;
    const word = "11:40";
    const tw = ctx.measureText(word).width + 22;
    ctx.globalAlpha = clamp(drop * 4);
    ctx.fillStyle = "#F75440";
    ctx.beginPath();
    ctx.roundRect(line - tw / 2, pill, tw, 28, 14);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.fillText(word, line, pill + 15);
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
  });

  return (
    <section ref={trackRef} id="plug-in" data-nav-theme="light" className="relative bg-[#F6F6F7]">
      <div className="h-[100svh] max-h-[1100px] min-h-[600px] overflow-hidden pb-5 pt-20 md:min-h-[660px] md:pb-12 md:pt-28">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-[18ch] text-balance font-display text-[clamp(2.1rem,4.6vw,4.2rem)] font-medium leading-[1] tracking-[-0.04em] text-on-surface">
            It plugs into what you already run.
          </RevealHeading>
          <div ref={stageRef} className="relative mt-14 min-h-0 flex-1 opacity-[var(--veil,1)] md:mt-16">
            <ul className="grid h-full grid-rows-6 gap-2 md:gap-2.5">
              {SOURCES.map((s, i) => (
                <li key={s.name} className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-1 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-1 lg:items-stretch lg:gap-8">
                  <div className="flex flex-col justify-center">
                    <p className="font-display text-[0.95rem] font-medium leading-snug tracking-[-0.015em] text-on-surface lg:text-[1.2rem]">{s.name}</p>
                    <p className="hidden text-[0.95rem] leading-6 text-on-surface-variant lg:block">{s.gives}</p>
                  </div>
                  <div
                    ref={(el) => {
                      cellRefs.current[i] = el;
                    }}
                    className="min-h-0"
                  />
                </li>
              ))}
            </ul>
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute -top-10 left-0 h-[calc(100%+3.5rem)] w-full font-display"
              role="img"
              aria-label="Example. Six records of one morning, each with its own clock, slide until 11:40 lines up on all of them. Together they show a die change that ran long."
            />
          </div>
          <div className="mt-4 flex items-end justify-between gap-6 md:mt-6 md:items-center">
          <p ref={endRef} style={{ opacity: 0 }} className="max-w-[70ch] text-[1rem] leading-6 text-on-surface-variant md:text-[1.1rem] md:leading-7">
            Stamped lines up their clocks, units and names, and flags the gaps. No new hardware to begin. <span className="text-on-surface-variant/80">Example morning.</span>
          </p>
          <PlayButton player={player} />
          </div>
        </div>
      </div>
    </section>
  );
}
