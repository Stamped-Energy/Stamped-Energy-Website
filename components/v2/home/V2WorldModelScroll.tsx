"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    id: "sense",
    label: "Sense",
    heading: "One live picture from existing records",
    line: "Stamped connects to the records your plant already keeps, from controller and SCADA exports to energy meters, lab sheets and paper registers, to build one live picture of the floor.",
    image: "/images/stock/kw-volt-amp-meters.jpg",
    alt: "Industrial kilowatt, voltage and ampere analog panel meters",
    caption: "Energy meters, PLC logs, lab records",
  },
  {
    id: "model",
    label: "Model",
    heading: "Physics calibrated on your own runs",
    line: "Those records become a world model of your plant, built on the physics of each process and calibrated on your own runs so it starts from the plant you actually run today.",
    image: "/industries/plant/steel/melt.jpg",
    alt: "Steel foundry melt floor with furnace pots and overhead crane",
    caption: "Kilns, furnaces, presses, utilities",
  },
  {
    id: "simulate",
    label: "Simulate",
    heading: "Candidate changes tested offline first",
    line: "Specialised agents work on top of that model to find where good parts, uptime or energy are lost, testing candidate changes on the model first to see how they ripple across the line.",
    image: "/images/stock/hot-metal-worker.jpg",
    alt: "Glowing steel billet held inside an industrial forming clamp",
    caption: "Thermal envelope, cycle speed, power load",
  },
  {
    id: "verify",
    label: "Verify",
    heading: "Evidence attached, team approved",
    line: "Every recommendation comes with the plant records behind it. Your team approves each change, and the gain is measured against matched batches in your own numbers.",
    image: "/images/stock/caliper-inspection.jpg",
    alt: "Machinist checking a turned steel part with a caliper",
    caption: "Evidence, human sign-off, rollback ready",
  },
] as const;

export function V2WorldModelScroll() {
  const trackRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const photoInnerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!trackRef.current) return;

      const update = (rawP: number) => {
        const p = clamp(rawP);
        // Reserve brief readable holds for all four stages.
        const idx = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length * 0.999));
        setActive((prev) => (prev === idx ? prev : idx));

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, p).toFixed(4)})`;
        }

        if (!prefersReducedMotion && photoInnerRef.current) {
          const yPct = (0.5 - p) * 10;
          const sc = 1.03 + p * 0.06;
          photoInnerRef.current.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0) scale(${sc.toFixed(3)})`;
        }
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.3,
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress),
      });

      update(st.progress);

      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const current = STAGES[active] ?? STAGES[0];

  return (
    <section
      ref={trackRef}
      id="world-model"
      data-nav-theme="dark"
      className="relative min-h-[260svh] bg-white px-2 py-2 sm:px-3 md:min-h-[320svh] md:px-4"
    >
      <div className="sticky top-2 flex min-h-[calc(100svh-1rem)] flex-col justify-center overflow-hidden rounded-[28px] bg-secondary px-5 pb-8 pt-16 text-white sm:px-8 md:top-4 md:min-h-[calc(100svh-2rem)] md:rounded-[36px] md:px-12 md:py-12 lg:px-14">
        <div className="mx-auto grid w-full max-w-[1360px] items-center gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
          {/* Left: headline + pure scroll-driven stage readout (no buttons) */}
          <div className="flex flex-col">
            <h2 className="text-balance font-display text-[clamp(2rem,4vw,3.45rem)] font-medium leading-[1.04] tracking-[-0.034em]">
              One world model of your plant.
            </h2>

            <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.14]">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-primary will-change-transform"
                style={{ transform: "scaleX(0.25)" }}
              />
            </div>

            <ol className="mt-6 divide-y divide-white/[0.10] border-b border-white/[0.10]">
              {STAGES.map((stage, idx) => {
                const isActive = idx === active;
                return (
                  <li
                    key={stage.id}
                    className={cn(
                      "py-3.5 transition-opacity duration-300 md:py-4",
                      isActive ? "opacity-100" : "opacity-38",
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className={cn(
                          "font-display text-[1.22rem] font-medium tracking-[-0.02em] md:text-[1.4rem]",
                          isActive ? "text-white" : "text-white/78",
                        )}
                      >
                        {stage.label}
                      </span>
                      {isActive ? (
                        <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
                      ) : null}
                    </div>
                    <p
                      className={cn(
                        "mt-1.5 max-w-[50ch] text-[0.86rem] leading-6 text-white/74 md:text-[0.92rem]",
                        isActive ? "block" : "hidden md:line-clamp-1",
                      )}
                    >
                      {stage.line}
                    </p>
                  </li>
                );
              })}
            </ol>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link
                href="/platform"
                className="v2-cta-pill inline-flex h-11 items-center bg-white px-6 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:bg-primary hover:text-white"
              >
                Explore the platform
              </Link>
              <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-white/56">
                {current.caption}
              </span>
            </div>
          </div>

          {/* Right: single visual frame with smooth crossfade + subtle parallax */}
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[22px] border border-white/[0.10] bg-black/40 md:aspect-[4/3] md:rounded-[28px]">
            <div ref={photoInnerRef} className="relative h-full w-full will-change-transform">
              {STAGES.map((stage, idx) => (
                <Image
                  key={stage.id}
                  src={stage.image}
                  alt={stage.alt}
                  fill
                  sizes="(max-width: 1024px) 96vw, 48vw"
                  className={cn(
                    "object-cover object-center transition-opacity duration-500 ease-out",
                    idx === active ? "opacity-100" : "opacity-0",
                  )}
                />
              ))}
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-secondary/92 via-secondary/46 to-transparent p-5 md:p-7"
              aria-hidden
            >
              <p className="font-display text-[1.2rem] font-medium tracking-[-0.02em] text-white md:text-[1.45rem]">
                {current.heading}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
