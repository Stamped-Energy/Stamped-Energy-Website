"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { SignalPathDark } from "@/components/v2/home/SignalPathDark";
import { V2CouplingPanel } from "@/components/v2/home/V2CouplingPanel";
import { v2HomeContent } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

const { worldModel } = v2HomeContent;

function WorldModelIntro() {
  return (
    <>
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-white/55">{worldModel.index}</p>
      <h2 className="mt-4 font-display text-3xl font-medium leading-[1.08] tracking-[-0.03em] lg:text-[clamp(1.85rem,2.7vw,2.55rem)]">
        {worldModel.title}
      </h2>
      <p className="mt-4 max-w-md text-sm leading-7 text-white/72">{worldModel.intro}</p>
    </>
  );
}

export function V2WorldModelScroll() {
  const pinRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !pinRef.current) {
        return;
      }
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const total = worldModel.steps.length;
        const st = ScrollTrigger.create({
          trigger: pinRef.current,
          start: "top top",
          end: "+=190%",
          pin: true,
          scrub: 0.45,
          onUpdate: (self) => {
            const idx = Math.min(total - 1, Math.floor(self.progress * total * 0.999));
            setActiveStep((prev) => (prev === idx ? prev : idx));
          },
        });
        stRef.current = st;
        return () => {
          st.kill();
          stRef.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    const st = stRef.current;
    if (st && window.innerWidth >= 1024) {
      const targetProgress = (idx + 0.15) / worldModel.steps.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <section ref={sectionRef} data-nav-theme="dark" className="bg-secondary text-white">
      {/* Mobile & tablet stack: all steps fully visible and readable */}
      <div className="space-y-10 px-4 py-20 sm:px-6 lg:hidden">
        <WorldModelIntro />
        <div className="space-y-4">
          {worldModel.steps.map((s, idx) => {
            const isSelected = idx === activeStep;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "block w-full border-t pt-5 text-left transition-colors",
                  isSelected ? "border-primary" : "border-white/12",
                )}
              >
                <p
                  className={cn(
                    "font-mono text-[0.68rem] uppercase tracking-[0.16em]",
                    isSelected ? "text-primary" : "text-white/50",
                  )}
                >
                  {s.num} {s.label}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-medium text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-7 text-white/74">{s.body}</p>
              </button>
            );
          })}
        </div>
        <SignalPathDark activeStep={activeStep} />
        <V2CouplingPanel activeStep={activeStep} />
        <Link
          href={worldModel.platformCta.href}
          className="inline-flex font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary"
        >
          {worldModel.platformCta.label} →
        </Link>
      </div>

      {/* Desktop pinned scroll-tell with clickable steps */}
      <div ref={pinRef} className="hidden lg:block">
        <div className="mx-auto grid min-h-[100svh] max-w-[1400px] grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-center gap-12 px-8 pb-16 pt-24">
          <div>
            <WorldModelIntro />

            <div className="mt-9 border-t border-white/[0.12]" role="tablist" aria-label="World model stages">
              {worldModel.steps.map((s, idx) => {
                const isActive = idx === activeStep;
                const isPassed = idx < activeStep;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectStep(idx)}
                    className="group relative block w-full border-b border-white/[0.1] py-4 text-left transition-colors"
                  >
                    <span
                      className={cn(
                        "absolute inset-x-0 top-0 h-[1.5px] origin-left transition-transform duration-500",
                        isActive
                          ? "scale-x-100 bg-primary"
                          : isPassed
                            ? "scale-x-100 bg-white/35"
                            : "scale-x-0 bg-primary group-hover:scale-x-100",
                      )}
                      aria-hidden
                    />
                    <div className="flex items-baseline gap-4">
                      <span
                        className={cn(
                          "font-mono text-[0.68rem] uppercase tracking-[0.16em] transition-colors",
                          isActive ? "text-primary" : "text-white/48 group-hover:text-white/80",
                        )}
                      >
                        {s.num}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "font-display text-lg font-medium transition-colors",
                            isActive ? "text-white" : "text-white/62 group-hover:text-white/90",
                          )}
                        >
                          {s.label} — <span className="font-normal">{s.title}</span>
                        </p>
                        <p
                          className={cn(
                            "mt-1.5 text-sm leading-6 transition-colors",
                            isActive ? "text-white/78" : "text-white/45",
                          )}
                        >
                          {s.body}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <Link
              href={worldModel.platformCta.href}
              className="group mt-8 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary"
            >
              <span className="border-b border-primary/40 pb-0.5 transition-colors group-hover:border-primary">
                {worldModel.platformCta.label}
              </span>
              <span className="transition-transform group-hover:translate-x-1" aria-hidden>
                →
              </span>
            </Link>
          </div>

          <div className="flex flex-col gap-5">
            <SignalPathDark activeStep={activeStep} />
            <V2CouplingPanel activeStep={activeStep} />
          </div>
        </div>
      </div>
    </section>
  );
}
