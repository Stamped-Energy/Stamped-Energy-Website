"use client";

import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { BUILD_ORDER, DARK_PLANT, drawPlant, projectPoint, STATIONS, type PlantGroup, type PlantView, type Vec3 } from "@/lib/plant/engine";

type Label = { id: string; name: string; at: Vec3; lift: number; hot: readonly PlantGroup[] };

/** Where each agent does most of its work on the line. */
const LABELS: readonly Label[] = [
  { id: "planning", name: "Planning", at: STATIONS.store, lift: 0.3, hot: ["store", "dispatch"] },
  { id: "process", name: "Process", at: STATIONS.heater, lift: 0.44, hot: ["heater"] },
  { id: "maintenance", name: "Maintenance", at: STATIONS.press, lift: 0.2, hot: ["press"] },
  { id: "quality", name: "Quality", at: STATIONS.inspect, lift: 0.36, hot: ["quench", "inspect"] },
];

/** One plant, four agents. Pointing at a name lights the machines it watches. */
export function AgentsHeroScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const active = useRef(-1);
  const heat = useRef([0, 0, 0, 0]);
  const progress = useTrack(wrapRef, undefined, { restAt: 0.4, start: "top bottom", end: "bottom top" });

  usePlantCanvas(canvasRef, (ctx, w, h, seconds) => {
    const wide = w >= 700;
    const p = progress.current;
    LABELS.forEach((_, i) => {
      heat.current[i] += ((active.current === i ? 1 : 0) - heat.current[i]) * 0.14;
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drawn = still ? 9 : seconds;
    const view: PlantView = {
      azimuth: lerp(0.62, 0.3, p) + Math.sin(seconds * 0.2) * 0.02,
      elevation: 0.46,
      scale: wide ? Math.min(w / 33, h / 13) : w / 28,
      cx: w * 0.5,
      cy: h * 0.66,
      focus: [0, 1, -0.4],
      flow: seconds * 0.4,
      parts: smootherstep(drawn - 1.6),
      build: (g) => (g === "line2" || g === "frame" ? 0 : smootherstep((drawn - 0.1 - BUILD_ORDER.indexOf(g) * 0.1) / 1.2)),
      hot: (g) => LABELS.reduce((sum, l, i) => sum + (l.hot.includes(g) ? heat.current[i] : 0), 0),
    };
    drawPlant(ctx, view, DARK_PLANT);

    LABELS.forEach((label, i) => {
      const end = projectPoint(label.at, view);
      const link = linkRefs.current[i];
      const show = smootherstep((drawn - 1.2 - i * 0.14) / 0.6);
      const y = h * (wide ? label.lift * 0.62 : 0.08 + label.lift * 0.62);
      const width = link?.offsetWidth ?? 0;
      const x = clamp(end.x, 14, w - width - 14);
      if (link) {
        link.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - link.offsetHeight).toFixed(1)}px, 0)`;
        link.style.opacity = show.toFixed(3);
      }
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
              className="absolute left-0 top-0 font-display text-[1.15rem] font-medium tracking-[-0.024em] text-white transition-colors hover:text-primary md:text-[1.7rem]"
            >
              {label.name}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
