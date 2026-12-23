"use client";

import { useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { ENGAGEMENT_STEPS } from "@/lib/content/engagement";
import { clamp, measureSectionProgress } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

/** Live-animated isometric plant-connection schematic paired with the three engagement steps. */
export function ContactConnectionSchematic() {
  const PHASE_LABELS = ["Site survey", "8-week pilot", "Rollout"] as const;

  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<SVGLineElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const lastStepRef = useRef(0);
  const { prefersReducedMotion } = useMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    let rafId = 0;

    const update = () => {
      const p = measureSectionProgress(containerRef.current, 0.82, 0.2);
      if (progressRef.current) {
        progressRef.current.style.strokeDashoffset = (100 - clamp(p) * 100).toFixed(2);
      }
      const next = Math.min(2, Math.floor(p * 3.1));
      if (next !== lastStepRef.current) {
        lastStepRef.current = next;
        setActiveStep(next);
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={containerRef} className="space-y-8">
      {/* Grounded isometric plant-connection schematic */}
      <div className="iso-floor-canvas relative overflow-hidden rounded-[28px] border border-[#0B0E11]/[0.08] p-6 sm:p-8">
        <div
          className="iso-floor-dots-plane pointer-events-none absolute -inset-[14%]"
          aria-hidden
        />

        <div className="relative">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
            {/* Node 1: Existing plant cabinet */}
            <div className="flex flex-col items-center text-center">
              <div className="relative aspect-[760/520] w-full max-w-[138px]">
                <img
                  src="/brand/v2/machines/control-cabinet-light.svg"
                  alt="Existing plant PLC control cabinet"
                  className="block h-full w-full object-contain"
                />
              </div>
              <span className="mt-2 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-[#0B0E11]/62">
                Plant records
              </span>
            </div>

            {/* Animated Signal Orange conduit bridge */}
            <svg viewBox="0 0 110 24" className="h-6 w-14 shrink-0 sm:w-24" aria-hidden>
              <line x1="0" y1="12" x2="110" y2="12" stroke="#C6C7C3" strokeWidth="2.5" strokeLinecap="round" />
              <line
                x1="0"
                y1="12"
                x2="110"
                y2="12"
                stroke="#F75440"
                strokeWidth="3.2"
                strokeDasharray="24 44"
                strokeLinecap="round"
                className="iso-conduit-pulse"
              />
              <circle cx="8" cy="12" r="4" fill="#FFFFFF" stroke="#8C8E8A" strokeWidth="1.8" />
              <circle cx="102" cy="12" r="4" fill="#FFFFFF" stroke="#F75440" strokeWidth="1.8" />
            </svg>

            {/* Node 2: Rotary kiln / pilot line */}
            <div className="flex flex-col items-center text-center">
              <div className="relative aspect-[760/520] w-full max-w-[138px]">
                <img
                  src="/brand/v2/machines/rotary-kiln-light.svg"
                  alt="Target production line unit"
                  className="block h-full w-full object-contain"
                />
              </div>
              <span className="mt-2 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-[#0B0E11]/62">
                One pilot line
              </span>
            </div>
          </div>

          {/* Connecting horizontal phase rail */}
          <div className="mt-7 border-t border-[#0B0E11]/[0.08] pt-5">
            <svg viewBox="0 0 300 8" preserveAspectRatio="none" className="h-2 w-full" aria-hidden>
              <line x1="0" y1="4" x2="300" y2="4" stroke="#0B0E11" strokeOpacity="0.12" strokeWidth="1.5" />
              <line
                ref={progressRef}
                x1="0"
                y1="4"
                x2="300"
                y2="4"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset="100"
                stroke="#F75440"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
            <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[0.54rem] uppercase tracking-[0.09em] sm:text-[0.6rem] sm:tracking-[0.12em]">
              {ENGAGEMENT_STEPS.map((step, idx) => (
                <span
                  key={step.id + "-lbl"}
                  className={cn(
                    "transition-colors duration-300",
                    idx <= activeStep ? "font-semibold text-[#F75440]" : "text-[#0B0E11]/42",
                  )}
                >
                  0{idx + 1} {PHASE_LABELS[idx] ?? step.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Three-step engagement list with scroll-linked active state */}
      <ol className="divide-y divide-outline-variant border-y border-outline-variant">
        {ENGAGEMENT_STEPS.map((step, idx) => {
          const isLit = idx <= activeStep;
          return (
            <li key={step.id} className="py-6 transition-opacity duration-300">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex h-7 w-7 items-center justify-center rounded-full font-mono text-[0.62rem] font-semibold transition-colors duration-300",
                    isLit ? "bg-primary text-white" : "bg-[#F6F6F7] text-primary",
                  )}
                >
                  0{idx + 1}
                </span>
                <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant">
                  {step.label}
                </span>
              </div>
              <h3 className="mt-3 font-display text-[1.28rem] font-medium tracking-[-0.015em] text-on-surface">
                {step.title}
              </h3>
              <p className="mt-1.5 text-[0.92rem] leading-7 text-on-surface-variant">
                {step.description}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
