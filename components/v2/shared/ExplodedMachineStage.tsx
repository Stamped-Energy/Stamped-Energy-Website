"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
  title = "Every part of a machine affects the next.",
  description = "An isolated alarm only fires after drift has already started. Stamped models how internal sub-assemblies behave together across each unit, so slow faults, thermal losses and control interactions surface while a run can still be saved.",
  surface = "muted",
}: ExplodedMachineStageProps) {
  const trackRef = useRef<HTMLElement>(null);
  const svgHostRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const leaderSvgRef = useRef<SVGSVGElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const progressValueRef = useRef(mode === "interactive" ? 0.85 : 0);
  const manualOverrideRef = useRef(false);

  const [machineIndex, setMachineIndex] = useState(0);
  const [svgMarkupCache, setSvgMarkupCache] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState(mode === "interactive" ? 0.85 : 0);
  const [scrollPhase, setScrollPhase] = useState<"assembled" | "exploded" | "reassembled">("assembled");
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
      applyExplosionToSvg(svgEl, activeSpec, clamped, layerId);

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
    },
    [activeSpec, activeLayerId],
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

        const nextPhase: "assembled" | "exploded" | "reassembled" =
          p < 0.2 ? "assembled" : p < 0.72 ? "exploded" : "reassembled";
        setScrollPhase((prev) => (prev === nextPhase ? prev : nextPhase));

        if (prefersReducedMotion) {
          // Discrete state steps only (no smooth continuous layer travel).
          paintProgress(nextPhase === "exploded" ? 0.92 : 0, null);
          return;
        }

        // 0.00 -> 0.30 explode, 0.30 -> 0.66 hold open with callout, 0.66 -> 0.96 reassemble cleanly.
        let explode = 0;
        if (p < 0.3) {
          explode = smootherstep(p / 0.3);
        } else if (p < 0.66) {
          explode = 1;
        } else {
          explode = 1 - smootherstep((p - 0.66) / 0.3);
        }
        paintProgress(explode, null);
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.35,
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
  const toPctX = (x: number) => ((x + 120) / 1000) * 100;
  const toPctY = (y: number) => ((y + 110) / 740) * 100;

  if (mode === "scroll") {
    const phaseText =
      scrollPhase === "assembled"
        ? "Assembled unit"
        : scrollPhase === "exploded"
          ? "Internal sub-assemblies separated"
          : "Reassembled on one baseline";

    return (
      <section
        ref={trackRef}
        id={sectionId}
        data-nav-theme="light"
        className={cn(
          "relative min-h-[250svh] md:min-h-[320svh]",
          surface === "muted" ? "bg-[#F6F6F8]" : "bg-white",
        )}
      >
        <div className="sticky top-0 flex min-h-[100svh] flex-col justify-center overflow-hidden pb-10 pt-20 md:py-16">
          <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-end lg:gap-12">
              <h2 className="text-balance font-display text-[clamp(1.9rem,3.6vw,3.15rem)] font-medium leading-[1.05] tracking-[-0.032em] text-on-surface">
                {title}
              </h2>
              <p className="max-w-md text-[0.92rem] leading-6 text-on-surface-variant lg:justify-self-end lg:text-right md:text-[0.96rem] md:leading-7">
                {description}
              </p>
            </div>

            <div className="mt-5 h-[2px] w-full overflow-hidden rounded-full bg-black/[0.08]">
              <div
                ref={railFillRef}
                className="h-full w-full origin-left bg-primary will-change-transform"
                style={{ transform: "scaleX(0.04)" }}
              />
            </div>

            <div className="relative mt-4 overflow-hidden rounded-[24px] border border-black/[0.06] bg-[#F6F6F8] px-4 py-4 sm:px-8 sm:py-6 md:rounded-[32px] lg:px-12">
              <div className="flex items-center justify-between gap-4 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-on-surface-variant/85">
                <span>{activeSpec.title} / {activeSpec.layers.length} sub-assemblies</span>
                <span className="rounded-full bg-white px-3 py-1 text-[0.58rem] font-medium text-on-surface shadow-[0_1px_2px_rgba(11,14,17,0.05)]">
                  {phaseText}
                </span>
              </div>

              <div className="relative mx-auto mt-1 aspect-[1000/740] w-full max-w-[600px] lg:max-w-[660px]">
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
                  viewBox="-120 -110 1000 740"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  style={{ opacity: 0 }}
                  aria-hidden
                >
                  <circle cx={activeSpec.calloutAnchor.x} cy={activeSpec.calloutAnchor.y} r="6" fill="#F75440" />
                  <circle cx={activeSpec.calloutAnchor.x} cy={activeSpec.calloutAnchor.y} r="14" fill="none" stroke="#F75440" strokeWidth="1.5" opacity="0.4" />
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

                <div
                  ref={calloutRef}
                  style={{
                    left: `${Math.max(2, Math.min(72, toPctX(activeSpec.calloutBox.x) - (activeSpec.calloutBox.align === "right" ? 24 : 0)))}%`,
                    top: `${Math.max(4, Math.min(62, toPctY(activeSpec.calloutBox.y)))}%`,
                    opacity: 0,
                  }}
                  className="pointer-events-none absolute hidden w-72 rounded-2xl bg-white/94 p-4 shadow-[0_12px_32px_rgba(11,14,17,0.10)] backdrop-blur-md md:block"
                >
                  <p className="flex items-center gap-2 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    Illustrative example
                  </p>
                  <p className="mt-2 font-display text-[1rem] font-medium leading-tight text-on-surface">
                    {activeSpec.faultTitle}
                  </p>
                  <p className="mt-1.5 text-[0.78rem] leading-snug text-on-surface-variant">
                    {activeSpec.faultDetail}
                  </p>
                </div>
              </div>

              {/* Grounded mobile caption */}
              <div className="mt-3 rounded-2xl bg-white p-3.5 shadow-[0_2px_10px_rgba(11,14,17,0.05)] md:hidden">
                <p className="flex items-center gap-2 font-mono text-[0.56rem] font-semibold uppercase tracking-[0.14em] text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Illustrative example
                </p>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                  {activeSpec.faultDetail}
                </p>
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
        "relative py-24 md:py-32",
        surface === "muted" ? "bg-[#F6F6F8]" : "bg-white",
      )}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-end lg:gap-12">
          <div>
            <h2 className="text-balance font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.06] tracking-[-0.032em] text-on-surface">
              {title}
            </h2>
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
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-on-surface-variant">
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
              <span className="w-8 font-mono text-[0.62rem] tabular-nums text-on-surface-variant">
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

        <div className="relative mt-5 overflow-hidden rounded-3xl border border-black/[0.06] bg-[#F6F6F8] px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-7">
          <div className="flex items-center justify-between gap-4 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-on-surface-variant/80">
            <span>{activeSpec.plate.replaceAll("·", "/")}</span>
            <span className="hidden rounded-full bg-white px-3 py-1 text-[0.58rem] font-medium text-on-surface-variant shadow-[0_1px_2px_rgba(11,14,17,0.04)] sm:inline">
              {activeSpec.layers.length} CAD layers
            </span>
          </div>

          <div className="relative mx-auto mt-1 aspect-[1000/740] w-full max-w-[660px] xl:max-w-[720px]">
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
              viewBox="-120 -110 1000 740"
              className="pointer-events-none absolute inset-0 h-full w-full"
              style={{ opacity: 1 }}
              aria-hidden
            >
              <circle cx={activeSpec.calloutAnchor.x} cy={activeSpec.calloutAnchor.y} r="6" fill="#F75440" />
              <circle cx={activeSpec.calloutAnchor.x} cy={activeSpec.calloutAnchor.y} r="14" fill="none" stroke="#F75440" strokeWidth="1.5" opacity="0.4" />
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

            <div
              ref={calloutRef}
              style={{
                left: `${Math.max(2, Math.min(72, toPctX(activeSpec.calloutBox.x) - (activeSpec.calloutBox.align === "right" ? 24 : 0)))}%`,
                top: `${Math.max(4, Math.min(62, toPctY(activeSpec.calloutBox.y)))}%`,
                opacity: 1,
              }}
              className="pointer-events-none absolute hidden w-72 rounded-2xl bg-white/92 p-4 shadow-[0_12px_32px_rgba(11,14,17,0.10)] backdrop-blur-md md:block"
            >
              <p className="flex items-center gap-2 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {activeSpec.faultTag.replaceAll("·", "/")}
              </p>
              <p className="mt-2 font-display text-[1rem] font-medium leading-tight text-on-surface">
                {activeSpec.faultTitle}
              </p>
              <p className="mt-1.5 text-[0.78rem] leading-snug text-on-surface-variant">
                {activeSpec.faultDetail}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(11,14,17,0.05)] md:hidden">
            <p className="flex items-center gap-2 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" />
              {activeSpec.faultTag.replaceAll("·", "/")}
            </p>
            <p className="mt-1.5 font-display text-base font-medium text-on-surface">
              {activeSpec.faultTitle}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              {activeSpec.faultDetail}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-2 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant">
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
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] transition-all duration-150",
                  isHighlighted
                    ? "bg-on-surface text-white"
                    : layer.isFaultTarget
                      ? "bg-primary/10 text-primary hover:bg-primary/18"
                      : "bg-black/[0.04] text-on-surface-variant hover:bg-black/[0.08] hover:text-on-surface",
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
    </section>
  );
}
