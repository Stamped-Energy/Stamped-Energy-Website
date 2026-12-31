"use client";

import { useEffect, useRef } from "react";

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
function scaleOf(card: IndustryActionCardData, w = 700) {
  const { past, leave, change, limit } = card;
  const all = [...past, ...leave, ...change, ...(limit === undefined ? [] : [limit])];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  // Keep the bounds close to the readings; put rounded ticks inside them.
  const lo = min - span * (w < 520 ? 0.12 : 0.1);
  const hi = max + span * (w < 520 ? 0.12 : 0.1);
  const raw = span / 4.5;
  const power = 10 ** Math.floor(Math.log10(raw));
  const gap = ([1, 2, 2.5, 5, 10].find((m) => m * power >= raw) ?? 10) * power;
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / gap) * gap; v <= hi + gap * 1e-6; v += gap) ticks.push(Number(v.toFixed(8)));
  return { lo, hi, ticks };
}

/** The same chart, finished, for readers without JavaScript. Labels stay HTML at a fixed readable size. */
function Still({ card }: { card: IndustryActionCardData }) {
  const { past, leave, change, limit, limitLabel, times, unit } = card;
  const { lo, hi, ticks } = scaleOf(card);
  const now = past.length - 1;
  const steps = now + leave.length;
  const X = (i: number) => (i / steps) * 1000;
  const Y = (v: number) => (1 - (v - lo) / (hi - lo)) * 300;
  const line = (values: readonly number[], from: number) =>
    values.map((v, i) => (i ? "L" : "M") + X(from + i).toFixed(2) + " " + Y(v).toFixed(2)).join("");
  const show = (v: number) => v.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  const above = limit !== undefined && limit > past[0];
  return (
    <figure className="absolute inset-0 flex flex-col">
      <div className="relative ml-12 mr-2 mt-7 flex-1">
        {ticks.map((v) => (
          <div key={v} className="absolute inset-x-0 border-t border-[#E6E6E6]" style={{ top: Y(v) / 3 + "%" }} aria-hidden>
            <span className="absolute right-full mr-2 -translate-y-1/2 font-mono text-[12px] leading-none text-[#5C6168]">{show(v)}</span>
          </div>
        ))}
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={card.chartAlt}>
          {limit === undefined ? null : (
            <>
              <rect x="0" y={above ? 0 : Y(limit)} width="1000" height={above ? Y(limit) : 300 - Y(limit)} fill="rgba(247,84,64,0.07)" />
              <line x1="0" x2="1000" y1={Y(limit)} y2={Y(limit)} stroke="#C2361F" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
            </>
          )}
          <line x1={X(now)} x2={X(now)} y1="0" y2="300" stroke={INK} vectorEffect="non-scaling-stroke" />
          <path d={line(past, 0)} fill="none" stroke={INK} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <path d={line([past[now], ...leave], now)} fill="none" stroke={INK} strokeWidth="2.25" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
          <path d={line([past[now], ...change], now)} fill="none" stroke={HOT} strokeWidth="3.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <span aria-hidden className="absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0B0E11]" style={{ left: X(now) / 10 + "%", top: Y(past[now]) / 3 + "%" }} />
        {limit === undefined ? null : (
          <>
            <span
              className={
                "absolute left-2 bg-[#FEF2F0] px-1 text-[12px] leading-5 text-[#C2361F]" +
                (above ? " max-md:left-0 max-md:flex max-md:flex-col max-md:items-start max-md:leading-4" : "") +
                (!above && past[past.length - 1] < limit ? " max-md:hidden" : "")
              }
              style={above ? { bottom: 100 - Y(limit) / 3 + "%", marginBottom: 4 } : { top: Y(limit) / 3 + "%", marginTop: 4 }}
            >
              <span>{limitLabel}</span>{" "}
              <span className="whitespace-nowrap font-mono">{show(limit)}{unit}</span>
            </span>
            {!above && past[past.length - 1] < limit ? (
              <span className="absolute bottom-0 left-0 bg-[#FEF2F0] px-1 text-[12px] leading-5 text-[#C2361F] md:hidden">
                {limitLabel} <span className="font-mono">{show(limit)}{unit}</span>
              </span>
            ) : null}
          </>
        )}
        <span className="absolute -top-6 -translate-x-1/2 rounded-full bg-[#0B0E11] px-2 py-0.5 font-mono text-[12px] leading-4 text-white" style={{ left: X(now) / 10 + "%" }}>
          Now {times[1]}
        </span>
      </div>
      <div className="ml-12 mr-2 mt-2 flex justify-between font-mono text-[12px] text-[#5C6168]" aria-hidden>
        <span>{times[0]}</span>
        <span>{times[2]}</span>
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.85rem] leading-6 text-on-surface-variant sm:gap-x-5 sm:text-[0.9rem]">
        <span><span aria-hidden className="mr-2 inline-block w-4 border-t-2 border-dotted border-[#0B0E11] align-middle" />Leave it: <span className="font-mono text-[12px]">{show(leave[leave.length - 1])}{unit}</span></span>
        <span className="text-[#C2361F]"><span aria-hidden className="mr-2 inline-block w-4 border-t-[3px] border-[#F75440] align-middle" />With change: <span className="font-mono text-[12px]">{show(change[change.length - 1])}{unit}</span></span>
      </figcaption>
    </figure>
  );
}

export function IndustryActionCard({ card }: { card: IndustryActionCardData }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const mono = getComputedStyle(el).getPropertyValue("--font-mono").trim();
    if (mono) void document.fonts.load("500 12px " + mono).catch(() => {});
  }, []);
  const progress = useTrack(trackRef, undefined, { start: "top 85%", end: "center 55%", restAt: 1 });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const p = progress.current;
    const { past, leave, change, limit, limitLabel, times, unit } = card;
    const { lo, hi, ticks } = scaleOf(card, w);
    const wide = w >= 520;
    const left = wide ? 62 : 50;
    const cs = getComputedStyle(ctx.canvas);
    const sans = cs.getPropertyValue("--font-sans").trim() || cs.fontFamily;
    const mono = cs.getPropertyValue("--font-mono").trim() || "monospace";
    const show = (v: number) => v.toLocaleString("en-GB", { maximumFractionDigits: 2 });
    ctx.font = "500 " + (wide ? 13 : 12) + "px " + mono;
    const endWidth = Math.max(...[leave[leave.length - 1], change[change.length - 1]].map((v) => ctx.measureText(show(v) + unit).width)) + 12;
    const right = Math.max(wide ? 112 : 82, endWidth + 14);
    const top = 34;
    const bottom = h - 30;
    const steps = past.length - 1 + leave.length;
    const X = (i: number) => left + (i / steps) * (w - left - right);
    const Y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
    const now = past.length - 1;
    const font = (size: number, data = true) => (ctx.font = "500 " + size + "px " + (data ? mono : sans));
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
    for (const v of ticks) {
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
      // The name sits beside its own dashed line, where the past readings are furthest from it.
      const named = limitLabel + " " + show(limit) + unit;
      font(12, false);
      const namedY = Y(limit) + (above ? -13 : 14);
      ctx.fillStyle = "#FEF2F0";
      ctx.fillRect(left + 4, namedY - 9, ctx.measureText(named).width + 8, 18);
      ctx.fillStyle = "#C2361F";
      ctx.textAlign = "left";
      ctx.fillText(named, left + 8, namedY);
    }
    font(12);
    pill("Now " + times[1], nowX, top - 17, INK, "#FFFFFF", "center");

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

    // Each future is named where it ends. When the two ends are close, put one name above and the other below.
    ctx.globalAlpha = clamp((p - 0.75) / 0.25);
    const ends = [
      { at: kept[kept.length - 1], value: leave[leave.length - 1], name: "Leave it", dot: INK, text: INK },
      { at: eased[eased.length - 1], value: change[change.length - 1], name: wide ? "With change" : "Change", dot: HOT, text: "#C2361F" },
    ];
    const upperFirst = ends[0].at[1] <= ends[1].at[1];
    const upper = upperFirst ? 0 : 1;
    const lower = 1 - upper;
    const labels = ends.map((e) => e.at[1]);
    const separation = 46;
    if (labels[lower] - labels[upper] < separation) {
      const mid = (labels[0] + labels[1]) / 2;
      const centre = Math.max(top + 44, Math.min(bottom - 24, mid));
      labels[upper] = centre - separation / 2;
      labels[lower] = centre + separation / 2;
    }
    ends.forEach((e, i) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(e.at[0], e.at[1], 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = e.dot;
      ctx.beginPath();
      ctx.arc(e.at[0], e.at[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
      font(wide ? 13 : 12);
      ctx.textAlign = "left";
      ctx.fillStyle = e.text;
      ctx.fillText(show(e.value) + unit, end + 14, labels[i]);
      font(12, false);
      ctx.fillStyle = e.dot === HOT ? "#C2361F" : "#5C6168";
      ctx.fillText(e.name, end + 14, labels[i] - 17);
    });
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
    { name: "To check on the line", note: card.steps[2] },
  ];

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[20ch] text-balance font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-on-surface">
          How a decision reaches your team on one card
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
                  { label: "With the change (modelled)", value: card.withChange, tone: "text-[#C2361F]" },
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

              <div className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-6 text-[0.95rem] leading-6">
                <span className="w-full text-on-surface-variant">Operator sign-off</span>
                <span className="font-medium text-on-surface">{card.approve}</span>
                <span aria-hidden className="hidden text-[#767676] sm:inline">/</span>
                <span className="inline-flex basis-full flex-wrap items-baseline gap-x-3 text-on-surface-variant sm:basis-auto">
                  <span className="whitespace-nowrap">Change the value</span>
                  <span aria-hidden className="text-[#767676]">/</span>
                  <span>Decline</span>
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

      </div>
    </section>
  );
}
