"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import {
  AgentLiveSparkline,
  CabinetLiveOverlay,
  CoolingTowerLiveOverlay,
  HeatExchangerLiveOverlay,
  KilnLiveOverlay,
} from "@/components/v2/platform/MachineLiveOverlays";
import { cn } from "@/lib/utils";

const WORLD_W = 2400;
const WORLD_H = 1040;

type MachineUnit = {
  id: "process" | "quality" | "planning" | "maintenance";
  code: string;
  shortLabel: string;
  agent: string;
  machine: string;
  zoneCode: string;
  svgPath: string;
  svgAlt: string;
  aspectClass: string;
  /** World-space placement inside 2400x1040 canvas */
  world: { left: number; top: number; width: number; height: number };
  /** Floor shadow ellipse inside world space */
  shadow: { cx: number; cy: number; rx: number; ry: number };
  /** Camera focus center + zoom + screen offset (ox shifts right so left agent panel clears cleanly) */
  camera: { wx: number; wy: number; zoom: number; ox: number; oy: number };
  /** Target scroll progress midpoint for smooth jump */
  scrollMid: number;
  alertTitle: string;
  finding: string;
  action: string;
  context: string;
  solution: string;
  outcome: string;
  href: string;
  Overlay: ComponentType<{ focus: number }>;
};

const LINE_UNITS: readonly MachineUnit[] = [
  {
    id: "process",
    code: "01",
    shortLabel: "Process",
    agent: "Process agent",
    machine: "Rotary kiln",
    zoneCode: "Zone A",
    svgPath: "/brand/v2/machines/rotary-kiln-light.svg",
    svgAlt: "Isometric rotary kiln connected on the plant line",
    aspectClass: "aspect-[760/520]",
    world: { left: 95, top: 375, width: 610, height: 417 },
    shadow: { cx: 400, cy: 658, rx: 245, ry: 58 },
    camera: { wx: 410, wy: 575, zoom: 1.94, ox: 0.165, oy: 0.01 },
    scrollMid: 0.24,
    alertTitle: "Firing-hood drift detected",
    finding: "Fuel balance drifting above matched best-run band on current feed.",
    action: "Check burner setpoint on the model before adjusting the line",
    context:
      "New recipes and raw-material shifts are still tested on live kilns, putting product quality and fuel efficiency at risk before anyone knows how the line will react.",
    solution:
      "Stamped reads firing-hood heat, shell load and feed balance together to simulate tighter settings on the world model before your team approves a change.",
    outcome: "Recipes validated before live runs",
    href: "/solutions/process",
    Overlay: KilnLiveOverlay,
  },
  {
    id: "quality",
    code: "02",
    shortLabel: "Quality",
    agent: "Quality agent",
    machine: "Heat exchanger",
    zoneCode: "Zone B",
    svgPath: "/brand/v2/machines/heat-exchanger-light.svg",
    svgAlt: "Isometric shell-and-tube heat exchanger connected on the plant line",
    aspectClass: "aspect-[760/520]",
    world: { left: 690, top: 245, width: 565, height: 387 },
    shadow: { cx: 972, cy: 525, rx: 222, ry: 52 },
    camera: { wx: 978, wy: 430, zoom: 2.02, ox: 0.165, oy: 0.01 },
    scrollMid: 0.43,
    alertTitle: "Tube delta widening",
    finding: "Outlet thermal transfer sliding while tags remain inside fixed alarms.",
    action: "Inspect bypass valve profile and matched shift batches",
    context:
      "Gradual fouling and flow drift often stay hidden inside static alarm thresholds, turning into off-spec batches before operators see a warning.",
    solution:
      "Stamped tracks temperature deltas, flow rates and valve positions across every shift to flag early drift with the exact records behind it.",
    outcome: "Drift caught before batches scrap",
    href: "/solutions/quality",
    Overlay: HeatExchangerLiveOverlay,
  },
  {
    id: "planning",
    code: "03",
    shortLabel: "Planning",
    agent: "Planning agent",
    machine: "Cooling tower",
    zoneCode: "Zone C",
    svgPath: "/brand/v2/machines/cooling-tower-light.svg",
    svgAlt: "Isometric induced-draft cooling tower connected on the plant line",
    aspectClass: "aspect-[760/560]",
    world: { left: 1245, top: 105, width: 500, height: 368 },
    shadow: { cx: 1495, cy: 405, rx: 165, ry: 48 },
    camera: { wx: 1495, wy: 295, zoom: 1.96, ox: 0.185, oy: 0.02 },
    scrollMid: 0.62,
    alertTitle: "Utility cap approaching",
    finding: "Next queued product mix peaks cooling demand during afternoon ambient load.",
    action: "Resequence batch window on the shared plant model",
    context:
      "Schedules built in isolation often collide with shared thermal and utility limits once a heavy order mix hits the shop floor.",
    solution:
      "Stamped replays upcoming orders and line changes against real machine capacity on the shared world model before plans are released.",
    outcome: "Limits checked before release",
    href: "/solutions/planning",
    Overlay: CoolingTowerLiveOverlay,
  },
  {
    id: "maintenance",
    code: "04",
    shortLabel: "Maintenance",
    agent: "Maintenance agent",
    machine: "Control cabinet",
    zoneCode: "Zone D",
    svgPath: "/brand/v2/machines/control-cabinet-light.svg",
    svgAlt: "Isometric PLC control cabinet connected on the plant line",
    aspectClass: "aspect-[760/520]",
    world: { left: 1755, top: 250, width: 525, height: 359 },
    shadow: { cx: 2048, cy: 525, rx: 185, ry: 46 },
    camera: { wx: 2015, wy: 432, zoom: 1.96, ox: 0.155, oy: 0.01 },
    scrollMid: 0.81,
    alertTitle: "Drive load signature rising",
    finding: "Repeating current spike traced to interlock cycles across recent shifts.",
    action: "Queue unit inspection for the next planned window",
    context:
      "Unplanned stoppages usually build quietly inside controller logs long before a breaker trips or a drive faults mid-run.",
    solution:
      "Stamped separates early mechanical wear from normal process load shifts using existing PLC and edge-gateway records.",
    outcome: "Wear routed to planned service",
    href: "/solutions/maintenance",
    Overlay: CabinetLiveOverlay,
  },
] as const;

type CameraState = { wx: number; wy: number; zoom: number; ox: number; oy: number };

const WIDE_CAMERA: CameraState = {
  wx: 1200,
  wy: 452,
  zoom: 1.0,
  ox: 0,
  oy: 0.03,
};

const OUTRO_CAMERA: CameraState = {
  wx: 1200,
  wy: 452,
  zoom: 1.02,
  ox: 0,
  oy: 0.03,
};

const KEYFRAMES: { p: number; cam: CameraState }[] = [
  { p: 0.0, cam: WIDE_CAMERA },
  { p: 0.09, cam: WIDE_CAMERA },
  { p: 0.18, cam: LINE_UNITS[0].camera },
  { p: 0.29, cam: LINE_UNITS[0].camera },
  { p: 0.37, cam: LINE_UNITS[1].camera },
  { p: 0.48, cam: LINE_UNITS[1].camera },
  { p: 0.56, cam: LINE_UNITS[2].camera },
  { p: 0.67, cam: LINE_UNITS[2].camera },
  { p: 0.75, cam: LINE_UNITS[3].camera },
  { p: 0.86, cam: LINE_UNITS[3].camera },
  { p: 0.94, cam: OUTRO_CAMERA },
  { p: 1.0, cam: OUTRO_CAMERA },
];

const FOCUS_WINDOWS: readonly [number, number, number, number][] = [
  [0.12, 0.18, 0.295, 0.35], // M1
  [0.32, 0.37, 0.485, 0.54], // M2
  [0.51, 0.56, 0.675, 0.73], // M3
  [0.70, 0.75, 0.865, 0.915], // M4
];

function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(t: number): number {
  const x = clamp(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function sampleCamera(p: number): CameraState {
  if (p <= KEYFRAMES[0].p) return KEYFRAMES[0].cam;
  for (let i = 0; i < KEYFRAMES.length - 1; i += 1) {
    const k0 = KEYFRAMES[i];
    const k1 = KEYFRAMES[i + 1];
    if (p <= k1.p) {
      const span = Math.max(0.0001, k1.p - k0.p);
      const t = smoothstep((p - k0.p) / span);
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

function sampleWindow(p: number, w: readonly [number, number, number, number]): number {
  const [a, b, c, d] = w;
  if (p <= a || p >= d) return 0;
  if (p < b) return smoothstep((p - a) / (b - a));
  if (p > c) return smoothstep(1 - (p - c) / (d - c));
  return 1;
}

/** Physically routed multi-lane isometric conduit paths between machine exit/entry ports */
const CONDUIT_SEGMENTS = [
  {
    id: "m1-m2",
    main: "M 556 672 L 626 672 L 732 611 L 732 518 L 832 468",
    upper: "M 556 664 L 623 664 L 724 606 L 724 512 L 832 460",
    lower: "M 556 680 L 629 680 L 740 616 L 740 524 L 832 476",
  },
  {
    id: "m2-m3",
    main: "M 1144 504 L 1222 504 L 1308 454 L 1308 416 L 1398 370",
    upper: "M 1144 496 L 1219 496 L 1300 449 L 1300 410 L 1398 362",
    lower: "M 1144 512 L 1225 512 L 1316 459 L 1316 422 L 1398 378",
  },
  {
    id: "m3-m4",
    main: "M 1598 386 L 1666 424 L 1666 534 L 1796 609 L 1958 516 L 2018 516",
    upper: "M 1598 378 L 1674 420 L 1674 528 L 1796 599 L 1954 508 L 2018 508",
    lower: "M 1598 394 L 1658 428 L 1658 540 L 1796 619 L 1962 524 L 2018 524",
  },
] as const;

const RETURN_BUS_PATH =
  "M 2048 532 L 2048 682 L 1808 818 L 910 818 L 548 730 L 548 674";

export function PlatformLineAgentsStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const floorBgRef = useRef<HTMLDivElement>(null);
  const leftScrimRef = useRef<HTMLDivElement>(null);
  const overviewCopyRef = useRef<HTMLDivElement>(null);
  const outroBadgeRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const machineNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tintNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const floorHaloRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const editorialNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const conduitPulseRefs = useRef<(SVGPathElement | null)[]>([]);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const floorWatermarkRef = useRef<SVGGElement | null>(null);

  const [activeBeat, setActiveBeat] = useState<number>(-1); // -1 = overview, 0..3 = machines
  const [mobileIndex, setMobileIndex] = useState<number>(0);
  const [machineFocus, setMachineFocus] = useState<number[]>([0, 0, 0, 0]);
  const lastBeatRef = useRef<number>(-1);
  const lastFocusQuantRef = useRef<string>("0,0,0,0");
  const { prefersReducedMotion } = useMotion();

  const applyProgress = useCallback(
    (p: number) => {
      const vp = viewportRef.current;
      const world = worldRef.current;
      if (!vp || !world) return;

      const vw = vp.clientWidth || 1440;
      const vh = vp.clientHeight || 900;
      const baseScale = Math.min((vw * 0.93) / WORLD_W, (vh * 0.78) / WORLD_H);

      const cam = prefersReducedMotion ? WIDE_CAMERA : sampleCamera(p);
      const s = baseScale * cam.zoom;
      const tx = cam.ox * vw - (cam.wx - WORLD_W / 2) * s;
      const ty = cam.oy * vh - (cam.wy - WORLD_H / 2) * s;

      world.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;

      if (floorBgRef.current) {
        const bgX = -((cam.wx - WORLD_W / 2) * 0.16);
        const bgY = -((cam.wy - WORLD_H / 2) * 0.14);
        const bgScale = 1 + (cam.zoom - 1) * 0.24;
        floorBgRef.current.style.transform = `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0) scale(${bgScale.toFixed(3)})`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp(p).toFixed(4)})`;
      }

      // Overview intro headline & outro badge
      const overviewAlpha = p < 0.1 ? 1 : p < 0.16 ? 1 - smoothstep((p - 0.1) / 0.06) : 0;
      if (overviewCopyRef.current) {
        overviewCopyRef.current.style.opacity = overviewAlpha.toFixed(3);
        overviewCopyRef.current.style.transform = `translate3d(0, ${((1 - overviewAlpha) * -18).toFixed(1)}px, 0)`;
        overviewCopyRef.current.style.pointerEvents = overviewAlpha > 0.25 ? "auto" : "none";
      }

      const outroAlpha = p > 0.9 ? smoothstep((p - 0.9) / 0.05) : 0;
      if (outroBadgeRef.current) {
        outroBadgeRef.current.style.opacity = outroAlpha.toFixed(3);
        outroBadgeRef.current.style.transform = `translate3d(0, ${((1 - outroAlpha) * 14).toFixed(1)}px, 0)`;
        outroBadgeRef.current.style.pointerEvents = outroAlpha > 0.25 ? "auto" : "none";
      }

      const weights = FOCUS_WINDOWS.map((w) => sampleWindow(p, w));
      const maxWeight = Math.max(...weights);
      const anyZoomed = maxWeight > 0.01;
      if (leftScrimRef.current) {
        leftScrimRef.current.style.opacity = smoothstep(maxWeight).toFixed(3);
      }
      if (floorWatermarkRef.current) {
        floorWatermarkRef.current.style.opacity = Math.max(overviewAlpha, outroAlpha).toFixed(3);
      }

      // Determine active pill beat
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

      // Quantize focus weights lightly for SVG overlay intensity updates
      const quant = weights.map((w) => Math.round(w * 4) / 4);
      const quantKey = quant.join(",");
      if (quantKey !== lastFocusQuantRef.current) {
        lastFocusQuantRef.current = quantKey;
        setMachineFocus(quant);
      }

      // Apply per-machine opacity, orange tint, floor halo, cards & tags
      for (let i = 0; i < LINE_UNITS.length; i += 1) {
        const w = weights[i];
        const mNode = machineNodeRefs.current[i];
        if (mNode) {
          // Wide view: all 4 machines stand full crisp clarity. Zoomed: inactive recede softly.
          const op = anyZoomed ? lerp(0.28, 1, w) : 1;
          mNode.style.opacity = op.toFixed(3);
        }
        const tint = tintNodeRefs.current[i];
        if (tint) {
          tint.style.opacity = (w * 0.34).toFixed(3);
        }
        const halo = floorHaloRefs.current[i];
        if (halo) {
          halo.style.opacity = (0.14 + w * 0.86).toFixed(3);
        }
        const card = cardNodeRefs.current[i];
        if (card) {
          card.style.opacity = w.toFixed(3);
          card.style.transform = `translate3d(0, ${((1 - w) * 20).toFixed(1)}px, 0)`;
          card.style.pointerEvents = w > 0.45 ? "auto" : "none";
        }
        const ed = editorialNodeRefs.current[i];
        if (ed) {
          ed.style.opacity = w.toFixed(3);
          ed.style.transform = `translate3d(0, ${((1 - w) * 18).toFixed(1)}px, 0)`;
          ed.style.pointerEvents = w > 0.45 ? "auto" : "none";
        }
        const tag = tagRefs.current[i];
        if (tag) {
          const tagOp = Math.max(overviewAlpha, outroAlpha);
          tag.style.opacity = tagOp.toFixed(3);
        }
      }

      // Boost conduits touching the active machine
      const conduitWeights = [
        Math.max(weights[0], weights[1]),
        Math.max(weights[1], weights[2]),
        Math.max(weights[2], weights[3]),
      ];
      for (let i = 0; i < CONDUIT_SEGMENTS.length; i += 1) {
        const path = conduitPulseRefs.current[i];
        if (path) {
          const cw = anyZoomed ? lerp(0.28, 1, conduitWeights[i]) : 0.86;
          path.style.opacity = cw.toFixed(3);
        }
      }
    },
    [prefersReducedMotion],
  );

  useEffect(() => {
    let rafId = 0;
    let targetP = 0;
    let currentP = 0;
    let initialized = false;

    const computeTarget = () => {
      const track = trackRef.current;
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      return clamp(-rect.top / totalScrollable, 0, 1);
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (prefersReducedMotion || !initialized || Math.abs(diff) < 0.0004) {
        currentP = targetP;
        initialized = true;
        applyProgress(currentP);
        rafId = 0;
        return;
      }
      // Subtle inertial damping for liquid camera pan/zoom on wheel & trackpad
      const factor = Math.abs(diff) > 0.14 ? 0.24 : 0.15;
      currentP += diff * factor;
      applyProgress(currentP);
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      targetP = computeTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onResize = () => {
      targetP = computeTarget();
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
    const y = trackTop + clamp(targetP) * totalScrollable;
    window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  const activeMobileUnit = LINE_UNITS[mobileIndex];
  const MobileOverlay = activeMobileUnit.Overlay;

  return (
    <section id="line-agents" data-nav-theme="light" className="relative bg-white">
      {/* ===================== DESKTOP STICKY 3D ISOMETRIC FLOOR CANVAS ===================== */}
      <div ref={trackRef} className="relative hidden h-[560vh] lg:block">
        <div
          ref={viewportRef}
          className="sticky top-0 h-screen w-full overflow-hidden bg-white"
        >
          {/* Subtle receding isometric dotted floor plane with parallax */}
          <div
            ref={floorBgRef}
            className="iso-floor-dots-plane pointer-events-none absolute -inset-[18%] will-change-transform"
            aria-hidden
          />
          {/* Soft radial white architectural horizon fade */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 65% at 52% 52%, transparent 32%, rgba(255,255,255,0.68) 78%, #FFFFFF 100%)",
            }}
            aria-hidden
          />

          {/* Seamless left-column fog scrim when zoomed so editorial text stays 100% crisp */}
          <div
            ref={leftScrimRef}
            style={{
              opacity: 0,
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.99) 0%, rgba(255,255,255,0.96) 36%, rgba(255,255,255,0.62) 49%, rgba(255,255,255,0) 63%)",
            }}
            className="pointer-events-none absolute inset-0 z-20"
            aria-hidden
          />

          {/* Establishing overview heading (fades cleanly once camera zooms in) */}
          <div
            ref={overviewCopyRef}
            className="absolute inset-x-0 top-[96px] z-20 mx-auto flex max-w-[1400px] items-end justify-between gap-10 px-10 transition-none"
          >
            <div className="max-w-xl">
              <h2 className="font-display text-[clamp(2rem,3.4vw,3.15rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#0B0E11]">
                One plant line. Four live agents.
              </h2>
              <p className="mt-2.5 max-w-lg text-[0.98rem] leading-6 text-[#0B0E11]/64">
                Every machine connects through one shared world model, so thermal, quality, capacity and wear changes are tested together before anyone touches the line.
              </p>
            </div>
          </div>

          {/* Outro zoom-out summary badge */}
          <div
            ref={outroBadgeRef}
            className="pointer-events-none absolute inset-x-0 top-[100px] z-20 mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-10 opacity-0"
          >
            <div>
              <h2 className="font-display text-[clamp(1.85rem,2.8vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#0B0E11]">
                One model. Coordinated across the floor.
              </h2>
              <p className="mt-1.5 text-[0.95rem] text-[#0B0E11]/64">
                Your team approves each change, and the ones that prove themselves keep running inside your limits.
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

          {/* =================== UNIFIED ISOMETRIC 2400x1040 WORLD PLANE =================== */}
          <div
            ref={worldRef}
            style={{
              width: WORLD_W,
              height: WORLD_H,
              marginLeft: -WORLD_W / 2,
              marginTop: -WORLD_H / 2,
              transformOrigin: "center center",
              transform: "translate3d(0px, 24px, 0) scale(0.552)",
            }}
            className="absolute left-1/2 top-1/2 z-10 will-change-transform"
          >
            {/* Etched isometric floor markings, process zones & shadows */}
            <svg
              viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              aria-hidden
            >
              <defs>
                <radialGradient id="floor-ao-shadow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0B0E11" stopOpacity="0.14" />
                  <stop offset="55%" stopColor="#0B0E11" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#0B0E11" stopOpacity="0" />
                </radialGradient>
                <filter id="pulse-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft ambient ground shadows directly under each machine */}
              {LINE_UNITS.map((unit) => (
                <ellipse
                  key={`sh-${unit.id}`}
                  cx={unit.shadow.cx}
                  cy={unit.shadow.cy}
                  rx={unit.shadow.rx}
                  ry={unit.shadow.ry}
                  fill="url(#floor-ao-shadow)"
                />
              ))}

              {/* Subtle etched floor zone frame lines (fade smoothly when zoomed in) */}
              <g ref={floorWatermarkRef}>
                <path d="M 105 848 L 2285 848" fill="none" stroke="#0B0E11" strokeOpacity="0.06" strokeWidth="1.5" strokeDasharray="4 10" />
                <text x="120" y="880" fill="#0B0E11" fillOpacity="0.22" fontSize="18" fontFamily="monospace" letterSpacing="4">
                  LINE 01  //  CONNECTED WORLD MODEL
                </text>
                <text x="2060" y="880" fill="#0B0E11" fillOpacity="0.22" fontSize="18" fontFamily="monospace" letterSpacing="4">
                  LOOP FEED
                </text>
              </g>

              {/* Return telemetry feedback bus linking M4 back beneath the floor */}
              <path
                d={RETURN_BUS_PATH}
                fill="none"
                stroke="#0B0E11"
                strokeOpacity="0.12"
                strokeWidth="2"
                strokeDasharray="6 10"
              />
              <path
                d={RETURN_BUS_PATH}
                fill="none"
                stroke="#F75440"
                strokeOpacity="0.48"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="24 210"
                className="iso-conduit-flow-slow"
              />

              {/* Multi-lane physical isometric floor conduits connecting M1 -> M2 -> M3 -> M4 */}
              {CONDUIT_SEGMENTS.map((seg, idx) => (
                <g key={seg.id}>
                  <path d={seg.upper} fill="none" stroke="#C6C7C3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={seg.main} fill="none" stroke="#9A9C98" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={seg.lower} fill="none" stroke="#C6C7C3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  {/* Animated Signal Orange process/data pulse */}
                  <path
                    ref={(el) => {
                      conduitPulseRefs.current[idx] = el;
                    }}
                    d={seg.main}
                    fill="none"
                    stroke="#F75440"
                    strokeWidth="4.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="56 140"
                    filter="url(#pulse-glow)"
                    className="iso-conduit-pulse"
                    style={{ animationDelay: String(-idx * 0.65) + "s", opacity: 0.86 }}
                  />
                </g>
              ))}

              {/* Small floor junction nodes where conduits meet machines */}
              {[
                [556, 672],
                [832, 468],
                [1144, 504],
                [1398, 370],
                [1598, 386],
                [2018, 516],
              ].map(([cx, cy], i) => (
                <g key={i} transform={`translate(${cx} ${cy})`}>
                  <circle r="7.5" fill="#FFFFFF" stroke="#8C8E8A" strokeWidth="2" />
                  <circle r="3" fill="#F75440" />
                </g>
              ))}
            </svg>

            {/* 4 Grounded Isometric Machines (zero surrounding boxes!) */}
            {LINE_UNITS.map((unit, idx) => {
              const Overlay = unit.Overlay;
              return (
                <div
                  key={unit.id}
                  ref={(el) => {
                    machineNodeRefs.current[idx] = el;
                  }}
                  style={{
                    left: unit.world.left,
                    top: unit.world.top,
                    width: unit.world.width,
                    height: unit.world.height,
                  }}
                  className="absolute transition-none"
                >
                  {/* Warm Signal Orange active floor halo */}
                  <div
                    ref={(el) => {
                      floorHaloRefs.current[idx] = el;
                    }}
                    style={{
                      background:
                        "radial-gradient(ellipse 56% 36% at 50% 78%, rgba(247,84,64,0.28) 0%, rgba(247,84,64,0.08) 54%, transparent 78%)",
                      opacity: 0.14,
                    }}
                    className="pointer-events-none absolute -inset-8"
                    aria-hidden
                  />

                  {/* Base high-res CAD SVG machine drawing */}
                  <img
                    src={unit.svgPath}
                    alt={unit.svgAlt}
                    draggable={false}
                    className="block h-full w-full select-none object-contain"
                  />

                  {/* Forgis-style active Signal Orange (#F75440) mask tint preserving crisp CAD linework */}
                  <div
                    ref={(el) => {
                      tintNodeRefs.current[idx] = el;
                    }}
                    aria-hidden
                    style={{
                      opacity: 0,
                      WebkitMaskImage: "url(" + unit.svgPath + ")",
                      maskImage: "url(" + unit.svgPath + ")",
                    }}
                    className="machine-orange-tint pointer-events-none absolute inset-0 h-full w-full"
                  />

                  {/* Live real-time running mechanical component animations */}
                  <Overlay focus={machineFocus[idx] ?? 0} />

                  {/* Quiet floor label visible in wide establishing shot */}
                  <div
                    ref={(el) => {
                      tagRefs.current[idx] = el;
                    }}
                    className="pointer-events-none absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#0B0E11]/10 bg-white/95 px-4 py-2 shadow-[0_6px_22px_rgba(11,14,17,0.08)]"
                  >
                    <span className="font-mono text-[15px] font-semibold tracking-[0.06em] text-[#F75440]">
                      {unit.code}
                    </span>
                    <span className="font-display text-[20px] font-medium tracking-[-0.015em] text-[#0B0E11]">
                      {unit.machine}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#F75440]" aria-hidden />
                  </div>
                </div>
              );
            })}
          </div>

          {/* =================== FLOATING AGENT CARDS (TOP-LEFT, BEATS 1-4) =================== */}
          {LINE_UNITS.map((unit, idx) => (
            <div
              key={`card-${unit.id}`}
              ref={(el) => {
                cardNodeRefs.current[idx] = el;
              }}
              style={{ opacity: 0, pointerEvents: "none" }}
              className="absolute left-10 top-[102px] z-30 w-[352px] rounded-2xl border border-[#0B0E11]/[0.07] bg-white/96 p-5 shadow-[0_20px_56px_-14px_rgba(11,14,17,0.14)] backdrop-blur-md xl:left-14"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F75440] opacity-60" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#F75440]" />
                  </span>
                  <h3 className="font-display text-[1.22rem] font-medium tracking-[-0.02em] text-[#0B0E11]">
                    {unit.agent}
                  </h3>
                </div>
                <span className="rounded-full bg-[#F4F4F1] px-2 py-0.5 font-mono text-[0.58rem] font-medium uppercase tracking-[0.1em] text-[#0B0E11]/56">
                  Illustrative
                </span>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[0.63rem] uppercase tracking-[0.1em] text-[#0B0E11]/48">
                <span className="truncate">{unit.code} · {unit.machine}</span>
                <span className="shrink-0">{unit.zoneCode}</span>
              </div>

              <div className="mt-4 rounded-xl bg-[#F6F6F3] p-3">
                <p className="flex items-center gap-1.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.06em] text-[#F75440]">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 2.2L14.2 13H1.8L8 2.2Z" /><path d="M8 6.4v3" /><circle cx="8" cy="11.2" r="0.6" fill="currentColor" stroke="none" /></svg>
                  {unit.alertTitle}
                </p>
                <div className="mt-2.5 rounded-lg border border-[#F75440]/70 bg-white px-3 py-2 text-[0.82rem] font-medium leading-[1.35] text-[#0B0E11]">
                  {unit.finding}
                </div>
                <div className="mt-2 flex items-start gap-2 rounded-lg bg-white px-3 py-2 text-[0.78rem] leading-[1.35] text-[#0B0E11]/72">
                  <span className="mt-[1px] font-mono text-[#F75440]" aria-hidden>
                    →
                  </span>
                  <span>{unit.action}</span>
                </div>
              </div>

              <div className="mt-3">
                <AgentLiveSparkline variant={unit.id} />
              </div>
            </div>
          ))}

          {/* =================== CLEAN EDITORIAL CONTEXT / AGENT BLOCK (BOTTOM-LEFT) =================== */}
          {LINE_UNITS.map((unit, idx) => (
            <div
              key={`ed-${unit.id}`}
              ref={(el) => {
                editorialNodeRefs.current[idx] = el;
              }}
              style={{ opacity: 0, pointerEvents: "none" }}
              className="absolute bottom-[106px] left-10 z-30 grid max-w-[590px] grid-cols-2 gap-8 xl:left-14"
            >
              <div>
                <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#0B0E11]/45">
                  Context
                </p>
                <p className="mt-2 text-[0.86rem] leading-[1.52] text-[#0B0E11]/74">
                  {unit.context}
                </p>
              </div>
              <div>
                <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#F75440]">
                  What it does
                </p>
                <p className="mt-2 text-[0.86rem] leading-[1.52] text-[#0B0E11]/86">
                  {unit.solution}
                </p>
                <div className="mt-3.5 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#0B0E11]/[0.06] bg-[#F4F4F1] px-3.5 py-1.5 text-[0.76rem] font-medium text-[#0B0E11]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F75440]" aria-hidden />
                  <span>{unit.outcome}</span>
                </div>
                <div className="mt-2.5">
                  <Link
                    href={unit.href}
                    className="inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-[#0B0E11] underline decoration-[#0B0E11]/25 underline-offset-4 transition-colors hover:text-[#F75440] hover:decoration-[#F75440]"
                  >
                    Explore {unit.shortLabel.toLowerCase()} agent
                    <span aria-hidden>→</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {/* =================== MINIMAL BOTTOM STEP NAVIGATION CAPSULE =================== */}
          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-40 flex justify-center px-6">
            <div className="pointer-events-auto relative flex items-center gap-1 overflow-hidden rounded-full border border-[#0B0E11]/[0.09] bg-white/92 p-1.5 shadow-[0_12px_36px_-10px_rgba(11,14,17,0.14)] backdrop-blur-md">
              {/* Scroll journey progress hairline */}
              <span
                ref={progressBarRef}
                style={{ transformOrigin: "left center", transform: "scaleX(0)" }}
                className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-[#F75440]"
                aria-hidden
              />
              <button
                type="button"
                onClick={() => jumpToProgress(0)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-[0.8rem] font-medium transition-colors",
                  activeBeat === -1
                    ? "bg-[#0B0E11] text-white"
                    : "text-[#0B0E11]/64 hover:text-[#0B0E11]",
                )}
              >
                Overview
              </button>
              {LINE_UNITS.map((unit, idx) => {
                const isActive = activeBeat === idx;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => jumpToProgress(unit.scrollMid)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[0.8rem] font-medium transition-colors",
                      isActive
                        ? "bg-[#0B0E11] text-white"
                        : "text-[#0B0E11]/64 hover:text-[#0B0E11]",
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-[0.66rem]",
                        isActive ? "text-[#F75440]" : "text-[#0B0E11]/38",
                      )}
                    >
                      {unit.code}
                    </span>
                    {unit.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ===================== MOBILE / TABLET CONNECTED FLOOR VIEW ===================== */}
      <div className="iso-floor-canvas border-y border-[#0B0E11]/[0.06] px-5 py-16 lg:hidden">
        <div className="mx-auto max-w-xl">
          <h2 className=" font-display text-[2rem] font-medium leading-[1.08] tracking-[-0.028em] text-[#0B0E11]">
            One plant line. Four live agents.
          </h2>
          <p className="mt-2.5 text-[0.94rem] leading-6 text-[#0B0E11]/68">
            Every machine connects through one shared world model so changes are tested together before anyone touches the line.
          </p>

          {/* Connected mini-line conduit selector */}
          <div className="relative mt-7 flex items-center justify-between gap-2">
            <svg className="pointer-events-none absolute inset-x-4 top-1/2 h-2 w-[calc(100%-2rem)] -translate-y-1/2" viewBox="0 0 320 8" preserveAspectRatio="none" aria-hidden>
              <line x1="0" y1="4" x2="320" y2="4" stroke="#0B0E11" strokeOpacity="0.14" strokeWidth="2" />
              <line x1="0" y1="4" x2="320" y2="4" stroke="#F75440" strokeWidth="2.5" strokeDasharray="36 90" strokeLinecap="round" className="iso-conduit-pulse" />
            </svg>
            {LINE_UNITS.map((unit, idx) => {
              const isActive = mobileIndex === idx;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setMobileIndex(idx)}
                  className={cn(
                    "relative z-10 flex flex-col items-center rounded-full border px-3 py-1.5 text-[0.72rem] font-medium transition-colors",
                    isActive
                      ? "border-[#0B0E11] bg-[#0B0E11] text-white shadow-sm"
                      : "border-[#0B0E11]/12 bg-white text-[#0B0E11]/72",
                  )}
                >
                  <span className={cn("font-mono text-[0.6rem]", isActive ? "text-[#F75440]" : "text-[#0B0E11]/45")}>
                    {unit.code}
                  </span>
                  <span>{unit.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Grounded featured machine stage with live animations */}
          <div className="relative mt-8 flex min-h-[260px] items-center justify-center">
            <div
              className="pointer-events-none absolute bottom-3 left-1/2 h-14 w-[82%] -translate-x-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(247,84,64,0.22) 0%, rgba(11,14,17,0.08) 46%, transparent 74%)",
              }}
              aria-hidden
            />
            <div className={cn("relative w-full max-w-[360px]", activeMobileUnit.aspectClass)}>
              <img
                src={activeMobileUnit.svgPath}
                alt={activeMobileUnit.svgAlt}
                className="block h-full w-full object-contain"
              />
              <div
                aria-hidden
                style={{
                  opacity: 0.3,
                  WebkitMaskImage: "url(" + activeMobileUnit.svgPath + ")",
                  maskImage: "url(" + activeMobileUnit.svgPath + ")",
                }}
                className="machine-orange-tint pointer-events-none absolute inset-0 h-full w-full"
              />
              <MobileOverlay focus={1} />
            </div>
          </div>

          {/* Agent card */}
          <div className="mt-4 rounded-2xl border border-[#0B0E11]/[0.08] bg-white p-5 shadow-[0_14px_38px_-14px_rgba(11,14,17,0.12)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F75440]" aria-hidden />
                <h3 className="font-display text-[1.2rem] font-medium text-[#0B0E11]">
                  {activeMobileUnit.agent}
                </h3>
              </div>
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-[#0B0E11]/48">
                {activeMobileUnit.machine}
              </span>
            </div>

            <div className="mt-3.5 rounded-xl bg-[#F6F6F3] p-3">
              <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.06em] text-[#F75440]">
                {activeMobileUnit.alertTitle}
              </p>
              <p className="mt-1.5 text-[0.84rem] font-medium leading-[1.4] text-[#0B0E11]">
                {activeMobileUnit.finding}
              </p>
              <p className="mt-1.5 text-[0.78rem] leading-[1.4] text-[#0B0E11]/68">
                {activeMobileUnit.action}
              </p>
            </div>

            <div className="mt-3">
              <AgentLiveSparkline variant={activeMobileUnit.id} />
            </div>

            <p className="mt-4 text-[0.88rem] leading-6 text-[#0B0E11]/78">
              {activeMobileUnit.solution}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F4F4F1] px-3 py-1.5 text-[0.75rem] font-medium text-[#0B0E11]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F75440]" aria-hidden />
              <span>{activeMobileUnit.outcome}</span>
            </div>
            <div className="mt-4">
              <Link
                href={activeMobileUnit.href}
                className="inline-flex items-center gap-1.5 text-[0.84rem] font-medium text-[#0B0E11] underline decoration-[#0B0E11]/25 underline-offset-4"
              >
                Explore {activeMobileUnit.shortLabel.toLowerCase()} agent
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
