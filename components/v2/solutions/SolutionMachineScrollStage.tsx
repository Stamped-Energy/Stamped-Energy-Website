"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";

import { SampleFindingCard } from "@/components/agents/SampleFindingCard";
import { useMotion } from "@/components/motion/MotionProvider";
import {
  CabinetLiveOverlay,
  CoolingTowerLiveOverlay,
  HeatExchangerLiveOverlay,
  KilnLiveOverlay,
} from "@/components/v2/platform/MachineLiveOverlays";
import { agentStepLabels, type AgentArea } from "@/lib/content/agents";
import type { SolutionAreaSlug } from "@/lib/content/solutions";
import { clamp, lerp, measureTrackProgress, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

type MachineSpec = {
  machineName: string;
  zoneLabel: string;
  svgPath: string;
  svgAlt: string;
  aspectClass: string;
  Overlay: ComponentType<{ focus: number }>;
};

const MACHINE_BY_SLUG: Record<SolutionAreaSlug, MachineSpec> = {
  process: {
    machineName: "Rotary kiln",
    zoneLabel: "Thermal control zone",
    svgPath: "/brand/v2/machines/rotary-kiln-light.svg",
    svgAlt: "Isometric rotary kiln running on the plant floor",
    aspectClass: "aspect-[760/520]",
    Overlay: KilnLiveOverlay,
  },
  quality: {
    machineName: "Heat exchanger",
    zoneLabel: "Thermal transfer zone",
    svgPath: "/brand/v2/machines/heat-exchanger-light.svg",
    svgAlt: "Isometric shell-and-tube heat exchanger running on the plant floor",
    aspectClass: "aspect-[760/520]",
    Overlay: HeatExchangerLiveOverlay,
  },
  planning: {
    machineName: "Cooling tower",
    zoneLabel: "Shared utility zone",
    svgPath: "/brand/v2/machines/cooling-tower-light.svg",
    svgAlt: "Isometric induced-draft cooling tower running on the plant floor",
    aspectClass: "aspect-[760/560]",
    Overlay: CoolingTowerLiveOverlay,
  },
  maintenance: {
    machineName: "Control cabinet",
    zoneLabel: "PLC telemetry zone",
    svgPath: "/brand/v2/machines/control-cabinet-light.svg",
    svgAlt: "Isometric PLC control cabinet running on the plant floor",
    aspectClass: "aspect-[760/520]",
    Overlay: CabinetLiveOverlay,
  },
};

type BeatCamera = { tx: number; ty: number; scale: number; tint: number };

const BEAT_CAMS: readonly BeatCamera[] = [
  { tx: 14, ty: 12, scale: 1.0, tint: 0.06 },  // 01 Sense (balanced wide-right)
  { tx: 17, ty: 4, scale: 1.18, tint: 0.34 },  // 02 Model (zoomed focus + orange CAD tint)
  { tx: -18, ty: 10, scale: 0.96, tint: 0.2 }, // 03 Approve (shifted left so SampleFindingCard glides right)
];

const KEYFRAMES: { p: number; cam: BeatCamera }[] = [
  { p: 0.0, cam: BEAT_CAMS[0] },
  { p: 0.22, cam: BEAT_CAMS[0] },
  { p: 0.38, cam: BEAT_CAMS[1] },
  { p: 0.56, cam: BEAT_CAMS[1] },
  { p: 0.72, cam: BEAT_CAMS[2] },
  { p: 1.0, cam: BEAT_CAMS[2] },
];

const BEAT_WINDOWS: readonly [number, number, number, number][] = [
  [0.0, 0.0, 0.26, 0.36],
  [0.3, 0.38, 0.59, 0.68],
  [0.64, 0.72, 1.0, 1.0],
];

const BEAT_SHORT = ["Sense", "Model", "Approve"] as const;
const BEAT_MID = [0.08, 0.47, 0.86] as const;

function sampleBeatCam(p: number): BeatCamera {
  if (p <= KEYFRAMES[0].p) return KEYFRAMES[0].cam;
  for (let i = 0; i < KEYFRAMES.length - 1; i += 1) {
    const k0 = KEYFRAMES[i];
    const k1 = KEYFRAMES[i + 1];
    if (p <= k1.p) {
      const span = Math.max(0.0001, k1.p - k0.p);
      const t = smootherstep((p - k0.p) / span);
      return {
        tx: lerp(k0.cam.tx, k1.cam.tx, t),
        ty: lerp(k0.cam.ty, k1.cam.ty, t),
        scale: lerp(k0.cam.scale, k1.cam.scale, t),
        tint: lerp(k0.cam.tint, k1.cam.tint, t),
      };
    }
  }
  return KEYFRAMES[KEYFRAMES.length - 1].cam;
}

export function SolutionMachineScrollStage({ area }: { area: AgentArea }) {
  const spec = MACHINE_BY_SLUG[area.slug];
  const sample = area.pageSample ?? area.homeSample;
  const Overlay = spec.Overlay;

  const trackRef = useRef<HTMLDivElement>(null);
  const machineRef = useRef<HTMLDivElement>(null);
  const tintRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const floorBgRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const leftPanelsRef = useRef<(HTMLDivElement | null)[]>([]);
  const sampleCardRef = useRef<HTMLDivElement>(null);

  const [activeBeat, setActiveBeat] = useState(0);
  const [mobileBeat, setMobileBeat] = useState(0);
  const [focusLevel, setFocusLevel] = useState(0.3);
  const lastBeatRef = useRef(0);
  const lastFocusRef = useRef(0.3);
  const { prefersReducedMotion } = useMotion();

  const applyProgress = useCallback(
    (p: number) => {
      const cam = prefersReducedMotion ? BEAT_CAMS[0] : sampleBeatCam(p);

      if (machineRef.current) {
        machineRef.current.style.transform = `translate3d(${cam.tx.toFixed(2)}%, ${cam.ty.toFixed(2)}%, 0) scale(${cam.scale.toFixed(4)})`;
      }
      if (tintRef.current) {
        tintRef.current.style.opacity = cam.tint.toFixed(3);
      }
      if (haloRef.current) {
        haloRef.current.style.opacity = (0.28 + cam.tint * 2.0).toFixed(3);
      }
      if (floorBgRef.current) {
        floorBgRef.current.style.transform = `translate3d(${(-cam.tx * 0.25).toFixed(1)}%, ${(-cam.ty * 0.22).toFixed(1)}%, 0) scale(${(1 + (cam.scale - 0.96) * 0.45).toFixed(3)})`;
      }
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${clamp(p).toFixed(4)})`;
      }

      const weights = BEAT_WINDOWS.map((w, i) => (i === 0 && p < 0.26 ? 1 : sampleWindow(p, w)));
      const nextBeat = weights[2] >= 0.4 ? 2 : weights[1] >= 0.4 ? 1 : 0;
      if (nextBeat !== lastBeatRef.current) {
        lastBeatRef.current = nextBeat;
        setActiveBeat(nextBeat);
      }

      const qFocus = Math.round(cam.tint * 10) / 10;
      if (qFocus !== lastFocusRef.current) {
        lastFocusRef.current = qFocus;
        setFocusLevel(Math.min(1, qFocus * 2.8));
      }

      for (let i = 0; i < leftPanelsRef.current.length; i += 1) {
        const panel = leftPanelsRef.current[i];
        if (!panel) continue;
        // Beat 0 and 1 stay on left; beat 2 hides left panel so right sample card takes the stage cleanly.
        const w = weights[i] ?? 0;
        panel.style.opacity = w.toFixed(3);
        panel.style.transform = `translate3d(0, ${((1 - w) * 18).toFixed(1)}px, 0)`;
        panel.style.pointerEvents = w > 0.4 ? "auto" : "none";
      }

      if (sampleCardRef.current) {
        const w2 = weights[2] ?? 0;
        sampleCardRef.current.style.opacity = w2.toFixed(3);
        sampleCardRef.current.style.transform = `translate3d(${((1 - w2) * 34).toFixed(1)}px, 0, 0)`;
        sampleCardRef.current.style.pointerEvents = w2 > 0.45 ? "auto" : "none";
      }
    },
    [prefersReducedMotion],
  );

  useEffect(() => {
    let rafId = 0;
    let targetP = 0;
    let currentP = 0;
    let initialized = false;

    const tick = () => {
      const diff = targetP - currentP;
      if (prefersReducedMotion || !initialized || Math.abs(diff) < 0.0004) {
        currentP = targetP;
        initialized = true;
        applyProgress(currentP);
        rafId = 0;
        return;
      }
      const factor = Math.abs(diff) > 0.14 ? 0.24 : 0.15;
      currentP += diff * factor;
      applyProgress(currentP);
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      targetP = measureTrackProgress(trackRef.current);
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onResize = () => {
      targetP = measureTrackProgress(trackRef.current);
      currentP = targetP;
      applyProgress(currentP);
    };

    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
    };
  }, [applyProgress, prefersReducedMotion]);

  const jumpToBeat = useCallback((idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const totalScrollable = Math.max(1, rect.height - window.innerHeight);
    window.scrollTo({ top: trackTop + BEAT_MID[idx] * totalScrollable, behavior: "smooth" });
  }, []);

  const groups = area.groups.slice(0, 3);
  const mobileGroup = groups[mobileBeat] ?? groups[0];

  return (
    <section
      id="machine-deep-dive"
      data-nav-theme="light"
      aria-label={`${area.label} agent running on ${spec.machineName}`}
      className="relative bg-[#FBFBFA]"
    >
      {/* Desktop pinned single-machine deep dive */}
      <div ref={trackRef} className="relative hidden lg:block" style={{ height: "275vh" }}>
        <div className="iso-floor-canvas sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden border-y border-[#0B0E11]/[0.06]">
          <div
            ref={floorBgRef}
            className="iso-floor-dots-plane pointer-events-none absolute -inset-[18%] will-change-transform"
            aria-hidden
          />

          {/* Top datum coordinate line */}
          <div className="pointer-events-none absolute inset-x-0 top-[92px] z-20 mx-auto flex max-w-[1400px] items-center justify-between px-10">
            <span className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-[#0B0E11]/48">
              {spec.machineName} · {spec.zoneLabel}
            </span>
            <span className={cn("font-mono text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-[#F75440] transition-opacity duration-300", activeBeat === 2 ? "opacity-0" : "opacity-100")}>
              0{activeBeat + 1} / 03 · {BEAT_SHORT[activeBeat]}
            </span>
          </div>

          {/* Grounded live CAD machine */}
          <div
            ref={machineRef}
            className={cn(
              "relative z-10 w-[min(56vw,780px)] will-change-transform",
              spec.aspectClass,
            )}
          >
            {/* Soft grounded floor shadow */}
            <div
              className="pointer-events-none absolute inset-x-[12%] bottom-[8%] h-[20%] rounded-[100%]"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(11,14,17,0.16) 0%, rgba(11,14,17,0.05) 58%, transparent 80%)",
              }}
              aria-hidden
            />
            <div
              ref={haloRef}
              style={{
                background:
                  "radial-gradient(ellipse 56% 36% at 50% 78%, rgba(247,84,64,0.28) 0%, rgba(247,84,64,0.08) 54%, transparent 78%)",
                opacity: 0.34,
              }}
              className="pointer-events-none absolute -inset-10"
              aria-hidden
            />
            <img
              src={spec.svgPath}
              alt={spec.svgAlt}
              draggable={false}
              className="block h-full w-full select-none object-contain"
            />
            <div
              ref={tintRef}
              aria-hidden
              style={{
                opacity: 0.06,
                WebkitMaskImage: `url(${spec.svgPath})`,
                maskImage: `url(${spec.svgPath})`,
              }}
              className="machine-orange-tint pointer-events-none absolute inset-0 h-full w-full"
            />
            <Overlay focus={focusLevel} />
          </div>

          {/* Left operational step panels (Beats 0 & 1) */}
          {groups.slice(0, 2).map((group, idx) => (
            <div
              key={group.step}
              ref={(el) => {
                leftPanelsRef.current[idx] = el;
              }}
              style={{ opacity: idx === 0 ? 1 : 0, pointerEvents: idx === 0 ? "auto" : "none" }}
              className="absolute left-10 top-1/2 z-30 w-[410px] -translate-y-1/2 rounded-3xl border border-[#0B0E11]/[0.07] bg-white/95 p-7 shadow-[0_24px_60px_-16px_rgba(11,14,17,0.12)] backdrop-blur-md xl:left-14"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 items-center rounded-full bg-[#FFF2F0] px-2.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[#F75440]">
                  0{idx + 1} · {BEAT_SHORT[idx]}
                </span>
                <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#0B0E11]/48">
                  {agentStepLabels[group.step]}
                </span>
              </div>
              <ul className="mt-5 divide-y divide-[#0B0E11]/[0.08]">
                {group.jobs.map((job) => (
                  <li key={job.id} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="font-display text-[1.12rem] font-medium leading-snug tracking-[-0.018em] text-[#0B0E11]">
                      {job.name}
                    </p>
                    <p className="mt-1 text-[0.86rem] leading-6 text-[#0B0E11]/66">{job.line}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Beat 3: SampleFindingCard + ownership rule on the right */}
          <div
            ref={sampleCardRef}
            style={{ opacity: 0, pointerEvents: "none" }}
            className="absolute right-10 top-[50%] z-30 w-[min(36vw,420px)] -translate-y-1/2 xl:right-14"
          >
            <SampleFindingCard sample={sample} palette={area.slug} />
            <p className="mt-3 px-2 text-[0.8rem] leading-5 text-[#0B0E11]/62">{area.ownership}</p>
          </div>

          {/* Bottom step pill rail */}
          <div className="absolute inset-x-0 bottom-7 z-30 flex justify-center px-6">
            <div className="relative flex items-center gap-1 overflow-hidden rounded-full border border-[#0B0E11]/10 bg-white/92 p-1.5 shadow-[0_12px_36px_rgba(11,14,17,0.08)] backdrop-blur-md">
              <span
                ref={progressRef}
                style={{ transform: "scaleX(0)", transformOrigin: "left" }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#F75440]"
                aria-hidden
              />
              {BEAT_SHORT.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => jumpToBeat(idx)}
                  className={cn(
                    "rounded-full px-4 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.12em] transition-colors",
                    activeBeat === idx ? "bg-[#0B0E11] text-white" : "text-[#0B0E11]/60 hover:text-[#0B0E11]",
                  )}
                >
                  <span className={cn("mr-1.5", activeBeat === idx ? "text-[#F75440]" : "text-[#0B0E11]/40")}>
                    0{idx + 1}
                  </span>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile clean interactive single-machine stage */}
      <div className="iso-floor-canvas border-y border-[#0B0E11]/[0.06] px-5 py-16 lg:hidden">
        <div className="mx-auto max-w-xl">
          <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#0B0E11]/52">
            {spec.machineName} · {spec.zoneLabel}
          </p>

          <div className="relative mx-auto mt-6 w-full max-w-[360px]">
            <div className={cn("relative w-full", spec.aspectClass)}>
              <img src={spec.svgPath} alt={spec.svgAlt} className="block h-full w-full object-contain" />
              <Overlay focus={mobileBeat === 1 ? 1 : 0.45} />
            </div>
          </div>

          <div className="mt-6 flex gap-2">
            {BEAT_SHORT.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setMobileBeat(idx)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.1em] transition-colors",
                  mobileBeat === idx
                    ? "border-[#0B0E11] bg-[#0B0E11] text-white"
                    : "border-[#0B0E11]/12 bg-white text-[#0B0E11]/72",
                )}
              >
                0{idx + 1} {label}
              </button>
            ))}
          </div>

          {mobileBeat < 2 && mobileGroup ? (
            <div className="mt-5 rounded-3xl border border-[#0B0E11]/[0.08] bg-white p-6 shadow-[0_14px_38px_-12px_rgba(11,14,17,0.1)]">
              <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[#F75440]">
                {agentStepLabels[mobileGroup.step]}
              </p>
              <ul className="mt-4 divide-y divide-[#0B0E11]/[0.08]">
                {mobileGroup.jobs.map((job) => (
                  <li key={job.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="font-display text-[1.06rem] font-medium text-[#0B0E11]">{job.name}</p>
                    <p className="mt-1 text-[0.88rem] leading-6 text-[#0B0E11]/68">{job.line}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mt-5">
              <SampleFindingCard sample={sample} palette={area.slug} />
              <p className="mt-3 px-1 text-[0.82rem] leading-6 text-[#0B0E11]/64">{area.ownership}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
