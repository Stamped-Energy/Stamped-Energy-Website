"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { v2HomeContent } from "@/lib/content";
import { gsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

const { anatomy } = v2HomeContent;

export function V2AnatomyStage() {
  const [activeId, setActiveId] = useState<string>(anatomy.plates[0].id);
  const plateRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useMotion();
  const active = anatomy.plates.find((p) => p.id === activeId) ?? anatomy.plates[0];

  useEffect(() => {
    if (prefersReducedMotion || !plateRef.current) {
      return;
    }
    gsap.fromTo(
      plateRef.current,
      { opacity: 0.25, scale: 0.985, y: 6 },
      { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "expo.out", clearProps: "transform" },
    );
  }, [activeId, prefersReducedMotion]);

  return (
    <section
      id="anatomy"
      data-nav-theme="light"
      className="scroll-mt-24 bg-surface-low py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-16">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">
              {anatomy.index}
            </p>
            <h2 className="mt-4 font-display text-3xl font-medium leading-[1.08] tracking-[-0.03em] md:text-4xl">
              {anatomy.title}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-on-surface-variant md:text-base">{anatomy.body}</p>
            <div className="mt-8 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label="Equipment anatomy plates">
              {anatomy.plates.map((p, idx) => {
                const isActive = p.id === activeId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveId(p.id)}
                    className={cn(
                      "v2-cta-rect inline-flex items-center gap-2 border px-3.5 py-2.5 font-mono text-[0.64rem] uppercase tracking-[0.12em] transition-colors",
                      isActive
                        ? "border-on-surface bg-on-surface text-white"
                        : "border-outline-variant bg-white text-on-surface-variant hover:border-on-surface/45 hover:text-on-surface",
                    )}
                  >
                    <span className={isActive ? "text-primary" : "text-on-surface-variant/60"}>0{idx + 1}</span>
                    {p.title}
                  </button>
                );
              })}
            </div>
            <div className="mt-8 border-t border-outline-variant pt-6">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-on-surface-variant">
                Sensor focus
              </p>
              <p className="mt-2 inline-flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-primary">
                <span className="h-2 w-2 bg-primary" aria-hidden />
                {active.callout}
              </p>
            </div>
          </div>

          <div className="v2-plate-bracket bg-white shadow-[0_1px_0_rgba(11,14,17,0.04)]">
            <div className="v2-plate-bracket-inner p-6 sm:p-8 md:p-10">
              <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-on-surface-variant">
                <span>{active.plate}</span>
                <span className="text-on-surface">{active.machine}</span>
              </div>
              <div ref={plateRef} className="relative my-6 aspect-[4/3] w-full">
                <Image
                  key={active.id}
                  src={active.src}
                  alt={`${active.title} isometric anatomy plate with sensor callout`}
                  fill
                  className="object-contain p-2"
                  sizes="(min-width: 1024px) 48vw, 100vw"
                />
              </div>
              <div className="flex flex-col gap-1 border-t border-outline-variant pt-5 sm:flex-row sm:items-end sm:justify-between">
                <p className="font-display text-lg font-medium text-on-surface">{active.title}</p>
                <p className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-on-surface-variant">
                  {active.caption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
