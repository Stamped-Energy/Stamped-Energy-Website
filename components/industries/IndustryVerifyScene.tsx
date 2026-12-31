"use client";

import { useRef } from "react";

import { Signature } from "@/components/v2/home/V2VerificationBand";
import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import type { IndustryWorkedDecision } from "@/lib/content/industry-page-types";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

/** Where in the scroll each limit is applied, then the choice, then the signature. */
const GATE_AT = [0.1, 0.28, 0.46] as const;
const CHOOSE_AT = 0.64;
const SIGN_AT = 0.76;
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

/**
 * Every fix tried on the model is one mark. Scrolling applies the signed limits one at a time, the
 * marks they stop fall hollow, one of the survivors is chosen and the slip for it is signed.
 */
export function IndustryVerifyScene({ worked }: { worked: IndustryWorkedDecision }) {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const saysRef = useRef<HTMLParagraphElement>(null);
  const gateRefs = useRef<(HTMLLIElement | null)[]>([]);
  const slipRef = useRef<HTMLDivElement>(null);
  const { tested, passed, gates } = worked;

  const progress = useTrack(trackRef, (p) => {
    let left = tested;
    gates.forEach((g, i) => {
      if (p >= GATE_AT[i] + 0.07) left -= g.stops;
      gateRefs.current[i]?.style.setProperty("--lit", step(p, GATE_AT[i], GATE_AT[i] + 0.1).toFixed(3));
    });
    const chosen = p >= CHOOSE_AT + 0.05;
    if (countRef.current) {
      countRef.current.textContent = String(chosen ? 1 : left);
      countRef.current.style.color = chosen ? "#F75440" : "#0B0E11";
    }
    if (saysRef.current) saysRef.current.textContent = chosen ? "best option for your approval" : left === tested ? "options tested on the model" : "still inside your limits";
    const slip = slipRef.current;
    if (slip) {
      const on = step(p, CHOOSE_AT, CHOOSE_AT + 0.1);
      slip.style.opacity = (window.innerWidth < 768 ? 0.4 + on * 0.6 : on).toFixed(3);
      slip.style.transform = `translate3d(0, ${((1 - on) * 24).toFixed(1)}px, 0)`;
      slip.style.setProperty("--sign", clamp((p - SIGN_AT) / 0.16).toFixed(3));
    }
  });

  usePlantCanvas(canvasRef, (ctx, w, h) => {
    const p = progress.current;
    let cols = 6;
    let bestCell = 0;
    for (const candidate of [6, 10, 15]) {
      const candidateRows = Math.ceil(tested / candidate);
      const candidateCell = Math.min(w / candidate, h / candidateRows);
      if (candidateCell > bestCell) {
        bestCell = candidateCell;
        cols = candidate;
      }
    }
    const rows = Math.ceil(tested / cols);
    const cell = Math.min(w / cols, h / rows);
    const d = cell * 0.7;
    const x0 = (w - cell * cols) / 2 + cell / 2;
    const y0 = (h - cell * rows) / 2 + cell / 2;
    const chosen = step(p, CHOOSE_AT, CHOOSE_AT + 0.08);
    for (let i = 0; i < tested; i += 1) {
      // Marks are counted down each column, so each limit clears a clean block from the left.
      const cx = x0 + Math.floor(i / rows) * cell;
      const cy = y0 + (i % rows) * cell;
      let end = 0;
      const gate = gates.findIndex((g) => i < (end += g.stops));
      const out = gate < 0 ? 0 : step(p, GATE_AT[gate] + (i % rows) * 0.012, GATE_AT[gate] + 0.08 + (i % rows) * 0.012);
      const best = i === tested - passed;
      const grey = gate < 0 && !best ? chosen : 0;
      if (out < 0.99) {
        ctx.globalAlpha = 1 - out;
        ctx.fillStyle = best && chosen > 0.5 ? "#F75440" : `rgb(${[11, 14, 17].map((v, k) => Math.round(lerp(v, [214, 216, 220][k], grey))).join(",")})`;
        ctx.beginPath();
        ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
        ctx.fill();
        // A mark is a part, so it has a bore.
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(cx, cy, d * 0.17, 0, Math.PI * 2);
        ctx.fill();
      }
      if (out > 0.01) {
        ctx.globalAlpha = out;
        ctx.strokeStyle = "rgba(11,14,17,0.3)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, d / 2 - 1, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  });

  return (
    <section ref={trackRef} data-nav-theme="light" className="relative min-h-[300svh] bg-[#F6F6F7] motion-reduce:min-h-[100svh]! [@media(scripting:none)]:min-h-0! [@media(scripting:none)]:py-20">
        <div className="sticky top-0 flex h-[100dvh] min-h-[640px] flex-col overflow-hidden pb-4 pt-16 md:pb-10 md:pt-28 [@media(scripting:none)]:static [@media(scripting:none)]:h-auto [@media(scripting:none)]:min-h-0 [@media(scripting:none)]:p-0">
          <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-5 sm:px-6 lg:px-10">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 md:items-end md:gap-x-12">
              <RevealHeading className="col-start-1 row-start-1 max-w-[17ch] text-balance font-display text-[clamp(2.1rem,5vw,4.6rem)] font-medium leading-[1] tracking-[-0.04em] text-on-surface">
                {worked.sectionHeading}
              </RevealHeading>
              <p className="col-span-2 row-start-2 mt-3 max-w-[54ch] text-[0.98rem] leading-6 text-on-surface-variant md:col-span-1 md:col-start-1 md:mt-4 md:text-[1.05rem] md:leading-7">
                The AI proposes. Your plant&apos;s own physics decides. Your team approves each change, and the ones that prove themselves keep running inside your limits.
              </p>
              <div className="col-start-2 row-start-1 flex flex-col items-end gap-1 md:row-span-2 md:flex md:flex-col md:items-end md:shrink-0 md:self-end md:gap-1 md:text-right" aria-hidden>
                <span ref={countRef} className="font-display text-[clamp(3.2rem,8vw,7rem)] font-medium leading-none tracking-[-0.055em] tabular-nums text-[#F75440]">
                  1
                </span>
                <p ref={saysRef} className="max-w-[5.5rem] text-right font-display text-[0.85rem] font-medium leading-4 text-on-surface md:mt-1 md:max-w-none md:text-[1.15rem] md:leading-snug">
                  best option for your approval
                </p>
              </div>
            </div>

            <noscript>
              <div className="my-8 grid grid-cols-6 justify-items-center gap-x-3 gap-y-3 md:grid-cols-10 md:gap-x-6 md:gap-y-5" aria-hidden>
                {Array.from({ length: tested }, (_, i) => (
                  <span key={i} className={"flex aspect-square w-full max-w-[76px] items-center justify-center rounded-full " + (i < tested - passed ? "border-[1.5px] border-[#0B0E11]/30" : i === tested - passed ? "bg-[#F75440]" : "bg-[#D6D6D6]")}>
                    {i < tested - passed ? null : <span className="aspect-square w-[34%] rounded-full bg-[#F6F6F7]" />}
                  </span>
                ))}
              </div>
            </noscript>
            <div className="relative my-0 min-h-0 flex-1 md:my-2 [@media(scripting:none)]:hidden">
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full"
                role="img"
                aria-label={`${tested} options tested on the model. ${tested - passed} fall outside your limits, ${passed} stay within them, and the best one goes to your team for approval.`}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-end md:gap-10">
              <ul className="grid grid-cols-3 gap-x-3 md:gap-x-8">
                {gates.map((gate, i) => (
                  <li
                    key={gate.name}
                    ref={(el) => {
                      gateRefs.current[i] = el;
                    }}
                    style={{ ["--lit" as string]: 1 }}
                    className="border-t border-on-surface/70 pt-3 opacity-[calc(0.3+var(--lit)*0.7)]"
                  >
                    <p className="font-display text-[1rem] font-medium tracking-[-0.018em] text-on-surface md:text-[1.25rem]">{gate.name}</p>
                    <p className="text-[0.95rem] text-on-surface">{gate.stops} stopped</p>
                    <p className="mt-1 hidden text-[0.9rem] leading-5 text-on-surface-variant md:block">{worked.limits[i]}</p>
                  </li>
                ))}
              </ul>
              <div ref={slipRef} style={{ ["--sign" as string]: 1 }} className="rounded-xl border border-[#E6E8EB] bg-white p-3 md:p-5">
                <p className="text-[0.9rem] text-on-surface-variant">{worked.bestLabel}</p>
                <p className="mt-1 font-display text-[1.05rem] font-medium leading-snug tracking-[-0.018em] text-on-surface md:text-[1.25rem]">{worked.action}</p>
                <Signature className="mt-1 mb-1 ml-1 block h-10 w-auto md:mt-2 md:mb-2 md:h-16" />
                <p className="border-t border-[#E6E8EB] pt-2 text-[0.88rem] text-on-surface-variant">Approved by {worked.signer}</p>
              </div>
            </div>
          </div>
        </div>
    </section>
  );
}
