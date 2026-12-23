"use client";

import Link from "next/link";
import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { BUILD_ORDER, drawPlant, LIGHT_PLANT, type PlantGroup, type PlantView, type Vec3 } from "@/lib/plant/engine";

type Stop = {
  id: string;
  name: string;
  line: string;
  example: string;
  hot: readonly PlantGroup[];
  focus: Vec3;
  azimuth: number;
  zoom: number;
};

/** The camera walks the line from the heater to the finished parts. */
const STOPS: readonly Stop[] = [
  {
    id: "process",
    name: "Process",
    line: "Finds the setting each machine runs best at.",
    example: "Heater H1 runs hot while the press waits. Drop it back during the stop.",
    hot: ["heater"],
    focus: [-6.6, 1, 0.6],
    azimuth: 0.72,
    zoom: 2.5,
  },
  {
    id: "maintenance",
    name: "Maintenance",
    line: "Hears a machine wearing before it stops.",
    example: "The press is taking longer to build force. Look at the seal this week.",
    hot: ["press"],
    focus: [-2.6, 2.4, 0.6],
    azimuth: 0.36,
    zoom: 2.4,
  },
  {
    id: "quality",
    name: "Quality",
    line: "Catches a batch while it can still be saved.",
    example: "Lot 3307 is drifting towards the hardness limit. Hold it before quench.",
    hot: ["furnace", "quench", "inspect"],
    focus: [6, 1.4, 0.8],
    azimuth: -0.28,
    zoom: 2,
  },
  {
    id: "planning",
    name: "Planning",
    line: "Rebuilds the plan when the shift changes.",
    example: "Run the light parts while the die is changed, and Friday's order still ships.",
    hot: ["store", "dispatch"],
    focus: [0, 1, -0.6],
    azimuth: 0.1,
    zoom: 0.68,
  },
];

/** Reduced motion: the opening view, then one still per agent. */
const STILLS = [0, 0.196, 0.416, 0.637, 1] as const;

const HERO_END = 0.12;

/** Position along the walk: 0 is the opening view, 1 to 4 are the stops. */
function readWalk(p: number) {
  const x = clamp((p - HERO_END * 0.35) / (1 - HERO_END * 0.35)) * (STOPS.length + 0.35);
  const i = Math.floor(x);
  return Math.min(STOPS.length, i + smootherstep((x - i) / 0.55));
}

export function PlatformPlantStage() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const stopRefs = useRef<(HTMLDivElement | null)[]>([]);

  const progress = useTrack(
    trackRef,
    (p) => {
      const walk = readWalk(p);
      if (shadeRef.current) shadeRef.current.style.opacity = clamp(walk * 1.4).toFixed(3);
      if (heroRef.current) {
        const on = clamp(1 - walk * 2.4);
        heroRef.current.style.opacity = on.toFixed(3);
        heroRef.current.style.transform = `translate3d(0, ${((1 - on) * -40).toFixed(1)}px, 0)`;
        heroRef.current.style.visibility = on < 0.01 ? "hidden" : "visible";
      }
      STOPS.forEach((_, i) => {
        const el = stopRefs.current[i];
        if (!el) return;
        const on = sampleWindow(walk, [i + 0.55, i + 0.95, i + 1.05, i === STOPS.length - 1 ? 9 : i + 1.4]);
        el.style.opacity = on.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - on) * 22).toFixed(1)}px, 0)`;
        el.style.visibility = on < 0.01 ? "hidden" : "visible";
      });
    },
    { restSteps: STILLS, scrub: 0.5 },
  );

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const wide = w >= 900;
    const walk = readWalk(progress.current);
    const a = Math.floor(walk);
    const k = walk - a;
    const open: Stop = { ...STOPS[3], focus: [0, 1, -0.8], azimuth: 0.56, zoom: 1.06, hot: [] };
    const from = a === 0 ? open : STOPS[a - 1];
    const to = a >= STOPS.length ? from : STOPS[a];
    const mix = (u: number, v: number) => lerp(u, v, k);
    // The camera lifts a little between machines, the way a person steps back to look along the line.
    const lift = a === 0 ? 0 : Math.sin(k * Math.PI) * 0.22;
    const base = wide ? Math.min(w / 32, h / 15) : Math.min(w / 25, h / 24);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drawn = still ? 9 : seconds;
    const reach = (z: number) => (wide ? z : Math.max(0.86, z * 0.9));
    const zoom = mix(reach(from.zoom), reach(to.zoom)) * (1 - lift);
    const view: PlantView = {
      azimuth: mix(from.azimuth, to.azimuth) + Math.sin(seconds * 0.2) * 0.02,
      elevation: 0.48,
      scale: base * zoom,
      cx: wide ? lerp(w * 0.5, w * 0.69, clamp(walk)) : w * 0.5,
      cy: wide ? lerp(h * 0.67, h * 0.54, clamp(walk)) : lerp(h * 0.68, h * 0.42, clamp(walk)),
      focus: [mix(from.focus[0], to.focus[0]), mix(from.focus[1], to.focus[1]), mix(from.focus[2], to.focus[2])],
      flow: seconds * 0.4,
      parts: smootherstep(drawn - 1.8),
      build: (g) => (g === "line2" || g === "frame" ? 0 : smootherstep((drawn - 0.15 - BUILD_ORDER.indexOf(g) * 0.11) / 1.3)),
      hot: (g) => (from.hot.includes(g) ? 1 - k : 0) + (to.hot.includes(g) ? k : 0),
      strength: (g) => (from.hot.includes(g) || to.hot.includes(g) ? 1 : lerp(1, 0.42, clamp(walk))),
    };
    drawPlant(ctx, view, LIGHT_PLANT);
  });

  return (
    <section ref={trackRef} data-nav-theme="light" className="relative min-h-[480svh] bg-white md:min-h-[540svh]">
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label="Line drawing of a forge line, from raw stock to finished parts" />
        <div className="relative mx-auto h-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div
            ref={shadeRef}
            style={{ opacity: 0 }}
            className="absolute inset-y-0 -left-[50vw] right-[52%] hidden bg-white [mask-image:linear-gradient(to_right,#000_82%,transparent)] lg:block"
            aria-hidden
          />
          <div ref={heroRef} className="absolute inset-x-5 top-28 sm:inset-x-6 md:top-32 lg:inset-x-10">
            <RevealHeading
              as="h1"
              immediate
              className="max-w-[17ch] text-balance font-display text-[clamp(2.6rem,6.4vw,6rem)] font-medium leading-[0.98] tracking-[-0.045em] text-on-surface"
            >
              A working model of your whole plant.
            </RevealHeading>
            <p style={{ ["--enter-delay" as string]: "0.5s" }} className="v2-enter mt-5 max-w-[38ch] text-[1.05rem] leading-7 text-on-surface-variant md:text-[1.15rem]">
              Built from your own records and the physics of each machine. Every change is tried here first.
            </p>
          </div>

          {STOPS.map((stop, i) => (
            <div
              key={stop.id}
              ref={(el) => {
                stopRefs.current[i] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute inset-x-5 bottom-8 sm:inset-x-6 lg:inset-x-auto lg:bottom-auto lg:left-10 lg:top-1/2 lg:w-[27rem] lg:-translate-y-1/2"
            >
              <div className="bg-white/88 lg:bg-transparent">
                <h2 className="font-display text-[clamp(2.6rem,5.4vw,5rem)] font-medium leading-none tracking-[-0.045em] text-on-surface">{stop.name}</h2>
                <p className="mt-3 max-w-[24ch] font-display text-[1.2rem] font-medium leading-snug tracking-[-0.02em] text-on-surface md:mt-5 md:text-[1.45rem]">
                  {stop.line}
                </p>
                <p className="mt-3 max-w-[36ch] text-[0.98rem] leading-7 text-on-surface-variant md:mt-4">
                  <span className="font-medium text-primary">Example.</span> {stop.example}
                </p>
                <Link
                  href={`/solutions#${stop.id}`}
                  className="mt-4 inline-block border-b border-on-surface/30 pb-0.5 font-display text-[0.95rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary md:mt-6"
                >
                  See the {stop.name.toLowerCase()} agent
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
