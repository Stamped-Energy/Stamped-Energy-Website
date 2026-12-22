"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    id: "sense",
    num: "01",
    label: "Sense",
    heading: "One live picture from existing records",
    line:
      "Stamped connects to the records your plant already keeps, from controller and SCADA exports to energy meters, lab sheets and paper registers, to build one live picture of the floor.",
    image: "/images/stock/kw-volt-amp-meters.jpg",
    alt: "Industrial kilowatt, voltage and ampere analog panel meters",
    caption: "Energy meters, PLC logs, lab records",
    note: "Existing plant records",
  },
  {
    id: "model",
    num: "02",
    label: "Model",
    heading: "Physics calibrated on your own runs",
    line:
      "Those records become a world model of your plant, built on the physics of each process and calibrated on your own runs so it starts from the plant you actually run today.",
    image: "/industries/plant/steel/melt.jpg",
    alt: "Steel foundry melt floor with furnace pots and overhead crane",
    caption: "Kilns, furnaces, presses, utilities",
    note: "Physics-grounded baseline",
  },
  {
    id: "simulate",
    num: "03",
    label: "Simulate",
    heading: "Candidate changes tested offline first",
    line:
      "Specialised agents work on top of that model to find where good parts, uptime or energy are lost, testing candidate changes on the model first to see how they ripple across the line.",
    image: "/images/stock/hot-metal-worker.jpg",
    alt: "Glowing steel billet held inside an industrial forming clamp",
    caption: "Thermal envelope, cycle speed, power load",
    note: "Offline replay first",
  },
  {
    id: "verify",
    num: "04",
    label: "Verify",
    heading: "Evidence attached, team approved",
    line:
      "Every recommendation comes with the plant records behind it. Your team approves each change, and the gain is measured against matched batches in your own numbers.",
    image: "/images/stock/caliper-inspection.jpg",
    alt: "Machinist checking a turned steel part with a caliper",
    caption: "Evidence, human sign-off, rollback ready",
    note: "Human approval",
  },
] as const;

export function V2WorldModelScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const photoParallaxRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !sectionRef.current) return;
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 65%",
        end: "bottom 35%",
        onUpdate: (self) => {
          const idx = Math.min(STAGES.length - 1, Math.floor(self.progress * STAGES.length));
          setActive(idx);
        },
      });
      if (photoParallaxRef.current) {
        gsap.fromTo(
          photoParallaxRef.current,
          { yPercent: -5, scale: 1.03 },
          {
            yPercent: 5,
            scale: 1.11,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.55,
            },
          },
        );
      }
      return () => st.kill();
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const current = STAGES[active] ?? STAGES[0];

  return (
    <section
      ref={sectionRef}
      id="world-model"
      data-nav-theme="dark"
      className="relative mx-2 overflow-hidden rounded-[28px] bg-secondary py-20 text-on-secondary sm:mx-3 md:mx-4 md:rounded-[36px] md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-16">
          <div className="flex flex-col">
            <h2 className="text-balance font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.032em] text-white">
              One world model of your plant.
            </h2>
            <p className="mt-5 max-w-md text-[1rem] leading-7 text-white/68">
              A forecast tells you what is likely to happen next. A world model of your plant tells you what would happen if you changed a setting, before anyone touches the line.
            </p>

            <div className="mt-10 flex flex-col gap-2" role="tablist" aria-label="How the world model works">
              {STAGES.map((stage, idx) => {
                const isActive = idx === active;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActive(idx)}
                    className={cn(
                      "group flex w-full flex-col rounded-2xl px-5 py-4 text-left transition-all duration-300",
                      isActive
                        ? "bg-white/[0.08] text-white"
                        : "bg-transparent text-white/55 hover:bg-white/[0.04] hover:text-white/85",
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-3">
                        <span
                          className={cn(
                            "font-mono text-[0.64rem] font-semibold tracking-[0.14em] transition-colors",
                            isActive ? "text-primary" : "text-white/38 group-hover:text-white/65",
                          )}
                        >
                          {stage.num}
                        </span>
                        <span className="font-display text-[1.15rem] font-medium tracking-[-0.015em]">
                          {stage.label}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full transition-colors duration-300",
                          isActive ? "bg-primary" : "bg-white/15 group-hover:bg-white/35",
                        )}
                        aria-hidden
                      />
                    </div>
                    {isActive ? (
                      <p className="mt-2.5 pl-7 text-[0.9rem] leading-6 text-white/74">
                        {stage.line}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/platform"
                className="v2-cta-pill inline-flex h-11 items-center gap-2 bg-white px-6 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:bg-primary hover:text-white"
              >
                Explore the platform
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/[0.10] bg-[#14181D] sm:aspect-[16/11]">
              <div ref={photoParallaxRef} className="absolute inset-0 will-change-transform">
                {STAGES.map((stage, idx) => {
                  const isActive = idx === active;
                  return (
                    <Image
                      key={stage.id}
                      src={stage.image}
                      alt={stage.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className={cn(
                        "object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
                        isActive ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]",
                      )}
                      priority={idx === 0}
                    />
                  );
                })}
              </div>
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0E11]/90 via-[#0B0E11]/20 to-[#0B0E11]/25"
                aria-hidden
              />

              <div className="absolute left-5 top-5 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#0B0E11]/45 px-4 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-white/92">
                  {current.num} {current.label}
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="font-display text-[1.4rem] font-medium leading-tight tracking-[-0.02em] text-white sm:text-[1.7rem]">
                  {current.heading}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.16] pt-3">
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/70">
                    {current.caption}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 px-1" aria-hidden>
              {STAGES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => setActive(idx)}
                  className={cn(
                    "h-1 rounded-full transition-all duration-500",
                    idx === active ? "w-10 bg-primary" : "w-3 bg-white/18 hover:bg-white/35",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
