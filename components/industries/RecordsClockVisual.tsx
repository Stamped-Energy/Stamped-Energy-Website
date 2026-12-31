"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import type { IndustryModelState, IndustryRecordRow } from "@/lib/content/industry-page-types";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

const INK = "#0B0E11";
const HOT = "#F75440";
const QUIET = "#C9CCD1";

/** Where the shared moment sits on every strip, and how far out each record starts before it is aligned. */
const MOMENT = 0.62;
const OFF = [0.14, -0.18, 0.22, -0.11, 0.17] as const;
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const noise = (i: number) => {
  const v = Math.sin(i * 91.7 + 3.1) * 43758.5453;
  return v - Math.floor(v);
};

type Motif = NonNullable<IndustryRecordRow["laneMotif"]>;
const MOTIFS: readonly Motif[] = ["trace", "samples", "runs", "energy", "orders"];

/** What is drawn on each strip. `t` is time around the moment (0), in strip widths. */
type Face = (ctx: CanvasRenderingContext2D, x: (t: number) => number, y: number, h: number, hot: string, labels?: readonly string[]) => void;

const block = (ctx: CanvasRenderingContext2D, left: number, top: number, w: number, h: number, hit: boolean, hot: string, label?: string) => {
  ctx.fillStyle = hit ? hot : "#EBECEE";
  ctx.beginPath();
  ctx.roundRect(left, top, Math.max(1, w - 3), h, 5);
  ctx.fill();
  if (!label || ctx.measureText(label).width > w - 10) return;
  ctx.fillStyle = hit && hot !== QUIET ? "#FFFFFF" : INK;
  ctx.fillText(label, left + (w - 3) / 2, top + h / 2 + 1);
};

const FACES: Record<Motif, Face> = {
  trace: (ctx, x, y, h, hot) => {
    const at = (t: number) => y + h * (0.66 + Math.sin(t * 23) * 0.045 + (noise(Math.round(t * 90)) - 0.5) * 0.04 - 0.46 * Math.exp(-((t / 0.04) ** 2)));
    for (const [from, to, colour, width] of [[-1.3, -0.08, INK, 1.75], [-0.08, 0.08, hot, 2.5], [0.08, 1.3, INK, 1.75]] as const) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let t = from; t <= to + 0.001; t += 1 / 200) ctx.lineTo(x(t), at(t));
      ctx.stroke();
    }
  },
  samples: (ctx, x, y, h, hot) => {
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = "rgba(11,14,17,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x(-1.3), y + h * 0.68);
    ctx.lineTo(x(1.3), y + h * 0.68);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = -12; i < 13; i += 1) {
      ctx.fillStyle = i ? INK : hot;
      ctx.beginPath();
      ctx.arc(x(i * 0.105), y + h * (i ? 0.3 + noise(i + 40) * 0.22 : 0.8), i ? 3.5 : 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  runs: (ctx, x, y, h, hot, labels = ["Run 41", "Run 42", "Run 43", "Stop", "Run 44", "Run 45"]) => {
    const w = x(0.19) - x(0);
    const centre = labels.findIndex((l) => l === "Stop" || l === "Hold");
    for (let i = -8; i < 9; i += 1) {
      const label = labels[centre + i];
      block(ctx, x(i * 0.19) - w / 2, y + h * 0.22, w, h * 0.56, i === 0, hot, label);
    }
  },
  energy: (ctx, x, y, h, hot) => {
    const w = x(0.034) - x(0);
    for (let i = -28; i < 29; i += 1) {
      const low = Math.abs(i) <= 1;
      const v = low ? 0.22 : 0.46 + noise(i) * 0.24;
      ctx.fillStyle = low ? hot : "#B4B8BF";
      ctx.beginPath();
      ctx.roundRect(x(i * 0.047) - w / 2, y + h * (0.84 - v), w, h * v, 2);
      ctx.fill();
    }
  },
  orders: (ctx, x, y, h, hot, labels = ["3303", "3305", "3307", "3309"]) => {
    const w = x(0.27) - x(0);
    for (let i = -5; i < 6; i += 1) block(ctx, x(i * 0.27) - w / 2, y + h * 0.22, w, h * 0.56, i === 0, hot, labels[i + 2]);
  },
};

/** A finished strip for readers without JavaScript, with the shared moment marked. */
function Strip({ motif, labels }: { motif: Motif; labels?: readonly string[] }) {
  const x = (t: number) => (MOMENT + t) * 600;
  const blocks = (pitch: number, names: readonly string[], centre: number) =>
    [-2, -1, 0, 1].map((i) => (
      <g key={i}>
        <rect x={x(i * pitch - pitch / 2)} y="13" width={pitch * 600 - 3} height="34" rx="5" fill={i ? "#EBECEE" : HOT} />
        <text x={x(i * pitch) - 1} y="35" textAnchor="middle" fontSize="13" fill={i ? INK : "#FFFFFF"}>
          {names[centre + i]}
        </text>
      </g>
    ));
  const runs = labels ?? ["Run 41", "Run 42", "Run 43", "Stop", "Run 44", "Run 45"];
  return (
    <svg viewBox="0 0 600 60" preserveAspectRatio="none" className="h-full w-full rounded-[10px] bg-white" aria-hidden>
      {motif === "trace" ? <path d={`M0 42L${x(-0.09)} 40L${x(0)} 12L${x(0.09)} 40L600 41`} fill="none" stroke={INK} strokeWidth="1.75" /> : null}
      {motif === "samples"
        ? [-5, -4, -3, -2, -1, 0, 1, 2, 3].map((i) => <circle key={i} cx={x(i * 0.105)} cy={i ? 18 + noise(i + 40) * 13 : 48} r={i ? 3.5 : 5.5} fill={i ? INK : HOT} />)
        : null}
      {motif === "runs" ? blocks(0.19, runs, runs.findIndex((l) => l === "Stop" || l === "Hold")) : null}
      {motif === "orders" ? blocks(0.27, labels ?? ["3303", "3305", "3307", "3309"], 2) : null}
      {motif === "energy"
        ? Array.from({ length: 21 }, (_, n) => n - 13).map((i) => {
            const low = Math.abs(i) <= 1;
            const v = 60 * (low ? 0.22 : 0.46 + noise(i) * 0.24);
            return <rect key={i} x={x(i * 0.047) - 10} y={50 - v} width="20" height={v} rx="2" fill={low ? HOT : "#B4B8BF"} />;
          })
        : null}
      <path d={`M${x(0)} 0V60`} stroke={HOT} strokeWidth="1.5" />
    </svg>
  );
}

type RecordsClockVisualProps = {
  rows: readonly IndustryRecordRow[];
  eventTime?: string;
  modelStates?: readonly IndustryModelState[];
};

/**
 * Five records of one morning, each out of step, slide until one moment sits under one line on all
 * of them. Beside each strip is what it says at that moment, and below is what the model makes of it.
 */
export function RecordsClockVisual({ rows, eventTime = "11:40", modelStates = [] }: RecordsClockVisualProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lanes = rows.slice(0, 5);

  const progress = useTrack(
    trackRef,
    (p) => {
      trackRef.current?.style.setProperty("--found", step(p, 0.68, 0.9).toFixed(3));
    },
    { start: "top 80%", end: "center 52%", restAt: 1 },
  );

  usePlantCanvas(canvasRef, (ctx) => {
    const stage = stageRef.current?.getBoundingClientRect();
    if (!stage) return;
    const p = progress.current;
    ctx.font = `500 ${stage.width < 700 ? 11 : 13}px ${getComputedStyle(ctx.canvas).fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    lanes.forEach((row, i) => {
      const cell = cellRefs.current[i]?.getBoundingClientRect();
      if (!cell) return;
      const [cx, cy, cw, ch] = [cell.left - stage.left, cell.top - stage.top, cell.width, cell.height];
      const fit = step(p, 0.05 + i * 0.07, 0.3 + i * 0.07);
      const shift = lerp(OFF[i], 0, fit);
      const x = (t: number) => cx + (MOMENT + shift + t) * cw;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 10);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.clip();
      FACES[row.laneMotif ?? MOTIFS[i]](ctx, x, cy, ch, fit > 0.95 ? HOT : QUIET, row.laneLabels);
      ctx.restore();
    });

    // One line through every record at the shared moment.
    const first = cellRefs.current[0]?.getBoundingClientRect();
    const last = cellRefs.current[lanes.length - 1]?.getBoundingClientRect();
    if (!first || !last) return;
    const lx = first.left - stage.left + first.width * MOMENT;
    ctx.strokeStyle = HOT;
    ctx.globalAlpha = clamp((p - 0.45) / 0.2);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (window.innerWidth >= 1024) {
      ctx.moveTo(lx, first.top - stage.top - 8);
      ctx.lineTo(lx, last.bottom - stage.top + 6);
    } else {
      // Stacked, the words sit between the strips, so the line stays on the strips.
      cellRefs.current.forEach((el) => {
        const cell = el?.getBoundingClientRect();
        if (!cell) return;
        ctx.moveTo(lx, cell.top - stage.top);
        ctx.lineTo(lx, cell.bottom - stage.top);
      });
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  });

  return (
    <div ref={trackRef} style={{ ["--found" as string]: 1 }}>
      <div ref={stageRef} className="relative">
        <canvas ref={canvasRef} className="font-display pointer-events-none absolute inset-0 h-full w-full [@media(scripting:none)]:hidden" aria-hidden />

        <div className="hidden pb-3 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)_17rem] lg:gap-6" aria-hidden>
          <span />
          <span className="relative h-7">
            <span className="absolute -translate-x-1/2 rounded-full bg-[#F75440] px-3 py-1 font-display text-[0.9rem] font-medium leading-5 text-white opacity-[var(--found)]" style={{ left: `${MOMENT * 100}%` }}>
              {eventTime}
            </span>
          </span>
          <span className="self-end font-display text-[0.95rem] font-medium text-[#0B0E11]">What each one says at {eventTime}</span>
        </div>

        <ul className="relative flex flex-col gap-6 lg:gap-2.5">
          {lanes.map((row, i) => (
            <li key={row.record} className="grid gap-2 lg:grid-cols-[15rem_minmax(0,1fr)_17rem] lg:items-center lg:gap-6">
              <div>
                <p className="font-display text-[1.05rem] font-medium leading-6 text-[#0B0E11]">{row.shortRecord ?? row.record}</p>
                <p className="text-[0.9rem] leading-5 text-[#5C6168]">{row.signalReadout}</p>
              </div>
              <div
                ref={(el) => {
                  cellRefs.current[i] = el;
                }}
                className="h-[3.75rem]"
              >
                <noscript>
                  <Strip motif={row.laneMotif ?? MOTIFS[i]} labels={row.laneLabels} />
                </noscript>
              </div>
              <p className="text-[0.98rem] font-medium leading-6 text-[#0B0E11] opacity-[var(--found)]">
                <span className="mr-2 text-[#C2361F] lg:hidden">{eventTime}</span>
                {row.reading ?? row.signalReadout}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 rounded-2xl bg-white p-6 md:p-8">
        <p className="font-display text-[1.35rem] font-medium tracking-[-0.02em] text-[#0B0E11]">One world model, {eventTime}</p>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
          {modelStates.slice(0, 4).map((state) => (
            <div key={state.label} className={`border-t-2 pt-3 ${state.alert ? "border-[#F75440]" : "border-[#0B0E11]"}`}>
              <dt className="text-[0.92rem] text-[#5C6168]">{state.label}</dt>
              <dd className={`mt-1 font-display text-[1.15rem] font-medium leading-6 md:text-[1.35rem] md:leading-7 ${state.alert ? "text-[#C2361F]" : "text-[#0B0E11]"}`}>{state.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[0.9rem] text-[#5C6168]">Illustrative trace. All four agents read the same state.</p>
      </div>
    </div>
  );
}
