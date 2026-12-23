"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { useMotion } from "@/components/motion/MotionProvider";
import { EXPLODED_MACHINES, type ExplodedMachineSpec } from "@/lib/content/exploded-machines";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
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

function applyExplosionToSvg(
  svgRoot: SVGSVGElement | null,
  spec: ExplodedMachineSpec,
  rawProgress: number,
  activeLayerId: string | null,
  staggered: boolean,
) {
  if (!svgRoot) return;

  const byId = new Map(spec.layers.map((l) => [l.id, l]));
  const nodes = svgRoot.querySelectorAll<SVGGElement>("[data-layer]");

  nodes.forEach((node) => {
    const layerId = node.getAttribute("data-layer") ?? "";
    const layer = byId.get(layerId);

    let localP = easeOutCubic(rawProgress);
    if (staggered && layer) {
      const [start, end] = layer.order;
      localP = easeOutCubic(clamp((rawProgress - start) / Math.max(0.08, end - start)));
    }

    const dx = layer ? layer.dx * localP : 0;
    const dy = layer ? layer.dy * localP : 0;
    node.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;

    let targetOpacity = 1;
    if (layer) {
      targetOpacity = 1 + (layer.opacity - 1) * localP;
    }

    if (activeLayerId) {
      targetOpacity = layerId === activeLayerId ? 1 : Math.min(targetOpacity, 0.25);
    }
    node.style.opacity = targetOpacity.toFixed(3);

    if (layer?.isFaultTarget) {
      node.classList.add("ex-layer-sensor-fault");
    } else {
      node.classList.remove("ex-layer-sensor-fault");
    }
  });

  if (rawProgress > 0.22 || activeLayerId === "sensor") {
    svgRoot.classList.add("ex-stage-exploded");
  } else {
    svgRoot.classList.remove("ex-stage-exploded");
  }
}

export function ExplodedMachineStage({
  mode = "scroll",
  sectionId = "machine-anatomy",
  title = "Every part of a machine affects the next.",
  description = "An isolated alarm only fires after drift has already started. Stamped models how internal sub-assemblies behave together across each unit, so slow faults, thermal losses and control interactions surface while a run can still be saved.",
  surface = "light",
}: ExplodedMachineStageProps) {
  const trackRef = useRef<HTMLElement>(null);
  const svgHostRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const leaderSvgRef = useRef<SVGSVGElement>(null);
  const axisSvgRef = useRef<SVGSVGElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const progressValueRef = useRef(mode === "interactive" ? 0.85 : 0);
  const manualOverrideRef = useRef(false);

  const [machineIndex, setMachineIndex] = useState(0);
  const [svgMarkupCache, setSvgMarkupCache] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState(mode === "interactive" ? 0.85 : 0);
  const [scrollPhase, setScrollPhase] = useState<"assembled" | "separating" | "exploded" | "reassembled">("assembled");
  const [explodeReadout, setExplodeReadout] = useState(0);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [svgReadyId, setSvgReadyId] = useState<string | null>(null);

  const { isReady, prefersReducedMotion } = useMotion();
  const activeSpec = EXPLODED_MACHINES[machineIndex] ?? EXPLODED_MACHINES[0];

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
      .catch(() => undefined);

    if (mode === "interactive") {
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
    }

    return () => {
      cancelled = true;
    };
  }, [activeSpec, svgMarkupCache, mode]);

  const paintProgress = useCallback(
    (nextP: number, layerId: string | null = activeLayerId) => {
      const clamped = clamp(nextP);
      progressValueRef.current = clamped;
      const svgEl = svgHostRef.current?.querySelector("svg") ?? null;
      applyExplosionToSvg(svgEl, activeSpec, clamped, layerId, mode === "scroll");

      if (mode === "scroll" && axisSvgRef.current) {
        const lineNodes = axisSvgRef.current.querySelectorAll<SVGGElement>("[data-axis-layer]");
        lineNodes.forEach((g) => {
          const id = g.getAttribute("data-axis-layer") ?? "";
          const layer = activeSpec.layers.find((l) => l.id === id);
          if (!layer) return;
          const [start, end] = layer.order;
          const localP = easeOutCubic(clamp((clamped - start) / Math.max(0.08, end - start)));
          const vis = clamp((localP - 0.08) / 0.25);
          g.style.opacity = vis.toFixed(3);
          const x2 = layer.anchor.x + layer.dx * localP;
          const y2 = layer.anchor.y + layer.dy * localP;
          const line = g.querySelector("line");
          if (line) {
            line.setAttribute("x2", x2.toFixed(1));
            line.setAttribute("y2", y2.toFixed(1));
          }
          const tip = g.querySelector("[data-axis-tip]");
          if (tip) {
            tip.setAttribute("cx", x2.toFixed(1));
            tip.setAttribute("cy", y2.toFixed(1));
          }
        });
      }

      if (mode === "interactive") {
        if (calloutRef.current) {
          const vis = clamp((clamped - 0.36) / 0.32);
          calloutRef.current.style.opacity = vis.toFixed(3);
          calloutRef.current.style.transform = `translateY(${((1 - vis) * 10).toFixed(1)}px)`;
        }
        if (leaderSvgRef.current) {
          const vis = clamp((clamped - 0.32) / 0.34);
          leaderSvgRef.current.style.opacity = vis.toFixed(3);
          const path = leaderSvgRef.current.querySelector<SVGPathElement>("[data-leader-path]");
          if (path && typeof path.getTotalLength === "function") {
            const len = path.getTotalLength() || 220;
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${(len * (1 - vis)).toFixed(1)}`;
          }
        }
      }
    },
    [activeSpec, activeLayerId, mode],
  );

  useEffect(() => {
    const host = svgHostRef.current;
    if (!host) return;
    const markup = svgMarkupCache[activeSpec.id];
    if (!markup) return;

    host.innerHTML = markup;
    const svgEl = host.querySelector("svg");
    if (svgEl) {
      svgEl.classList.add("ex-machine-svg");
      // Tighten viewBox to actual exploded geometry so the drawing fills the stage cleanly.
      svgEl.setAttribute("viewBox", activeSpec.scrollViewBox);
      svgEl.setAttribute("preserveAspectRatio", "xMidYMid meet");
      svgEl.setAttribute("role", "img");
      svgEl.setAttribute("aria-label", `${activeSpec.title} isometric sub-assembly diagram`);
    }
    paintProgress(progressValueRef.current, activeLayerId);
  }, [activeSpec, svgMarkupCache, paintProgress, activeLayerId]);

  useEffect(() => {
    if (mode === "interactive") {
      paintProgress(progressValueRef.current, activeLayerId);
    }
  }, [activeLayerId, mode, paintProgress]);

  // Homepage pure scroll-driven explode -> hold -> reassemble sequence (desktop + mobile)
  useGSAP(
    () => {
      if (mode !== "scroll" || !trackRef.current) return;

      const applyTimeline = (rawP: number) => {
        const p = clamp(rawP);
        if (railFillRef.current) {
          railFillRef.current.style.transform = `scaleX(${Math.max(0.04, p).toFixed(4)})`;
        }

        const nextPhase: "assembled" | "separating" | "exploded" | "reassembled" =
          p < 0.08 ? "assembled" : p < 0.34 ? "separating" : p < 0.68 ? "exploded" : "reassembled";
        setScrollPhase((prev) => (prev === nextPhase ? prev : nextPhase));

        if (prefersReducedMotion) {
          const val = p >= 0.25 && p <= 0.72 ? 1 : 0;
          setExplodeReadout(Math.round(val * 100));
          paintProgress(val, null);
          return;
        }

        // 0.00 -> 0.06 assembled, 0.06 -> 0.34 staggered explode, 0.34 -> 0.68 generous hold, 0.68 -> 0.96 reassemble.
        let explode = 0;
        if (p < 0.06) {
          explode = 0;
        } else if (p < 0.34) {
          explode = smootherstep((p - 0.06) / 0.28);
        } else if (p < 0.68) {
          explode = 1;
        } else {
          explode = 1 - smootherstep((p - 0.68) / 0.28);
        }

        setExplodeReadout((prev) => {
          const next = Math.round(explode * 100);
          return Math.abs(next - prev) >= 1 ? next : prev;
        });
        paintProgress(explode, null);
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.2,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyTimeline(self.progress),
      });

      applyTimeline(st.progress);

      return () => st.kill();
    },
    { scope: trackRef, dependencies: [mode, isReady, prefersReducedMotion, paintProgress] },
  );

  const tweenTo = useCallback(
    (target: number) => {
      manualOverrideRef.current = true;
      const obj = { v: progressValueRef.current };
      gsap.killTweensOf(obj);
      gsap.to(obj, {
        v: target,
        duration: 0.75,
        ease: "expo.out",
        onUpdate: () => paintProgress(obj.v),
        onComplete: () => setProgress(target),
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
    const keepOpen = progressValueRef.current > 0.45 ? 1 : 0.9;
    progressValueRef.current = keepOpen;
    setProgress(keepOpen);
  };

  const pct = Math.round(progress * 100);
  const isExploded = progress > 0.5;

  if (mode === "scroll") {
    const phaseText =
      scrollPhase === "assembled"
        ? "Assembled unit"
        : scrollPhase === "separating"
          ? "Separating sub-assemblies"
          : scrollPhase === "exploded"
            ? "All sub-assemblies separated"
            : "Reassembling onto one baseline";

    return (
      <section
        ref={trackRef}
        id={sectionId}
        data-nav-theme="light"
        className={cn(
          "relative min-h-[225svh] md:min-h-[255svh] scroll-mt-20",
          surface === "muted" ? "bg-[#F6F6F8]" : "bg-white",
        )}
      >
        <div className="sticky top-0 flex min-h-[100svh] flex-col justify-center overflow-hidden pb-6 pt-20 md:pb-8 md:pt-28">
          <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end lg:gap-12">
              <RevealHeading className="text-balance font-display text-[clamp(1.85rem,3.4vw,3rem)] font-medium leading-[1.05] tracking-[-0.032em] text-on-surface">
                {title}
              </RevealHeading>
              <p className="max-w-md text-[0.9rem] leading-6 text-on-surface-variant lg:justify-self-start lg:text-left md:text-[0.95rem] md:leading-6">
                {description}
              </p>
            </div>

            <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-black/[0.08]">
              <div
                ref={railFillRef}
                className="h-full w-full origin-left bg-primary will-change-transform"
                style={{ transform: "scaleX(0.04)" }}
              />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-center lg:gap-7">
              {/* Dominant pure-white technical drawing plate, optically centered */}
              <div className="relative flex flex-col overflow-hidden rounded-[24px] border border-black/[0.08] bg-white px-4 py-3.5 sm:px-7 sm:py-5 md:rounded-[32px]">
                <div className="flex items-center justify-between gap-3 text-[0.8rem] text-on-surface-variant">
                  <span className="shrink-0 whitespace-nowrap font-display font-medium text-on-surface">
                    {activeSpec.title}
                  </span>
                  <span className="truncate font-display text-[0.8rem] text-on-surface-variant">
                    <span className="hidden sm:inline">{phaseText}</span>
                    <span className="sm:hidden">
                      {scrollPhase === "assembled"
                        ? "Assembled"
                        : scrollPhase === "separating"
                          ? "Separating"
                          : scrollPhase === "exploded"
                            ? "Separated"
                            : "Reassembling"}
                    </span>
                  </span>
                </div>

                <div className="flex w-full flex-1 items-center justify-center py-2">
                  <div
                    className={cn(
                      "relative w-full max-w-[680px] lg:h-[60svh] lg:max-h-[560px] lg:w-auto lg:max-w-[88%]",
                      activeSpec.scrollAspectClass,
                    )}
                  >
                    {svgReadyId !== activeSpec.id ? (
                      <img
                        src={activeSpec.fallbackImg}
                        alt={`${activeSpec.title} isometric diagram`}
                        className="h-full w-full object-contain"
                      />
                    ) : null}

                    <div
                      ref={svgHostRef}
                      className={cn(
                        "ex-scroll-svg h-full w-full [&>svg]:h-full [&>svg]:w-full",
                        svgReadyId === activeSpec.id ? "opacity-100" : "pointer-events-none absolute inset-0 opacity-0",
                      )}
                    />

                    {/* Thin dashed CAD assembly datum lines connecting each separated part back to its origin socket */}
                    <svg
                      ref={axisSvgRef}
                      viewBox={activeSpec.scrollViewBox}
                      preserveAspectRatio="xMidYMid meet"
                      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                      aria-hidden
                    >
                      {activeSpec.layers.map((layer) => {
                        const stroke = layer.isFaultTarget ? "#F75440" : "#6f737a";
                        return (
                          <g key={layer.id} data-axis-layer={layer.id} style={{ opacity: 0 }}>
                            <line
                              x1={layer.anchor.x}
                              y1={layer.anchor.y}
                              x2={layer.anchor.x}
                              y2={layer.anchor.y}
                              stroke={stroke}
                              strokeWidth={layer.isFaultTarget ? "1.6" : "1.1"}
                              strokeDasharray={layer.isFaultTarget ? "5 4" : "3 4"}
                              strokeLinecap="round"
                            />
                            <circle cx={layer.anchor.x} cy={layer.anchor.y} r="3" fill={stroke} opacity="0.7" />
                            <circle
                              data-axis-tip
                              cx={layer.anchor.x}
                              cy={layer.anchor.y}
                              r={layer.isFaultTarget ? "4.5" : "3.2"}
                              fill="#FFFFFF"
                              stroke={stroke}
                              strokeWidth={layer.isFaultTarget ? "1.8" : "1.3"}
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </div>

              {/* Dedicated non-overlapping side rail (desktop) / below-stage card (mobile) */}
              <div className="flex flex-col gap-5 rounded-[24px] border border-black/[0.08] bg-[#F6F6F8] p-5 md:p-6">
                <div>
                  <p className="font-display text-[0.78rem] font-medium text-on-surface-variant">
                    Example unit
                  </p>
                  <p className="mt-1.5 font-display text-[1.22rem] font-medium leading-tight tracking-[-0.02em] text-on-surface">
                    {activeSpec.faultTitle}
                  </p>
                  <p className="mt-2 text-[0.88rem] leading-6 text-on-surface-variant">
                    {activeSpec.faultDetail}
                  </p>
                </div>

                <div className="hidden border-t border-black/[0.08] pt-4 lg:block">
                  <p className="font-display text-[0.78rem] font-medium text-on-surface-variant">
                    Sub-assemblies
                  </p>
                  <ul className="mt-3 space-y-2">
                    {activeSpec.layers.map((layer) => {
                      const [s0] = layer.order;
                      const sepPct = explodeReadout / 100;
                      const active = sepPct >= s0 + 0.04 && sepPct > 0.04;
                      const isTarget = Boolean(layer.isFaultTarget);
                      return (
                        <li
                          key={layer.id}
                          className={cn(
                            "flex items-center gap-2.5 text-[0.86rem] transition-all duration-200",
                            isTarget
                              ? "font-medium text-primary"
                              : active
                                ? "font-medium text-on-surface"
                                : "font-normal text-on-surface-variant/65",
                          )}
                        >
                          <span
                            className={cn(
                              "h-2 w-2 shrink-0 rounded-full transition-colors duration-200",
                              isTarget
                                ? "bg-primary"
                                : active
                                  ? "bg-on-surface"
                                  : "bg-black/20",
                            )}
                            aria-hidden
                          />
                          <span>{layer.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Interactive inspector mode (used on /platform#inspector)
  return (
    <section
      ref={trackRef}
      id={sectionId}
      data-nav-theme="light"
      className={cn(
        "relative py-24 md:py-32 scroll-mt-20",
        surface === "muted" ? "bg-[#F6F6F8]" : "bg-white",
      )}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-end lg:gap-12">
          <div>
            <RevealHeading className="text-balance font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.06] tracking-[-0.032em] text-on-surface">
              {title}
            </RevealHeading>
          </div>
          <div className="lg:justify-self-end lg:text-right">
            <p className="max-w-md text-[0.98rem] leading-7 text-on-surface-variant lg:ml-auto">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-full bg-black/[0.045] p-1"
            role="tablist"
            aria-label="Machine sub-assemblies"
          >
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
                    "rounded-full px-4 py-2 font-display text-[0.84rem] font-medium transition-all duration-200",
                    selected
                      ? "bg-white text-on-surface shadow-[0_1px_3px_rgba(11,14,17,0.08)]"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {m.title}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 rounded-full bg-black/[0.04] px-4 py-2">
              <span className="font-display text-[0.78rem] font-medium text-on-surface-variant">
                Explode
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={pct}
                aria-label="Sub-assembly explosion progress"
                onChange={(e) => handleScrub(Number(e.target.value) / 100)}
                className="v2-scrubber w-24 sm:w-28"
              />
              <span className="w-9 font-mono text-[0.75rem] tabular-nums text-on-surface-variant">
                {pct}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => tweenTo(isExploded ? 0 : 1)}
              className="v2-cta-pill inline-flex h-10 items-center bg-on-surface px-5 font-display text-[0.84rem] font-medium text-white transition-colors hover:bg-primary"
            >
              {isExploded ? "Assemble" : "Explode view"}
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
          <div className="relative overflow-hidden rounded-3xl border border-black/[0.08] bg-white px-5 py-6 sm:px-8 sm:py-8">
            <div className="flex items-center justify-between gap-4 text-[0.78rem] text-on-surface-variant">
              <span className="font-display font-medium text-on-surface">{activeSpec.plate}</span>
              <span className="hidden rounded-full bg-[#F6F6F8] px-3 py-1 font-mono text-[0.75rem] text-on-surface-variant sm:inline">
                {activeSpec.layers.length} layers
              </span>
            </div>

            <div className={cn("relative mx-auto mt-2 w-full max-w-[800px]", activeSpec.scrollAspectClass)}>
              {svgReadyId !== activeSpec.id ? (
                <img
                  src={activeSpec.fallbackImg}
                  alt={`${activeSpec.title} isometric diagram`}
                  className="h-full w-full object-contain"
                />
              ) : null}

              <div
                ref={svgHostRef}
                className={cn(
                  "h-full w-full transition-opacity duration-300 [&>svg]:h-full [&>svg]:w-full",
                  svgReadyId === activeSpec.id ? "opacity-100" : "pointer-events-none absolute inset-0 opacity-0",
                )}
              />

              <svg
                ref={leaderSvgRef}
                viewBox={activeSpec.scrollViewBox}
                className="pointer-events-none absolute inset-0 h-full w-full"
                style={{ opacity: 0 }}
                aria-hidden
              >
                <circle cx={activeSpec.calloutAnchor.x} cy={activeSpec.calloutAnchor.y} r="6" fill="#F75440" />
                <circle cx={activeSpec.calloutAnchor.x} cy={activeSpec.calloutAnchor.y} r="14" fill="none" stroke="#F75440" strokeWidth="1.5" opacity="0.4" />
              </svg>
            </div>
          </div>

          <div
            ref={calloutRef}
            className="rounded-3xl border border-black/[0.08] bg-[#F6F6F8] p-6"
            style={{ opacity: 1 }}
          >
            <p className="flex items-center gap-2 font-display text-[0.78rem] font-medium text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
              Example unit
            </p>
            <p className="mt-2 font-display text-[1.15rem] font-medium leading-tight text-on-surface">
              {activeSpec.faultTitle}
            </p>
            <p className="mt-2 text-[0.86rem] leading-6 text-on-surface-variant">
              {activeSpec.faultDetail}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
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
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-[0.78rem] transition-colors duration-150",
                      isHighlighted
                        ? "bg-on-surface text-white"
                        : layer.isFaultTarget
                          ? "bg-primary/12 text-primary hover:bg-primary/20"
                          : "bg-white text-on-surface-variant hover:text-on-surface",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isHighlighted
                          ? "bg-white"
                          : layer.isFaultTarget
                            ? "bg-primary"
                            : "bg-on-surface-variant/45",
                      )}
                    />
                    {layer.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
