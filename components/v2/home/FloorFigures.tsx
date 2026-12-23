"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { v2HomeContent } from "@/lib/content";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

const { items, source, targetSource } = v2HomeContent.figures;

/** A hundred marks, plus the fifteen that a better process adds. */
const MARKS = 115;
type Mark = { x: number; y: number; w: number; h: number; r: number; hot: number; hollow: number; show: number };
type Layout = (i: number, done: number, w: number, h: number) => Mark;

const mark = (m: Partial<Mark> & { x: number; y: number; w: number; h: number }): Mark => ({ r: 2, hot: 0, hollow: 0, show: 1, ...m });

/** Scrap: a tray of a hundred bad parts. Forty of them never happen. */
const scrap: Layout = (i, done, w, h) => {
  const cols = w > h * 1.6 ? 20 : 10;
  const rows = 100 / cols;
  const cell = Math.min(w / cols, h / rows);
  const d = cell * 0.7;
  const n = Math.min(i, 99);
  const [c, r] = [Math.floor(n / rows), n % rows];
  const gone = i >= 60 ? done : 0;
  const x = (w / cols) * (c + 0.5);
  return mark({ x: x - d / 2, y: h / 2 + (r - (rows - 1) / 2) * cell - d / 2, w: d, h: d, r: d / 2, hot: gone, hollow: gone, show: i < 100 ? 1 : 0 });
};

/** Downtime: seven stops along a week, a hundred marks long in all. The ends of the stops fall flat, because the line is running. */
const STOPS = [[0.02, 18, 5], [0.17, 9, 3], [0.28, 24, 8], [0.49, 7, 2], [0.59, 15, 4], [0.75, 11, 3], [0.88, 16, 5]] as const;
const PLACE = STOPS.flatMap(([at, long, saved]) => Array.from({ length: long }, (_, n) => ({ at, n, saved: n >= long - saved })));
const downtime: Layout = (i, done, w, h) => {
  const { at, n, saved } = PLACE[Math.min(i, 99)];
  const pitch = w / 160;
  const flat = saved ? done : 0;
  const tall = lerp(h * 0.72, Math.max(4, h * 0.022), flat);
  return mark({ x: at * w + n * pitch, y: h * 0.86 - tall, w: lerp(pitch * 0.58, pitch * 1.05, flat), h: tall, r: 1, hot: flat, show: i < 100 ? 1 : 0 });
};

/** Process efficiency: five rows of good output from the same machines. Each row grows by three. */
const output: Layout = (i, done, w, h) => {
  const extra = i >= 100;
  const row = i % 5;
  const col = Math.floor(i / 5);
  const pitch = w / 23;
  const tall = Math.min(h / 5, pitch * (w > h * 1.6 ? 1.5 : 3.6));
  return mark({ x: col * pitch, y: h / 2 + (row - 2) * tall - tall * 0.36, w: pitch * 0.72, h: tall * 0.72, r: Math.min(5, pitch * 0.14), hot: extra ? 1 : 0, show: extra ? done : 1 });
};

/** Energy: a load curve through the day, one block for each per cent. The peaks come off. */
const LOAD = [3, 3, 4, 4, 6, 8, 8, 7, 5, 4, 4, 5, 7, 8, 8, 5, 3, 3, 3, 2] as const;
const BLOCKS = LOAD.flatMap((tall, c) => Array.from({ length: tall }, (_, r) => ({ c, r, off: r >= 6 }))).sort((a, b) => Number(a.off) - Number(b.off));
const energy: Layout = (i, done, w, h) => {
  const { c, r, off } = BLOCKS[Math.min(i, BLOCKS.length - 1)];
  const [cw, ch] = [w / LOAD.length, h / 8.6];
  const gone = off ? done : 0;
  return mark({ x: c * cw + cw * 0.08, y: h - (r + 1) * ch + ch * 0.1 - gone * ch * 0.45, w: cw * 0.84, h: ch * 0.8, r: Math.min(5, cw * 0.1), hot: gone, hollow: gone, show: i < BLOCKS.length ? 1 : 0 });
};

/** Orders on time: a week of a hundred orders. Seventy-five are on time, fifteen more climb out of the late row, and ten stay late. */
const orders: Layout = (i, done, w, h) => {
  const saved = i >= 75 && i < 90;
  const late = i >= 90 && i < 100;
  const n = saved ? i - 75 : late ? i - 90 : i;
  const cols = 5;
  const slot = Math.floor(n / 5);
  const [cw, ch] = [w / 5, h / 5.4];
  const bw = (cw * 0.88) / cols;
  const c = saved ? slot : late ? 3 + slot : slot % cols;
  const kept = h - ((saved ? 3 : Math.floor(slot / cols)) + 2.1) * ch;
  const y = saved ? lerp(h - ch * 0.86, kept, done) : late ? h - ch * 0.86 : kept;
  return mark({ x: (n % 5) * cw + c * bw, y, w: bw * 0.86, h: ch * 0.78, r: Math.min(5, bw * 0.08), hot: saved ? 1 : 0, hollow: late ? 1 : saved ? 1 - clamp(done * 5) : 0, show: i < 100 ? 1 : 0 });
};

const LAYOUTS: readonly Layout[] = [scrap, downtime, output, energy, orders];
const UNITS = [
  "Each mark is one per cent of today's scrap.",
  "Each mark is one per cent of today's downtime.",
  "Each mark is one per cent of what the process gives today.",
  "Each mark is one per cent of today's energy cost.",
  "Each mark is one order in a hundred. The orange ones would have been late.",
] as const;
/** Reduced motion: one finished picture per figure. */
const STILLS = [0.135, 0.335, 0.535, 0.735, 1] as const;

const tint = (t: number) => `rgb(${[11, 14, 17].map((v, k) => Math.round(lerp(v, [247, 84, 64][k], clamp(t)))).join(",")})`;

/** The approved figures and one target. The same hundred marks rearrange into what each figure is about, and its share changes. */
export function FloorFigures() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bigRefs = useRef<(HTMLDivElement | null)[]>([]);
  const listRefs = useRef<(HTMLLIElement | null)[]>([]);
  const sourceRef = useRef<HTMLDivElement>(null);

  const progress = useTrack(
    trackRef,
    (p) => {
      const x = clamp(p, 0, 0.9999) * items.length;
      items.forEach((item, i) => {
        const on = sampleWindow(x - i, [i ? -0.1 : -2, i ? 0.06 : -1, i === items.length - 1 ? 8 : 0.82, i === items.length - 1 ? 9 : 0.94]);
        const big = bigRefs.current[i];
        if (big) {
          big.style.opacity = on.toFixed(3);
          big.style.transform = `translate3d(0, ${((1 - on) * (x > i ? -18 : 18)).toFixed(1)}px, 0)`;
        }
        listRefs.current[i]?.style.setProperty("--fill", clamp(x - i).toFixed(3));
        listRefs.current[i]?.style.setProperty("--on", on.toFixed(3));
        // A target never shares the screen with the line about measured plants.
        if ("target" in item) sourceRef.current?.style.setProperty("--aim", on.toFixed(3));
      });
    },
    { restSteps: STILLS },
  );

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const x = clamp(progress.current, 0, 0.9999) * LAYOUTS.length;
    const n = Math.floor(x);
    const f = x - n;
    const last = n === LAYOUTS.length - 1;
    for (let i = 0; i < MARKS; i += 1) {
      const late = ((i * 37) % 100) / 100;
      const done = smootherstep((f - 0.16 - late * 0.16) / 0.26);
      const a = LAYOUTS[n](i, done, w, h);
      // Like a flip board, left to right: a mark folds shut in its place, and the next figure opens in its own.
      const m = { ...a };
      const shut = last ? 0 : clamp((f - 0.78 - (a.x / w) * 0.1) / 0.045);
      const open = n || f > 0.2 ? clamp((f + 0.06 - (a.x / w) * 0.1) / 0.05) : 1;
      const fold = Math.min(1 - shut, open);
      m.y += (m.h * (1 - fold)) / 2;
      m.h *= fold;
      if (m.show < 0.01 || fold < 0.02) continue;
      const colour = tint(m.hot);
      ctx.globalAlpha = m.show;
      const outline = () => {
        ctx.beginPath();
        ctx.roundRect(m.x, m.y, Math.max(1, m.w), Math.max(1, m.h), Math.max(0, m.r));
      };
      outline();
      if (m.hollow < 0.99) {
        ctx.globalAlpha = m.show * (1 - m.hollow);
        ctx.fillStyle = colour;
        ctx.fill();
        if (n >= 2 && fold > 0.9 && m.h > 16) {
          // Trays carry a lip, energy blocks a seam, and job cards two written lines.
          ctx.strokeStyle = "rgba(255,255,255,0.42)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (n === 2) ctx.rect(m.x + m.w * 0.14, m.y + m.h * 0.14, m.w * 0.72, m.h * 0.72);
          if (n === 3) {
            ctx.moveTo(m.x, m.y + m.h * 0.28);
            ctx.lineTo(m.x + m.w, m.y + m.h * 0.28);
          }
          if (n === 4)
            for (const [y, long] of [[0.24, 0.62], [0.42, 0.36 + ((i * 7) % 5) * 0.07]] as const) {
              ctx.moveTo(m.x + m.w * 0.18, m.y + m.h * y);
              ctx.lineTo(m.x + m.w * (0.18 + long), m.y + m.h * y);
            }
          ctx.stroke();
        }
        // Round marks are parts, so they have a bore.
        const round = clamp((m.r / Math.max(1, m.w) - 0.36) / 0.12);
        if (round > 0.02 && m.w > 12) {
          ctx.fillStyle = "#FFFFFF";
          ctx.globalAlpha *= round;
          ctx.beginPath();
          ctx.arc(m.x + m.w / 2, m.y + m.h / 2, m.w * 0.17, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.4)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(m.x + m.w / 2, m.y + m.h / 2, m.w * 0.33, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (m.hollow > 0.01) {
        ctx.globalAlpha = m.show * m.hollow;
        outline();
        ctx.strokeStyle = colour;
        ctx.lineWidth = 1.75;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  });

  return (
    <section ref={trackRef} id="results" data-nav-theme="light" className="relative min-h-[440svh] scroll-mt-20 bg-white md:min-h-[520svh]">
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden pb-7 pt-24 md:pb-10 md:pt-28">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 sm:px-6 lg:px-10">
          <div className="relative h-[12.6rem] shrink-0 md:h-[13.5rem]" aria-hidden>
            {items.map((item, i) => (
              <div
                key={item.label}
                ref={(el) => {
                  bigRefs.current[i] = el;
                }}
                style={{ opacity: i ? 0 : 1 }}
                className="absolute inset-0 flex flex-col justify-between gap-3 md:flex-row md:items-end md:gap-12"
              >
                <p className="font-display font-medium leading-[0.86] tracking-[-0.03em] text-on-surface">
                  <span className="block text-[1.3rem] leading-none tracking-[-0.02em] md:text-[1.8rem]">Up to</span>
                  <span className={`mt-2 inline-block text-[clamp(5.6rem,14vw,12rem)] leading-[0.82] tracking-[-0.065em] text-primary md:mt-3 ${item.value.startsWith("1") ? "-ml-[0.07em]" : ""}`}>{item.value}</span>
                  <span className="mt-3 block text-[clamp(1.45rem,3.2vw,3rem)] leading-none tracking-[-0.035em] md:ml-6 md:mt-0 md:inline">{item.label}</span>
                </p>
                <div className="text-[1rem] leading-6 md:max-w-[19rem] md:text-[1.08rem] md:leading-7">
                  <p className="text-on-surface">{item.note}</p>
                  <p className="mt-1 hidden text-on-surface-variant md:block">{UNITS[i]}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="relative my-8 min-h-0 flex-1 md:my-10">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label="A hundred marks rearrange for each figure, and the share that a plant saves or gains turns orange." />
          </div>
          <ul className="key-numbers grid shrink-0 grid-cols-2 gap-x-5 gap-y-3 md:grid-cols-5 md:gap-x-6">
            {items.map((item, i) => (
              <li
                key={item.label}
                ref={(el) => {
                  listRefs.current[i] = el;
                }}
                style={{ ["--on" as string]: i ? 0 : 1, ["--fill" as string]: 0 }}
                className="relative border-t border-outline-variant pt-3 last:col-span-2 md:last:col-span-1 font-display font-medium tracking-[-0.018em]"
              >
                <span className="absolute -top-px left-0 h-0.5 w-full origin-left bg-primary" style={{ transform: "scaleX(var(--fill))" }} aria-hidden />
                <p className="text-[0.95rem] leading-snug text-on-surface opacity-[calc(0.62+var(--on)*0.38)] md:text-[1.05rem]">
                  Up to {item.value} {item.label}
                </p>
                {"target" in item ? <p className="mt-0.5 text-[0.86rem] font-normal text-on-surface-variant">{targetSource}</p> : null}
              </li>
            ))}
          </ul>
          <div ref={sourceRef} className="relative mt-4 shrink-0 text-[0.95rem] text-on-surface-variant">
            <p style={{ opacity: "calc(1 - var(--aim, 0))" }}>{source}</p>
            <p className="absolute inset-x-0 top-0 text-on-surface" style={{ opacity: "var(--aim, 0)" }} aria-hidden>{targetSource}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
