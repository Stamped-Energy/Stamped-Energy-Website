"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import type { IndustryActionCardData } from "@/lib/content/industry-page-types";
import { clamp, lerp } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

const INK = "#0B0E11";
const HOT = "#F75440";

/**
 * One decision as the plant team sees it: what happens if it is left, what happens with the change,
 * and everything needed to sign it. The two futures draw out as the card scrolls in.
 */
/** The same chart, finished, for readers without JavaScript. */
function Still({ card }: { card: IndustryActionCardData }) {
  const { past, leave, change, limit, limitLabel, times, unit } = card;
  const all = [...past, ...leave, ...change, ...(limit === undefined ? [] : [limit])];
  const [lo, hi] = [Math.min(...all), Math.max(...all)];
  const now = past.length - 1;
  const Y = (v: number) => 270 - ((v - lo) / (hi - lo || 1)) * 240;
  const line = (values: readonly number[], from: number) => values.map((v, i) => `${i ? "L" : "M"}${((from + i) / (now + leave.length)) * 600} ${Y(v)}`).join("");
  const show = (v: number) => `${v.toLocaleString("en-GB", { maximumFractionDigits: 2 })}${unit}`;
  return (
    <figure className="absolute inset-0 flex flex-col">
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" className="min-h-0 w-full flex-1 overflow-visible" role="img" aria-label={card.chartAlt}>
        {limit === undefined ? null : <path d={`M0 ${Y(limit)}H600`} stroke="#C2361F" strokeDasharray="6 5" />}
        <path d={line(past, 0)} fill="none" stroke="#0B0E11" strokeWidth="2.5" />
        <path d={line([past[now], ...leave], now)} fill="none" stroke="#0B0E11" strokeWidth="2.25" strokeDasharray="3 6" />
        <path d={line([past[now], ...change], now)} fill="none" stroke="#F75440" strokeWidth="3.5" />
      </svg>
      <figcaption className="mt-3 text-[0.9rem] leading-6 text-on-surface-variant">
        {times[0]} to {times[2]}. Dotted, leave it: {show(leave[leave.length - 1])}. Orange, with the change: {show(change[change.length - 1])}.
        {limit === undefined ? null : ` Dashed, ${limitLabel?.toLowerCase()}: ${show(limit)}.`}
      </figcaption>
    </figure>
  );
}

export function IndustryActionCard({ card }: { card: IndustryActionCardData }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useTrack(trackRef, undefined, { start: "top 85%", end: "center 55%", restAt: 1 });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const p = progress.current;
    const { past, leave, change, limit, limitLabel, times, unit } = card;
    const all = [...past, ...leave, ...change, ...(limit === undefined ? [] : [limit])];
    const span = Math.max(...all) - Math.min(...all);
    // Round steps for the scale.
    const raw = span / 3;
    const power = 10 ** Math.floor(Math.log10(raw));
    const gap = ([1, 2, 2.5, 5, 10].find((m) => m * power >= raw) ?? 10) * power;
    const lo = Math.floor((Math.min(...all) - span * 0.06) / gap) * gap;
    const hi = Math.ceil((Math.max(...all) + span * 0.06) / gap) * gap;
    const wide = w >= 520;
    const left = wide ? 52 : 40;
    const right = wide ? 112 : 78;
    const top = 34;
    const bottom = h - 30;
    const steps = past.length - 1 + leave.length;
    const X = (i: number) => left + (i / steps) * (w - left - right);
    const Y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
    const now = past.length - 1;
    const show = (v: number) => v.toLocaleString("en-GB", { maximumFractionDigits: 2 });
    const family = getComputedStyle(ctx.canvas).fontFamily;
    const font = (size: number) => (ctx.font = `500 ${size}px ${family}`);
    const end = w - right;

    /** A smooth line through the readings that never overshoots them. */
    const path = (points: readonly (readonly [number, number])[], move = true) => {
      if (move) ctx.moveTo(...(points[0] as [number, number]));
      // Monotone cubic: the slope at each reading is the harmonic mean of its neighbours.
      const rise = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
      const slope = points.map((_, i) => {
        const [a, b] = [rise[i - 1] ?? rise[0], rise[i] ?? rise[rise.length - 1]];
        return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
      });
      for (let i = 1; i < points.length; i += 1) {
        const [ax, ay] = points[i - 1];
        const [bx, by] = points[i];
        const d = (bx - ax) / 3;
        ctx.bezierCurveTo(ax + d, ay + slope[i - 1] * d, bx - d, by - slope[i] * d, bx, by);
      }
    };
    const line = (points: readonly (readonly [number, number])[], colour: string, width: number) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      path(points);
      ctx.stroke();
    };
    const pill = (text: string, x: number, y: number, fill: string, colour: string, align: "left" | "center" = "left") => {
      const width = ctx.measureText(text).width + 16;
      const x0 = align === "center" ? x - width / 2 : x;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x0, y - 11, width, 22, 11);
      ctx.fill();
      ctx.fillStyle = colour;
      ctx.textAlign = "left";
      ctx.fillText(text, x0 + 8, y + 1);
    };
    ctx.textBaseline = "middle";

    // Past the limit is where nobody wants to be.
    const above = limit !== undefined && limit > past[0];
    if (limit !== undefined) {
      ctx.fillStyle = "rgba(247,84,64,0.07)";
      ctx.fillRect(left, above ? top : Y(limit), end - left, above ? Y(limit) - top : bottom - Y(limit));
    }

    font(12);
    for (let v = lo; v <= hi + gap / 2; v += gap) {
      ctx.fillStyle = "#E6E8EB";
      ctx.fillRect(left, Math.round(Y(v)), end - left, 1);
      ctx.fillStyle = "#5C6168";
      ctx.textAlign = "right";
      ctx.fillText(show(v), left - 9, Y(v));
    }
    ctx.textAlign = "left";
    if (limit !== undefined) {
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = "#C2361F";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(left, Y(limit));
      ctx.lineTo(end, Y(limit));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const nowX = X(now);
    ctx.fillStyle = INK;
    ctx.fillRect(Math.round(nowX), top - 6, 1, bottom - top + 6);
    if (limit !== undefined) {
      // Named after the now line so the line never runs through the words.
      const named = `${limitLabel} ${show(limit)}${unit}`;
      const namedY = wide ? Y(limit) + (above ? -12 : 13) : above ? top + 12 : bottom - 12;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(left + 4, namedY - 8, ctx.measureText(named).width + 8, 16);
      ctx.fillStyle = "#C2361F";
      ctx.fillText(named, left + 8, namedY);
    }
    pill(`Now ${times[1]}`, nowX, top - 17, INK, "#FFFFFF", "center");

    ctx.fillStyle = "#5C6168";
    ctx.textAlign = "left";
    ctx.fillText(times[0], left, h - 11);
    ctx.textAlign = "right";
    ctx.fillText(times[2], end, h - 11);
    ctx.textAlign = "left";

    line(past.map((v, i) => [X(i), Y(v)] as const), INK, 2.5);

    const toPoints = (values: readonly number[]) => [past[now], ...values].map((v, i) => [X(now + i), Y(v)] as const);
    const kept = toPoints(leave);
    const eased = toPoints(change);
    ctx.save();
    ctx.beginPath();
    ctx.rect(nowX, 0, lerp(0, end - nowX + 8, clamp(p)), h);
    ctx.clip();
    ctx.setLineDash([2, 6]);
    line(kept, INK, 2.25);
    ctx.setLineDash([]);
    line(eased, HOT, 3.5);
    ctx.restore();

    // Each future is named where it ends.
    ctx.globalAlpha = clamp((p - 0.75) / 0.25);
    const ends = [
      { at: kept[kept.length - 1], value: leave[leave.length - 1], name: "Leave it", dot: INK, fill: "#E9EAEC", text: INK },
      { at: eased[eased.length - 1], value: change[change.length - 1], name: wide ? "With change" : "Change", dot: HOT, fill: HOT, text: "#FFFFFF" },
    ];
    for (const e of ends) {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(e.at[0], e.at[1], 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = e.dot;
      ctx.beginPath();
      ctx.arc(e.at[0], e.at[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
      font(wide ? 13 : 12);
      pill(`${show(e.value)}${unit}`, end + 12, e.at[1], e.fill, e.text);
      font(12);
      ctx.fillStyle = e.dot === HOT ? "#C2361F" : "#5C6168";
      ctx.fillText(e.name, end + 14, e.at[1] - 21);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(nowX, Y(past[now]), 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(nowX, Y(past[now]), 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const life = [
    { name: "Noticed", note: card.steps[0] },
    { name: "Tested on the model", note: card.steps[1] },
    { name: "Waiting for you", note: card.deadline },
    { name: "Measured", note: card.steps[2] },
  ];

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[20ch] text-balance font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-on-surface">
          Your team gets the whole decision on one card
        </RevealHeading>

        <article className="mt-10 overflow-hidden rounded-[22px] border border-[#E6E8EB] md:mt-14">
          <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col border-b border-[#E6E8EB] p-5 md:p-8 lg:border-b-0 lg:border-r">
              <p className="font-display text-[1.05rem] font-medium text-on-surface">{card.chartTitle}</p>
              <div ref={trackRef} className="relative mt-5 min-h-[320px] flex-1">
                <canvas ref={canvasRef} className="font-display absolute inset-0 h-full w-full [@media(scripting:none)]:hidden" role="img" aria-label={card.chartAlt} />
                <noscript>
                  <Still card={card} />
                </noscript>
              </div>
            </div>

            <div className="flex min-w-0 flex-col p-5 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 text-[0.95rem]">
                <p className="text-on-surface-variant">
                  <span className="font-medium text-on-surface">{card.agent}</span>, {card.where}
                </p>
                <p className="rounded-md bg-[#F75440]/10 px-2.5 py-1 font-medium text-[#C2361F]">{card.deadline}</p>
              </div>
              <h3 className="mt-4 text-balance font-display text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium leading-[1.12] tracking-[-0.03em] text-on-surface">
                {card.title}
              </h3>
              <p className="mt-3 text-[1rem] leading-7 text-on-surface-variant">{card.why}</p>

              <p className="mt-5 border-t border-on-surface pt-4 font-display text-[1rem] font-medium text-on-surface">{card.metric}</p>
              <div className="mt-2 grid grid-cols-2 gap-4">
                {[
                  { label: "If left", value: card.ifLeft, tone: "text-on-surface" },
                  { label: "With the change", value: card.withChange, tone: "text-[#C2361F]" },
                ].map((n) => (
                  <p key={n.label} className="text-[0.95rem] text-on-surface-variant">
                    {n.label}
                    <span className={`mt-1 block font-display text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-none tracking-[-0.045em] tabular-nums ${n.tone}`}>{n.value}</span>
                  </p>
                ))}
              </div>

              <dl className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1.5 border-t border-[#E6E8EB] pt-4 text-[0.95rem] leading-6">
                {card.rows.map(([term, text]) => (
                  <div key={term} className="contents">
                    <dt className="text-on-surface-variant">{term}</dt>
                    <dd className="text-on-surface">{text}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-auto flex flex-wrap items-baseline justify-between gap-3 pt-6 text-[0.95rem]">
                <span className="text-on-surface-variant">Operator sign-off</span>
                <span className="font-display font-medium text-on-surface">
                  {card.approve} <span className="mx-1.5 text-[#D6D8DC]">/</span>
                  <span className="font-normal text-on-surface-variant">Change the value</span>
                  <span className="mx-1.5 text-[#D6D8DC]">/</span>
                  <span className="font-normal text-on-surface-variant">Decline</span>
                </span>
              </div>
            </div>
          </div>

          <ol className="grid grid-cols-2 gap-4 border-t border-[#E6E8EB] p-5 md:grid-cols-4 md:px-8">
            {life.map((step, i) => (
              <li key={step.name} className={`border-t-2 pt-3 text-[0.92rem] leading-5 ${i === 2 ? "border-[#F75440] text-[#C2361F]" : i < 2 ? "border-on-surface text-on-surface" : "border-[#D6D8DC] text-on-surface-variant"}`}>
                <span className="block font-display font-medium">{step.name}</span>
                {step.note}
              </li>
            ))}
          </ol>
        </article>

        <p className="mt-4 text-[0.9rem] text-on-surface-variant">Example card with illustrative figures, not a measured customer result.</p>
      </div>
    </section>
  );
}
