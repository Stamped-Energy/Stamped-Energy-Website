"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import {
  CabinetLiveOverlay,
  CoolingTowerLiveOverlay,
  HeatExchangerLiveOverlay,
  KilnLiveOverlay,
} from "@/components/v2/platform/MachineLiveOverlays";
import type { SolutionArea, SolutionAreaSlug } from "@/lib/content/solutions";
import { clamp, lerp, measureTrackProgress, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

const WORLD_W = 1600;
const WORLD_H = 920;
const HUB_X = 820;
const HUB_Y = 470;

type OrbitNode = {
  slug: SolutionAreaSlug;
  code: string;
  shortLabel: string;
  machine: string;
  svgPath: string;
  svgAlt: string;
  aspectClass: string;
  world: { left: number; top: number; width: number; height: number };
  shadow: { cx: number; cy: number; rx: number; ry: number };
  conduit: string;
  port: [number, number];
  camera: { wx: number; wy: number; zoom: number; ox: number; oy: number };
  scrollMid: number;
  Overlay: ComponentType<{ focus: number }>;
};

const ORBIT_NODES: readonly OrbitNode[] = [
  {
    slug: "process",
    code: "01",
    shortLabel: "Process",
    machine: "Rotary kiln",
    svgPath: "/brand/v2/machines/rotary-kiln-light.svg",
    svgAlt: "Isometric rotary kiln linked to the shared plant model",
    aspectClass: "aspect-[760/520]",
    world: { left: 195, top: 82, width: 390, height: 267 },
    shadow: { cx: 390, cy: 298, rx: 152, ry: 34 },
    conduit: "M 505 268 L 620 335 L 700 398 L 762 435",
    port: [505, 268],
    camera: { wx: 445, wy: 265, zoom: 1.48, ox: 0.17, oy: 0.03 },
    scrollMid: 0.25,
    Overlay: KilnLiveOverlay,
  },
  {
    slug: "quality",
    code: "02",
    shortLabel: "Quality",
    machine: "Heat exchanger",
    svgPath: "/brand/v2/machines/heat-exchanger-light.svg",
    svgAlt: "Isometric heat exchanger linked to the shared plant model",
    aspectClass: "aspect-[760/520]",
    world: { left: 1055, top: 86, width: 375, height: 257 },
    shadow: { cx: 1242, cy: 294, rx: 144, ry: 32 },
    conduit: "M 1138 268 L 1030 334 L 942 396 L 878 435",
    port: [1138, 268],
    camera: { wx: 1185, wy: 265, zoom: 1.48, ox: 0.16, oy: 0.03 },
    scrollMid: 0.43,
    Overlay: HeatExchangerLiveOverlay,
  },
  {
    slug: "planning",
    code: "03",
    shortLabel: "Planning",
    machine: "Cooling tower",
    svgPath: "/brand/v2/machines/cooling-tower-light.svg",
    svgAlt: "Isometric cooling tower linked to the shared plant model",
    aspectClass: "aspect-[760/560]",
    world: { left: 215, top: 530, width: 345, height: 254 },
    shadow: { cx: 388, cy: 736, rx: 118, ry: 30 },
    conduit: "M 468 650 L 580 595 L 690 528 L 758 496",
    port: [468, 650],
    camera: { wx: 445, wy: 625, zoom: 1.48, ox: 0.17, oy: -0.02 },
    scrollMid: 0.61,
    Overlay: CoolingTowerLiveOverlay,
  },
  {
    slug: "maintenance",
    code: "04",
    shortLabel: "Maintenance",
    machine: "Control cabinet",
    svgPath: "/brand/v2/machines/control-cabinet-light.svg",
    svgAlt: "Isometric PLC control cabinet linked to the shared plant model",
    aspectClass: "aspect-[760/520]",
    world: { left: 1055, top: 540, width: 365, height: 250 },
    shadow: { cx: 1238, cy: 736, rx: 132, ry: 30 },
    conduit: "M 1082 622 L 998 566 L 932 524 L 882 496",
    port: [1082, 622],
    camera: { wx: 1185, wy: 628, zoom: 1.48, ox: 0.16, oy: -0.02 },
    scrollMid: 0.79,
    Overlay: CabinetLiveOverlay,
  },
] as const;

type CameraState = { wx: number; wy: number; zoom: number; ox: number; oy: number };

const WIDE_CAM: CameraState = { wx: 820, wy: 430, zoom: 1.0, ox: 0, oy: 0.11 };
const SYNC_CAM: CameraState = { wx: 820, wy: 440, zoom: 1.04, ox: 0, oy: 0.09 };

const KEYFRAMES: { p: number; cam: CameraState }[] = [
  { p: 0.0, cam: WIDE_CAM },
  { p: 0.1, cam: WIDE_CAM },
  { p: 0.19, cam: ORBIT_NODES[0].camera },
  { p: 0.29, cam: ORBIT_NODES[0].camera },
  { p: 0.37, cam: ORBIT_NODES[1].camera },
  { p: 0.47, cam: ORBIT_NODES[1].camera },
  { p: 0.55, cam: ORBIT_NODES[2].camera },
  { p: 0.65, cam: ORBIT_NODES[2].camera },
  { p: 0.73, cam: ORBIT_NODES[3].camera },
  { p: 0.83, cam: ORBIT_NODES[3].camera },
  { p: 0.92, cam: SYNC_CAM },
  { p: 1.0, cam: SYNC_CAM },
];

const FOCUS_WINDOWS: readonly [number, number, number, number][] = [
  [0.13, 0.19, 0.295, 0.35],
  [0.32, 0.37, 0.475, 0.53],
  [0.5, 0.55, 0.655, 0.71],
  [0.68, 0.73, 0.835, 0.895],
];

function sampleCamera(p: number): CameraState {
  if (p <= KEYFRAMES[0].p) return KEYFRAMES[0].cam;
  for (let i = 0; i < KEYFRAMES.length - 1; i += 1) {
    const k0 = KEYFRAMES[i];
    const k1 = KEYFRAMES[i + 1];
    if (p <= k1.p) {
      const span = Math.max(0.0001, k1.p - k0.p);
      const t = smootherstep((p - k0.p) / span);
      return {
        wx: lerp(k0.cam.wx, k1.cam.wx, t),
        wy: lerp(k0.cam.wy, k1.cam.wy, t),
        zoom: lerp(k0.cam.zoom, k1.cam.zoom, t),
        ox: lerp(k0.cam.ox, k1.cam.ox, t),
        oy: lerp(k0.cam.oy, k1.cam.oy, t),
      };
    }
  }
  return KEYFRAMES[KEYFRAMES.length - 1].cam;
}

export function SolutionsAgentsOrbitStage({ areas }: { areas: readonly SolutionArea[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const floorBgRef = useRef<HTMLDivElement>(null);
  const leftScrimRef = useRef<HTMLDivElement>(null);
  const overviewRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tintRefs = useRef<(HTMLDivElement | null)[]>([]);
  const haloRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pulseRefs = useRef<(SVGPathElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hubRingRef = useRef<SVGGElement>(null);
  const hubLabelRef = useRef<HTMLDivElement>(null);

  const [activeBeat, setActiveBeat] = useState(-1);
  const [mobileIdx, setMobileIdx] = useState(0);
  const [focusWeights, setFocusWeights] = useState<number[]>([0, 0, 0, 0]);
  const lastBeatRef = useRef(-1);
  const lastQuantRef = useRef("0,0,0,0");
  const { prefersReducedMotion } = useMotion();

  const areaBySlug = new Map<SolutionAreaSlug, SolutionArea>(areas.map((a) => [a.slug, a]));

  const applyProgress = useCallback(
    (p: number) => {
      const vp = viewportRef.current;
      const world = worldRef.current;
      if (!vp || !world) return;

      const vw = vp.clientWidth || 1440;
      const vh = vp.clientHeight || 900;
      const baseScale = Math.min((vw * 0.88) / WORLD_W, (vh * 0.67) / WORLD_H);
      const cam = prefersReducedMotion ? WIDE_CAM : sampleCamera(p);
      const s = baseScale * cam.zoom;
      const tx = cam.ox * vw - (cam.wx - WORLD_W / 2) * s;
      const ty = cam.oy * vh - (cam.wy - WORLD_H / 2) * s;

      world.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;

      if (floorBgRef.current) {
        const bx = -((cam.wx - WORLD_W / 2) * 0.14);
        const by = -((cam.wy - WORLD_H / 2) * 0.14);
        floorBgRef.current.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) scale(${(1 + (cam.zoom - 1) * 0.22).toFixed(3)})`;
      }

      if (hubRingRef.current) {
        const rot = p * 120;
        hubRingRef.current.setAttribute("transform", `rotate(${rot.toFixed(1)} ${HUB_X} ${HUB_Y})`);
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${clamp(p).toFixed(4)})`;
      }

      const overviewAlpha = p < 0.09 ? 1 : p < 0.15 ? 1 - smootherstep((p - 0.09) / 0.06) : 0;
      if (overviewRef.current) {
        overviewRef.current.style.opacity = overviewAlpha.toFixed(3);
        overviewRef.current.style.transform = `translate3d(0, ${((1 - overviewAlpha) * -16).toFixed(1)}px, 0)`;
        overviewRef.current.style.pointerEvents = overviewAlpha > 0.25 ? "auto" : "none";
      }

      const outroAlpha = p > 0.89 ? smootherstep((p - 0.89) / 0.06) : 0;
      if (outroRef.current) {
        outroRef.current.style.opacity = outroAlpha.toFixed(3);
        outroRef.current.style.transform = `translate3d(0, ${((1 - outroAlpha) * 14).toFixed(1)}px, 0)`;
        outroRef.current.style.pointerEvents = outroAlpha > 0.25 ? "auto" : "none";
      }

      const weights = FOCUS_WINDOWS.map((w) => sampleWindow(p, w));
      const maxW = Math.max(...weights);
      const zoomed = maxW > 0.01;
      if (leftScrimRef.current) {
        leftScrimRef.current.style.opacity = smootherstep(maxW).toFixed(3);
      }
      if (hubLabelRef.current) {
        hubLabelRef.current.style.opacity = (zoomed ? lerp(1, 0.16, maxW) : 1).toFixed(3);
      }

      let nextBeat = -1;
      for (let i = 0; i < weights.length; i += 1) {
        if (weights[i] >= 0.35) {
          nextBeat = i;
          break;
        }
      }
      if (nextBeat !== lastBeatRef.current) {
        lastBeatRef.current = nextBeat;
        setActiveBeat(nextBeat);
      }

      const quant = weights.map((w) => Math.round(w * 4) / 4);
      const qKey = quant.join(",");
      if (qKey !== lastQuantRef.current) {
        lastQuantRef.current = qKey;
        setFocusWeights(quant);
      }

      for (let i = 0; i < ORBIT_NODES.length; i += 1) {
        const w = weights[i];
        const nodeEl = nodeRefs.current[i];
        if (nodeEl) {
          nodeEl.style.opacity = (zoomed ? lerp(0.32, 1, w) : 1).toFixed(3);
        }
        const tintEl = tintRefs.current[i];
        if (tintEl) tintEl.style.opacity = (w * 0.32).toFixed(3);
        const haloEl = haloRefs.current[i];
        if (haloEl) haloEl.style.opacity = (0.14 + w * 0.86).toFixed(3);
        const pulseEl = pulseRefs.current[i];
        if (pulseEl) pulseEl.style.opacity = (zoomed ? lerp(0.28, 1, w) : 0.88).toFixed(3);
        const cardEl = cardRefs.current[i];
        if (cardEl) {
          cardEl.style.opacity = w.toFixed(3);
          cardEl.style.transform = `translate3d(0, ${((1 - w) * 18).toFixed(1)}px, 0)`;
          cardEl.style.pointerEvents = w > 0.45 ? "auto" : "none";
        }
        const tagEl = tagRefs.current[i];
        if (tagEl) tagEl.style.opacity = Math.max(overviewAlpha, outroAlpha).toFixed(3);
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

  const jumpToProgress = useCallback((targetP: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const totalScrollable = Math.max(1, rect.height - window.innerHeight);
    window.scrollTo({ top: trackTop + clamp(targetP) * totalScrollable, behavior: "smooth" });
  }, []);

  const mobileNode = ORBIT_NODES[mobileIdx];
  const mobileArea = areaBySlug.get(mobileNode.slug);
  const MobileOverlay = mobileNode.Overlay;

  return (
    <section
      id="connected-agents"
      data-nav-theme="light"
      aria-label="Four plant agents connected through one shared world model"
      className="relative bg-[#FBFBFA]"
    >
      {/* Desktop pinned scroll-choreographed floor hub */}
      <div ref={trackRef} className="relative hidden lg:block" style={{ height: "340vh" }}>
        <div
          ref={viewportRef}
          className="iso-floor-canvas sticky top-0 h-screen w-full overflow-hidden border-y border-[#0B0E11]/[0.06]"
        >
          <div
            ref={floorBgRef}
            className="iso-floor-dots-plane pointer-events-none absolute -inset-[18%] will-change-transform"
            aria-hidden
          />

          {/* Soft architectural left reading scrim during focused beats */}
          <div
            ref={leftScrimRef}
            style={{
              opacity: 0,
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.9) 30%, rgba(255,255,255,0.42) 45%, rgba(255,255,255,0) 60%)",
            }}
            className="pointer-events-none absolute inset-0 z-20"
            aria-hidden
          />

          {/* Overview header */}
          <div
            ref={overviewRef}
            className="absolute inset-x-0 top-[96px] z-20 mx-auto max-w-[1400px] px-10 transition-none"
          >
            <h2 className="max-w-2xl font-display text-[clamp(2rem,3.3vw,3.1rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#0B0E11]">
              Four agents. One shared plant model.
            </h2>
            <p className="mt-2.5 max-w-xl text-[0.98rem] leading-6 text-[#0B0E11]/64">
              Every recommendation passes through the same baseline, so a gain in one section never pushes scrap, wear or energy cost onto another.
            </p>
          </div>

          {/* Outro coordinated state */}
          <div
            ref={outroRef}
            className="pointer-events-none absolute inset-x-0 top-[98px] z-20 mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-10 opacity-0"
          >
            <div>
              <h2 className="font-display text-[clamp(1.85rem,2.8vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#0B0E11]">
                Coordinated across every shift.
              </h2>
              <p className="mt-1.5 text-[0.95rem] text-[#0B0E11]/64">
                One timeline connects process control, quality, planning and maintenance inside your limits.
              </p>
            </div>
            <Link
              href="/contact"
              className="pointer-events-auto inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0B0E11] px-5 py-2.5 text-[0.88rem] font-medium text-white transition-colors hover:bg-[#F75440]"
            >
              Book a site survey
              <span aria-hidden>→</span>
            </Link>
          </div>

          {/* Transformed world layer */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div
              ref={worldRef}
              style={{ width: WORLD_W, height: WORLD_H, transformOrigin: "50% 50%" }}
              className="relative shrink-0 will-change-transform"
            >
              <svg
                viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                aria-hidden
              >
                <defs>
                  <radialGradient id="sol-shadow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#0B0E11" stopOpacity="0.16" />
                    <stop offset="62%" stopColor="#0B0E11" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#0B0E11" stopOpacity="0" />
                  </radialGradient>
                  <filter id="sol-pulse-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.5" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Floor cast shadows */}
                {ORBIT_NODES.map((n) => (
                  <ellipse
                    key={n.slug + "-shadow"}
                    cx={n.shadow.cx}
                    cy={n.shadow.cy}
                    rx={n.shadow.rx}
                    ry={n.shadow.ry}
                    fill="url(#sol-shadow)"
                  />
                ))}

                {/* Central shared world model ground plate */}
                <ellipse cx={HUB_X} cy={HUB_Y + 4} rx="146" ry="96" fill="url(#sol-shadow)" opacity="0.7" />
                <circle cx={HUB_X} cy={HUB_Y} r="126" fill="#FFFFFF" fillOpacity="0.9" stroke="#0B0E11" strokeOpacity="0.08" strokeWidth="1.2" />
                <circle cx={HUB_X} cy={HUB_Y} r="94" fill="none" stroke="#0B0E11" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="3 6" />
                <g ref={hubRingRef}>
                  <circle
                    cx={HUB_X}
                    cy={HUB_Y}
                    r="110"
                    fill="none"
                    stroke="#F75440"
                    strokeOpacity="0.58"
                    strokeWidth="2"
                    strokeDasharray="56 64 18 42"
                    strokeLinecap="round"
                  />
                </g>

                {/* Live conduits linking all 4 machines into the central world model */}
                {ORBIT_NODES.map((n, idx) => (
                  <g key={n.slug + "-conduit"}>
                    <path d={n.conduit} fill="none" stroke="#C6C7C3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <path
                      ref={(el) => {
                        pulseRefs.current[idx] = el;
                      }}
                      d={n.conduit}
                      fill="none"
                      stroke="#F75440"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="48 120"
                      filter="url(#sol-pulse-glow)"
                      className="iso-conduit-pulse"
                      style={{ animationDelay: String(-idx * 0.5) + "s", opacity: 0.88 }}
                    />
                    <circle cx={n.port[0]} cy={n.port[1]} r="7" fill="#FFFFFF" stroke="#8C8E8A" strokeWidth="2" />
                    <circle cx={n.port[0]} cy={n.port[1]} r="2.8" fill="#F75440" />
                  </g>
                ))}
              </svg>

              {/* Central World Model label node */}
              <div
                ref={hubLabelRef}
                style={{ left: HUB_X - 82, top: HUB_Y - 40, width: 164, height: 80 }}
                className="pointer-events-none absolute flex flex-col items-center justify-center text-center transition-none"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#F75440] shadow-[0_0_0_6px_rgba(247,84,64,0.16)]" aria-hidden />
                <span className="mt-2 font-display text-[1rem] font-medium leading-tight tracking-[-0.015em] text-[#0B0E11]">
                  Shared world model
                </span>
                <span className="mt-0.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-[#0B0E11]/48">
                  One baseline
                </span>
              </div>

              {/* Four grounded CAD machines */}
              {ORBIT_NODES.map((n, idx) => {
                const Overlay = n.Overlay;
                return (
                  <div
                    key={n.slug}
                    ref={(el) => {
                      nodeRefs.current[idx] = el;
                    }}
                    style={{
                      left: n.world.left,
                      top: n.world.top,
                      width: n.world.width,
                      height: n.world.height,
                    }}
                    className="absolute transition-none"
                  >
                    <div
                      ref={(el) => {
                        haloRefs.current[idx] = el;
                      }}
                      style={{
                        background:
                          "radial-gradient(ellipse 56% 36% at 50% 78%, rgba(247,84,64,0.28) 0%, rgba(247,84,64,0.08) 54%, transparent 78%)",
                        opacity: 0.14,
                      }}
                      className="pointer-events-none absolute -inset-6"
                      aria-hidden
                    />
                    <img
                      src={n.svgPath}
                      alt={n.svgAlt}
                      draggable={false}
                      className="block h-full w-full select-none object-contain"
                    />
                    <div
                      ref={(el) => {
                        tintRefs.current[idx] = el;
                      }}
                      aria-hidden
                      style={{
                        opacity: 0,
                        WebkitMaskImage: `url(${n.svgPath})`,
                        maskImage: `url(${n.svgPath})`,
                      }}
                      className="machine-orange-tint pointer-events-none absolute inset-0 h-full w-full"
                    />
                    <Overlay focus={focusWeights[idx] ?? 0} />

                    <div
                      ref={(el) => {
                        tagRefs.current[idx] = el;
                      }}
                      className="absolute left-1/2 -bottom-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#0B0E11]/10 bg-white/92 px-3 py-1 font-mono text-[0.6rem] font-medium uppercase tracking-[0.12em] text-[#0B0E11]/72 shadow-[0_6px_18px_rgba(11,14,17,0.06)] backdrop-blur-sm"
                    >
                      <span className="mr-1.5 text-[#F75440]">{n.code}</span>
                      {n.shortLabel}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Focused left readout card for each agent */}
          {ORBIT_NODES.map((n, idx) => {
            const area = areaBySlug.get(n.slug);
            if (!area) return null;
            return (
              <div
                key={n.slug + "-card"}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ opacity: 0, pointerEvents: "none" }}
                className="absolute left-10 top-1/2 z-30 w-[372px] -translate-y-1/2 rounded-3xl border border-[#0B0E11]/[0.07] bg-white/96 p-7 shadow-[0_24px_60px_-16px_rgba(11,14,17,0.14)] backdrop-blur-md xl:left-14"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 items-center rounded-full bg-[#FFF2F0] px-2.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[#F75440]">
                    {n.code}
                  </span>
                  <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#0B0E11]/52">
                    {area.title}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[1.58rem] font-medium leading-[1.14] tracking-[-0.024em] text-[#0B0E11]">
                  {area.heading}
                </h3>
                <p className="mt-3 text-[0.9rem] leading-6 text-[#0B0E11]/68">
                  {area.intro}
                </p>
                <p className="mt-4 border-t border-[#0B0E11]/[0.08] pt-3.5 text-[0.82rem] leading-5 text-[#0B0E11]/62">
                  {n.machine} feeding the shared plant model
                </p>
                <Link
                  href={area.href}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0B0E11] px-5 py-2.5 font-display text-[0.84rem] font-medium text-white transition-colors hover:bg-[#F75440]"
                >
                  Explore {n.shortLabel.toLowerCase()}
                  <span aria-hidden>→</span>
                </Link>
              </div>
            );
          })}

          {/* Bottom step rail with progress bar */}
          <div className="absolute inset-x-0 bottom-7 z-30 flex justify-center px-6">
            <div className="relative flex items-center gap-1 overflow-hidden rounded-full border border-[#0B0E11]/10 bg-white/92 p-1.5 shadow-[0_12px_36px_rgba(11,14,17,0.08)] backdrop-blur-md">
              <span
                ref={progressRef}
                style={{ transform: "scaleX(0)", transformOrigin: "left" }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#F75440]"
                aria-hidden
              />
              <button
                type="button"
                onClick={() => jumpToProgress(0.02)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.12em] transition-colors",
                  activeBeat === -1 ? "bg-[#0B0E11] text-white" : "text-[#0B0E11]/60 hover:text-[#0B0E11]",
                )}
              >
                Overview
              </button>
              {ORBIT_NODES.map((n, idx) => (
                <button
                  key={n.slug + "-pill"}
                  type="button"
                  onClick={() => jumpToProgress(n.scrollMid)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.12em] transition-colors",
                    activeBeat === idx ? "bg-[#0B0E11] text-white" : "text-[#0B0E11]/60 hover:text-[#0B0E11]",
                  )}
                >
                  <span className={cn("mr-1.5", activeBeat === idx ? "text-[#F75440]" : "text-[#0B0E11]/40")}>
                    {n.code}
                  </span>
                  {n.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile connected floor selector */}
      <div className="iso-floor-canvas border-y border-[#0B0E11]/[0.06] px-5 py-16 lg:hidden">
        <div className="mx-auto max-w-xl">
          <h2 className="font-display text-[2rem] font-medium leading-[1.08] tracking-[-0.028em] text-[#0B0E11]">
            Four agents. One shared plant model.
          </h2>
          <p className="mt-2.5 text-[0.94rem] leading-6 text-[#0B0E11]/68">
            Every recommendation passes through the same baseline before anyone touches the line.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            {ORBIT_NODES.map((n, idx) => (
              <button
                key={n.slug + "-m"}
                type="button"
                onClick={() => setMobileIdx(idx)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.1em] transition-colors",
                  mobileIdx === idx
                    ? "border-[#0B0E11] bg-[#0B0E11] text-white"
                    : "border-[#0B0E11]/12 bg-white text-[#0B0E11]/72",
                )}
              >
                <span className={cn("mr-1", mobileIdx === idx ? "text-[#F75440]" : "text-[#0B0E11]/40")}>{n.code}</span>
                {n.shortLabel}
              </button>
            ))}
          </div>

          <div className="relative mx-auto mt-8 w-full max-w-[360px]">
            <div className={cn("relative w-full", mobileNode.aspectClass)}>
              <img
                src={mobileNode.svgPath}
                alt={mobileNode.svgAlt}
                className="block h-full w-full object-contain"
              />
              <MobileOverlay focus={1} />
            </div>
          </div>

          {mobileArea ? (
            <div className="mt-6 rounded-3xl border border-[#0B0E11]/[0.08] bg-white p-6 shadow-[0_14px_38px_-12px_rgba(11,14,17,0.1)]">
              <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#F75440]">
                {mobileArea.title}
              </p>
              <h3 className="mt-2 font-display text-[1.35rem] font-medium leading-snug tracking-[-0.02em] text-[#0B0E11]">
                {mobileArea.heading}
              </h3>
              <p className="mt-2.5 text-[0.9rem] leading-6 text-[#0B0E11]/68">{mobileArea.intro}</p>
              <Link
                href={mobileArea.href}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0B0E11] px-5 py-2.5 font-display text-[0.84rem] font-medium text-white"
              >
                Explore {mobileNode.shortLabel.toLowerCase()}
                <span aria-hidden>→</span>
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
