"use client";

import Link from "next/link";
import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { PlayButton, SceneTabs } from "@/components/v2/shared/ScenePlayer";
import { clamp, lerp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { usePlayer } from "@/lib/motion/usePlayer";
import { arrived, centreOf, drawAnatomyPlant, fitScale, FORGE, project, sensorOf, type AnatomyView, type Finish, type MachineId } from "@/lib/plant/anatomy";
import { drawTag } from "@/lib/plant/tag";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    id: "sense",
    label: "Sense",
    line: "Stamped reads what your plant already records: machine charts, stop registers, energy meters, lab sheets.",
  },
  {
    id: "model",
    label: "Model",
    line: "Those records build a working copy of your plant. It follows the physics of each process, so it behaves the way your line does.",
  },
  {
    id: "simulate",
    label: "Simulate",
    line: "Each change is tried on the copy first. If it would upset a machine further down the line, you see it here.",
  },
  {
    id: "verify",
    label: "Verify",
    line: "Your team approves the change that holds. It goes to the real line, and the gain is measured in your own numbers.",
  },
] as const;

/** Height of the model above the plant, in floor units. */
const LIFT = 980;
/** On a phone the copy rises less, so both layers fit between the heading and the text. */
const LIFT_SMALL = 640;
const FINISHES: readonly Finish[] = ["dark", "ink", "hot"];
const NAMES = STAGES.map((s) => s.label);
/** Where each stage starts, and the seconds it plays. The three tries need the most time. */
const MARKS = [0, 0.225, 0.475, 0.725] as const;
const LENGTHS = [5.5, 5, 13, 7.5] as const;
/** One finished picture per stage. */
const STILLS = [0.16, 0.42, 0.7, 0.97] as const;

const RECORDS: readonly { id: MachineId; name: string; seed: number }[] = [
  { id: "induction-heater", name: "Heater chart", seed: 1 },
  { id: "forging-press", name: "Stop register", seed: 2 },
  { id: "bogie-furnace", name: "Energy meter", seed: 3 },
  { id: "quench-tank", name: "Lab sheet", seed: 4 },
];

/** Three example changes tried on the model, with example numbers that fit a forging heater near 1,230 °C. `at` is the machine where the result shows. */
const TRIES: readonly { change: string; at: MachineId; result: string; holds: boolean }[] = [
  { change: "Heater 40 °C hotter", at: "bogie-furnace", result: "Energy use up 3%", holds: false },
  { change: "Heater 60 °C cooler", at: "forging-press", result: "Press load 8% over limit", holds: false },
  { change: "Heater 15 °C cooler, same pace", at: "dispatch", result: "Every limit holds", holds: true },
];

const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

type Cam = { focus: readonly [number, number, number]; zoom: number };
const C = centreOf(FORGE);
const CAMS: readonly Cam[] = [
  { focus: [1080, 210, 120], zoom: 1.4 },
  { focus: [C[0], C[1], LIFT / 2], zoom: 0.8 },
  { focus: [985, 260, LIFT + 60], zoom: 1.1 },
  { focus: [900, 200, LIFT / 2 + 20], zoom: 0.84 },
];
const CAMS_SMALL: readonly Cam[] = [
  { focus: [1000, 210, 60], zoom: 1.15 },
  { focus: [C[0], C[1], LIFT_SMALL / 2], zoom: 0.8 },
  { focus: [1000, 240, LIFT_SMALL - 60], zoom: 0.95 },
  { focus: [900, 200, LIFT_SMALL / 2], zoom: 0.8 },
];

export function V2WorldModelScroll() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  usePlantSprites(trackRef, FORGE, FINISHES);

  const player = usePlayer(trackRef, { seconds: LENGTHS, marks: MARKS, stills: STILLS, ready: () => arrived(FORGE, "dark") > 0.5 });
  const { progress, paused, active } = player;

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const p = progress.current;
    const wide = w >= 900;
    const font = getComputedStyle(canvasRef.current!).fontFamily;
    const size = wide ? 15 : 12;

    // Camera holds on each stage and travels in between.
    const x = clamp(p, 0, 0.9999) * CAMS.length;
    const i = Math.floor(x);
    const move = i < CAMS.length - 1 ? smootherstep((x - i - 0.7) / 0.3) : 0;
    const cams = wide ? CAMS : CAMS_SMALL;
    const a = cams[i];
    const b = cams[Math.min(i + 1, CAMS.length - 1)];
    const drift = Math.sin(seconds * 0.25) * 14;
    const fit = wide ? fitScale(FORGE, w * 0.72, h * 0.92) : fitScale(FORGE, w * 1.2, h * 0.62);
    const view: AnatomyView = {
      scale: fit * lerp(a.zoom, b.zoom, move) * (wide ? 1 : 1.12),
      cx: wide ? w * 0.66 : w * 0.5,
      cy: wide ? h * 0.53 : h * (h < 700 ? 0.465 : 0.45),
      focus: [lerp(a.focus[0], b.focus[0], move) + drift, lerp(a.focus[1], b.focus[1], move) - drift, lerp(a.focus[2], b.focus[2], move)],
    };

    const risen = step(p, 0.23, 0.4);
    const high = wide ? LIFT : LIFT_SMALL;
    const lift = high * risen;
    const testing = sampleWindow(p, [0.43, 0.5, 0.715, 0.765]);
    const landed = step(p, 0.84, 0.92);

    // Tags and ties wait for the machines they belong to.
    const real = arrived(FORGE, "dark");
    const copy = Math.min(real, arrived(FORGE, "ink"));

    drawAnatomyPlant(ctx, FORGE, view, {
      finish: "dark",
      // Quieter behind the heading and behind the copy.
      strength: (id) => lerp(1, 0.5, testing) * (id === "dispatch" && wide ? lerp(0.3, 1, risen) : 1),
      seconds,
      carts: lerp(1, 0.35, testing),
      hot: (id) => (id === "induction-heater" ? landed : 0),
    });

    // Sense: every machine hands over the record it already keeps.
    RECORDS.forEach((r, n) => {
      // A phone has room for one record at a time.
      const from = -0.03 + n * 0.066;
      const show =
        real *
        (wide
          ? step(p, -0.02 + n * 0.025, 0.05 + n * 0.025) * (1 - step(p, 0.2, 0.26))
          : step(p, from, from + 0.014) * (1 - step(p, from + 0.052, from + 0.066)));
      drawTag(ctx, sensorOf(FORGE, r.id, view), r.name, { font, size, stem: wide ? 44 : 22, show, tone: "white", trace: { seed: r.seed, kind: r.name === "Stop register" ? "stops" : r.name === "Energy meter" ? "bars" : r.name === "Lab sheet" ? "dots" : "line" } });
    });

    if (risen > 0) {
      // Each machine stays tied to its own copy.
      const tied = copy * risen * (1 - testing * 0.8);
      ctx.save();
      ctx.setLineDash([3, 6]);
      ctx.lineWidth = 1.2;
      FORGE.machines.forEach((m) => {
        const from = project([m.x, m.y, 0], view);
        const to = project([m.x, m.y, lift], view);
        ctx.strokeStyle = `rgba(247,84,64,${(tied * 0.8).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      });
      ctx.restore();

      const trial = clamp((p - 0.485) / 0.205, 0, 0.9999) * TRIES.length;
      const n = Math.floor(trial);
      const f = trial - n;
      const reach = step(f, 0.12, 0.62);
      const order = FORGE.machines.map((m) => m.id);
      const start = order.indexOf("induction-heater");
      const stop = order.indexOf(TRIES[n].at);
      drawAnatomyPlant(ctx, FORGE, view, {
        finish: "ink",
        lift,
        // It parts from the plant at once, so the two are never seen through each other for long.
        alpha: smootherstep(risen * 7),
        seconds,
        carts: risen * (1 - testing),
        // Along the aisle, the change can be seen on its way.
        reach: { from: "induction-heater", to: TRIES[n].at, reach, alpha: p >= 0.485 ? testing * (n < TRIES.length - 1 ? 1 - step(f, 0.92, 1) : 1) : 0 },
        // The effect of a change runs from the heater to the machine where it shows.
        hot: (_, k) => {
          const holdsNow = testing > 0 && p >= 0.485;
          if (k === start) return Math.max(holdsNow ? testing : 0, step(p, 0.72, 0.76) * (1 - landed));
          if (!holdsNow || k < start || k > stop) return 0;
          const head = start + reach * (stop - start + 0.6);
          return testing * clamp(1 - Math.abs(head - k) / 0.9) + (k === stop ? testing * step(f, 0.5, 0.66) * 0.9 : 0);
        },
      });

      const heater = sensorOf(FORGE, "induction-heater", view, lift);
      if (p >= 0.485 && testing > 0) {
        const t = TRIES[n];
        const show = copy * testing * step(f, 0, 0.1) * (n < TRIES.length - 1 ? 1 - step(f, 0.92, 1) : 1);
        drawTag(ctx, heater, t.change, { font, size, stem: wide ? 180 : h < 700 ? 60 : 88, show, tone: "white" });
        drawTag(ctx, sensorOf(FORGE, t.at, view, lift), t.result, {
          font,
          size,
          // On a phone the press result hangs below its sensor, clear of the change above.
          stem: wide ? 40 : t.at === "forging-press" ? -30 : 22,
          show: copy * testing * step(f, 0.52, 0.64) * (n < TRIES.length - 1 ? 1 - step(f, 0.92, 1) : 1),
          tone: t.holds ? "orange" : "dark",
          mark: t.holds ? "tick" : "cross",
        });
      }

      // Verify: the approved change travels down to the machine it belongs to.
      const down = step(p, 0.8, 0.9);
      const carried = copy * step(p, 0.75, 0.79);
      if (carried > 0) {
        const seat = sensorOf(FORGE, "induction-heater", view);
        const at = { x: lerp(heater.x, seat.x, down), y: lerp(heater.y, seat.y, down) };
        drawTag(ctx, at, down < 0.98 ? "Approved by your team" : "Running, and measured", { font, size, stem: wide ? 40 : 24, show: carried, tone: "orange", mark: "tick" });
      }

      // Name the two layers while both are in view.
      const names = copy * risen * (1 - testing);
      const [x0, , , y1] = FORGE.floor;
      const label = (text: string, z: number, tone: "white" | "dark") => {
        const q = project([x0 + 700, y1 - 40, z], view);
        drawTag(ctx, { x: q.x, y: q.y }, text, { font, size, stem: -size * 3.4, show: names, tone });
      };
      label("Your plant", 0, "dark");
      label("Its model", lift, "white");
    }
  }, paused);

  return (
    <section
      ref={trackRef}
      id="world-model"
      data-nav-theme="dark"
      className="relative bg-secondary text-white"
    >
      <div className="relative h-[100svh] max-h-[1100px] min-h-[600px] overflow-hidden md:min-h-[640px]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A forge line and its model. Records rise from each machine, a copy of the plant lifts off it, three changes are tried on the copy, and the one that holds goes down to the real heater."
          className="absolute inset-0 h-full w-full font-display opacity-[var(--veil,1)]"
        />
        <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-between px-5 pb-6 pt-20 sm:px-6 md:pb-12 md:pt-28 lg:px-10">
          <RevealHeading className="max-w-[14ch] text-balance font-display text-[clamp(2.1rem,4.3vw,3.9rem)] font-medium leading-[1.01] tracking-[-0.038em]">
            Try a change on the model first.
          </RevealHeading>

          <div className="lg:max-w-[23rem]">
            <ol className="relative grid">
              {STAGES.map((stage, idx) => (
                <li
                  key={stage.id}
                  className={cn(
                    "col-start-1 row-start-1 self-end transition-[opacity,transform] ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transform-none",
                    idx === active
                      ? "translate-y-0 opacity-100 delay-150 duration-700"
                      : cn("pointer-events-none opacity-0 duration-200", idx < active ? "-translate-y-5" : "translate-y-5"),
                  )}
                >
                  <h3 className="font-display text-[1.7rem] font-medium leading-none tracking-[-0.03em] md:text-[2.5rem]">{stage.label}</h3>
                  <p className="mt-3 max-w-[40ch] text-[0.98rem] leading-6 text-white/78 md:mt-4 md:text-[1.08rem] md:leading-7">{stage.line}</p>
                </li>
              ))}
            </ol>
            <SceneTabs name="Steps" labels={NAMES} player={player} tone="dark" className="mt-6 md:gap-4" />
            <div className="mt-2 flex items-center justify-between gap-4 text-[0.86rem] text-white/72">
              <Link href="/platform" className="border-b border-white/40 pb-0.5 font-display font-medium text-white transition-colors hover:border-primary">
                Explore the platform
              </Link>
              <span className="ml-auto">Example line</span>
              <PlayButton player={player} tone="dark" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
