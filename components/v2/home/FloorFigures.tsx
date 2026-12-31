"use client";

import Link from "next/link";
import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { v2HomeContent } from "@/lib/content";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useChapters } from "@/lib/motion/useChapters";

const { items, source } = v2HomeContent.figures;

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
const LOAD = [3, 3, 3, 3, 7, 8, 8, 8, 5, 4, 3, 5, 8, 8, 8, 5, 3, 3, 3, 2] as const;
const BLOCKS = LOAD.flatMap((tall, c) => Array.from({ length: tall }, (_, r) => ({ c, r, off: r >= 5 }))).sort((a, b) => Number(a.off) - Number(b.off));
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
/** One finished picture per figure. */
const STILLS = [0.135, 0.335, 0.535, 0.735, 1] as const;

const tint = (t: number) => `rgb(${[11, 14, 17].map((v, k) => Math.round(lerp(v, [247, 84, 64][k], clamp(t)))).join(",")})`;

/** The same figures as five finished pictures, for readers without JavaScript. */
function Stills({ note, sourceNote }: { note?: string; sourceNote?: string }) {
  return (
    <section id="results" data-nav-theme="light" className="scroll-mt-20 bg-white py-20">
      <ul className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 md:grid-cols-2 lg:px-10">
        {items.map((item, n) => (
          <li key={item.label}>
            <p className="font-display text-[1.7rem] font-medium leading-tight tracking-[-0.03em] text-on-surface">
              Up to <span className="text-primary">{item.value}</span> {item.label}
            </p>
            <p className="mt-1 text-[1rem] leading-6 text-on-surface">{item.note}</p>
            {n === 0 && note ? <p className="text-[1rem] leading-6 text-on-surface-variant">{note}</p> : null}
            <svg viewBox="0 0 600 240" className="mt-4 h-auto w-full" aria-hidden>
              {Array.from({ length: MARKS }, (_, i) => LAYOUTS[n](i, 1, 600, 240)).map((m, i) =>
                m.show < 0.01 ? null : (
                  <rect key={i} x={m.x} y={m.y} width={Math.max(1, m.w)} height={Math.max(1, m.h)} rx={Math.max(0, m.r)} fill={m.hollow > 0.5 ? "none" : tint(m.hot)} stroke={m.hollow > 0.5 ? tint(m.hot) : "none"} strokeWidth="1.75" />
                ),
              )}
            </svg>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-8 max-w-[1400px] px-5 text-[0.95rem] text-on-surface-variant sm:px-6 lg:px-10">{source}</p>
      {sourceNote ? <p className="mx-auto mt-2 max-w-[1400px] px-5 text-[0.95rem] text-on-surface-variant sm:px-6 lg:px-10">{sourceNote}</p> : null}
    </section>
  );
}

/** The approved figures. The same hundred marks rearrange into what each figure is about, and its share changes. */
export function FloorFigures({ note, sourceNote }: { note?: string; sourceNote?: string } = {}) {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bigRefs = useRef<(HTMLDivElement | null)[]>([]);
  const listRefs = useRef<(HTMLLIElement | null)[]>([]);

  const player = useChapters(trackRef, {
    stills: STILLS,
    apply: (p) => {
      const x = clamp(p, 0, 0.9999) * items.length;
      items.forEach((_, i) => {
        const on = sampleWindow(x - i, [i ? -0.1 : -2, i ? 0.06 : -1, i === items.length - 1 ? 8 : 0.82, i === items.length - 1 ? 9 : 0.94]);
        const big = bigRefs.current[i];
        if (big) {
          big.style.opacity = on.toFixed(3);
          big.style.transform = `translate3d(0, ${((1 - on) * (x > i ? -18 : 18)).toFixed(1)}px, 0)`;
        }
        listRefs.current[i]?.style.setProperty("--on", on.toFixed(3));
      });
    },
  });
  const { progress, active, pick } = player;

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const x = clamp(progress.current, 0, 0.9999) * LAYOUTS.length;
    const n = Math.floor(x);
    const f = x - n;
    const last = n === LAYOUTS.length - 1;
    for (let i = 0; i < MARKS; i += 1) {
      const late = ((i * 37) % 100) / 100;
      const done = smootherstep((f - 0.16 - late * 0.16) / 0.26);
      const a = LAYOUTS[n](i, done, w, h);
      const go = last ? 0 : smootherstep((f - 0.74 - late * 0.08) / 0.18);
      const b = go > 0 ? LAYOUTS[n + 1](i, 0, w, h) : a;
      const m = go > 0 ? (Object.fromEntries((Object.keys(a) as (keyof Mark)[]).map((k) => [k, lerp(a[k], b[k], go)])) as Mark) : a;
      if (m.show < 0.01) continue;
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
    <>
    <noscript>
      <Stills note={note} sourceNote={sourceNote} />
    </noscript>
    <section ref={trackRef} id="results" data-nav-theme="light" className="relative min-h-[370svh] scroll-mt-0 bg-white md:min-h-[430svh] motion-reduce:min-h-[330svh]! [@media(scripting:none)]:hidden">
      <div className="sticky top-0 h-[100dvh] min-h-[600px] overflow-hidden pb-6 pt-20 md:min-h-[640px] md:pb-10 md:pt-28">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 sm:px-6 lg:px-10">
          <div className={`relative shrink-0 md:h-[13.5rem] ${note ? "h-[15.5rem]" : "h-[12.6rem]"}`} aria-hidden>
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
                  {i === 0 && note ? (
                    <p className="mt-1 text-on-surface-variant">{note}</p>
                  ) : (
                    <p className="mt-1 hidden text-on-surface-variant md:block">{UNITS[i]}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="relative my-7 min-h-0 flex-1 md:my-9">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label="A hundred marks rearrange for each figure, and the share that a plant saves or gains turns orange." />
          </div>
          <ul className="key-numbers grid shrink-0 grid-cols-5 gap-x-3 md:gap-x-6">
            {items.map((item, i) => (
              <li
                key={item.label}
                ref={(el) => {
                  listRefs.current[i] = el;
                }}
                style={{ ["--on" as string]: i ? 0 : 1 }}
                className="relative border-t border-outline-variant font-display font-medium tracking-[-0.018em]"
              >
                <span className="absolute -top-px left-0 h-0.5 w-full origin-left bg-primary" style={{ transform: `scaleX(var(--f${i}, 0))` }} aria-hidden />
                <button type="button" aria-label={`Up to ${item.value} ${item.label}`} aria-pressed={i === active} onClick={() => pick(i)} className="block min-h-11 w-full cursor-pointer pt-3 text-left text-[0.95rem] leading-snug text-on-surface opacity-[calc(0.66+var(--on)*0.34)] transition-opacity hover:opacity-100 md:text-[1.05rem]">
                  <span className="md:hidden">{item.value}</span>
                  <span className="hidden md:inline">Up to {item.value} {item.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className={sourceNote ? "mt-3 flex shrink-0 flex-col-reverse items-start gap-y-3 md:flex-row md:items-center md:justify-between md:gap-x-4" : "mt-3 flex shrink-0 items-center justify-between gap-4"}>
            <div className={sourceNote ? "w-full md:w-auto" : undefined}>
              <p className="text-[0.95rem] text-on-surface-variant">{source}</p>
              {sourceNote ? <p className="mt-1 max-w-[62ch] text-[0.85rem] leading-5 text-on-surface-variant">{sourceNote}</p> : null}
            </div>
            <Link href="/contact" className={`${sourceNote ? "md:ml-auto" : "ml-auto"} whitespace-nowrap border-b border-on-surface/30 pb-0.5 font-display text-[0.95rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary md:text-[1.02rem]`}>
              Book a site survey
            </Link>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
