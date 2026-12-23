"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    id: "sense",
    label: "Sense",
    line: "Stamped connects to the records your plant already keeps, from controller and SCADA exports to energy meters, lab sheets and paper registers, to build one live picture of the floor.",
  },
  {
    id: "model",
    label: "Model",
    line: "Those records become a world model of your plant, built on the physics of each process and calibrated on your own runs so it starts from the plant you actually run today.",
  },
  {
    id: "simulate",
    label: "Simulate",
    line: "Specialised agents work on top of that model to find where good parts, uptime or energy are lost, testing candidate changes on the model first to see how they ripple across the line.",
  },
  {
    id: "verify",
    label: "Verify",
    line: "Every recommendation comes with the plant records behind it. Your team approves each change, and the gain is measured against matched batches in your own numbers.",
  },
] as const;

/* One drawing in an 800 x 600 box: heater temperature across a hold. */
const W = 800;
const H = 600;
const LIMIT_Y = 150;
const NOW_X = 300;

const toPath = (y: (t: number) => number, x0 = 0, x1 = W, n = 64) =>
  Array.from({ length: n }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y(x / W).toFixed(1)}`;
  }).join("");

/** Heat-up then hold: the shape every run shares. */
const base = (t: number) => 300 + 235 * Math.exp(-t * 7.5) - 18 * Math.sin(t * 3.1);

const RUNS = Array.from({ length: 15 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 0.5;
  const b = Math.sin(i * 78.233);
  return toPath(
    (t) =>
      base(t) +
      a * 150 * Math.min(1, t * 3 + 0.15) +
      Math.sin(t * (9 + (i % 5) * 2.4) + i) * (9 + 11 * Math.abs(b)) +
      Math.sin(t * 47 + i * 2) * 3.5,
  );
});

const bandHalf = (t: number) => 34 + 10 * Math.sin(t * 5);
const BAND = `${toPath((t) => base(t) - bandHalf(t))}${Array.from({ length: 64 }, (_, i) => {
  const x = W - (W * i) / 63;
  return `L${x.toFixed(1)} ${(base(x / W) + bandHalf(x / W)).toFixed(1)}`;
}).join("")}Z`;
const MODEL_LINE = toPath(base);

const startY = base(NOW_X / W);
/** Candidate settings leave from "now". Negative ends run hotter and cross the limit. */
const CANDIDATES = [-265, -210, -165, 96, 142, 190].map((end) => {
  const crosses = end < -140;
  const y = (t: number) => {
    const u = clamp((t - NOW_X / W) / (1 - NOW_X / W));
    return startY + end * u ** 1.35;
  };
  let stop = W;
  if (crosses) {
    for (let x = NOW_X; x < W; x += 2) {
      if (y(x / W) <= LIMIT_Y) {
        stop = x;
        break;
      }
    }
  }
  return { end, crosses, stop, path: toPath(y, NOW_X, stop, 40) };
});

const chosenY = (t: number) => {
  const u = clamp((t - NOW_X / W) / (1 - NOW_X / W));
  return startY + 30 * Math.sin(u * 2.6);
};
const CHOSEN = toPath(chosenY, NOW_X, W, 48);
const MEASURED = Array.from({ length: 9 }, (_, i) => {
  const x = NOW_X + 48 + i * 52;
  return { x, y: chosenY(x / W) + Math.sin(i * 2.3) * 7 };
});

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;

export function V2WorldModelScroll() {
  const trackRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      const svg = svgRef.current;
      const plot = plotRef.current;
      if (!trackRef.current || !svg || !plot) return;

      const q = <T extends Element>(sel: string) => Array.from(svg.querySelectorAll<T & SVGElement>(sel));
      const runs = q("[data-run]");
      const candidates = q("[data-candidate]");
      const crosses = q("[data-cross]");
      const dots = q("[data-dot]");
      const [chosen] = q("[data-chosen]");
      const [model] = q("[data-model]");
      const [wipe] = q("[data-wipe]");
      const [now] = q("[data-now]");

      const draw = (el: SVGElement | undefined, k: number) => {
        if (el) el.style.strokeDashoffset = (1 - clamp(k)).toFixed(4);
      };

      const update = (raw: number) => {
        const p = clamp(raw);
        const idx = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length * 0.999));
        setActive((prev) => (prev === idx ? prev : idx));

        // Reduced motion shows each finished stage instead of drawing it.
        const s = prefersReducedMotion ? (idx + 1) / STAGES.length : p;
        const at = (from: number, to: number) => smootherstep((s - from) / (to - from));

        const modelled = at(0.27, 0.46);
        const simulated = at(0.5, 0.7);
        const verified = at(0.76, 0.94);

        runs.forEach((el, i) => {
          draw(el, at(-0.12 + i * 0.012, 0.1 + i * 0.011));
          el.style.opacity = (0.62 - modelled * 0.48).toFixed(3);
        });
        wipe?.setAttribute("width", (W * modelled).toFixed(1));
        draw(model, modelled);
        if (now) now.style.opacity = at(0.48, 0.53).toFixed(3);
        candidates.forEach((el, i) => {
          draw(el, at(0.5 + i * 0.012, 0.64 + i * 0.012));
          el.style.opacity = (0.8 - at(0.69, 0.77) * 0.58).toFixed(3);
        });
        crosses.forEach((el, i) => {
          el.style.opacity = (at(0.62 + i * 0.015, 0.66 + i * 0.015) * (1 - at(0.74, 0.8) * 0.5)).toFixed(3);
        });
        draw(chosen, at(0.6, 0.74));
        dots.forEach((el, i) => {
          el.style.opacity = at(0.79 + i * 0.015, 0.81 + i * 0.015).toFixed(3);
        });
        plot.style.setProperty("--modelled", modelled.toFixed(3));
        plot.style.setProperty("--simulated", simulated.toFixed(3));
        plot.style.setProperty("--verified", verified.toFixed(3));
        plot.style.setProperty("--p", p.toFixed(4));
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress),
      });

      update(st.progress);
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const strokeProps = { fill: "none", pathLength: 1, strokeDasharray: "1 1", vectorEffect: "none" as const };
  const label = "absolute whitespace-nowrap text-[0.78rem] font-medium leading-none md:text-[0.88rem]";

  return (
    <section
      ref={trackRef}
      id="world-model"
      data-nav-theme="dark"
      className="relative min-h-[300svh] scroll-mt-20 bg-secondary text-white md:min-h-[340svh]"
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[640px] flex-col overflow-hidden pb-8 pt-20 md:pb-12 md:pt-28">
        <div className="mx-auto grid w-full max-w-[1400px] flex-1 grid-rows-[auto_minmax(0,1fr)] gap-6 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:grid-rows-1 lg:gap-16 lg:px-10">
          <div className="flex flex-col lg:justify-between">
            <RevealHeading className="max-w-[16ch] text-balance font-display text-[clamp(2.2rem,4.3vw,3.9rem)] font-medium leading-[1.01] tracking-[-0.038em]">
              One world model of your plant.
            </RevealHeading>

            <div className="mt-5 lg:mt-0">
              <ol className="relative grid">
                {STAGES.map((stage, idx) => (
                  <li
                    key={stage.id}
                    className={cn(
                      "col-start-1 row-start-1 transition-[opacity,transform] ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transform-none",
                      idx === active
                        ? "translate-y-0 opacity-100 delay-150 duration-700"
                        : cn("pointer-events-none opacity-0 duration-200", idx < active ? "-translate-y-5" : "translate-y-5"),
                    )}
                  >
                    <h3 className="font-display text-[1.6rem] font-medium leading-none tracking-[-0.03em] md:text-[2.3rem]">
                      {stage.label}
                    </h3>
                    <p className="mt-3 max-w-[44ch] text-[0.92rem] leading-6 text-white/76 md:mt-5 md:text-[1.02rem] md:leading-7">
                      {stage.line}
                    </p>
                  </li>
                ))}
              </ol>
              <Link
                href="/platform"
                className="v2-cta-pill mt-8 hidden h-12 w-fit items-center bg-white px-7 font-display text-[0.9rem] font-medium text-on-surface transition-colors hover:bg-primary hover:text-white lg:inline-flex"
              >
                Explore the platform
              </Link>
            </div>
          </div>

          <div ref={plotRef} className="flex min-h-0 flex-col">
            <div className="relative min-h-0 flex-1">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
                role="img"
                aria-label="Example drawing. Past heater runs become a modelled band, candidate settings are tested against an upper limit, and measured points follow the approved setting."
              >
                <defs>
                  <clipPath id="wm-wipe">
                    <rect data-wipe x="0" y="-20" width="0" height={H + 40} />
                  </clipPath>
                </defs>
                <path d={BAND} fill="#FFFFFF" fillOpacity="0.13" clipPath="url(#wm-wipe)" />
                {RUNS.map((d, i) => (
                  <path key={i} data-run d={d} stroke="#FFFFFF" strokeWidth="1.3" {...strokeProps} strokeDashoffset="1" />
                ))}
                <path data-model d={MODEL_LINE} stroke="#FFFFFF" strokeWidth="2.6" {...strokeProps} strokeDashoffset="1" />
                <line x1="0" x2={W} y1={LIMIT_Y} y2={LIMIT_Y} stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.3" strokeDasharray="3 7" />
                <line data-now x1={NOW_X} x2={NOW_X} y1="40" y2={H} stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.3" opacity="0" />
                {CANDIDATES.map((c) => (
                  <path key={c.end} data-candidate d={c.path} stroke="#FFFFFF" strokeWidth="1.8" {...strokeProps} strokeDashoffset="1" />
                ))}
                {CANDIDATES.filter((c) => c.crosses).map((c) => (
                  <path
                    key={c.end}
                    data-cross
                    d={`M${c.stop - 7} ${LIMIT_Y - 8}l14 16m0 -16l-14 16`}
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    opacity="0"
                  />
                ))}
                <path data-chosen d={CHOSEN} stroke="#F75440" strokeWidth="5" strokeLinecap="butt" {...strokeProps} strokeDashoffset="1" />
                {MEASURED.map((m) => (
                  <ellipse key={m.x} data-dot cx={m.x} cy={m.y} rx="6" ry="6.6" fill="#FFFFFF" stroke="#0B0E11" strokeWidth="2.5" opacity="0" />
                ))}
              </svg>

              {/* Labels stay in HTML so they never stretch or shrink with the drawing */}
              <span className={cn(label, "left-0 text-white/72")} style={{ top: `calc(${pct(LIMIT_Y, H)} - 1.5rem)` }}>
                Upper limit
              </span>
              <span
                className={cn(label, "text-white")}
                style={{ left: "16%", top: pct(base(0.16) + 150, H), opacity: "calc(1 - var(--modelled, 0) * 1.6)" }}
              >
                Past runs
              </span>
              <span
                className={cn(label, "right-0 text-white")}
                style={{ top: pct(base(1) + 62, H), opacity: "calc(var(--modelled, 0) - var(--simulated, 0) * 1.5)" }}
              >
                Modelled band
              </span>
              <span
                className={cn(label, "text-white/72")}
                style={{ left: `calc(${pct(NOW_X, W)} + 0.75rem)`, bottom: "0.25rem", opacity: "var(--simulated, 0)" }}
              >
                Next lot
              </span>
              <span
                className={cn(label, "right-0 rounded-full bg-primary px-3 py-2 text-white")}
                style={{ top: `calc(${pct(chosenY(1), H)} - 3.2rem)`, opacity: "calc(var(--simulated, 0) * 3 - 2)" }}
              >
                {active === 3 ? "Approved, then measured" : "Stays inside every limit"}
              </span>
            </div>

            <div className="mt-5 md:mt-7">
              <div className="h-px w-full bg-white/[0.18]">
                <div className="h-full origin-left bg-primary" style={{ transform: "scaleX(var(--p, 0))" }} />
              </div>
              <div className="mt-3 flex justify-between gap-4 text-[0.8rem] text-white/72 md:text-[0.86rem]">
                <span>Heater H1 temperature through one hold</span>
                <span>Example data</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
