"use client";

import { useRef } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { cn } from "@/lib/utils";

const { verification } = v2HomeContent;

const LIMITS = [
  { name: "Temperature", limit: "840 to 860 °C" },
  { name: "Cycle time", limit: "up to 96 min" },
  { name: "Core hardness", limit: "56 to 60 HRC" },
  { name: "Fan load", limit: "up to 85%" },
] as const;

/** Four proposed changes for one furnace. Values stop at the first limit that is broken; the last slip clears them all. */
const SLIPS = [
  { no: 11, change: "Run the furnace 15 degrees hotter.", values: ["868 °C"], why: "too hot" },
  { no: 12, change: "Cut the soak by twenty minutes.", values: ["851 °C", "76 min", "53 HRC"], why: "too soft" },
  { no: 13, change: "Load two more trays.", values: ["849 °C", "95 min", "57 HRC", "93%"], why: "overloaded" },
  { no: 14, change: "Load six minutes earlier.", values: ["850 °C", "90 min", "58 HRC", "78%"], why: "" },
] as const;

/** Where each refused slip comes to rest, as it would on a desk. */
const PILE = [
  { x: -0.045, y: 0.03, turn: -7 },
  { x: 0.035, y: -0.02, turn: 4 },
  { x: -0.005, y: 0.015, turn: -2 },
] as const;

const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
/** One pen stroke. `on` is the name of the variable that draws it, 0 to 1. */
const pen = (on: string) => ({ strokeDasharray: 1, strokeDashoffset: `calc(1 - var(${on}, 1))`, opacity: `min(1, calc(var(${on}, 1) * 20))` });

function Slip({ slip }: { slip: (typeof SLIPS)[number] }) {
  const held = slip.why !== "";
  return (
    <>
      <p className="flex items-baseline justify-between text-[0.88rem] text-on-surface-variant sm:text-[0.95rem]">
        <span>Process change, furnace 2</span>
        <span>No. {slip.no}</span>
      </p>
      <p className="mt-2 text-balance font-display text-[1.35rem] font-medium leading-[1.12] tracking-[-0.028em] sm:mt-3 sm:text-[1.8rem]">{slip.change}</p>
      <ul className="mt-4 border-t border-on-surface sm:mt-6">
        {LIMITS.map((l, n) => {
          const value = slip.values[n];
          const broken = held && n === slip.values.length - 1;
          return (
            <li key={l.name} className="relative grid h-[2.9rem] grid-cols-[1fr_auto_1.6rem] items-center gap-3 border-b border-on-surface/20 sm:h-[3.3rem]">
              <span className="leading-tight">
                <span className="block font-display text-[0.98rem] font-medium tracking-[-0.01em] sm:text-[1.05rem]">{l.name}</span>
                <span className="block text-[0.82rem] text-on-surface-variant sm:text-[0.88rem]">{l.limit}</span>
              </span>
              {value ? (
                <span className="relative font-hand text-[1.3rem] leading-none text-[#1E2F55] sm:text-[1.5rem]" style={{ opacity: `var(--v${n}, 1)` }}>
                  {value}
                  {broken ? (
                    <svg viewBox="0 0 100 44" preserveAspectRatio="none" className="absolute -inset-x-4 -inset-y-2.5 h-[calc(100%+1.25rem)] w-[calc(100%+2rem)] overflow-visible" fill="none" aria-hidden>
                      <path d="M70 4C42 -1 6 5 4 22s36 21 58 18 36-13 33-24S66 1 44 6" pathLength={1} stroke="#F75440" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinecap="round" style={pen("--ring")} />
                    </svg>
                  ) : null}
                </span>
              ) : (
                <span />
              )}
              {value && !broken ? (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
                  <path d={n % 2 ? "M4 13.5C6 15 7.5 17 9 20 11.500 13 15 7 21 3.500" : "M3 12.500C5.500 14.500 7 17 8 19.500 11 12 15.500 6.500 22 4"} pathLength={1} stroke="#1E2F55" strokeWidth={2.2} strokeLinecap="round" style={pen(`--t${n}`)} />
                </svg>
              ) : (
                <span />
              )}
            </li>
          );
        })}
      </ul>
      <div className="relative mt-3 h-[3.6rem] sm:mt-5 sm:h-[4.6rem]">
        {held ? (
          <p className="absolute right-6 top-0 -rotate-3 font-hand text-[1.7rem] text-primary sm:text-[2.1rem]" style={{ opacity: "var(--why, 1)" }}>
            {slip.why}
          </p>
        ) : (
          <svg viewBox="0 0 220 48" className="absolute -top-2 left-0 h-12 w-[13.5rem] sm:h-14 sm:w-[15.5rem]" fill="none" aria-hidden>
            <path
              d="M8 36C14 14 22 3 25 12S11 45 19 39 34 17 39 19s-6 19 1 17 9-14 14-13-3 13 2 12 16-31 24-32 1 9-5 21 3 12 11 2 8-10 12-7-6 12 0 12 11-12 17-12-3 12 3 11 15-10 22-13 30-9 49-10M52 44c30-5 78-9 118-8"
              pathLength={1}
              stroke="#1E2F55"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={pen("--sign")}
            />
          </svg>
        )}
        <p className="absolute inset-x-0 bottom-0 flex justify-between border-t border-on-surface/40 pt-1.5 text-[0.82rem] text-on-surface-variant sm:text-[0.88rem]">
          <span>Process engineer</span>
          <span style={{ opacity: held ? "var(--why, 1)" : "calc(var(--sign, 1) * 3 - 2)" }}>{held ? "Not approved" : "Approved"}</span>
        </p>
      </div>
    </>
  );
}

/** Proposed changes checked against the plant's limits, one slip at a time. Three are refused with the reason. The last is signed. */
export function V2VerificationBand() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slipRefs = useRef<(HTMLLIElement | null)[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  useTrack(trackRef, (p) => {
    const stage = stageRef.current;
    if (!stage) return;
    const [w, h] = [stage.clientWidth, stage.clientHeight];
    const wide = w >= 900;
    const last = SLIPS.length - 1;
    // The first slip is on the desk, half checked, when the scene arrives.
    const x = clamp(p / 0.94) * SLIPS.length;
    SLIPS.forEach((slip, i) => {
      const el = slipRefs.current[i];
      if (!el) return;
      const f = x - i;
      const count = slip.values.length;
      const pace = 0.5 / count;
      slip.values.forEach((_, n) => {
        const at = (i ? 0.16 : -0.2) + n * pace;
        el.style.setProperty(`--v${n}`, step(f, at, at + 0.05).toFixed(3));
        el.style.setProperty(`--t${n}`, clamp((f - at - 0.05) / 0.06).toFixed(3));
      });
      const judged = (i ? 0.16 : -0.2) + count * pace;
      el.style.setProperty("--ring", clamp((f - judged + 0.04) / 0.12).toFixed(3));
      el.style.setProperty("--why", step(f, judged + 0.08, judged + 0.13).toFixed(3));
      el.style.setProperty("--sign", clamp((f - judged) / 0.24).toFixed(3));

      const away = i < last ? step(f, 0.82, 1.08) : 0;
      // Slips still to come wait underneath, slightly out of line.
      const depth = clamp(i - x + 0.1, 0, 3);
      const rest = PILE[Math.min(i, PILE.length - 1)];
      const [sx, sy] = wide ? [w * 0.73 - el.offsetWidth / 2, h * 0.52 - el.offsetHeight / 2] : [(w - el.offsetWidth) / 2, h - el.offsetHeight - 12];
      const to = wide ? { x: w * (0.4 + rest.x) - el.offsetWidth / 2, y: h * (0.57 + rest.y) - el.offsetHeight / 2, s: 0.44 } : { x: sx + rest.x * w, y: sy - 34 + i * 9, s: 0.93 };
      const lift = Math.sin(away * Math.PI) * -26;
      el.style.zIndex = String(wide && away > 0 ? 20 + i : away > 0.5 ? i : 10 - i);
      el.style.transform = `translate3d(${lerp(sx + depth * 7, to.x, away).toFixed(1)}px, ${(lerp(sy + depth * 6, to.y, away) + lift).toFixed(1)}px, 0) rotate(${lerp(depth * [0.9, -0.8, 1.2, 0.7][i], rest.turn * (wide ? 1 : 0.4), away).toFixed(2)}deg) scale(${lerp(1, to.s, away).toFixed(3)})`;
      el.style.setProperty("--shade", (away * (wide ? 0.12 : 0.3) + Math.min(0.16, depth * 0.08)).toFixed(3));
    });
    if (endRef.current) endRef.current.style.opacity = step(p, 0.86, 0.95).toFixed(3);
  });

  return (
    <div ref={trackRef} id="verification" data-nav-theme="dark" className="relative min-h-[340svh] scroll-mt-20 bg-secondary text-white md:min-h-[400svh]">
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden pb-6 pt-24 md:pb-12 md:pt-28">
        <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-between px-5 sm:px-6 lg:px-10">
          <RevealHeading bySentence className="max-w-[12ch] font-display text-[clamp(2.1rem,4.6vw,4.1rem)] font-medium leading-[1.02] tracking-[-0.038em] max-lg:max-w-[19ch]">
            {verification.title}
          </RevealHeading>
          <div ref={endRef} style={{ opacity: 0 }} className="max-lg:hidden">
            <p className="font-display text-[1.6rem] font-medium tracking-[-0.022em]">Your team approves what is left.</p>
            <p className="mt-2 max-w-[42ch] text-[1rem] leading-7 text-white/78">{verification.body} Example slips.</p>
          </div>
          <p className="sr-only">
            Example. Four changes to one furnace are checked against temperature, cycle time, core hardness and fan load. Three break a limit and are refused. The
            fourth, loading six minutes earlier, passes and is signed by the process engineer.
          </p>
          <div ref={stageRef} className="pointer-events-none absolute inset-x-5 inset-y-0 sm:inset-x-6 lg:inset-x-10" aria-hidden>
            <ul>
              {SLIPS.map((slip, i) => (
                <li
                  key={slip.no}
                  ref={(el) => {
                    slipRefs.current[i] = el;
                  }}
                  className={cn(
                    "absolute left-0 top-0 w-full max-w-[27rem] rounded-[3px] bg-white px-5 pb-4 pt-4 text-on-surface sm:px-8 sm:pb-6 sm:pt-6",
                    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[3px] after:bg-secondary after:opacity-[var(--shade,0)]",
                  )}
                >
                  <Slip slip={slip} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
