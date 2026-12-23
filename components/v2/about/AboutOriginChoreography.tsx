"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { useMotion } from "@/components/motion/MotionProvider";
import { aboutContent, plantDecisionMoves } from "@/lib/content/about";
import { clamp, measureSectionProgress } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

/** Scroll-driven Plant-Floor Origin spread with vertical datum draw & Obsidian Four-Calls conduit progression. */
export function AboutOriginChoreography() {
  const originRef = useRef<HTMLElement>(null);
  const datumRef = useRef<HTMLSpanElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const callsRef = useRef<HTMLElement>(null);
  const callsLineRef = useRef<SVGLineElement>(null);
  const [activeMove, setActiveMove] = useState(0);
  const [activePara, setActivePara] = useState(0);
  const lastMoveRef = useRef(0);
  const lastParaRef = useRef(0);
  const { prefersReducedMotion } = useMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    let rafId = 0;

    const update = () => {
      const p1 = measureSectionProgress(originRef.current, 0.85, 0.25);
      if (datumRef.current) {
        datumRef.current.style.transform = `scaleY(${clamp(p1).toFixed(4)})`;
      }
      if (photoRef.current) {
        const scale = 1.0 + p1 * 0.06;
        const ty = (0.5 - p1) * 18;
        photoRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      }
      const pCount = aboutContent.story.paragraphs.length;
      const nextPara = Math.min(pCount - 1, Math.floor(p1 * pCount));
      if (nextPara !== lastParaRef.current) {
        lastParaRef.current = nextPara;
        setActivePara(nextPara);
      }

      const p2 = measureSectionProgress(callsRef.current, 0.88, 0.22);
      if (callsLineRef.current) {
        callsLineRef.current.style.strokeDashoffset = (100 - clamp(p2) * 100).toFixed(2);
      }
      const nextMove = Math.min(plantDecisionMoves.length - 1, Math.floor(p2 * (plantDecisionMoves.length + 0.15)));
      if (nextMove !== lastMoveRef.current) {
        lastMoveRef.current = nextMove;
        setActiveMove(nextMove);
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [prefersReducedMotion]);

  return (
    <>
      {/* Origin spread with sticky parallax photo & continuously drawing datum line */}
      <section ref={originRef} data-nav-theme="light" className="scroll-mt-24 bg-white pb-24 pt-28 md:pb-32 md:pt-32">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 lg:px-10">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <RevealHeading className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              Built on the plant floor, shaped by real shifts.
            </RevealHeading>
            <div className="mt-8 overflow-hidden rounded-3xl border border-[#0B0E11]/[0.06] bg-[#F6F6F7] shadow-[0_20px_56px_-22px_rgba(11,14,17,0.16)]">
              <div ref={photoRef} className="relative aspect-[16/10] w-full will-change-transform">
                <Image
                  src="/images/stock/factory-hall.jpg"
                  alt="Industrial plant floor under steel truss roof"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          <div className="relative pl-8 sm:pl-12">
            {/* Vertical datum track */}
            <div className="pointer-events-none absolute bottom-2 left-2 top-2 w-[2px] rounded-full bg-[#0B0E11]/10" aria-hidden>
              <span
                ref={datumRef}
                style={{ transform: "scaleY(0.18)", transformOrigin: "top" }}
                className="absolute inset-0 rounded-full bg-primary"
              />
            </div>

            <div className="space-y-9">
              {aboutContent.story.paragraphs.map((p, idx) => {
                const isActive = idx <= activePara;
                return (
                  <div key={idx} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[29px] top-2.5 h-3 w-3 rounded-full border-2 transition-colors duration-300 sm:-left-[45px]",
                        isActive
                          ? "border-primary bg-primary shadow-[0_0_0_5px_rgba(247,84,64,0.16)]"
                          : "border-[#0B0E11]/20 bg-white",
                      )}
                      aria-hidden
                    />
                    <p
                      className={cn(
                        "text-[1.03rem] leading-8 transition-colors duration-300",
                        isActive ? "text-on-surface" : "text-on-surface-variant",
                      )}
                    >
                      {p}
                    </p>
                  </div>
                );
              })}

              <div className="relative pt-4">
                <span
                  className="absolute -left-[29px] top-7 h-3 w-3 rounded-full border-2 border-primary bg-white sm:-left-[45px]"
                  aria-hidden
                />
                <p className="rounded-3xl border border-[#0B0E11]/[0.07] bg-[#FBFBFA] p-6 font-display text-[1.35rem] font-medium leading-snug tracking-[-0.018em] text-on-surface sm:p-8 sm:text-[1.48rem]">
                  Being wrong in a factory carries a real cost, so every recommendation stays grounded in your own baseline and limits.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Obsidian Four-Calls Conduit Choreography */}
      <section
        ref={callsRef}
        data-nav-theme="dark"
        className="mx-2 rounded-[28px] bg-secondary py-20 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-28"
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-2xl text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.028em]">
            Four calls plant teams make on every shift
          </RevealHeading>

          {/* Scrubbed horizontal Signal Orange conduit track */}
          <div className="relative mt-12">
            <svg
              viewBox="0 0 1000 10"
              preserveAspectRatio="none"
              className="pointer-events-none hidden h-2.5 w-full lg:block"
              aria-hidden
            >
              <line x1="0" y1="5" x2="1000" y2="5" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.5" />
              <line
                ref={callsLineRef}
                x1="0"
                y1="5"
                x2="1000"
                y2="5"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset="100"
                stroke="#F75440"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {plantDecisionMoves.map((move, i) => {
                const isLit = i <= activeMove;
                return (
                  <div
                    key={move}
                    className={cn(
                      "flex min-h-[164px] flex-col justify-between rounded-2xl border p-6 transition-all duration-500",
                      isLit
                        ? "border-primary/50 bg-white/[0.08] shadow-[0_18px_40px_-20px_rgba(247,84,64,0.35)]"
                        : "border-white/[0.10] bg-white/[0.03]",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white/48">
                        0{i + 1}
                      </span>
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full transition-colors duration-300",
                          isLit ? "bg-primary shadow-[0_0_0_5px_rgba(247,84,64,0.2)]" : "bg-white/20",
                        )}
                        aria-hidden
                      />
                    </div>
                    <p
                      className={cn(
                        "font-display text-[1.35rem] font-medium leading-tight tracking-[-0.015em] transition-colors duration-300",
                        isLit ? "text-white" : "text-white/62",
                      )}
                    >
                      {move}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
