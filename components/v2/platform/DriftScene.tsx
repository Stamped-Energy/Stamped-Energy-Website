"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

/**
 * One small stop travels down the line and grows into scrap. Then the same stop is caught at the
 * heater and the rest of the line stays calm. The scroll moves the disturbance, nothing plays on a timer.
 */
const POINTS = [
  { name: "Press", before: "Stops for six minutes", after: "Stops for six minutes" },
  { name: "Heater", before: "Keeps heating the waiting billet", after: "Eased back while the press waits" },
  { name: "Die", before: "Fills differently", after: "Fills as it should" },
  { name: "Quench", before: "Hardness drifts", after: "Hardness holds" },
  { name: "Inspection", before: "Lot is scrapped", after: "Lot ships" },
] as const;

/** Reduced motion: the uncaught stop, then the caught one. */
const STILLS = [0.46, 1] as const;
/** The agreed limits, as a share of the drawing's half height. */
const LIMIT = 0.46;
/** Forty-six billets from one lot. Each keeps its own place in the bundle. */
const STRANDS = Array.from({ length: 46 }, (_, i) => ({ lane: ((i + 0.5) / 46) * 2 - 1, pace: 7 + ((i * 7) % 11) * 0.9, phase: (i * 2.399) % (Math.PI * 2) }));
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

/** How far the lot has spread by this point along the line. Caught early, it closes up again. */
const spreadAt = (x: number, caughtAt: number | null) =>
  caughtAt === null ? 0.1 + 0.95 * smootherstep((x - 0.06) / 0.94) ** 0.9 : 0.1 + 0.3 * Math.exp(-(((x - caughtAt) / 0.085) ** 2));

/** One finished picture of the lot, for readers without JavaScript. */
function Still({ caughtAt, stations }: { caughtAt: number | null; stations: readonly number[] }) {
  const Y = (y: number) => 120 + y * 112;
  const paths = STRANDS.map((q) =>
    Array.from({ length: 65 }, (_, i) => {
      const x = i / 64;
      const own = q.lane * 0.68 + 0.32 * Math.sin(x * q.pace + q.phase);
      return `${i ? "L" : "M"}${(x * 1000).toFixed(1)} ${Y(own * spreadAt(x, caughtAt)).toFixed(1)}`;
    }).join(""),
  ).join("");
  const id = caughtAt === null ? "outside-loose" : "outside-caught";
  return (
    <svg viewBox="0 0 1000 240" preserveAspectRatio="none" className="mt-3 h-[180px] w-full sm:h-auto" aria-hidden>
      <clipPath id={id}>
        <rect x="0" y="0" width="1000" height={Y(-LIMIT)} />
        <rect x="0" y={Y(LIMIT)} width="1000" height={240 - Y(LIMIT)} />
      </clipPath>
      <rect x="0" y={Y(-LIMIT)} width="1000" height={Y(LIMIT) - Y(-LIMIT)} fill="#F6F6F7" />
      <path d={`M0 ${Y(-LIMIT)}H1000M0 ${Y(LIMIT)}H1000`} stroke="#0B0E11" strokeOpacity="0.5" strokeDasharray="5 6" />
      <path d={paths} fill="none" stroke="#0B0E11" strokeOpacity="0.72" vectorEffect="non-scaling-stroke" />
      <path d={paths} fill="none" stroke="#F75440" strokeWidth="1.6" vectorEffect="non-scaling-stroke" clipPath={`url(#${id})`} />
      {stations.map((x) => (
        <path key={x} d={`M${x * 1000} 8V232`} stroke="#0B0E11" strokeOpacity="0.5" />
      ))}
    </svg>
  );
}

type DriftPoint = { name: string; before: string; after: string };

type DriftSceneProps = {
  /** The stop that nobody catches, then the same one caught. */
  titles?: readonly [string, string];
  points?: readonly DriftPoint[];
  id?: string;
  /** Where along the line the correction is made, as a share of its length. */
  caughtAt?: number;
  /** A short sentence under the headline. */
  lead?: string;
  note?: string;
};

const TITLES = ["A six-minute stop becomes a scrapped lot.", "Caught at the heater, the lot ships."] as const;

export function DriftScene({ titles = TITLES, points = POINTS, id = "one-line", caughtAt = 0.17, lead, note = "" }: DriftSceneProps = {}) {
  // Stations are spread evenly from the first to the last step.
  const AT = points.map((_, i) => 0.08 + (i * 0.84) / Math.max(1, points.length - 1));
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointRefs = useRef<(HTMLLIElement | null)[]>([]);

  const progress = useTrack(trackRef, (p) => {
    const swap = step(p, 0.52, 0.62);
    titleRefs.current.forEach((el, i) => {
      if (!el) return;
      const on = i === 0 ? 1 - clamp(swap * 2) : clamp(swap * 2 - 1);
      el.style.opacity = on.toFixed(3);
      el.style.transform = `translate3d(0, ${((i === 0 ? -1 : 1) * (1 - on) * 22).toFixed(1)}px, 0)`;
    });
    pointRefs.current.forEach((el, i) => {
      if (!el) return;
      const advance = Math.min(1, step(p, 0.52, 0.94) * 1.05);
      const lit = p < 0.52 ? clamp((step(p, 0, 0.46) * 1.05 - AT[i] + 0.06) / 0.08) : 1;
      const changed = p < 0.52 ? 0 : p >= 0.94 ? 1 : advance >= AT[i] ? 1 : 0;
      el.style.setProperty("--lit", lit.toFixed(3));
      el.style.setProperty("--swap", changed.toFixed(3));
    });
  }, { restSteps: STILLS });

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const position = progress.current;
    const drawPass = (p: number, opacity: number, overlay = false, wipe?: number) => {

    const wide = w >= 700;
    const L = wide ? w : h;
    const S = wide ? h : w * 0.34;
    const second = p >= 0.56;
    const head = wipe ?? Math.min(1, second ? step(p, 0.6, 0.94) * 1.05 : step(p, 0, 0.46) * 1.05);
    const fade = opacity;
    // `x` runs along the line, `y` across it from -1 to 1. On a phone the line runs downwards.
    const at = (x: number, y: number): [number, number] => (wide ? [x * L, S * (0.5 + y * 0.48)] : [S * (0.5 + y * 0.48), x * L]);
    const area = (x0: number, y0: number, x1: number, y1: number) => {
      const [ax, ay] = at(x0, y0);
      const [bx, by] = at(x1, y1);
      return [Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay)] as const;
    };
    /** How far the lot has spread by this point. Caught at the heater, it closes up again. */
    const spread = (x: number) =>
      second ? 0.1 + 0.3 * Math.exp(-(((x - caughtAt) / 0.085) ** 2)) : 0.1 + 0.95 * smootherstep((x - 0.06) / 0.94) ** 0.9;

    ctx.fillStyle = "#F6F6F7";
    ctx.fillRect(...area(0, -LIMIT, 1, LIMIT));
    ctx.strokeStyle = "rgba(11,14,17,0.5)";
    ctx.lineWidth = 1.25;
    ctx.setLineDash([5, 6]);
    for (const y of [-LIMIT, LIMIT]) {
      ctx.beginPath();
      ctx.moveTo(...at(0, y));
      ctx.lineTo(...at(1, y));
      ctx.stroke();
    }
    ctx.setLineDash([]);


    // One strand for each billet in the lot.
    const reach = Math.max(...Array.from({ length: 41 }, (_, i) => spread((i / 40) * head)));
    const strands = (from: number, to: number, outside = false) => {
      const steps = Math.max(2, Math.round((to - from) * 64));
      STRANDS.forEach((q) => {
        // A strand that cannot reach the limit needs no orange pass.
        if (outside && (Math.abs(q.lane) * 0.68 + 0.32) * reach < LIMIT) return;
        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const x = lerp(from, to, i / steps);
          const own = q.lane * 0.68 + 0.32 * Math.sin(x * q.pace + q.phase + seconds * 0.35);
          const [px, py] = at(x, own * spread(x));
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
      });
    };
    if (head > 0.004) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(...area(0, -1.05, head, 1.05));
      ctx.clip();
      ctx.globalAlpha = fade;
      ctx.lineJoin = "round";
      ctx.lineWidth = wide ? 1.3 : 1;
      ctx.strokeStyle = "rgba(11,14,17,0.72)";
      strands(0, head);
      // Whatever leaves the limits turns orange.
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(...area(0, side * LIMIT, 1, side * 1.1));
        if (!overlay) { ctx.fillStyle = "#FFFFFF"; ctx.fill(); }
        ctx.clip();
        ctx.strokeStyle = "#F75440";
        ctx.lineWidth = wide ? 1.7 : 1.3;
        strands(0, head, true);
        ctx.restore();
      }
      ctx.restore();
      if (head < 0.995) {
        ctx.strokeStyle = "#F75440";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(...at(head, -0.98));
        ctx.lineTo(...at(head, 0.98));
        ctx.stroke();
      }
    }
    // The five stations.
    AT.forEach((x) => {
      const lit = clamp((head - x + 0.02) / 0.05) * fade;
      ctx.strokeStyle = `rgba(11,14,17,${lerp(0.16, 0.7, lit).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(...at(x, -1));
      ctx.lineTo(...at(x, 1));
      ctx.stroke();
    });
      ctx.globalAlpha = 1;
    };
    if (position >= 0.52 && position < 0.94) {
      // The corrected pass wipes across the first one, with no empty band between them.
      const wide = w >= 700;
      const advance = Math.min(1, step(position, 0.52, 0.94) * 1.05);
      for (const incoming of [false, true]) {
        ctx.save();
        ctx.beginPath();
        const from = incoming ? 0 : advance;
        const to = incoming ? advance : 1;
        if (wide) ctx.rect(from * w, 0, (to - from) * w, h);
        else ctx.rect(0, from * h, w, (to - from) * h);
        ctx.clip();
        if (incoming) drawPass(Math.max(position, 0.56), 1, true, advance);
        else drawPass(0.46, 1);
        ctx.restore();
      }
    } else {
      drawPass(position, 1);
    }
    ctx.font = "500 14px " + getComputedStyle(ctx.canvas).fontFamily;
    ctx.fillStyle = "#5C6168";
    if (w >= 700) ctx.fillText("Inside the limits", 0, h * (0.5 - LIMIT * 0.48) - 10);
  });

  return (
    <>
    <noscript>
      <section id={id} data-nav-theme="light" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          {titles.map((title, i) => (
            <div key={title} className="mb-14">
              <h2 className="max-w-[20ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-on-surface">{title}</h2>
              {i === 0 && lead ? <p className="mt-4 max-w-[60ch] text-[1.05rem] leading-7 text-on-surface-variant">{lead}</p> : null}
              <Still caughtAt={i ? caughtAt : null} stations={AT} />
              <ul className="relative mt-3 grid gap-4 lg:block lg:h-[5.5rem]">
                {points.map((pt, k) => (
                  <li
                    key={pt.name}
                    style={{ ["--at" as string]: AT[k] * 100 + "%" }}
                    className="text-[0.95rem] leading-6 text-on-surface-variant lg:absolute lg:left-[var(--at)] lg:top-0 lg:w-[16%] lg:-translate-x-1/2 lg:text-center"
                  >
                    <span className="block font-display font-medium text-on-surface">{pt.name}</span>
                    {i ? pt.after : pt.before}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {note ? <p className="text-[0.88rem] text-on-surface-variant">{note}</p> : null}
        </div>
      </section>
    </noscript>
    <section ref={trackRef} id={id} data-nav-theme="light" className="relative min-h-[320svh] scroll-mt-20 bg-white md:min-h-[360svh] motion-reduce:min-h-[200svh]! [@media(scripting:none)]:hidden">
      <div className="sticky top-0 flex h-[100dvh] min-h-[600px] flex-col overflow-hidden pb-5 pt-20 md:min-h-[640px] md:pb-14 md:pt-28">
        <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-5 sm:px-6 lg:px-10">
          <div className="grid font-display text-[clamp(2.1rem,5vw,4.6rem)] font-medium leading-[1] tracking-[-0.04em] text-on-surface">
            {titles.map((title, i) => (
              <div
                key={title}
                ref={(el) => {
                  titleRefs.current[i] = el;
                }}
                style={{ opacity: i === 0 ? 1 : 0 }}
                className="col-start-1 row-start-1 max-w-[17ch] text-balance"
              >
                {i === 0 ? <RevealHeading>{title}</RevealHeading> : <p>{title}</p>}
              </div>
            ))}
          </div>

          {lead ? <p className="mt-4 hidden max-w-[60ch] text-[1.05rem] leading-7 text-on-surface-variant md:block">{lead}</p> : null}

          <div className="relative mt-8 min-h-0 flex-1">
            <canvas ref={canvasRef} className="font-display absolute inset-0 h-full w-full md:bottom-auto md:h-[calc(100%-6.5rem)]" aria-hidden />
            <ul className="absolute inset-0 md:bottom-0 md:top-auto md:h-[6rem]">
              {points.map((pt, i) => (
                <li
                  key={pt.name}
                  ref={(el) => {
                    pointRefs.current[i] = el;
                  }}
                  style={{ ["--at" as string]: `${AT[i] * 100}%`, ["--lit" as string]: 0, ["--swap" as string]: 0 }}
                  className="absolute left-[40%] top-[var(--at)] w-[58%] -translate-y-1/2 opacity-[calc(0.35+var(--lit)*0.65)] md:left-[var(--at)] md:top-0 md:w-[11.5rem] md:-translate-x-1/2 md:translate-y-0 md:text-center"
                >
                  <p className="font-display text-[1.05rem] font-medium tracking-[-0.018em] text-on-surface md:text-[1.2rem]">{pt.name}</p>
                  <div className="mt-1 grid text-[0.94rem] leading-6 text-on-surface-variant">
                    <span className="col-start-1 row-start-1 opacity-[calc(var(--lit)*(1-var(--swap)))]">{pt.before}</span>
                    <span className="col-start-1 row-start-1 opacity-[calc(var(--lit)*var(--swap))]" aria-hidden={pt.before === pt.after}>
                      {pt.after}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {note ? <p className="mt-4 text-[0.88rem] text-on-surface-variant">{note}</p> : null}
        </div>
      </div>
    </section>
    </>
  );
}
