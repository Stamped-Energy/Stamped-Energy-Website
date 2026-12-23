"use client";

import Link from "next/link";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

/**
 * Six loose shop-floor records straighten onto one clock.
 * Every trace shares the same time axis (x 0 to 1000), so the drift around lot 3307 lines up once
 * the sheets are in order. Example data, matching the lot used in the Ask AI scene.
 */

type Sheet = { x: number; y: number; w: number; h: number; r: number };

type RecordStrip = {
  id: string;
  label: string;
  source: string;
  /** Path in a 1000 x 100 box, y down */
  path: string;
  dots?: boolean;
  /** Loose position as fractions of the stage */
  desktop: Sheet;
  mobile: Sheet;
};

const WINDOW_FROM = 0.52;
const WINDOW_TO = 0.72;

function wave(points: number, y: (t: number) => number): string {
  return Array.from({ length: points }, (_, i) => {
    const t = i / (points - 1);
    return `${i === 0 ? "M" : "L"}${(t * 1000).toFixed(1)} ${y(t).toFixed(1)}`;
  }).join("");
}

function marks(at: readonly (readonly [number, number])[]): string {
  return at.map(([x, y]) => `M${x} ${y}h0.01`).join("");
}

function ticks(at: readonly (readonly [number, number])[]): string {
  return at.map(([x, h]) => `M${x} 88V${88 - h}`).join("");
}

const bump = (t: number, centre: number, width: number) => Math.exp(-(((t - centre) / width) ** 2));

const STRIPS: readonly RecordStrip[] = [
  {
    id: "heater",
    label: "Heater H1 chart",
    source: "SCADA export",
    path: wave(90, (t) => 62 + Math.sin(t * 58) * 5 + Math.sin(t * 23) * 4 - bump(t, 0.63, 0.075) * 42),
    desktop: { x: 0.02, y: 0.02, w: 0.35, h: 0.43, r: -5 },
    mobile: { x: 0, y: 0.02, w: 0.62, h: 0.25, r: -5 },
  },
  {
    id: "stops",
    label: "Press stop register",
    source: "Line register",
    path: "M0 82H180V66H204V82H541V24H566V82H592V24H622V82H640V24H668V82H684V24H706V82H1000",
    desktop: { x: 0.41, y: -0.04, w: 0.26, h: 0.36, r: 4 },
    mobile: { x: 0.42, y: 0.12, w: 0.56, h: 0.23, r: 6 },
  },
  {
    id: "energy",
    label: "Energy meter",
    source: "Sub-meter",
    path: "M0 60H90V52H190V64H300V54H410V62H520V38H590V22H660V28H725V56H830V62H920V54H1000",
    desktop: { x: 0.69, y: 0.05, w: 0.31, h: 0.41, r: -3 },
    mobile: { x: 0.03, y: 0.31, w: 0.58, h: 0.24, r: 3 },
  },
  {
    id: "handover",
    label: "Shift handover book",
    source: "Paper",
    path: ticks([
      [60, 22], [74, 34], [88, 18], [320, 26], [334, 40], [348, 30], [362, 16], [548, 46], [562, 66],
      [576, 52], [590, 70], [604, 40], [618, 58], [880, 24], [894, 34],
    ]),
    desktop: { x: 0.07, y: 0.52, w: 0.27, h: 0.42, r: 6 },
    mobile: { x: 0.4, y: 0.44, w: 0.6, h: 0.23, r: -6 },
  },
  {
    id: "lab",
    label: "Lab sheet",
    source: "Quality lab",
    path: marks([[70, 66], [180, 58], [290, 70], [400, 62], [560, 40], [640, 20], [700, 26], [850, 60], [950, 66]]),
    dots: true,
    desktop: { x: 0.37, y: 0.42, w: 0.33, h: 0.48, r: -4 },
    mobile: { x: 0.02, y: 0.6, w: 0.6, h: 0.24, r: -3 },
  },
  {
    id: "inspection",
    label: "Final inspection",
    source: "Inspection log",
    path: wave(60, (t) => 74 + Math.sin(t * 41) * 5 - bump(t, 0.68, 0.045) * 48),
    desktop: { x: 0.72, y: 0.55, w: 0.27, h: 0.4, r: 5 },
    mobile: { x: 0.38, y: 0.74, w: 0.6, h: 0.24, r: 5 },
  },
];

function Trace({ strip, className }: { strip: RecordStrip; className: string }) {
  return (
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <path
        d={strip.path}
        fill="none"
        stroke="currentColor"
        strokeWidth={strip.dots ? 9 : 1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className={className}
      />
    </svg>
  );
}

export function V2RecordsScatter() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const looseNoteRef = useRef<HTMLParagraphElement>(null);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!trackRef.current || !stage) return;

      const apply = (raw: number) => {
        const p = prefersReducedMotion ? 1 : clamp(raw);
        const W = stage.clientWidth;
        const H = stage.clientHeight;
        const isDesktop = window.innerWidth >= 768;
        const rowH = H / STRIPS.length;
        const labelW = isDesktop ? Math.min(230, W * 0.2) : 0;

        stripRefs.current.forEach((el, i) => {
          if (!el) return;
          const sheet = isDesktop ? STRIPS[i].desktop : STRIPS[i].mobile;
          // Sheets leave one after another, so the eye can follow them into order.
          const k = smootherstep((p - 0.06 - i * 0.035) / 0.4);
          const float = (1 - k) * (0.5 - p) * (i % 2 ? 60 : 30);

          el.style.width = `${lerp(sheet.w * W, W, k).toFixed(1)}px`;
          el.style.height = `${lerp(sheet.h * H, rowH, k).toFixed(1)}px`;
          el.style.transform = `translate3d(${lerp(sheet.x * W, 0, k).toFixed(1)}px, ${(lerp(sheet.y * H, i * rowH, k) + float).toFixed(1)}px, 0) rotate(${((1 - k) * sheet.r).toFixed(2)}deg)`;
          el.style.setProperty("--paper", (1 - smootherstep((k - 0.45) / 0.5)).toFixed(3));
          el.style.setProperty("--row", smootherstep((k - 0.6) / 0.4).toFixed(3));

          const plot = el.querySelector<HTMLElement>("[data-plot]");
          if (plot) {
            plot.style.left = `${lerp(20, labelW, k).toFixed(1)}px`;
            plot.style.right = `${lerp(20, 0, k).toFixed(1)}px`;
            plot.style.top = `${lerp(74, isDesktop ? 10 : 26, k).toFixed(1)}px`;
            plot.style.bottom = `${lerp(20, isDesktop ? 10 : 6, k).toFixed(1)}px`;
          }
        });

        // One moment sweeps across the finished clock and stops where every record moved.
        const sweep = smootherstep((p - 0.6) / 0.24);
        const from = lerp(0, WINDOW_FROM, sweep);
        const to = lerp(0.02, WINDOW_TO, sweep);
        const shown = smootherstep((p - 0.58) / 0.06);
        stage.style.setProperty("--from", `${(from * 100).toFixed(2)}%`);
        stage.style.setProperty("--to", `${((1 - to) * 100).toFixed(2)}%`);
        stage.style.setProperty("--found", shown.toFixed(3));
        if (windowRef.current) {
          windowRef.current.style.left = `${(labelW + from * (W - labelW)).toFixed(1)}px`;
          windowRef.current.style.width = `${((to - from) * (W - labelW)).toFixed(1)}px`;
        }
        if (captionRef.current) {
          const c = smootherstep((p - 0.76) / 0.12);
          captionRef.current.style.opacity = c.toFixed(3);
          captionRef.current.style.transform = `translate3d(0, ${((1 - c) * 16).toFixed(1)}px, 0)`;
        }
        if (looseNoteRef.current) {
          looseNoteRef.current.style.opacity = (1 - smootherstep((p - 0.3) / 0.16)).toFixed(3);
        }
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });

      apply(st.progress);
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section
      ref={trackRef}
      id="records"
      data-nav-theme="light"
      className="relative min-h-[230svh] scroll-mt-20 bg-white motion-reduce:min-h-0 md:min-h-[270svh]"
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[620px] flex-col overflow-hidden pb-8 pt-24 md:pb-10 md:pt-28">
        <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-5 sm:px-6 lg:px-10">
          <RevealHeading className="value-proposition relative z-10 max-w-[25ch] text-balance font-display text-[clamp(1.9rem,4.2vw,3.7rem)] font-medium leading-[1.03] tracking-[-0.036em] text-on-surface">
            Your plant already keeps the records. Turn them into a working model.
          </RevealHeading>

          <div ref={stageRef} className="relative mt-8 min-h-0 flex-1 md:mt-10">
            <div
              ref={windowRef}
              style={{ opacity: "var(--found, 0)" }}
              className="absolute -bottom-1 -top-1 rounded-lg bg-primary/[0.09]"
              aria-hidden
            />
            {STRIPS.map((strip, i) => (
              <div
                key={strip.id}
                ref={(el) => {
                  stripRefs.current[i] = el;
                }}
                className="absolute left-0 top-0 will-change-transform"
                style={{
                  width: `${strip.desktop.w * 100}%`,
                  height: `${strip.desktop.h * 100}%`,
                  transform: `rotate(${strip.desktop.r}deg)`,
                }}
              >
                <div
                  className="absolute inset-0 rounded-xl border border-black/[0.09] bg-white shadow-[0_18px_44px_-12px_rgba(11,14,17,0.16)]"
                  style={{ opacity: "var(--paper, 1)" }}
                  aria-hidden
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-px bg-outline-variant"
                  style={{ opacity: "var(--row, 0)" }}
                  aria-hidden
                />
                <div className="absolute left-5 top-4 md:left-[calc(var(--paper,1)*1.25rem)]">
                  <p className="whitespace-nowrap font-display text-[0.86rem] font-medium leading-tight tracking-[-0.01em] text-on-surface md:text-[1rem]">
                    {strip.label}
                  </p>
                  <p className="mt-1 hidden whitespace-nowrap text-[0.8rem] text-on-surface-variant md:block">
                    {strip.source}
                  </p>
                </div>
                <div data-plot className="absolute bottom-5 left-5 right-5 top-[74px]">
                  <Trace strip={strip} className="text-on-surface" />
                  <div
                    className="absolute inset-0"
                    style={{
                      opacity: "var(--found, 0)",
                      clipPath: "inset(-20px var(--to, 100%) -20px var(--from, 0%))",
                    }}
                  >
                    <Trace strip={strip} className="text-primary" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="relative mt-6 min-h-[5.5rem] md:min-h-[3.5rem]">
            <p ref={looseNoteRef} className="absolute inset-x-0 top-0 text-[0.94rem] leading-6 text-on-surface-variant">
              Example records from one shift, each kept by a different team.
            </p>
            <div
              ref={captionRef}
              style={{ opacity: 0 }}
              className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
            >
              <p className="font-display text-[1.05rem] font-medium leading-snug tracking-[-0.018em] text-on-surface md:text-[1.3rem]">
                Lot 3307, forge line. <span className="text-on-surface-variant">Six records, one moment. Example data.</span>
              </p>
              <Link
                href="/about"
                className="w-fit shrink-0 border-b border-on-surface/30 pb-0.5 font-display text-[0.92rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary"
              >
                Our plant-floor story
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
