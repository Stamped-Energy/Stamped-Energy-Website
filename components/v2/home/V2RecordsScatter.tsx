"use client";

import { useRef } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { centreOf, drawAnatomyPlant, fitScale, FORGE, sensorOf, type AnatomyView, type Finish, type MachineId } from "@/lib/plant/anatomy";

/**
 * Six loose shop-floor records straighten onto one clock, then plug into the machines they came from and build the plant.
 * Every trace shares the same time axis (x 0 to 1000), so the drift around lot 3307 lines up once
 * the sheets are in order. Example data, matching the lot used in the Ask AI scene.
 */

type Sheet = { x: number; y: number; w: number; h: number; r: number };

type RecordStrip = {
  id: string;
  label: string;
  source: string;
  /** Path in a 1000 x 100 box, y down */
  path: string;
  dots?: boolean;
  /** Loose position as fractions of the stage */
  desktop: Sheet;
  mobile: Sheet;
};

const WINDOW_FROM = 0.52;
const WINDOW_TO = 0.72;

function wave(points: number, y: (t: number) => number): string {
  return Array.from({ length: points }, (_, i) => {
    const t = i / (points - 1);
    return `${i === 0 ? "M" : "L"}${(t * 1000).toFixed(1)} ${y(t).toFixed(1)}`;
  }).join("");
}

function marks(at: readonly (readonly [number, number])[]): string {
  return at.map(([x, y]) => `M${x} ${y}h0.01`).join("");
}

function ticks(at: readonly (readonly [number, number])[]): string {
  return at.map(([x, h]) => `M${x} 88V${88 - h}`).join("");
}

const bump = (t: number, centre: number, width: number) => Math.exp(-(((t - centre) / width) ** 2));

const STRIPS: readonly RecordStrip[] = [
  {
    id: "heater",
    label: "Heater H1 chart",
    source: "SCADA export",
    path: wave(90, (t) => 62 + Math.sin(t * 58) * 5 + Math.sin(t * 23) * 4 - bump(t, 0.63, 0.075) * 42),
    desktop: { x: 0.02, y: 0.02, w: 0.35, h: 0.43, r: -5 },
    mobile: { x: 0, y: 0.02, w: 0.62, h: 0.25, r: -5 },
  },
  {
    id: "stops",
    label: "Press stop register",
    source: "Line register",
    path: "M0 82H180V66H204V82H541V24H566V82H592V24H622V82H640V24H668V82H684V24H706V82H1000",
    desktop: { x: 0.41, y: -0.04, w: 0.26, h: 0.36, r: 4 },
    mobile: { x: 0.42, y: 0.12, w: 0.56, h: 0.23, r: 6 },
  },
  {
    id: "energy",
    label: "Energy meter",
    source: "Sub-meter",
    path: "M0 60H90V52H190V64H300V54H410V62H520V38H590V22H660V28H725V56H830V62H920V54H1000",
    desktop: { x: 0.69, y: 0.05, w: 0.31, h: 0.41, r: -3 },
    mobile: { x: 0.03, y: 0.31, w: 0.58, h: 0.24, r: 3 },
  },
  {
    id: "handover",
    label: "Shift handover book",
    source: "Paper",
    path: ticks([
      [60, 22], [74, 34], [88, 18], [320, 26], [334, 40], [348, 30], [362, 16], [548, 46], [562, 66],
      [576, 52], [590, 70], [604, 40], [618, 58], [880, 24], [894, 34],
    ]),
    desktop: { x: 0.07, y: 0.52, w: 0.27, h: 0.42, r: 6 },
    mobile: { x: 0.4, y: 0.44, w: 0.6, h: 0.23, r: -6 },
  },
  {
    id: "lab",
    label: "Lab sheet",
    source: "Quality lab",
    path: marks([[70, 66], [180, 58], [290, 70], [400, 62], [560, 40], [640, 20], [700, 26], [850, 60], [950, 66]]),
    dots: true,
    desktop: { x: 0.37, y: 0.42, w: 0.33, h: 0.48, r: -4 },
    mobile: { x: 0.02, y: 0.6, w: 0.6, h: 0.24, r: -3 },
  },
  {
    id: "inspection",
    label: "Final inspection",
    source: "Inspection log",
    path: wave(60, (t) => 74 + Math.sin(t * 41) * 5 - bump(t, 0.68, 0.045) * 48),
    desktop: { x: 0.72, y: 0.55, w: 0.27, h: 0.4, r: 5 },
    mobile: { x: 0.38, y: 0.74, w: 0.6, h: 0.24, r: 5 },
  },
];

function Trace({ strip, className }: { strip: RecordStrip; className: string }) {
  return (
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <path
        d={strip.path}
        fill="none"
        stroke="currentColor"
        strokeWidth={strip.dots ? 9 : 1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className={className}
      />
    </svg>
  );
}

/** The machine whose sensor each record plugs into, in row order. */
const FEEDS: readonly MachineId[] = ["induction-heater", "forging-press", "bogie-furnace", "dispatch", "quench-tank", "cmm"];
const FINISHES: readonly Finish[] = ["ink", "hot"];

/** Records in order by 0.32, shared moment by 0.46, rows step aside by 0.6, plant drawn by 0.94. */
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

export function V2RecordsScatter() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const secondLineRef = useRef<HTMLDivElement>(null);
  const noteRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rows = useRef({ right: 0, rowH: 0 });

  usePlantSprites(trackRef, FORGE, FINISHES);

  const progress = useTrack(trackRef, (p) => {
    const stage = stageRef.current;
    if (!stage) return;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const wide = window.innerWidth >= 768;
    const aside = step(p, 0.48, 0.61);
    const rowsW = lerp(W, wide ? W * 0.31 : W, aside);
    const rowsH = lerp(H, wide ? H : H * 0.4, aside);
    const rowH = rowsH / STRIPS.length;
    const labelW = wide ? lerp(Math.min(230, W * 0.2), 158, aside) : lerp(0, 128, aside);
    rows.current = { right: rowsW, rowH };

    stripRefs.current.forEach((el, i) => {
      if (!el) return;
      const sheet = wide ? STRIPS[i].desktop : STRIPS[i].mobile;
      // Sheets leave one after another, so the eye can follow them into order.
      const k = step(p, 0.03 + i * 0.02, 0.24 + i * 0.02);
      const float = (1 - k) * (0.3 - p) * (i % 2 ? 90 : 45);
      el.style.width = `${lerp(sheet.w * W, rowsW, k).toFixed(1)}px`;
      el.style.height = `${lerp(sheet.h * H, rowH, k).toFixed(1)}px`;
      el.style.transform = `translate3d(${lerp(sheet.x * W, 0, k).toFixed(1)}px, ${(lerp(sheet.y * H, i * rowH, k) + float).toFixed(1)}px, 0) rotate(${((1 - k) * sheet.r).toFixed(2)}deg)`;
      el.style.setProperty("--paper", (1 - smootherstep((k - 0.45) / 0.5)).toFixed(3));
      el.style.setProperty("--row", smootherstep((k - 0.6) / 0.4).toFixed(3));
      const plot = el.querySelector<HTMLElement>("[data-plot]");
      if (plot) {
        plot.style.left = `${lerp(20, labelW, k).toFixed(1)}px`;
        plot.style.right = `${lerp(20, 0, k).toFixed(1)}px`;
        plot.style.top = `${lerp(74, wide ? 10 : lerp(26, 5, aside), k).toFixed(1)}px`;
        plot.style.bottom = `${lerp(20, wide ? 10 : 6, k).toFixed(1)}px`;
      }
      const label = el.querySelector<HTMLElement>("[data-label]");
      if (label && !wide) label.style.top = `${lerp(16, 9, aside).toFixed(1)}px`;
    });

    // One moment sweeps across the finished clock and stops where every record moved.
    const sweep = step(p, 0.33, 0.44);
    const from = lerp(0, WINDOW_FROM, sweep);
    const to = lerp(0.02, WINDOW_TO, sweep);
    stage.style.setProperty("--from", `${(from * 100).toFixed(2)}%`);
    stage.style.setProperty("--to", `${((1 - to) * 100).toFixed(2)}%`);
    stage.style.setProperty("--found", step(p, 0.31, 0.35).toFixed(3));
    if (windowRef.current) {
      windowRef.current.style.left = `${(labelW + from * (rowsW - labelW)).toFixed(1)}px`;
      windowRef.current.style.width = `${((to - from) * (rowsW - labelW)).toFixed(1)}px`;
      windowRef.current.style.height = `${rowsH.toFixed(1)}px`;
    }
    if (secondLineRef.current) secondLineRef.current.style.opacity = lerp(0.2, 1, step(p, 0.48, 0.6)).toFixed(3);
    const notes = [1 - step(p, 0.18, 0.26), step(p, 0.4, 0.46) * (1 - step(p, 0.52, 0.57)), step(p, 0.84, 0.93)];
    noteRefs.current.forEach((el, i) => {
      if (el) el.style.opacity = notes[i].toFixed(3);
    });
  });

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const p = progress.current;
    if (p < 0.5) return;
    const wide = window.innerWidth >= 768;
    const grown = step(p, 0.6, 1);
    const boxW = wide ? w * 0.67 : w * 1.12;
    const boxH = wide ? h * 1.04 : h * 0.6;
    const view: AnatomyView = {
      scale: fitScale(FORGE, boxW, boxH) * lerp(1.16, 1, grown),
      cx: wide ? w * 0.66 : w * 0.5,
      cy: wide ? h * 0.55 : h * 0.76,
      focus: centreOf(FORGE),
    };
    drawAnatomyPlant(ctx, FORGE, view, {
      finish: "ink",
      floor: step(p, 0.56, 0.68),
      flow: seconds * 0.012,
      parts: step(p, 0.88, 0.96),
      build: (_, i) => step(p, 0.63 + i * 0.022, 0.75 + i * 0.022),
      // A machine lights up as its record arrives, then settles.
      hot: (id) => {
        const i = FEEDS.indexOf(id);
        return i < 0 ? 0 : step(p, 0.72 + i * 0.012, 0.77 + i * 0.012) * (1 - step(p, 0.84 + i * 0.01, 0.93 + i * 0.01)) * 0.85;
      },
    });

    // Each record leaves its row and runs to the machine it describes.
    const { right, rowH } = rows.current;
    const settled = step(p, 0.86, 0.96);
    FEEDS.forEach((station, i) => {
      const reach = step(p, 0.54 + i * 0.012, 0.7 + i * 0.012);
      if (reach <= 0) return;
      const end = sensorOf(FORGE, station, view);
      const start = wide ? { x: right + 8, y: rowH * (i + 0.5) } : { x: w * (0.12 + i * 0.152), y: rowH * 6 + 4 };
      const c1 = wide ? { x: lerp(start.x, end.x, 0.55), y: start.y } : { x: start.x, y: lerp(start.y, end.y, 0.6) };
      const c2 = { x: end.x, y: lerp(start.y, end.y, 0.35) };
      const at = (t: number) => {
        const u = 1 - t;
        return {
          x: u * u * u * start.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * end.x,
          y: u * u * u * start.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * end.y,
        };
      };
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      for (let n = 1; n <= 40; n += 1) {
        const q = at((n / 40) * reach);
        ctx.lineTo(q.x, q.y);
      }
      ctx.strokeStyle = `rgba(247,84,64,${lerp(1, 0.42, settled).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // New readings keep arriving after the model is drawn.
      const dots = reach < 1 ? [reach] : [(seconds * 0.24 + i * 0.17) % 1, (seconds * 0.24 + i * 0.17 + 0.5) % 1];
      ctx.fillStyle = "#F75440";
      for (const t of dots) {
        const q = at(t);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  });

  return (
    <section
      ref={trackRef}
      id="records"
      data-nav-theme="light"
      className="relative min-h-[330svh] scroll-mt-20 bg-white motion-reduce:min-h-0 md:min-h-[400svh]"
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[620px] flex-col overflow-hidden pb-8 pt-24 md:pb-10 md:pt-28">
        <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-5 sm:px-6 lg:px-10">
          <div className="relative z-10 font-display text-[clamp(1.75rem,4vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.036em] text-on-surface">
            <RevealHeading className="value-proposition">Your plant already keeps the records.</RevealHeading>
            <div ref={secondLineRef} style={{ opacity: 0.2 }}>
              <RevealHeading as="p">Stamped turns them into a world model.</RevealHeading>
            </div>
          </div>

          <div ref={stageRef} className="relative mt-7 min-h-0 flex-1 md:mt-9">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
            <div
              ref={windowRef}
              style={{ opacity: "var(--found, 0)" }}
              className="absolute top-0 rounded-lg bg-primary/[0.09]"
              aria-hidden
            />
            {STRIPS.map((strip, i) => (
              <div
                key={strip.id}
                ref={(el) => {
                  stripRefs.current[i] = el;
                }}
                className="absolute left-0 top-0 will-change-transform"
                style={{
                  width: `${strip.desktop.w * 100}%`,
                  height: `${strip.desktop.h * 100}%`,
                  transform: `rotate(${strip.desktop.r}deg)`,
                }}
              >
                <div
                  className="absolute inset-0 rounded-xl border border-black/[0.09] bg-white shadow-[0_18px_44px_-12px_rgba(11,14,17,0.16)]"
                  style={{ opacity: "var(--paper, 1)" }}
                  aria-hidden
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-px bg-outline-variant"
                  style={{ opacity: "var(--row, 0)" }}
                  aria-hidden
                />
                <div data-label className="absolute left-5 top-4 md:left-[calc(var(--paper,1)*1.25rem)]">
                  <p className="whitespace-nowrap font-display text-[0.84rem] font-medium leading-tight tracking-[-0.01em] text-on-surface md:text-[0.98rem]">
                    {strip.label}
                  </p>
                  <p className="mt-1 hidden whitespace-nowrap text-[0.8rem] text-on-surface-variant md:block">
                    {strip.source}
                  </p>
                </div>
                <div data-plot className="absolute bottom-5 left-5 right-5 top-[74px]">
                  <Trace strip={strip} className="text-on-surface" />
                  <div
                    className="absolute inset-0"
                    style={{
                      opacity: "var(--found, 0)",
                      clipPath: "inset(-20px var(--to, 100%) -20px var(--from, 0%))",
                    }}
                  >
                    <Trace strip={strip} className="text-primary" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="relative mt-5 h-[3.2rem] font-display text-[1rem] font-medium leading-snug tracking-[-0.015em] text-on-surface md:h-[2rem] md:text-[1.2rem]">
            {[
              "Six records from one shift, each kept by a different team.",
              "Lined up, they all moved at the same moment.",
              "Together they draw the whole plant, and keep it current.",
            ].map((note, i) => (
              <p
                key={note}
                ref={(el) => {
                  noteRefs.current[i] = el;
                }}
                style={{ opacity: i === 0 ? 1 : 0 }}
                className="absolute inset-x-0 top-0"
              >
                {note} <span className="font-normal text-on-surface-variant">Example data.</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
