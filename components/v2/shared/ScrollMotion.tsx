"use client";

import { useRef, type ReactNode } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type ScrollParallaxProps = {
  children: ReactNode;
  className?: string;
  yFrom?: number;
  yTo?: number;
  scaleFrom?: number;
  scaleTo?: number;
  unit?: "percent" | "px";
  start?: string;
  end?: string;
  scrub?: number;
};

export function ScrollParallax({
  children,
  className,
  yFrom = -5,
  yTo = 5,
  scaleFrom = 1.04,
  scaleTo = 1.09,
  unit = "percent",
  start = "top bottom",
  end = "bottom top",
  scrub = 0.55,
}: ScrollParallaxProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !wrapRef.current || !innerRef.current) return;
      const fromVars: gsap.TweenVars =
        unit === "percent" ? { yPercent: yFrom, scale: scaleFrom } : { y: yFrom, scale: scaleFrom };
      const toVars: gsap.TweenVars = {
        ...(unit === "percent" ? { yPercent: yTo, scale: scaleTo } : { y: yTo, scale: scaleTo }),
        ease: "none",
        scrollTrigger: {
          trigger: wrapRef.current,
          start,
          end,
          scrub,
        },
      };
      gsap.fromTo(innerRef.current, fromVars, toVars);
    },
    { scope: wrapRef, dependencies: [isReady, prefersReducedMotion, yFrom, yTo, scaleFrom, scaleTo, unit, start, end, scrub] },
  );

  return (
    <div ref={wrapRef} className={cn("overflow-hidden", className)}>
      <div ref={innerRef} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

export function ScrollRuleDraw({
  className,
  origin = "left",
}: {
  className?: string;
  origin?: "left" | "center";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !ref.current) return;
      gsap.fromTo(
        ref.current,
        { scaleX: 0.08 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 92%",
            end: "top 48%",
            scrub: 0.45,
          },
        },
      );
    },
    { scope: ref, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "h-px w-full bg-outline-variant will-change-transform",
        origin === "center" ? "origin-center" : "origin-left",
        className,
      )}
    />
  );
}

export function ScrollDriftCard({
  children,
  className,
  yFrom = 28,
  yTo = 0,
  scaleFrom = 1,
  scaleTo = 1,
  start = "top 96%",
  end = "top 74%",
}: {
  children: ReactNode;
  className?: string;
  yFrom?: number;
  yTo?: number;
  scaleFrom?: number;
  scaleTo?: number;
  start?: string;
  end?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !ref.current) return;
      gsap.fromTo(
        ref.current,
        { y: yFrom, scale: scaleFrom },
        {
          y: yTo,
          scale: scaleTo,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start,
            end,
            scrub: 0.55,
          },
        },
      );
    },
    { scope: ref, dependencies: [isReady, prefersReducedMotion, yFrom, yTo, scaleFrom, scaleTo, start, end] },
  );

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}
