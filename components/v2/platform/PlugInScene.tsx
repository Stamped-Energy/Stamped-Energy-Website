"use client";

import Image from "next/image";
import { useRef } from "react";

import { usePlantCanvas } from "@/components/v2/plant/usePlantCanvas";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

const SOURCES = [
  { name: "Controllers and SCADA", gives: "Temperatures, loads and speeds, second by second" },
  { name: "MES and ERP", gives: "Orders, batches, shifts and dispatch dates" },
  { name: "Energy meters", gives: "Power, gas and steam for each machine" },
  { name: "Lab and inspection sheets", gives: "Hardness, dimensions and what was scrapped" },
  { name: "Load cards and Excel", gives: "What went in, when, and with whom" },
  { name: "Paper registers", gives: "Stops, handovers and the reasons behind them" },
] as const;

/** Where the lit gateway sits inside the cabinet picture, as fractions of its size. */
const GATEWAY = { x: 0.66, y: 0.36 } as const;
const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

/** Six sources the plant already has, wired one by one into the gateway in the control cabinet. */
export function PlugInScene() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cabinetRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLParagraphElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  const wire = (p: number, i: number) => step(p, 0.04 + i * 0.115, 0.2 + i * 0.115);
  const progress = useTrack(trackRef, (p) => {
    rowRefs.current.forEach((el, i) => el?.style.setProperty("--on", step(p, 0.02 + i * 0.115, 0.1 + i * 0.115).toFixed(3)));
    if (endRef.current) endRef.current.style.opacity = step(p, 0.82, 0.92).toFixed(3);
  });

  usePlantCanvas(canvasRef, (ctx, w, _h, seconds) => {
    const stage = stageRef.current;
    const cabinet = cabinetRef.current;
    if (!stage || !cabinet) return;
    const o = stage.getBoundingClientRect();
    const c = cabinet.getBoundingClientRect();
    const p = progress.current;
    const wide = w >= 900;
    const end = { x: c.left - o.left + c.width * GATEWAY.x, y: c.top - o.top + c.height * GATEWAY.y };

    rowRefs.current.forEach((el, i) => {
      if (!el) return;
      const reach = wire(p, i);
      if (reach <= 0) return;
      const r = el.getBoundingClientRect();
      const start = wide ? { x: r.right - o.left, y: r.top - o.top + r.height / 2 } : { x: r.right - o.left - 6, y: r.top - o.top + r.height / 2 };
      const spread = (i - 2.5) * (wide ? 7 : 3);
      const goal = { x: end.x + spread * 0.5, y: end.y + spread };
      const c1 = wide ? { x: lerp(start.x, goal.x, 0.52), y: start.y } : { x: start.x + 8, y: lerp(start.y, goal.y, 0.6) };
      const c2 = wide ? { x: lerp(start.x, goal.x, 0.46), y: goal.y } : { x: goal.x, y: lerp(start.y, goal.y, 0.45) };
      const at = (t: number) => {
        const u = 1 - t;
        return {
          x: u * u * u * start.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * goal.x,
          y: u * u * u * start.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * goal.y,
        };
      };
      const path = (width: number, colour: string) => {
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        for (let n = 1; n <= 48; n += 1) {
          const q = at((n / 48) * reach);
          ctx.lineTo(q.x, q.y);
        }
        ctx.lineWidth = width;
        ctx.strokeStyle = colour;
        ctx.stroke();
      };
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // A cable: dark jacket with a light core.
      path(wide ? 5 : 3.5, "#0B0E11");
      path(wide ? 2.4 : 1.6, "#FFFFFF");
      ctx.fillStyle = "#F75440";
      const dots = reach < 1 ? [reach] : [(seconds * 0.3 + i * 0.21) % 1, (seconds * 0.3 + i * 0.21 + 0.5) % 1];
      for (const t of dots) {
        const q = at(t);
        ctx.beginPath();
        ctx.arc(q.x, q.y, wide ? 4.6 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#0B0E11";
      ctx.beginPath();
      ctx.arc(start.x, start.y, wide ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    const lit = clamp(step(p, 0.18, 0.3));
    ctx.fillStyle = "#F75440";
    ctx.beginPath();
    ctx.arc(end.x, end.y, (wide ? 9 : 6) * lit, 0, Math.PI * 2);
    ctx.fill();
  });

  return (
    <section ref={trackRef} id="plug-in" data-nav-theme="light" className="relative min-h-[280svh] scroll-mt-20 bg-[#F6F6F7] md:min-h-[320svh]">
      <div className="sticky top-0 h-[100svh] min-h-[660px] overflow-hidden pb-8 pt-24 md:pb-12 md:pt-28">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-[18ch] text-balance font-display text-[clamp(2.1rem,4.6vw,4.2rem)] font-medium leading-[1] tracking-[-0.04em] text-on-surface">
            It plugs into what you already run.
          </RevealHeading>
          <div ref={stageRef} className="relative mt-7 flex min-h-0 flex-1 flex-col lg:mt-8 lg:grid lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] lg:items-center lg:gap-24">
            <ul className="relative z-10 border-t border-black/[0.12]">
              {SOURCES.map((s, i) => (
                <li
                  key={s.name}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  style={{ ["--on" as string]: 0 }}
                  className="border-b border-black/[0.12] py-2 pr-8 opacity-[calc(0.36+var(--on)*0.64)] lg:py-[clamp(0.45rem,1.15svh,1rem)]"
                >
                  <p className="font-display text-[1.02rem] font-medium tracking-[-0.018em] text-on-surface lg:text-[1.32rem]">{s.name}</p>
                  <p className="mt-0.5 hidden text-[0.95rem] leading-6 text-on-surface-variant sm:block">{s.gives}</p>
                </li>
              ))}
            </ul>
            <div className="relative flex min-h-0 flex-1 items-center justify-center lg:h-full lg:justify-end">
              <div ref={cabinetRef} className="relative aspect-[458/320] h-auto w-[min(100%,46rem)] max-w-full">
                <Image src="/brand/v2/plant/platform/control-cabinet-large.webp" alt="An open control cabinet with one small gateway fitted beside the controller" fill sizes="(min-width: 1024px) 46rem, 100vw" className="object-contain" />
              </div>
            </div>
            <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden />
          </div>
          <p ref={endRef} style={{ opacity: 0 }} className="mt-4 max-w-[64ch] text-[1rem] leading-7 text-on-surface-variant md:text-[1.1rem]">
            Stamped lines up their clocks, units and names, and flags the gaps. Your systems stay where they are.
          </p>
        </div>
      </div>
    </section>
  );
}
