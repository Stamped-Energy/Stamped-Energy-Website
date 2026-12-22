"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { EXPLODED_MACHINES, type ExplodedMachineSpec } from "@/lib/content/exploded-machines";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type ExplodedMachineStageProps = {
  mode?: "scroll" | "interactive";
  sectionId?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  surface?: "light" | "muted";
};

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/** Smoothly applies 30° isometric offsets directly to SVG semantic <g data-layer="..."> nodes */
function applyExplosionToSvg(
  svgRoot: SVGSVGElement | null,
  spec: ExplodedMachineSpec,
  rawProgress: number,
  activeLayerId: string | null,
) {
  if (!svgRoot) return;
  const p = easeOutCubic(rawProgress);

  const byId = new Map(spec.layers.map((l) => [l.id, l]));
  const nodes = svgRoot.querySelectorAll<SVGGElement>("[data-layer]");

  nodes.forEach((node) => {
    const layerId = node.getAttribute("data-layer") ?? "";
    const layer = byId.get(layerId);

    const dx = layer ? layer.dx * p : 0;
    const dy = layer ? layer.dy * p : 0;
    node.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;

    let targetOpacity = 1;
    if (layer) {
      targetOpacity = 1 + (layer.opacity - 1) * p;
    }

    if (activeLayerId) {
      targetOpacity = layerId === activeLayerId ? 1 : Math.min(targetOpacity, 0.22);
    }
    node.style.opacity = targetOpacity.toFixed(3);

    if (layer?.isFaultTarget) {
      node.classList.add("ex-layer-sensor-fault");
    } else {
      node.classList.remove("ex-layer-sensor-fault");
    }
  });

  if (p > 0.35 || activeLayerId === "sensor") {
    svgRoot.classList.add("ex-stage-exploded");
  } else {
    svgRoot.classList.remove("ex-stage-exploded");
  }
}

export function ExplodedMachineStage({
  mode = "scroll",
  sectionId = "machine-anatomy",
  eyebrow = "04 / INSIDE THE MACHINE",
  title = "Every machine opens into the signals that matter.",
  description = "Scroll to separate the real sub-assemblies. Stamped reads each layer together so a fault inside the machine surfaces before it becomes scrap or downtime.",
  surface = "muted",
}: ExplodedMachineStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const svgHostRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const leaderSvgRef = useRef<SVGSVGElement>(null);
  const progressValueRef = useRef(mode === "interactive" ? 0.85 : 0);
  const manualOverrideRef = useRef(false);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [machineIndex, setMachineIndex] = useState(0);
  const [svgMarkupCache, setSvgMarkupCache] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState(mode === "interactive" ? 0.85 : 0);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [svgReadyId, setSvgReadyId] = useState<string | null>(null);

  const { isReady, prefersReducedMotion } = useMotion();
  const activeSpec = EXPLODED_MACHINES[machineIndex] ?? EXPLODED_MACHINES[0];

  // Fetch all 3 exploded-ready SVGs cleanly (cached in state, lightweight inline parse)
  useEffect(() => {
    let cancelled = false;
    const spec = activeSpec;
    if (svgMarkupCache[spec.id]) {
      setSvgReadyId(spec.id);
      return;
    }

    fetch(spec.svgPath)
      .then((res) => (res.ok ? res.text() : ""))
      .then((markup) => {
        if (cancelled || !markup) return;
        setSvgMarkupCache((prev) => ({ ...prev, [spec.id]: markup }));
        setSvgReadyId(spec.id);
      })
      .catch(() => {
        // Fallback <img> stays visible on network error
      });

    // Prefetch siblings silently for instant switching
    EXPLODED_MACHINES.forEach((m) => {
      if (m.id !== spec.id && !svgMarkupCache[m.id]) {
        fetch(m.svgPath)
          .then((r) => (r.ok ? r.text() : ""))
          .then((txt) => {
            if (!cancelled && txt) {
              setSvgMarkupCache((prev) => (prev[m.id] ? prev : { ...prev, [m.id]: txt }));
            }
          })
          .catch(() => undefined);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeSpec, svgMarkupCache]);

  const paintProgress = useCallback(
    (nextP: number, layerId: string | null = activeLayerId) => {
      const clamped = Math.max(0, Math.min(1, nextP));
      progressValueRef.current = clamped;
      const svgEl = svgHostRef.current?.querySelector("svg") ?? null;
      applyExplosionToSvg(svgEl, activeSpec, clamped, layerId);

      // Update callout badge visibility smoothly
      if (calloutRef.current) {
        const vis = Math.max(0, Math.min(1, (clamped - 0.36) / 0.32));
        calloutRef.current.style.opacity = vis.toFixed(3);
        calloutRef.current.style.transform = `translateY(${((1 - vis) * 10).toFixed(1)}px)`;
      }
      if (leaderSvgRef.current) {
        const vis = Math.max(0, Math.min(1, (clamped - 0.32) / 0.35));
        leaderSvgRef.current.style.opacity = vis.toFixed(3);
        const path = leaderSvgRef.current.querySelector<SVGPathElement>("[data-leader-path]");
        if (path) {
          const len = path.getTotalLength ? path.getTotalLength() : 220;
          path.style.strokeDasharray = `${len}`;
          path.style.strokeDashoffset = `${(len * (1 - vis)).toFixed(1)}`;
        }
      }
    },
    [activeSpec, activeLayerId],
  );

  // Inject SVG markup cleanly once ready and apply current explosion state
  useEffect(() => {
    const host = svgHostRef.current;
    if (!host) return;
    const markup = svgMarkupCache[activeSpec.id];
    if (!markup) return;

    host.innerHTML = markup;
    const svgEl = host.querySelector("svg");
    if (svgEl) {
      svgEl.classList.add("ex-machine-svg");
      svgEl.setAttribute("role", "img");
      svgEl.setAttribute("aria-label", `${activeSpec.title} isometric sub-assembly diagram`);
    }
    paintProgress(progressValueRef.current, activeLayerId);
  }, [activeSpec, svgMarkupCache, paintProgress, activeLayerId]);

  // Repaint on hover/isolation change
  useEffect(() => {
    paintProgress(progressValueRef.current, activeLayerId);
  }, [activeLayerId, paintProgress]);

  // Desktop ScrollTrigger pinned explosion sequence (Homepage mode="scroll")
  useGSAP(
    () => {
      if (
        mode !== "scroll" ||
        !isReady ||
        prefersReducedMotion ||
        !sectionRef.current
      ) {
        if (prefersReducedMotion) {
          paintProgress(0.9, null);
          setProgress(0.9);
        }
        return;
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "+=115%",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (manualOverrideRef.current) return;
            // Ease smoothly from 0 -> 1 across 10%..85% of the pinned span so users linger on both states
            const mapped = Math.max(0, Math.min(1, (self.progress - 0.08) / 0.74));
            paintProgress(mapped);
            // Only update React readout when crossing 5% steps to keep 60fps clean
            if (Math.abs(mapped - progressValueRef.current) < 0.001) {
              setProgress((prev) => (Math.abs(prev - mapped) > 0.04 ? mapped : prev));
            }
          },
        });
        scrollTriggerRef.current = st;
        return () => {
          st.kill();
          scrollTriggerRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [mode, isReady, prefersReducedMotion] },
  );

  // Smooth tween helper for button toggle
  const tweenTo = useCallback(
    (target: number) => {
      manualOverrideRef.current = true;
      const obj = { v: progressValueRef.current };
      gsap.killTweensOf(obj);
      gsap.to(obj, {
        v: target,
        duration: 0.85,
        ease: "expo.out",
        onUpdate: () => {
          paintProgress(obj.v);
        },
        onComplete: () => {
          setProgress(target);
        },
      });
    },
    [paintProgress],
  );

  const handleScrub = (val: number) => {
    manualOverrideRef.current = true;
    setProgress(val);
    paintProgress(val);
  };

  const handleSelectMachine = (idx: number) => {
    setActiveLayerId(null);
    setMachineIndex(idx);
    const keepOpen = progressValueRef.current > 0.45 ? 1 : mode === "interactive" ? 0.9 : 0.85;
    manualOverrideRef.current = true;
    setProgress(keepOpen);
    requestAnimationFrame(() => {
      paintProgress(keepOpen, null);
    });
  };

  const isExploded = progress > 0.5;
  const pct = Math.round(progress * 100);

  // Convert SVG viewBox coords (-120..880 x -110..630) to percentage positions for crisp HTML overlay callout
  const toPctX = (x: number) => ((x + 120) / 1000) * 100;
  const toPctY = (y: number) => ((y + 110) / 740) * 100;

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      data-nav-theme="light"
      className={cn(
        "relative w-full border-b border-outline-variant text-on-surface",
        surface === "muted" ? "bg-surface-low" : "bg-white",
      )}
    >
      <div className="mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-center px-5 py-16 sm:px-6 lg:min-h-[100svh] lg:px-10 lg:pt-24 lg:pb-8">
        {/* Top architectural header row */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
          <div>
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              {eyebrow}
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-[clamp(2rem,4vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.028em] text-on-surface">
              {title}
            </h2>
          </div>

          <div className="lg:justify-self-end lg:text-right">
            <p className="max-w-md text-[0.95rem] leading-7 text-on-surface-variant lg:ml-auto">
              {description}
            </p>
          </div>
        </div>

        {/* Clean hairline machine tabs + interactive explode toggle */}
        <div className="mt-10 flex flex-col gap-4 border-y border-outline-variant py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-6" role="tablist" aria-label="Machine sub-assemblies">
            {EXPLODED_MACHINES.map((m, idx) => {
              const selected = idx === machineIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectMachine(idx)}
                  className={cn(
                    "relative pb-1 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.16em] transition-colors",
                    selected
                      ? "text-on-surface"
                      : "text-on-surface-variant/75 hover:text-on-surface",
                  )}
                >
                  <span className="mr-2 text-primary">0{idx + 1}</span>
                  {m.title}
                  {selected ? (
                    <span className="absolute inset-x-0 -bottom-[17px] hidden h-[2px] bg-primary md:block" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-on-surface-variant">
                Explode
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={pct}
                aria-label="Sub-assembly explosion progress"
                onChange={(e) => handleScrub(Number(e.target.value) / 100)}
                className="v2-scrubber w-24 sm:w-32"
              />
              <span className="w-8 font-mono text-[0.62rem] tabular-nums text-on-surface-variant">
                {pct}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => tweenTo(isExploded ? 0 : 1)}
              className="v2-cta-rect inline-flex h-8 items-center border border-on-surface bg-on-surface px-3.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:border-primary hover:bg-primary"
            >
              {isExploded ? "Assemble" : "Explode view"}
            </button>
          </div>
        </div>

        {/* Monumental isometric stage */}
        <div className="relative mt-6 bg-white v2-plate-bracket">
          <div className="v2-plate-bracket-inner relative px-4 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-6">
            <div className="flex items-center justify-between gap-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-on-surface-variant">
              <span>{activeSpec.plate}</span>
              <span className="hidden sm:inline">{activeSpec.layers.length} real CAD layers</span>
            </div>

            <div className="relative mx-auto mt-1 w-full max-w-[680px] xl:max-w-[740px] aspect-[1000/740]">
              {/* SSR fallback shown cleanly until inline SVG hydrates */}
              {svgReadyId !== activeSpec.id ? (
                <img
                  src={activeSpec.fallbackImg}
                  alt={`${activeSpec.title} isometric diagram`}
                  className="h-full w-full object-contain"
                />
              ) : null}

              {/* Live inline SVG container whose semantic <g data-layer> children translate independently */}
              <div
                ref={svgHostRef}
                className={cn(
                  "h-full w-full transition-opacity duration-300 [&>svg]:h-full [&>svg]:w-full",
                  svgReadyId === activeSpec.id ? "opacity-100" : "opacity-0 pointer-events-none absolute inset-0",
                )}
              />

              {/* Animated SVG engineering leader line pointing straight to exploded fault sensor */}
              <svg
                ref={leaderSvgRef}
                viewBox="-120 -110 1000 740"
                className="pointer-events-none absolute inset-0 h-full w-full"
                style={{ opacity: mode === "interactive" ? 1 : 0 }}
                aria-hidden
              >
                <circle
                  cx={activeSpec.calloutAnchor.x}
                  cy={activeSpec.calloutAnchor.y}
                  r="6"
                  fill="#F75440"
                />
                <circle
                  cx={activeSpec.calloutAnchor.x}
                  cy={activeSpec.calloutAnchor.y}
                  r="14"
                  fill="none"
                  stroke="#F75440"
                  strokeWidth="1.5"
                  opacity="0.45"
                />
                <path
                  data-leader-path
                  d={
                    activeSpec.calloutBox.align === "left"
                      ? `M ${activeSpec.calloutAnchor.x} ${activeSpec.calloutAnchor.y} L ${activeSpec.calloutAnchor.x + 44} ${activeSpec.calloutBox.y + 22} L ${activeSpec.calloutBox.x} ${activeSpec.calloutBox.y + 22}`
                      : `M ${activeSpec.calloutAnchor.x} ${activeSpec.calloutAnchor.y} L ${activeSpec.calloutAnchor.x - 44} ${activeSpec.calloutBox.y + 22} L ${activeSpec.calloutBox.x + 120} ${activeSpec.calloutBox.y + 22}`
                  }
                  fill="none"
                  stroke="#F75440"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Crisp floating HTML callout card pinned to exploded fault vector */}
              <div
                ref={calloutRef}
                style={{
                  left: `${Math.max(2, Math.min(72, toPctX(activeSpec.calloutBox.x) - (activeSpec.calloutBox.align === "right" ? 24 : 0)))}%`,
                  top: `${Math.max(4, Math.min(62, toPctY(activeSpec.calloutBox.y)))}%`,
                  opacity: mode === "interactive" ? 1 : 0,
                }}
                className="pointer-events-none absolute hidden w-56 border border-primary/40 bg-white/95 p-3 backdrop-blur-sm md:block"
              >
                <p className="flex items-center gap-1.5 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-primary">
                  <span className="h-1.5 w-1.5 bg-primary" />
                  {activeSpec.faultTag}
                </p>
                <p className="mt-1.5 font-display text-[0.95rem] font-medium leading-tight text-on-surface">
                  {activeSpec.faultTitle}
                </p>
                <p className="mt-1 text-[0.74rem] leading-snug text-on-surface-variant">
                  {activeSpec.faultDetail}
                </p>
              </div>
            </div>

            {/* Mobile fault caption (always readable without overlay crowding) */}
            <div className="mt-4 border-l-2 border-primary pl-3.5 md:hidden">
              <p className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-primary">
                {activeSpec.faultTag}
              </p>
              <p className="mt-1 font-display text-base font-medium text-on-surface">
                {activeSpec.faultTitle}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
                {activeSpec.faultDetail}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom hairline sub-assembly inspector strip (hover or click any layer to isolate it!) */}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-outline-variant pt-4">
          <span className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-on-surface-variant">
            Layers
          </span>
          {activeSpec.layers.map((layer) => {
            const isHighlighted = activeLayerId === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onMouseEnter={() => setActiveLayerId(layer.id)}
                onMouseLeave={() => setActiveLayerId(null)}
                onClick={() => {
                  if (progressValueRef.current < 0.5) tweenTo(1);
                  setActiveLayerId((cur) => (cur === layer.id ? null : layer.id));
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] transition-colors",
                  isHighlighted
                    ? "text-on-surface"
                    : layer.isFaultTarget
                      ? "text-primary hover:text-primary"
                      : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5",
                    layer.isFaultTarget
                      ? "bg-primary"
                      : isHighlighted
                        ? "bg-on-surface"
                        : "bg-outline-variant",
                  )}
                />
                {layer.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
