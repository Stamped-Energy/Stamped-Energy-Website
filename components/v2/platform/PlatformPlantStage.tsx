"use client";

import Link from "next/link";
import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { platformContent } from "@/lib/content/platform";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { useOpeningClock, usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { useScenePictures } from "@/components/v2/plant/useScenePictures";
import { arrived, centreOf, drawAnatomyPlant, fitScale, PROCESS, project, sensorOf, type AnatomyView, type Finish, type MachineId } from "@/lib/plant/anatomy";
import { drawLayer } from "@/lib/plant/scene";
import { drawTag } from "@/lib/plant/tag";

type Stop = {
  id: string;
  name: string;
  line: string;
  /** How it works, in two sentences. */
  how: string;
  /** The records it reads, and who hears from it. */
  from: string;
  to: string;
  example: string;
  /** Machines the agent is reading, and what it sees at the first one. */
  hot: readonly MachineId[];
  reads: string;
  focus: readonly [number, number, number];
  zoom: number;
};

const FINISHES: readonly Finish[] = ["ink", "hot"];
const MACHINES = PROCESS.machines.map((m) => m.id);
const MIDDLE = centreOf(PROCESS);

/** The pipe rack in the aisle between the two rows, in floor units. */
const RACK = { y: 215, z: 36, from: -120, to: 1010 } as const;

const EXCHANGER = PROCESS.machines.find((m) => m.id === "heat-exchanger")!;

/** The camera walks a heat and utilities plant, one agent at a time. */
const STOPS: readonly Stop[] = [
  {
    id: "process",
    name: "Process",
    line: "Finds the setting each machine runs best at.",
    how: "It learns from your best runs how each machine behaves, then tries the next setting on the model. Only a setting that stays inside your limits is put forward.",
    from: "Temperatures, pressures, speeds, cycle times",
    to: "Process engineer",
    example: "The boiler holds full fire while steam demand is low. Ease it back until demand returns.",
    hot: ["steam-boiler"],
    reads: "Flue gas oxygen",
    focus: [-40, -20, 60],
    zoom: 2.3,
  },
  {
    id: "maintenance",
    name: "Maintenance",
    line: "Hears a machine wearing before it stops.",
    how: "It learns what healthy looks like for each machine from the signals it already gives. When one moves away and stays away, it names the likely part and the best hour to fix it.",
    from: "Vibration, motor current, stop history",
    to: "Maintenance lead",
    example: "The drive-end bearing on the cooling pump is getting louder. Look at it at Sunday's stop.",
    hot: ["pump-skid"],
    reads: "Bearing vibration",
    focus: [70, 430, 50],
    zoom: 2.5,
  },
  {
    id: "quality",
    name: "Quality",
    line: "Catches a batch while it can still be saved.",
    how: "It joins process readings, material and lab results for every lot. A lot that starts to look like past scrap is flagged, with the likely causes ranked and the records beside them.",
    from: "Process readings, material heats, lab results",
    to: "Quality engineer",
    example: "The kiln is running cooler than your best runs. Correct it before free lime goes high.",
    hot: ["rotary-kiln"],
    reads: "Shell temperature",
    focus: [610, 0, 90],
    zoom: 1.9,
  },
  {
    id: "planning",
    name: "Planning",
    line: "Rebuilds the plan when the shift changes.",
    how: "A breakdown, a rush order or late material changes everything after it. It tries the workable sequences on the model and shows what each does to output, energy and dates.",
    from: "Orders, stock, machine status, due dates",
    to: "Production planner",
    example: "Clean the heat exchanger between two grades, and Friday's order still ships.",
    hot: ["heat-exchanger"],
    reads: "Free on Thursday night",
    focus: [(MIDDLE[0] + EXCHANGER.x) / 2, (MIDDLE[1] + EXCHANGER.y) / 2, 40],
    zoom: 1.3,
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

  usePlantSprites(trackRef, PROCESS, FINISHES);
  useScenePictures(trackRef, "pipework");
  useScenePictures(trackRef, "pipework", "hot");
  const clock = useOpeningClock(PROCESS.folder, MACHINES);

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
    const open: Stop = { ...STOPS[3], focus: [MIDDLE[0], MIDDLE[1], 0], zoom: 1.2, hot: [] };
    const from = a === 0 ? open : STOPS[a - 1];
    const to = a >= STOPS.length ? from : STOPS[a];
    const mix = (u: number, v: number) => lerp(u, v, k);
    // The camera lifts a little between machines, the way a person steps back to look along the line.
    const lift = a === 0 ? 0 : Math.sin(k * Math.PI) * 0.22;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drawn = still ? 9 : clock(seconds);
    const away = clamp(walk);
    const base = wide ? fitScale(PROCESS, w * 0.66, h * 0.86) : fitScale(PROCESS, w * 1.25, h * 0.6);
    // On a phone the plant takes the room under the headline, then stands above the agent's name.
    // While the words change it sinks a little, so the lower half of the screen is never bare.
    // On a short laptop screen the plant opens slightly lower and smaller, clear of the headline.
    const low = wide ? clamp((840 - h) / 90) * (1 - away) : 0;
    const reach = (z: number) => (wide ? z : Math.max(1.08, z * 0.94));
    const view: AnatomyView = {
      scale: base * mix(reach(from.zoom), reach(to.zoom)) * (1 - lift) * (1 - low * 0.06) * (1 + (wide ? 0.04 : 0.08) * (1 - away)),
      cx: wide ? lerp(w * (0.6 + low * 0.03), w * 0.68, away) : w * 0.5,
      cy: wide ? lerp(h * (0.68 + low * 0.03), h * 0.55, away) : lerp(h * 0.645, h * 0.41, away) + Math.sin(k * Math.PI) * (a ? h * 0.1 : 0),
      focus: [mix(from.focus[0], to.focus[0]), mix(from.focus[1], to.focus[1]), mix(from.focus[2], to.focus[2])],
    };
    const lit = (id: MachineId) => (from.hot.includes(id) ? 1 - k : 0) + (to.hot.includes(id) ? k : 0);
    drawAnatomyPlant(ctx, PROCESS, view, {
      finish: "ink",
      floor: smootherstep(still ? 1 : seconds / 0.9),
      seconds,
      inAisle: () => {
          const up = smootherstep((drawn - 2.2) / 1.2) * arrived(PROCESS, "ink");
          drawLayer(ctx, "pipework", "rack", view, { alpha: up });
          // Heat on its way along the rack: three stretches of pipe glow, one after another.
          for (let n = 0; n < 3; n += 1) {
            const t = (seconds * 0.045 + n / 3) % 1;
            const x = lerp(RACK.from - 160, RACK.to, t);
            ctx.save();
            ctx.beginPath();
            [[x, -48], [x + 160, -48], [x + 160, 46], [x, 46]].forEach(([px, dy], i) => {
              const q = project([clamp(px, RACK.from - 20, RACK.to + 20), RACK.y + dy, RACK.z], view);
              if (i) ctx.lineTo(q.x, q.y);
              else ctx.moveTo(q.x, q.y);
            });
            ctx.clip();
            drawLayer(ctx, "pipework", "rack", view, { finish: "hot", alpha: smootherstep((drawn - 3.6) / 0.8) * lerp(0.9, 0.5, away) });
            ctx.restore();
          }
      },
      build: (_, i) => (drawn - 0.2 - i * 0.24) / 2.5,
      // The headline is right above, so the parts hang close.
      apart: 0.34,
      hot: (id) => lit(id) * 0.8,
      strength: (id) => (lit(id) > 0 ? 1 : lerp(1, 0.42, away)),
    });
    const font = getComputedStyle(canvasRef.current!).fontFamily;
    STOPS.forEach((stop, i) => {
      const show = arrived(PROCESS, "ink") * sampleWindow(walk, [i + 0.7, i + 1, i + 1.04, i === STOPS.length - 1 ? 9 : i + 1.3]);
      drawTag(ctx, sensorOf(PROCESS, stop.hot[0], view), stop.reads, {
        font,
        size: wide ? 15 : 12,
        stem: wide ? 52 : 28,
        show,
        tone: "white",
        trace: stop.id === "planning" ? undefined : { seed: i + 5 },
      });
    });
  });

  return (
    <section ref={trackRef} data-nav-theme="light" className="relative min-h-[480svh] bg-white md:min-h-[540svh] motion-reduce:min-h-[330svh]!">
      <div className="sticky top-0 h-[100lvh] min-h-[600px] overflow-hidden md:min-h-[640px]">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full font-display" role="img" aria-label="A detailed model of a boiler, a rotary kiln, a pump, a heat exchanger and a cooling tower, joined by a pipe rack" />
        <div className="relative mx-auto h-[100dvh] min-h-[600px] max-w-[1400px] md:min-h-[640px] px-5 sm:px-6 lg:px-10">
          <div
            ref={shadeRef}
            style={{ opacity: 0 }}
            className="absolute inset-y-0 -left-[50vw] right-[52%] hidden bg-white [mask-image:linear-gradient(to_right,#000_82%,transparent)] lg:block"
            aria-hidden
          />
          <div ref={heroRef} className="absolute inset-x-5 top-24 sm:inset-x-6 md:top-32 lg:inset-x-10">
            <RevealHeading
              as="h1"
              immediate
              className="max-w-[32ch] text-balance font-display text-[clamp(1.875rem,4.6vw,4.4rem)] font-medium leading-[1.02] tracking-[-0.042em] text-on-surface"
            >
              {platformContent.hero.title}
            </RevealHeading>
            <p style={{ ["--enter-delay" as string]: "0.5s" }} className="v2-enter mt-4 max-w-[48ch] text-balance md:text-pretty text-[1rem] leading-6 text-on-surface-variant md:mt-5 md:text-[1.05rem] md:leading-7">
              {platformContent.hero.description}
            </p>
          </div>

          {STOPS.map((stop, i) => (
            <div
              key={stop.id}
              ref={(el) => {
                stopRefs.current[i] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute inset-x-5 bottom-6 sm:inset-x-6 lg:inset-x-auto lg:bottom-auto lg:left-10 lg:top-1/2 lg:w-[29rem] lg:-translate-y-1/2"
            >
              <div className="-mx-5 -mb-28 bg-[linear-gradient(to_bottom,transparent,#fff_3.5rem)] px-5 pb-28 pt-14 sm:-mx-6 sm:px-6 lg:m-0 lg:bg-none lg:p-0">
                <h2 className="font-display text-[clamp(2.3rem,5.4vw,5rem)] font-medium leading-none tracking-[-0.045em] text-on-surface">{stop.name}</h2>
                <p className="mt-3 max-w-[24ch] font-display text-[1.2rem] font-medium leading-snug tracking-[-0.02em] text-on-surface md:mt-5 md:text-[1.45rem]">
                  {stop.line}
                </p>
                <p className="mt-3 hidden max-w-[46ch] text-[0.98rem] leading-[1.6] text-on-surface-variant md:mt-4 md:block md:text-[1.04rem] md:leading-7">{stop.how}</p>
                <dl className="mt-5 hidden max-w-[27rem] text-[0.98rem] leading-6 lg:block">
                  {[["Reads", stop.from], ["Tells", stop.to]].map(([term, text]) => (
                    <div key={term} className="grid grid-cols-[4.5rem_minmax(0,1fr)] border-t border-outline-variant py-2.5">
                      <dt className="text-on-surface-variant">{term}</dt>
                      <dd className="font-medium text-on-surface">{text}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 max-w-[46ch] text-[0.98rem] leading-[1.6] text-on-surface-variant md:mt-4 md:leading-7">
                  <span className="font-medium text-on-surface">Example.</span> {stop.example}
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
