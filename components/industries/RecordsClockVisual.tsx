"use client";

import { useEffect, useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import type { IndustryModelState, IndustryRecordRow } from "@/lib/content/industry-page-types";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

const INK = "#0B0E11";
const HOT = "#F75440";
const QUIET = "#C8C8C8";
const TINT = "#FFF0EC";

/** Where the shared moment sits on every strip, and how far out each record starts before it is aligned. */
const MOMENT = 0.62;
const OFF = [0.14, -0.18, 0.22, -0.11, 0.17] as const;
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const noise = (i: number) => {
  const v = Math.sin(i * 91.7 + 3.1) * 43758.5453;
  return v - Math.floor(v);
};

export type RecordsIndustry = "automotive" | "steel" | "cement" | "pharma" | "chemicals" | "plastics";
type Motif = NonNullable<IndustryRecordRow["laneMotif"]>;
const MOTIFS: readonly Motif[] = ["trace", "samples", "runs", "energy", "orders"];

/** Each process has its own trace and its own spread of lab readings. All of them change at the shared moment. */
const PATTERNS: Record<RecordsIndustry, { trace: (t: number) => number; sample: (i: number) => number; flagged: number; peak: boolean }> = {
  automotive: {
    trace: (t) => 0.66 + Math.sin(t * 23) * 0.035 - 0.46 * Math.exp(-((t / 0.055) ** 2)),
    sample: (i) => 0.3 + noise(i + 40) * 0.22,
    flagged: 0.8,
    peak: false,
  },
  steel: {
    trace: (t) => {
      const climb = 1 / (1 + Math.exp(-(t + 0.09) / 0.035));
      const cool = 1 / (1 + Math.exp(-(t - 0.13) / 0.055));
      return 0.7 - 0.48 * climb + 0.3 * cool + Math.sin(t * 38) * 0.018;
    },
    sample: (i) => 0.52 + noise(i + 12) * 0.24,
    flagged: 0.2,
    peak: true,
  },
  cement: {
    trace: (t) => 0.68 + Math.sin(t * 12 + 1) * 0.07 - 0.35 / (1 + Math.exp(-(t + 0.025) / 0.025)) + 0.12 / (1 + Math.exp(-(t - 0.22) / 0.06)),
    sample: (i) => 0.4 + Math.cos(i * 1.3) * 0.12,
    flagged: 0.82,
    peak: true,
  },
  pharma: {
    trace: (t) => 0.72 - 0.08 * Math.tanh((t + 0.45) * 3) - 0.46 * Math.exp(-(((t - 0.015) / (t < 0 ? 0.1 : 0.2)) ** 2)) + Math.sin(t * 30) * 0.012,
    sample: (i) => 0.26 + clamp((i + 12) / 24) * 0.2 + noise(i + 7) * 0.1,
    flagged: 0.8,
    peak: true,
  },
  chemicals: {
    trace: (t) => 0.62 + Math.sin(t * 17 + 2.2) * 0.055 + Math.cos(t * 7) * 0.035 - 0.41 * Math.exp(-((t / 0.08) ** 2)) - (t > 0 ? 0.06 * Math.exp(-t * 3) : 0),
    sample: (i) => 0.55 + Math.sin(i * 0.9) * 0.16,
    flagged: 0.2,
    peak: true,
  },
  plastics: {
    // Shot by shot: each cycle fills, holds and recovers, and the cushion drifts after the shared moment.
    trace: (t) => {
      const phase = ((t + 0.62) / 0.075) % 1;
      const cycle = phase < 0.18 ? 0.7 - 1.6 * phase : phase < 0.55 ? 0.41 + 0.12 * (phase - 0.18) : 0.455 + 0.55 * (phase - 0.55);
      const drift = t > 0 ? 0.07 * (1 - Math.exp(-t * 6)) : 0;
      return cycle + drift + Math.sin(t * 140) * 0.004;
    },
    sample: (i) => 0.34 + noise(i + 21) * 0.18,
    flagged: 0.8,
    peak: true,
  },
};

const THRESHOLD: Record<RecordsIndustry, number> = { automotive: 0.68, steel: 0.36, cement: 0.68, pharma: 0.68, chemicals: 0.36, plastics: 0.68 };
const SAMPLE_PITCH: Record<RecordsIndustry, number> = { automotive: 0.105, steel: 0.085, cement: 0.125, pharma: 0.095, chemicals: 0.115, plastics: 0.09 };

type Block = { t: number; pitch: number; label: string; hit: boolean };

/** The blocks of a run or order lane, centred on the shared moment. */
function blocksFor(row: IndustryRecordRow, motif: Motif): Block[] {
  const runs = row.laneLabels ?? ["Run 41", "Run 42", "Run 43", "Stop", "Run 44", "Run 45"];
  const orders = row.laneLabels ?? ["3303", "3305", "3307", "3309"];
  const names = motif === "runs" ? runs : orders;
  const centre = motif === "runs" ? runs.findIndex((l) => l === "Stop" || l === "Hold" || l === "Change") : 2;
  const pitch = motif === "runs" ? 0.19 : 0.27;
  return Array.from({ length: 17 }, (_, n) => n - 8)
    .filter((i) => Math.abs(i) <= 5)
    .map((i) => ({ t: i * pitch, pitch, label: names[centre + i] ?? "", hit: i === 0 }));
}

function energyAt(i: number, peak: boolean) {
  const near = Math.abs(i) <= 1;
  if (!peak) return near ? 0.18 : 0.4 + noise(i) * 0.25;
  if (near) return i === 0 ? 0.72 : 0.65;
  return 0.22 + noise(i) * 0.24;
}

/** A finished strip for readers without JavaScript. Text is HTML so it keeps its size and shape at every width. */
function Strip({ row, motif, industry }: { row: IndustryRecordRow; motif: Motif; industry: RecordsIndustry }) {
  const pattern = PATTERNS[industry];
  const x = (t: number) => (MOMENT + t) * 1000;
  const path = (from: number, to: number) => {
    const n = Math.max(2, Math.ceil((to - from) * 300));
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = lerp(from, to, i / n);
      return (i ? "L" : "M") + x(t).toFixed(1) + " " + (pattern.trace(t) * 60).toFixed(2);
    }).join("");
  };
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[10px] bg-white" aria-hidden>
      {motif === "trace" ? (
        <svg viewBox="0 0 1000 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d={path(-0.63, 0.39)} fill="none" stroke={INK} strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
          <path d={path(-0.08, 0.08)} fill="none" stroke={HOT} strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ) : null}
      {motif === "samples" ? (
        <>
          <div className="absolute inset-x-0 border-t border-dashed border-[#0B0E11]/35" style={{ top: THRESHOLD[industry] * 60 + "px" }} />
          {Array.from({ length: 25 }, (_, n) => n - 12).map((i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: (MOMENT + i * SAMPLE_PITCH[industry]) * 100 + "%",
                top: (i ? pattern.sample(i) : pattern.flagged) * 60,
                width: i ? 7 : 11,
                height: i ? 7 : 11,
                background: i ? INK : HOT,
              }}
            />
          ))}
        </>
      ) : null}
      {motif === "runs" || motif === "orders"
        ? blocksFor(row, motif)
            .filter((b) => Math.abs(b.t) < 1)
            .map((b) => {
              const left = MOMENT + b.t - b.pitch / 2;
              const right = left + b.pitch;
              const visible = Math.max(0, Math.min(1, right) - Math.max(0, left));
              const inside = b.label.length > 0 && visible >= b.pitch * 0.7;
              return (
                <span
                  key={b.t}
                  className={"absolute top-[13px] flex h-[34px] items-center justify-center overflow-hidden rounded-[5px] text-[12px] font-medium lg:text-[13px] " + (b.hit ? "border-[1.5px] border-[#F75440] bg-[#FFF0EC] text-[#0B0E11]" : "bg-[#EBEBEB] text-[#0B0E11]") + " " + (motif === "orders" ? "font-mono" : "font-sans")}
                  style={{ left: left * 100 + "%", width: "calc(" + b.pitch * 100 + "% - 3px)" }}
                >
                  {inside ? (
                    <span
                      className="absolute inset-y-0 flex items-center justify-center whitespace-nowrap"
                      style={{
                        left: (Math.max(0, -left) / b.pitch) * 100 + "%",
                        right: (Math.max(0, right - 1) / b.pitch) * 100 + "%",
                      }}
                    >
                      {b.label}
                    </span>
                  ) : null}
                </span>
              );
            })
        : null}
      {motif === "energy"
        ? Array.from({ length: 43 }, (_, n) => n - 21).map((i) => {
            const v = energyAt(i, pattern.peak);
            return (
              <span
                key={i}
                className="absolute -translate-x-1/2 rounded-[2px]"
                style={{
                  left: (MOMENT + i * 0.047) * 100 + "%",
                  top: 60 * (0.84 - v),
                  width: "3.4%",
                  height: 60 * v,
                  background: Math.abs(i) <= 1 ? HOT : "#B5B5B5",
                }}
              />
            );
          })
        : null}
      {gapsFor(motif, pattern).map(([a, b]) => (
        <span key={a} className="absolute bg-[#F75440]" style={{ left: MOMENT * 100 + "%", top: a, height: b - a, width: 1.5 }} />
      ))}
    </div>
  );
}

/** The shared line stops at each marked point or block and starts again below it. */
function gapsFor(motif: Motif, pattern: (typeof PATTERNS)[RecordsIndustry]): [number, number][] {
  if (motif === "trace") return [[0, 4], [pattern.trace(0) * 60 + 6, 60]];
  if (motif === "samples") return [[0, pattern.flagged * 60 - 8], [pattern.flagged * 60 + 8, 60]];
  if (motif === "energy") return [[0, 60 * (0.84 - energyAt(0, pattern.peak)) - 3], [51, 60]];
  return [[0, 12], [48, 60]];
}

type RecordsClockVisualProps = {
  rows: readonly IndustryRecordRow[];
  eventTime?: string;
  modelStates?: readonly IndustryModelState[];
  industry?: RecordsIndustry;
};

/**
 * Five records of one morning, each out of step, slide until one moment sits under one line on all
 * of them. Beside each strip is what it says at that moment, and below is what the model makes of it.
 */
export function RecordsClockVisual({ rows, eventTime = "11:40", modelStates = [], industry = "automotive" }: RecordsClockVisualProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lanes = rows.slice(0, 5);
  const pattern = PATTERNS[industry];

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const mono = getComputedStyle(el).getPropertyValue("--font-mono").trim();
    if (mono) void document.fonts.load("500 12px " + mono).catch(() => {});
  }, []);

  const progress = useTrack(
    trackRef,
    (p) => {
      trackRef.current?.style.setProperty("--found", step(p, 0.55, 0.78).toFixed(3));
    },
    { start: "top 80%", end: "center 52%", restAt: 1, keep: true },
  );

  usePlantCanvas(canvasRef, (ctx) => {
    const stage = stageRef.current?.getBoundingClientRect();
    if (!stage) return;
    const p = progress.current;
    const cs = getComputedStyle(ctx.canvas);
    const mono = cs.getPropertyValue("--font-mono").trim() || "monospace";
    const sans = cs.getPropertyValue("--font-sans").trim() || cs.fontFamily;
    const size = stage.width < 700 ? 12 : 13;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    lanes.forEach((row, i) => {
      const cell = cellRefs.current[i]?.getBoundingClientRect();
      if (!cell) return;
      const [cx, cy, cw, ch] = [cell.left - stage.left, cell.top - stage.top, cell.width, cell.height];
      const fit = step(p, 0.05 + i * 0.07, 0.3 + i * 0.07);
      const shift = lerp(OFF[i], 0, fit);
      const x = (t: number) => cx + (MOMENT + shift + t) * cw;
      const hot = fit > 0.95 ? HOT : QUIET;
      const motif = row.laneMotif ?? MOTIFS[i];
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 10);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.clip();

      if (motif === "trace") {
        const draw = (from: number, to: number, colour: string, width: number) => {
          ctx.strokeStyle = colour;
          ctx.lineWidth = width;
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.beginPath();
          const n = Math.ceil(Math.abs(to - from) * 300);
          for (let k = 0; k <= n; k += 1) {
            const t = lerp(from, to, k / n);
            if (k === 0) ctx.moveTo(x(t), cy + ch * pattern.trace(t));
            else ctx.lineTo(x(t), cy + ch * pattern.trace(t));
          }
          ctx.stroke();
        };
        draw(-1.3, 1.3, INK, 1.75);
        draw(-0.08, 0.08, hot, 2.5);
      } else if (motif === "samples") {
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = "rgba(11,14,17,0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy + ch * THRESHOLD[industry]);
        ctx.lineTo(cx + cw, cy + ch * THRESHOLD[industry]);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let k = -16; k <= 16; k += 1) {
          ctx.fillStyle = k ? INK : hot;
          ctx.beginPath();
          ctx.arc(x(k * SAMPLE_PITCH[industry]), cy + ch * (k ? pattern.sample(k) : pattern.flagged), k ? 3.5 : 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (motif === "runs" || motif === "orders") {
        ctx.font = "500 " + size + "px " + (motif === "orders" ? mono : sans);
        for (const b of blocksFor(row, motif)) {
          const w = b.pitch * cw;
          const left = x(b.t) - w / 2;
          const top = cy + ch * 0.22;
          const bh = ch * 0.56;
          ctx.beginPath();
          ctx.roundRect(left, top, Math.max(1, w - 3), bh, 5);
          ctx.fillStyle = b.hit ? (fit > 0.95 ? TINT : "#EBEBEB") : "#EBEBEB";
          ctx.fill();
          if (b.hit) {
            ctx.strokeStyle = hot;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          if (!b.label) continue;
          const visibleLeft = Math.max(left, cx);
          const visibleRight = Math.min(left + w - 3, cx + cw);
          const centre = (visibleLeft + visibleRight) / 2;
          const tw = ctx.measureText(b.label).width;
          // Centre a label in the visible part of its block, and only when the whole label fits there.
          if (tw > visibleRight - visibleLeft - 10) continue;
          ctx.fillStyle = INK;
          ctx.fillText(b.label, centre, top + bh / 2 + 1);
        }
      } else if (motif === "energy") {
        const w = 0.034 * cw;
        for (let k = -28; k < 29; k += 1) {
          const v = energyAt(k, pattern.peak);
          ctx.fillStyle = Math.abs(k) <= 1 ? hot : "#B5B5B5";
          ctx.beginPath();
          ctx.roundRect(x(k * 0.047) - w / 2, cy + ch * (0.84 - v), w, ch * v, 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });

    // One line through every record at the shared moment, interrupted around the marked blocks and points.
    const first = cellRefs.current[0]?.getBoundingClientRect();
    if (!first) return;
    const lx = first.left - stage.left + first.width * MOMENT;
    ctx.strokeStyle = HOT;
    ctx.globalAlpha = clamp((p - 0.45) / 0.2);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const desktop = window.innerWidth >= 1024;
    lanes.forEach((row, i) => {
      const cell = cellRefs.current[i]?.getBoundingClientRect();
      if (!cell) return;
      const cy = cell.top - stage.top;
      const scale = cell.height / 60;
      const motif = row.laneMotif ?? MOTIFS[i];
      for (const [a, b] of gapsFor(motif, pattern)) {
        ctx.moveTo(lx, cy + a * scale);
        ctx.lineTo(lx, cy + b * scale);
      }
      ctx.moveTo(lx, cy + (desktop && i === 0 ? -8 : 0));
      ctx.lineTo(lx, cy);
      const next = cellRefs.current[i + 1]?.getBoundingClientRect();
      if (desktop) {
        const end = next ? next.top - stage.top : cy + cell.height + 6;
        ctx.moveTo(lx, cy + cell.height);
        ctx.lineTo(lx, end);
      }
    });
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
            <span className="absolute -translate-x-1/2 rounded-full border border-[#F75440] bg-[#FFF0EC] px-3 py-[3px] font-mono text-[12px] font-medium leading-5 text-[#C2361F] opacity-[var(--found)]" style={{ left: MOMENT * 100 + "%" }}>
              {eventTime}
            </span>
          </span>
          <span className="self-end text-[0.95rem] font-medium text-[#0B0E11]">
            What each one says at <span className="font-mono text-[13px]">{eventTime}</span>
          </span>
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
                className="relative h-[3.75rem]"
              >
                <noscript>
                  <Strip row={row} motif={row.laneMotif ?? MOTIFS[i]} industry={industry} />
                </noscript>
              </div>
              <p className="text-[0.98rem] font-medium leading-6 text-[#0B0E11] lg:opacity-[var(--found)]">
                <span className="mr-2 font-mono text-[12px] text-[#C2361F] lg:hidden">{eventTime}</span>
                {row.reading ?? row.signalReadout}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 rounded-2xl bg-white p-6 md:p-8">
        <p className="text-[1.35rem] font-medium tracking-[-0.02em] text-[#0B0E11]">
          One world model, <span className="font-mono text-[1.05rem]">{eventTime}</span>
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
          {modelStates.slice(0, 4).map((state) => (
            <div key={state.label} className={"border-t-2 pt-3 " + (state.alert ? "border-[#F75440]" : "border-[#0B0E11]")}>
              <dt className="text-[0.92rem] text-[#5C6168]">{state.label}</dt>
              <dd className={"mt-1 text-pretty font-display text-[1.15rem] font-medium leading-6 md:text-[1.35rem] md:leading-7 " + (state.alert ? "text-[#C2361F]" : "text-[#0B0E11]")}>
                {state.value.replace(/(\d) (kWh|kW|GJ\/h|kcal\/kg|t\/h|mm|kg|t|min|h|°C)(?=\W|$)/g, "$1\u00a0$2")}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[0.9rem] text-[#5C6168]">All four agents read the same state.</p>
      </div>
    </div>
  );
}
