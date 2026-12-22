"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { SignalPathDark } from "@/components/v2/home/SignalPathDark";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: "sense",
    num: "01",
    label: "Sense",
    line: "Read what your plant already logs.",
  },
  {
    id: "model",
    num: "02",
    label: "Model",
    line: "Link machines, recipes and shifts.",
  },
  {
    id: "simulate",
    num: "03",
    label: "Simulate",
    line: "Test inside your safety limits.",
  },
  {
    id: "verify",
    num: "04",
    label: "Verify",
    line: "Your team approves every run.",
  },
] as const;

export function V2WorldModelScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(2);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !sectionRef.current) return;
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 65%",
        end: "bottom 35%",
        onUpdate: (self) => {
          const idx = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
          setActive(idx);
        },
      });
      return () => st.kill();
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      id="world-model"
      data-nav-theme="dark"
      className="relative overflow-hidden bg-secondary py-28 text-on-secondary md:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        {/* Spacious minimal top header — zero walls of text */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end">
          <div>
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              03 / WORLD MODEL
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-[clamp(2.25rem,4.6vw,3.85rem)] font-normal leading-[1.04] tracking-[-0.03em] text-white">
              One plant world model.
            </h2>
          </div>

          <div className="lg:justify-self-end lg:text-right">
            <p className="max-w-sm text-[1rem] leading-7 text-white/66 lg:ml-auto">
              Every machine, recipe and meter feeds one physics-grounded model before any change reaches the floor.
            </p>
          </div>
        </div>

        {/* Monumental frameless visual centerpiece — breathing straight on obsidian */}
        <div className="my-16 md:my-20 lg:my-24">
          <SignalPathDark activeStep={active} />
        </div>

        {/* Clean 4-column horizontal Vernier step strip — zero stacked cards */}
        <div className="grid grid-cols-2 border-t border-white/[0.12] md:grid-cols-4">
          {STEPS.map((s, idx) => {
            const isActive = idx === active;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(idx)}
                className="group relative flex flex-col items-start py-7 pr-6 text-left transition-opacity"
              >
                <span
                  className={cn(
                    "absolute inset-x-0 -top-[1px] h-[2px] bg-primary transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] origin-left",
                    isActive ? "scale-x-100" : "scale-x-0",
                  )}
                />
                <span
                  className={cn(
                    "font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] transition-colors",
                    isActive ? "text-primary" : "text-white/40 group-hover:text-white/70",
                  )}
                >
                  {s.num} / {s.label}
                </span>
                <span
                  className={cn(
                    "mt-3 font-display text-[1.08rem] leading-snug transition-colors",
                    isActive ? "text-white" : "text-white/56 group-hover:text-white/85",
                  )}
                >
                  {s.line}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-white/[0.08] pt-7">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-white/42">
            Read-only to PLCs · No hardware retrofit to start
          </span>
          <Link
            href="/platform"
            className="inline-flex items-center gap-2 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-primary transition-opacity hover:opacity-80"
          >
            Explore the platform <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
