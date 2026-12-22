"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type LineAgentUnit = {
  id: string;
  code: string;
  agent: string;
  shortLabel: string;
  machine: string;
  svgPath: string;
  svgAlt: string;
  svgAspect: string;
  zoneLabel: string;
  summary: string;
  result: string;
  sampleSignal: string;
  sampleCheck: string;
  href: string;
};

const STEP_DURATION_MS = 4600;

const LINE_UNITS: readonly LineAgentUnit[] = [
  {
    id: "process",
    code: "01",
    agent: "Process agent",
    shortLabel: "Process",
    machine: "Rotary kiln",
    svgPath: "/brand/v2/machines/rotary-kiln-light.svg",
    svgAlt: "Isometric rotary kiln line drawing",
    svgAspect: "aspect-[760/520]",
    zoneLabel: "Thermal & recipe",
    summary:
      "Reads firing-hood heat, fuel balance and shell load together to find tighter settings and test new materials on the world model first.",
    result: "Tighter recipes validated before trial batches run on the live line.",
    sampleSignal: "Firing-hood drift vs best-run band",
    sampleCheck: "Tested on model before floor change",
    href: "/solutions/process",
  },
  {
    id: "quality",
    code: "02",
    agent: "Quality agent",
    shortLabel: "Quality",
    machine: "Heat exchanger",
    svgPath: "/brand/v2/machines/heat-exchanger-light.svg",
    svgAlt: "Isometric shell-and-tube heat exchanger line drawing",
    svgAspect: "aspect-[760/520]",
    zoneLabel: "In-batch drift",
    summary:
      "Watches flow rates and temperature deltas across every batch, catching gradual drift while readings still sit inside fixed alarm limits.",
    result: "Process drift flagged while a batch can still be saved before scrap is made.",
    sampleSignal: "Tube delta widening across shift",
    sampleCheck: "Shift alerted with matched records",
    href: "/solutions/quality",
  },
  {
    id: "planning",
    code: "03",
    agent: "Planning agent",
    shortLabel: "Planning",
    machine: "Cooling tower",
    svgPath: "/brand/v2/machines/cooling-tower-light.svg",
    svgAlt: "Isometric industrial cooling tower line drawing",
    svgAspect: "aspect-[760/560]",
    zoneLabel: "Capacity & schedule",
    summary:
      "Simulates new orders, product mixes and utility load limits on the shared world model to see bottlenecks across the line before committing.",
    result: "Schedule and order changes checked against plant capacity before release.",
    sampleSignal: "Shared utility load on next order mix",
    sampleCheck: "Sequence checked against thermal cap",
    href: "/solutions/planning",
  },
  {
    id: "maintenance",
    code: "04",
    agent: "Maintenance agent",
    shortLabel: "Maintenance",
    machine: "Control cabinet",
    svgPath: "/brand/v2/machines/control-cabinet-light.svg",
    svgAlt: "Isometric industrial control cabinet line drawing",
    svgAspect: "aspect-[760/520]",
    zoneLabel: "Wear & load",
    summary:
      "Tracks drive current, interlock cycles and abnormal load signatures in existing controller records to separate early wear from process shifts.",
    result: "Abnormal wear flagged for scheduled service before an unplanned stoppage.",
    sampleSignal: "Drive load signature rising over runs",
    sampleCheck: "Queued for planned window review",
    href: "/solutions/maintenance",
  },
];

export function PlatformLineAgentsStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const manualLockRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  const current = LINE_UNITS[activeIndex] ?? LINE_UNITS[0];
  const nodeCenterPct = activeIndex * 25 + 12.5;
  const shouldAutoAdvance = !prefersReducedMotion && !isPaused && !isHovering && !manualLockRef.current;

  const selectUnit = useCallback((idx: number, fromUser = true) => {
    setActiveIndex(idx);
    setCycleKey((k) => k + 1);
    if (fromUser) {
      manualLockRef.current = true;
    }
  }, []);

  const togglePlay = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      if (!next) {
        manualLockRef.current = false;
        setCycleKey((k) => k + 1);
      }
      return next;
    });
  }, []);

  // Runtime autoplay loop so the 4-machine line moves smoothly even at rest
  useEffect(() => {
    if (!shouldAutoAdvance) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % LINE_UNITS.length);
      setCycleKey((k) => k + 1);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [shouldAutoAdvance]);

  // Continuous scroll-linked machine progression on desktop when user hasn't manually picked a unit
  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !sectionRef.current) return;
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 60%",
        end: "bottom 40%",
        onUpdate: (self) => {
          if (manualLockRef.current || !self.isActive) return;
          const idx = Math.min(LINE_UNITS.length - 1, Math.floor(self.progress * LINE_UNITS.length));
          setActiveIndex((prev) => {
            if (prev === idx) return prev;
            setCycleKey((k) => k + 1);
            return idx;
          });
        },
      });
      return () => st.kill();
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  // Horizontal card anchor clamped cleanly inside desktop drafting plate
  const desktopCardStyle = {
    left: `clamp(1.25rem, calc(${nodeCenterPct}% - 12.25rem), calc(100% - 25.75rem))`,
  };

  return (
    <section
      ref={sectionRef}
      id="line-agents"
      data-nav-theme="dark"
      data-active-machine={activeIndex}
      data-machine-id={current.id}
      className="relative mx-2 overflow-hidden rounded-[28px] bg-secondary py-14 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-14 lg:py-12"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        {/* Editorial header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-balance font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-[1.04] tracking-[-0.032em] text-white">
              Four agents on one connected line.
            </h2>
            <p className="mt-2.5 max-w-xl text-[0.92rem] leading-6 text-white/68 md:text-[0.96rem]">
              One world model links every machine in sequence. Each specialised agent watches its stage, tests changes offline and verifies the outcome against matched runs.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start lg:self-end">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.14em] text-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              Illustrative line view
            </span>
            {!prefersReducedMotion ? (
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPaused || manualLockRef.current ? "Resume line animation" : "Pause line animation"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.18] bg-white/[0.06] text-white/85 transition-colors hover:border-white/35 hover:bg-white/[0.14] hover:text-white"
              >
                {isPaused || manualLockRef.current ? (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden>
                    <path d="M4.5 3.2 12.6 8l-8.1 4.8V3.2Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden>
                    <rect x="4" y="3" width="2.6" height="10" rx="0.8" />
                    <rect x="9.4" y="3" width="2.6" height="10" rx="0.8" />
                  </svg>
                )}
              </button>
            ) : null}
          </div>
        </div>

        {/* Desktop connected 4-machine production-line stage */}
        <div className="mt-5 hidden lg:block">
          <div className="line-floor-grid relative overflow-hidden rounded-[24px] border border-white/[0.12] px-6 pb-4 pt-4 text-on-surface shadow-[0_28px_80px_rgba(0,0,0,0.42)]">
            {/* Subtle top drafting metadata */}
            <div className="mb-3 flex items-center justify-between px-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-on-surface/45">
              <span>Line schematic · 4 coupled stages</span>
              <span>Shared world model · Flow left to right</span>
            </div>

            {/* Floating Agent Halo Card directly above active machine */}
            <div className="relative h-[252px] w-full">
              <div
                style={desktopCardStyle}
                className="absolute top-0 z-20 w-[24.5rem] transition-[left] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]"
              >
                <div
                  key={current.id}
                  className="rounded-2xl border border-white/[0.14] bg-[#0B0E11] p-4 text-white shadow-[0_20px_50px_rgba(11,14,17,0.36)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-primary">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                      {current.code} {current.agent}
                    </span>
                    <span className="rounded-full border border-white/[0.16] px-2.5 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-white/62">
                      Illustrative
                    </span>
                  </div>

                  <p className="mt-2.5 text-[0.86rem] leading-[1.52] text-white/82">
                    {current.summary}
                  </p>

                  <div className="mt-3.5 border-t border-white/[0.12] pt-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-white/46">
                          Result
                        </p>
                        <p className="mt-1 font-display text-[0.94rem] font-medium leading-snug text-white">
                          {current.result}
                        </p>
                      </div>
                      <Link
                        href={current.href}
                        className="mt-1 shrink-0 rounded-full bg-white/[0.08] px-3 py-1 font-mono text-[0.58rem] font-medium uppercase tracking-[0.12em] text-white/85 transition-colors hover:bg-primary hover:text-white"
                      >
                        Detail →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Crisp vertical Signal Orange leader connecting halo down into active machine crown */}
              <div
                style={{ left: `${nodeCenterPct}%` }}
                className="pointer-events-none absolute bottom-0 top-[192px] z-10 w-px -translate-x-1/2 transition-[left] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]"
                aria-hidden
              >
                <div className="v2-leader-pulse h-full w-px bg-gradient-to-b from-primary/90 via-primary to-primary/70" />
                <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-primary shadow-[0_0_0_4px_rgba(247,84,64,0.24)]" />
              </div>
            </div>

            {/* 4 real isometric anatomy SVGs positioned in a horizontal line */}
            <div className="relative z-10 grid grid-cols-4 items-end gap-4 pt-2">
              {LINE_UNITS.map((unit, idx) => {
                const isActive = idx === activeIndex;
                const isPast = idx < activeIndex;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => selectUnit(idx, true)}
                    aria-pressed={isActive}
                    className={cn(
                      "group relative flex flex-col items-center rounded-2xl px-3 pb-3.5 pt-3.5 text-center transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      isActive
                        ? "z-20 -translate-y-2 bg-white/95 shadow-[0_20px_50px_rgba(11,14,17,0.12)] ring-1 ring-primary/50"
                        : "bg-transparent opacity-45 hover:opacity-80",
                    )}
                  >
                    {/* Active machine top crown indicator */}
                    <span
                      className={cn(
                        "mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[0.55rem] font-semibold uppercase tracking-[0.14em] transition-colors",
                        isActive
                          ? "bg-[#FFF2F0] text-primary"
                          : isPast
                            ? "text-on-surface/55"
                            : "text-on-surface/40",
                      )}
                    >
                      {unit.code} · {unit.zoneLabel}
                    </span>

                    <div
                      className={cn(
                        "relative flex h-[142px] w-full items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
                        isActive ? "scale-[1.06]" : "scale-[0.94] grayscale-[30%]",
                      )}
                    >
                      <img
                        src={unit.svgPath}
                        alt={unit.svgAlt}
                        className="max-h-full w-auto max-w-full object-contain select-none"
                        draggable={false}
                      />
                    </div>

                    {/* Subtle floor shadow beneath active machine */}
                    <span
                      className={cn(
                        "pointer-events-none mt-1 h-2 w-2/3 rounded-full transition-all duration-700",
                        isActive
                          ? "w-1/2 rounded-[100%] bg-primary/18 blur-[6px]"
                          : "w-1/2 rounded-[100%] bg-on-surface/10 blur-[5px]",
                      )}
                      aria-hidden
                    />

                    <span className="mt-3 font-display text-[1.02rem] font-medium tracking-[-0.015em] text-on-surface">
                      {unit.machine}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Horizontal animated production-line flow conduit */}
            <div className="relative mt-4 px-[12.5%]" aria-hidden>
              {/* Base steel track */}
              <div className="relative h-[2px] w-full rounded-full bg-on-surface/12">
                {/* Illuminated flow progress up to active node */}
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]"
                  style={{ width: `${(activeIndex / (LINE_UNITS.length - 1)) * 100}%` }}
                />
                {/* Moving signal packet pulse across full line */}
                {!prefersReducedMotion ? (
                  <span className="v2-line-packet absolute top-1/2 h-2 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent" />
                ) : null}
              </div>

              {/* Junction nodes directly aligned under machine columns */}
              <div className="pointer-events-none absolute inset-x-[12.5%] top-1/2 flex -translate-y-1/2 justify-between">
                {LINE_UNITS.map((unit, idx) => {
                  const isActive = idx === activeIndex;
                  const isPast = idx < activeIndex;
                  return (
                    <span key={unit.id} className="relative flex items-center justify-center">
                      {isActive && !prefersReducedMotion ? (
                        <span className="v2-node-ring absolute h-3.5 w-3.5 rounded-full bg-primary/45" />
                      ) : null}
                      <span
                        className={cn(
                          "h-3.5 w-3.5 rounded-full border-2 transition-all duration-500",
                          isActive
                            ? "border-white bg-primary scale-125 shadow-[0_0_0_3px_rgba(247,84,64,0.25)]"
                            : isPast
                              ? "border-primary bg-white"
                              : "border-on-surface/22 bg-[#F8F8F6]",
                        )}
                      />
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Subtle active check strip beneath conduit */}
            <div className="mt-3 flex items-center justify-between border-t border-on-surface/[0.08] px-2 pt-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-on-surface/65">
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                {current.sampleSignal}
              </span>
              <span className="text-on-surface/80">{current.sampleCheck}</span>
            </div>
          </div>
        </div>

        {/* Mobile / tablet compact connected 4-machine stage */}
        <div className="mt-8 lg:hidden">
          <div className="line-floor-grid overflow-hidden rounded-[24px] border border-white/[0.12] p-5 text-on-surface">
            <div className="flex items-center justify-between font-mono text-[0.58rem] uppercase tracking-[0.14em] text-on-surface/50">
              <span>{current.code} · {current.machine}</span>
              <span>{current.zoneLabel}</span>
            </div>

            <div className="mt-4 flex h-[230px] items-center justify-center rounded-2xl bg-white/95 p-4 ring-1 ring-primary/35">
              <img
                key={current.id}
                src={current.svgPath}
                alt={current.svgAlt}
                className="max-h-full w-auto max-w-full object-contain"
                draggable={false}
              />
            </div>

            {/* Compact 4-node mobile rail */}
            <div className="relative mx-4 mt-5">
              <div className="relative h-[2px] w-full rounded-full bg-on-surface/14">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{ width: `${(activeIndex / (LINE_UNITS.length - 1)) * 100}%` }}
                />
                {!prefersReducedMotion ? (
                  <span className="v2-line-packet absolute top-1/2 h-1.5 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent" />
                ) : null}
              </div>
              <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
                {LINE_UNITS.map((u, idx) => (
                  <button
                    key={u.id}
                    type="button"
                    aria-label={`Inspect ${u.agent}`}
                    onClick={() => selectUnit(idx, true)}
                    className={cn(
                      "h-3 w-3 rounded-full border-2 transition-all",
                      idx === activeIndex
                        ? "border-white bg-primary scale-125 shadow-[0_0_0_3px_rgba(247,84,64,0.22)]"
                        : idx < activeIndex
                          ? "border-primary bg-white"
                          : "border-on-surface/25 bg-[#F8F8F6]",
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-[#0B0E11] p-5 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                  {current.agent}
                </span>
                <span className="rounded-full border border-white/[0.16] px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.1em] text-white/60">
                  Illustrative
                </span>
              </div>
              <p className="mt-2.5 text-[0.9rem] leading-6 text-white/82">{current.summary}</p>
              <div className="mt-3.5 border-t border-white/[0.12] pt-3">
                <p className="font-mono text-[0.54rem] uppercase tracking-[0.14em] text-white/46">Result</p>
                <p className="mt-1 font-display text-[0.98rem] font-medium leading-snug text-white">
                  {current.result}
                </p>
                <p className="mt-2 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-white/55">
                  {current.sampleSignal}
                </p>
                <Link
                  href={current.href}
                  className="mt-3 inline-flex items-center rounded-full bg-white/[0.1] px-4 py-1.5 font-mono text-[0.6rem] font-medium uppercase tracking-[0.12em] text-white"
                >
                  Open {current.shortLabel} →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 4-agent selector bar with animated progress hairline */}
        <div
          className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4"
          role="tablist"
          aria-label="Specialised agents across the line"
        >
          {LINE_UNITS.map((unit, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={unit.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectUnit(idx, true)}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border px-4 py-2.5 text-left transition-colors duration-300",
                  isActive
                    ? "border-white/[0.24] bg-white/[0.10] text-white"
                    : "border-white/[0.08] bg-white/[0.02] text-white/56 hover:border-white/[0.16] hover:bg-white/[0.05] hover:text-white/85",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-primary">
                    {unit.code}
                  </span>
                  <span className="font-mono text-[0.58rem] text-white/45">
                    {unit.machine}
                  </span>
                </div>
                <p className="mt-1.5 font-display text-[1.08rem] font-medium tracking-[-0.015em]">
                  {unit.shortLabel}
                </p>
                {isActive ? (
                  <span
                    key={`prog-${cycleKey}`}
                    style={{ ["--agent-step-ms" as string]: `${STEP_DURATION_MS}ms` }}
                    className={cn(
                      "absolute inset-x-0 bottom-0 h-[2px] bg-primary",
                      shouldAutoAdvance ? "v2-agent-progress" : "w-full",
                    )}
                    aria-hidden
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
