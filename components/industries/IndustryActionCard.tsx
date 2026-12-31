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
export function IndustryActionCard({ card }: { card: IndustryActionCardData }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useTrack(trackRef, undefined, { start: "top 85%", end: "center 55%", restAt: 1 });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const p = progress.current;
    const { past, leave, change, limit, limitLabel, times, unit } = card;
    const all = [...past, ...leave, ...change, limit];
    const span = Math.max(...all) - Math.min(...all);
    const lo = Math.min(...all) - span * 0.14;
    const hi = Math.max(...all) + span * 0.14;
    const wide = w >= 520;
    const right = wide ? 104 : 84;
    const steps = past.length - 1 + leave.length;
    const X = (i: number) => (i / steps) * (w - right);
    const Y = (v: number) => 8 + (1 - (v - lo) / (hi - lo)) * (h - 40);
    const now = past.length - 1;
    const show = (v: number) => `${v.toLocaleString("en-GB")}${unit}`;
    const line = (points: readonly (readonly [number, number])[], colour: string, width: number) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    ctx.font = `500 ${wide ? 13 : 12}px ${getComputedStyle(ctx.canvas).fontFamily}`;
    ctx.textBaseline = "middle";

    ctx.setLineDash([5, 5]);
    line([[0, Y(limit)], [w - right, Y(limit)]], "rgba(11,14,17,0.55)", 1.25);
    ctx.setLineDash([]);
    ctx.fillStyle = INK;
    ctx.fillText(`${limitLabel} ${show(limit)}`, 0, Y(limit) - 11);

    line(past.map((v, i) => [X(i), Y(v)] as const), INK, 1.75);

    // The two futures fan out from now, each with the spread the model expects.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, lerp(X(now), w, clamp(p)), h);
    ctx.clip();
    const ends: [string, string, number][] = [];
    const future = (values: readonly number[], colour: string, band: string, name: string) => {
      const points = [past[now], ...values].map((v, i) => [X(now + i), v, (i / values.length) * span * 0.1] as const);
      ctx.fillStyle = band;
      ctx.beginPath();
      points.forEach(([x, v, s], i) => (i ? ctx.lineTo(x, Y(v + s)) : ctx.moveTo(x, Y(v + s))));
      [...points].reverse().forEach(([x, v, s]) => ctx.lineTo(x, Y(v - s)));
      ctx.fill();
      line(points.map(([x, v]) => [x, Y(v)] as const), colour, colour === HOT ? 2.5 : 1.75);
      const end = values[values.length - 1];
      ends.push([name, colour === HOT ? "#C2361F" : INK, end]);
    };
    future(leave, INK, "rgba(11,14,17,0.12)", "Leave it");
    future(change, HOT, "rgba(247,84,64,0.28)", "With change");
    ctx.restore();

    // The outcomes are named once the futures have arrived.
    ctx.globalAlpha = clamp((p - 0.6) / 0.3);
    for (const [name, colour, end] of ends) {
      ctx.fillStyle = colour;
      ctx.fillText(name, w - right + 10, Y(end) - 8);
      ctx.fillText(show(end), w - right + 10, Y(end) + 9);
    }
    ctx.globalAlpha = 1;

    line([[X(now), Y(past[now])], [X(now), h - 24]], "rgba(11,14,17,0.25)", 1);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(X(now), Y(past[now]), 4.5, 0, Math.PI * 2);
    ctx.fill();
    times.forEach((t, i) => {
      ctx.textAlign = i === 0 ? "left" : "center";
      ctx.fillStyle = i === 1 ? INK : "#5C6168";
      ctx.fillText(t, [0, X(now), w - right][i] - (i === 2 ? 16 : 0), h - 9);
    });
    ctx.textAlign = "left";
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
            <div className="flex min-w-0 flex-col bg-[#F6F6F7] p-5 md:p-8">
              <p className="font-display text-[1.05rem] font-medium text-on-surface">{card.chartTitle}</p>
              <div ref={trackRef} className="relative mt-5 min-h-[300px] flex-1">
                <canvas ref={canvasRef} className="font-display absolute inset-0 h-full w-full" role="img" aria-label={card.chartAlt} />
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

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-on-surface pt-4">
                {[
                  { label: `${card.metric} if left`, value: card.ifLeft, tone: "text-on-surface" },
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

              {/* A picture of the product's sign-off, not controls. */}
              <div className="mt-auto flex flex-wrap gap-2 pt-6 font-display text-[0.95rem] font-medium" aria-hidden>
                <span className="rounded-full bg-[#F75440] px-5 py-2.5 text-white">{card.approve}</span>
                <span className="rounded-full border border-[#D6D8DC] px-5 py-2.5 text-on-surface">Change the value</span>
                <span className="rounded-full border border-[#D6D8DC] px-5 py-2.5 text-on-surface">Decline</span>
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
