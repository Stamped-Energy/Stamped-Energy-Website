"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { useOpeningClock, usePlantSprites } from "@/components/v2/plant/usePlantSprites";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { arrived, centreOf, drawAnatomyPlant, fitScale, sensorOf, WORKSHOP, type AnatomyView, type Finish, type MachineId } from "@/lib/plant/anatomy";

const FINISHES: readonly Finish[] = ["dark", "hot"];
const MACHINES = WORKSHOP.machines.map((m) => m.id);

/** The machine each agent is shown with further down the page. */
const LABELS: readonly { id: string; name: string; at: MachineId; lift: number; end?: boolean }[] = [
  { id: "planning", name: "Planning", at: "conveyor", lift: 0.06 },
  { id: "process", name: "Process", at: "injection-moulding", lift: 0.15 },
  { id: "quality", name: "Quality", at: "cnc-lathe", lift: 0.1 },
  { id: "maintenance", name: "Maintenance", at: "air-compressor", lift: 0.05, end: true },
];

/** One plant, four agents. Pointing at a name lights the machines it watches. */
export function AgentsHeroScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const active = useRef(-1);
  const heat = useRef([0, 0, 0, 0]);
  usePlantSprites(wrapRef, WORKSHOP, FINISHES);
  const clock = useOpeningClock(WORKSHOP.folder, MACHINES, true);
  const progress = useTrack(wrapRef, undefined, { restAt: 0.4, start: "top bottom", end: "bottom top" });

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const wide = w >= 700;
    const p = progress.current;
    LABELS.forEach((_, i) => {
      heat.current[i] += ((active.current === i ? 1 : 0) - heat.current[i]) * 0.14;
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drawn = still ? 9 : clock(seconds);
    const [fx, fy] = centreOf(WORKSHOP);
    const view: AnatomyView = {
      scale: fitScale(WORKSHOP, w * (wide ? 0.94 : 1.35), h * (wide ? 1.02 : 0.8)) * lerp(1.06, 1, p),
      cx: w * 0.5,
      cy: h * 0.62,
      focus: [fx, fy, 0],
    };
    drawAnatomyPlant(ctx, WORKSHOP, view, {
      finish: "dark",
      seconds,
      carts: smootherstep(drawn - 3.2),
      floor: smootherstep(still ? 1 : seconds / 0.9),
      build: (_, i) => (drawn - 0.2 - i * 0.28) / 2.5,
      apart: 0.4,
      hot: (id) => LABELS.reduce((sum, l, i) => sum + (l.at === id ? heat.current[i] : 0), 0),
    });

    LABELS.forEach((label, i) => {
      const end = sensorOf(WORKSHOP, label.at, view);
      const link = linkRefs.current[i];
      const show = smootherstep((drawn - 2.5 - i * 0.16) / 0.7);
      const y = Math.max(h * 0.09, end.y - (wide ? h * (0.1 + label.lift * 0.3) : 34 + i * 16));
      const width = link?.offsetWidth ?? 0;
      const x = clamp(label.end ? end.x - width : end.x, 14, w - width - 14);
      if (link) {
        link.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - link.offsetHeight).toFixed(1)}px, 0)`;
        link.style.opacity = show.toFixed(3);
      }
      // The names are links, so they show even while the machines are on their way. The pointers wait.
      ctx.globalAlpha = arrived(WORKSHOP, "dark");
      ctx.strokeStyle = heat.current[i] > 0.4 ? "#F75440" : "rgba(255,255,255,0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(end.x, y + 6);
      ctx.lineTo(end.x, lerp(y + 6, end.y - 6, show));
      ctx.stroke();
      ctx.fillStyle = "#F75440";
      ctx.beginPath();
      ctx.arc(end.x, end.y - 6, 3.4 * show, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  });

  return (
    <div className="px-2 sm:px-3 md:px-4">
      <div ref={wrapRef} data-nav-theme="dark" className="relative h-[64svh] min-h-[400px] overflow-hidden rounded-[28px] bg-secondary md:h-[82svh]">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
        <nav aria-label="Agents on this page">
          {LABELS.map((label, i) => (
            <a
              key={label.id}
              href={`#${label.id}`}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              onPointerEnter={() => {
                active.current = i;
              }}
              onPointerLeave={() => {
                active.current = -1;
              }}
              onFocus={() => {
                active.current = i;
              }}
              onBlur={() => {
                active.current = -1;
              }}
              style={{ opacity: 0 }}
              className="absolute left-0 top-0 after:absolute after:-inset-x-1 after:-inset-y-[7px] rounded-md bg-secondary/85 px-2 font-display text-[1.15rem] font-medium tracking-[-0.024em] text-white transition-colors hover:text-primary md:text-[1.7rem]"
            >
              {label.name}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
