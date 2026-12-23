"use client";

import { useRef, type ReactNode } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { revealDuration, scrollTriggerDefaults, staggerDelay, staggerGap } from "@/lib/motion/config";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type StaggerRevealProps = {
  children: ReactNode;
  className?: string;
};

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Spatial stagger reveal: animates y-displacement only so items remain
 * legible on SSR, fast scrolling, and anchor navigation.
 */
export function StaggerReveal({ children, className }: StaggerRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion) {
        return;
      }

      const container = containerRef.current;
      if (!container) {
        return;
      }

      const items = container.querySelectorAll<HTMLElement>("[data-stagger-item]");
      if (!items.length) {
        return;
      }

      const tween = gsap.fromTo(
        items,
        { y: 18 },
        {
          y: 0,
          duration: revealDuration,
          ease: "expo.out",
          stagger: staggerGap,
          delay: staggerDelay,
          clearProps: "transform",
          scrollTrigger: {
            trigger: container,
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
      dependencies: [isReady, prefersReducedMotion],
    },
  );

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <div data-stagger-item className={cn(className)}>
      {children}
    </div>
  );
}
