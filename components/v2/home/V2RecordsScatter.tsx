"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

type RecordCard = {
  id: string;
  source: string;
  title: string;
  detail: string;
  accent?: boolean;
  /** Scatter offset in viewport-relative px at progress = 0 (desktop) */
  sx: number;
  sy: number;
  sr: number;
  /** Subtle mobile scatter */
  mx: number;
  my: number;
  mr: number;
};

const RECORD_CARDS: readonly RecordCard[] = [
  {
    id: "shift-log",
    source: "Handover book",
    title: "Shift handover log",
    detail: "Burner adjustments, stops and hold notes written across shifts.",
    sx: -175,
    sy: 18,
    sr: -7,
    mx: -18,
    my: 12,
    mr: -4,
  },
  {
    id: "lab-sheet",
    source: "Quality lab",
    title: "Lab result sheet",
    detail: "Sampled hardness, dimensions and chemistry linked to batch IDs.",
    accent: true,
    sx: 140,
    sy: 26,
    sr: 6,
    mx: 16,
    my: 16,
    mr: 3.5,
  },
  {
    id: "stoppage-reg",
    source: "Line register",
    title: "Stoppage entry",
    detail: "Unplanned pauses and changeover delays logged at the machine.",
    sx: -90,
    sy: 82,
    sr: 5,
    mx: -14,
    my: 18,
    mr: 3,
  },
  {
    id: "furnace-chart",
    source: "SCADA export",
    title: "Furnace chart",
    detail: "Zone temperature traces recorded through heat-up, soak and hold.",
    accent: true,
    sx: 190,
    sy: 32,
    sr: -5,
    mx: 20,
    my: 8,
    mr: -3,
  },
  {
    id: "energy-meter",
    source: "Sub-meter",
    title: "Energy meter export",
    detail: "Feeder demand and kilowatt-hour reads tied to operating state.",
    sx: -205,
    sy: 40,
    sr: 6,
    mx: -20,
    my: 28,
    mr: -3.5,
  },
  {
    id: "plc-tags",
    source: "Controller",
    title: "PLC tag stream",
    detail: "Cycle timers, interlocks, pressures and valve positions over time.",
    sx: 60,
    sy: 118,
    sr: -6.5,
    mx: 14,
    my: 26,
    mr: 4,
  },
  {
    id: "die-sheet",
    source: "Tool room",
    title: "Die change sheet",
    detail: "Tool life, swap times and first-off checks across product runs.",
    sx: -45,
    sy: 14,
    sr: 4.5,
    mx: -12,
    my: 10,
    mr: 2.5,
  },
  {
    id: "inspection",
    source: "Final check",
    title: "Inspection log",
    detail: "Pass, rework and scrap records filed after a batch leaves the line.",
    sx: 165,
    sy: 95,
    sr: -5.5,
    mx: 18,
    my: 38,
    mr: -3,
  },
];

export function V2RecordsScatter() {
  const trackRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const footerNoteRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [stageIndex, setStageIndex] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!trackRef.current) return;

      const applyProgress = (rawP: number) => {
        const p = clamp(rawP);
        const nextStage = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
        setStageIndex((prev) => (prev === nextStage ? prev : nextStage));

        if (prefersReducedMotion) return;

        // 0.00 -> 0.64: cards gather smoothly from scattered offsets into an ordered 4x2 grid.
        const gather = smootherstep(p / 0.64);
        const inv = 1 - gather;
        const isDesktop = window.innerWidth >= 768;

        cardRefs.current.forEach((el, i) => {
          if (!el) return;
          const card = RECORD_CARDS[i];
          const tx = (isDesktop ? card.sx : card.mx) * inv;
          const ty = (isDesktop ? card.sy : card.my) * inv;
          const rot = (isDesktop ? card.sr : card.mr) * inv;
          const scale = 0.94 + gather * 0.06;
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        });

        if (ruleRef.current) {
          const lineP = smootherstep((p - 0.35) / 0.35);
          ruleRef.current.style.transform = `scaleX(${(0.08 + lineP * 0.92).toFixed(4)})`;
        }

        if (footerNoteRef.current) {
          const noteP = smootherstep((p - 0.52) / 0.24);
          footerNoteRef.current.style.opacity = (0.35 + noteP * 0.65).toFixed(3);
          footerNoteRef.current.style.transform = `translate3d(0, ${((1 - noteP) * 14).toFixed(1)}px, 0)`;
        }
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
      });

      applyProgress(st.progress);

      return () => {
        st.kill();
      };
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const stageLabel =
    stageIndex === 0
      ? "Separate records across shifts"
      : stageIndex === 1
        ? "Aligned onto one timeline"
        : "Ready to model the plant";

  return (
    <section
      ref={trackRef}
      id="records"
      data-nav-theme="light"
      className="relative min-h-[210svh] bg-white md:min-h-[250svh]"
    >
      <div className="sticky top-0 flex min-h-[100svh] flex-col justify-center overflow-hidden pb-14 pt-20 md:py-20">
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="relative z-20 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="value-proposition max-w-3xl text-balance font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.034em] text-on-surface">
              Your plant already keeps the records. Turn them into a working model.
            </h2>
            <p
              aria-live="polite"
              className="shrink-0 font-mono text-[0.68rem] font-medium uppercase tracking-[0.14em] text-primary transition-opacity duration-300"
            >
              {stageLabel}
            </p>
          </div>

          <div
            ref={ruleRef}
            aria-hidden="true"
            className="mt-8 h-px w-full origin-left bg-outline-variant will-change-transform md:mt-10"
            style={{ transform: prefersReducedMotion ? "scaleX(1)" : "scaleX(0.18)" }}
          />

          <div
            ref={gridRef}
            className="relative z-10 mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:mt-10 md:grid-cols-4 md:gap-5"
          >
            {RECORD_CARDS.map((card, i) => (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                style={
                  prefersReducedMotion
                    ? { opacity: stageIndex === 0 && i >= 4 ? 0.52 : 1 }
                    : undefined
                }
                className={cn(
                  "rounded-2xl border p-4 transition-colors duration-300 will-change-transform sm:p-5 md:p-6",
                  prefersReducedMotion && "transition-opacity duration-300",
                  card.accent && stageIndex === 2
                    ? "border-primary/40 bg-primary text-white shadow-[0_14px_34px_rgba(247,84,64,0.18)]"
                    : card.accent
                      ? "border-[#0B0E11]/12 bg-[#0B0E11] text-white"
                      : "border-black/[0.08] bg-[#F6F6F8] text-on-surface shadow-[0_10px_28px_rgba(11,14,17,0.06)]",
                )}
              >
                <p
                  className={cn(
                    "font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em]",
                    card.accent ? "text-white/70" : "text-on-surface-variant",
                  )}
                >
                  {card.source}
                </p>
                <h3 className="mt-2.5 font-display text-[1rem] font-medium leading-snug tracking-[-0.018em] sm:text-[1.12rem]">
                  {card.title}
                </h3>
                <p
                  className={cn(
                    "mt-1.5 text-[0.78rem] leading-5 sm:text-[0.84rem] sm:leading-6",
                    card.accent ? "text-white/82" : "text-on-surface-variant",
                  )}
                >
                  {card.detail}
                </p>
              </div>
            ))}
          </div>

          <div
            ref={footerNoteRef}
            className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:mt-10"
          >
            <p className="max-w-xl text-[0.94rem] leading-7 text-on-surface-variant">
              Example record types from a typical shop floor. No trial batches on live equipment just to learn how a line reacts.
            </p>
            <Link
              href="/about"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant px-5 py-2.5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-surface-low"
            >
              Our plant-floor story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
