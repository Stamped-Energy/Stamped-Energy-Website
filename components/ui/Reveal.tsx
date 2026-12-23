"use client";

import { useRef, type ReactNode } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { revealDuration, scrollTriggerDefaults, type RevealDirection } from "@/lib/motion/config";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  className?: string;
  from?: RevealDirection;
  delay?: number;
};

/**
 * Editorial reveal: animates subtle spatial displacement only (never traps
 * sections at opacity: 0 on fast scroll, anchor jumps, or SSR crawls).
 */
export function Reveal({ children, className, from = "up", delay = 0 }: RevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion) {
        return;
      }

      const element = containerRef.current;
      if (!element) {
        return;
      }

      const offset =
        from === "left"
          ? { x: -16, y: 0, scale: 1 }
          : from === "right"
            ? { x: 16, y: 0, scale: 1 }
            : from === "scale"
              ? { x: 0, y: 12, scale: 0.98 }
              : { x: 0, y: 18, scale: 1 };

      const tween = gsap.fromTo(
        element,
        offset,
        {
          x: 0,
          y: 0,
          scale: 1,
          duration: revealDuration,
          ease: "expo.out",
          delay,
          clearProps: "transform",
          scrollTrigger: {
            trigger: element,
            ...scrollTriggerDefaults,
          },
        },
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    {
      scope: containerRef,
      dependencies: [isReady, prefersReducedMotion, from, delay],
    },
  );

  return (
    <div ref={containerRef} data-reveal className={cn(className)}>
      {children}
    </div>
  );
}
