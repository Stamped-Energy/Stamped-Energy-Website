"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { v2HomeContent } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

const { verification } = v2HomeContent;

const CHECK_GATES = [
  { id: "thermal", label: "Temperature limit", detail: "Modelled peak inside approved thermal ceiling" },
  { id: "cycle", label: "Cycle window", detail: "Charge lands on schedule without holding downstream" },
  { id: "hardness", label: "Spec window", detail: "Part quality stays within target hardness band" },
  { id: "load", label: "Equipment load", detail: "Demand stays below feeder operating limit" },
] as const;

export function V2VerificationBand() {
  const trackRef = useRef<HTMLElement>(null);
  const arcRef = useRef<HTMLDivElement>(null);
  const [checkP, setCheckP] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!trackRef.current) return;

      const update = (rawP: number) => {
        const p = clamp(rawP);
        setCheckP(p);

        if (!prefersReducedMotion && arcRef.current) {
          const rot = 36 - p * 96;
          const sc = 0.94 + p * 0.1;
          arcRef.current.style.transform = `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        }
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress),
      });

      update(st.progress);
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const sweep = smootherstep(checkP / 0.72);
  const passedCount = prefersReducedMotion
    ? checkP > 0.45
      ? CHECK_GATES.length
      : Math.min(2, Math.floor(checkP * 5))
    : Math.min(CHECK_GATES.length, Math.floor(sweep * (CHECK_GATES.length + 0.5)));
  const allPassed = passedCount >= CHECK_GATES.length;

  // Candidate setpoint dot slides from proposed edge toward verified center inside envelope.
  const dotX = prefersReducedMotion ? (allPassed ? 54 : 84) : 84 - smootherstep(checkP / 0.65) * 30;

  return (
    <section
      ref={trackRef}
      id="verification"
      data-nav-theme="dark"
      className="relative min-h-[195svh] bg-white px-2 py-2 sm:px-3 md:min-h-[225svh] md:px-4"
    >
      <div className="sticky top-2 flex min-h-[calc(100svh-1rem)] flex-col justify-center overflow-hidden rounded-[28px] bg-secondary px-5 pb-10 pt-20 text-white sm:px-8 md:top-4 md:min-h-[calc(100svh-2rem)] md:rounded-[36px] md:px-12 md:py-12 lg:px-14">
        <div className="relative mx-auto grid w-full max-w-[1360px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 className="text-balance font-display text-[clamp(2rem,3.8vw,3.35rem)] font-medium leading-[1.05] tracking-[-0.032em]">
              {verification.title}
            </h2>
            <p className="mt-5 max-w-xl text-[0.98rem] leading-7 text-white/74 md:text-[1.04rem] md:leading-8">
              {verification.body}
            </p>

            <ul className="key-numbers mt-9 grid gap-x-8 gap-y-5 border-t border-white/[0.12] pt-8 sm:grid-cols-2">
              {verification.lines.map((item) => (
                <li key={item.id}>
                  <p className="text-[0.94rem] leading-6 text-white/82 md:text-[0.98rem] md:leading-7">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex flex-col gap-6">
            {/* Beethoven 16-band arc turning subtly in background behind live check */}
            <div className="relative flex items-center justify-center">
              <div
                ref={arcRef}
                className="pointer-events-none relative aspect-square w-[160px] select-none opacity-88 will-change-transform sm:w-[200px]"
                aria-hidden
              >
                <Image
                  src={verification.beethovenSvg}
                  alt=""
                  fill
                  className="object-contain"
                  sizes="200px"
                />
              </div>
              <span
                className={cn(
                  "absolute bottom-0 right-0 rounded-full px-3.5 py-1.5 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-300",
                  allPassed ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.10] text-white/78",
                )}
              >
                {allPassed ? "Envelope pass" : "Checking constraints"}
              </span>
            </div>

            {/* Live scroll-driven physics envelope check panel */}
            <div className="rounded-3xl border border-white/[0.14] bg-white/[0.045] p-5 sm:p-7">
              <div className="flex items-center justify-between font-mono text-[0.6rem] uppercase tracking-[0.14em] text-white/60">
                <span>Example check</span>
                <span>{passedCount} / {CHECK_GATES.length} limits cleared</span>
              </div>

              {/* Candidate sliding cleanly into approved operating envelope */}
              <div className="mt-4">
                <div className="relative h-10 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  {/* Approved operating window */}
                  <div
                    className="absolute inset-y-0 left-[22%] w-[50%] rounded-full border border-emerald-400/35 bg-emerald-400/12"
                    aria-hidden
                  />
                  {/* Candidate proposal marker */}
                  <div
                    style={{ left: `${dotX.toFixed(1)}%` }}
                    className={cn(
                      "absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-md transition-colors duration-300",
                      allPassed ? "bg-emerald-400" : "bg-primary",
                    )}
                    aria-hidden
                  >
                    <span className="h-2 w-2 rounded-full bg-secondary" />
                  </div>
                </div>
                <div className="mt-2 flex justify-between font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/48">
                  <span>Lower limit</span>
                  <span className="text-emerald-300/80">Approved envelope</span>
                  <span>Upper limit</span>
                </div>
              </div>

              {/* Sequential constraint gates */}
              <ul className="mt-5 divide-y divide-white/[0.08] border-t border-white/[0.08]">
                {CHECK_GATES.map((gate, i) => {
                  const passed = i < passedCount;
                  return (
                    <li key={gate.id} className="flex items-center justify-between gap-4 py-3">
                      <div>
                        <p className="font-display text-[0.95rem] font-medium text-white">
                          {gate.label}
                        </p>
                        <p className="text-[0.78rem] text-white/58">{gate.detail}</p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-3 py-1 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] transition-colors duration-300",
                          passed
                            ? "bg-emerald-500/18 text-emerald-300"
                            : "bg-white/[0.07] text-white/46",
                        )}
                      >
                        {passed ? "Pass" : "Pending"}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <p
                className={cn(
                  "mt-4 border-t border-white/[0.08] pt-4 text-[0.86rem] leading-6 transition-opacity duration-300",
                  allPassed ? "text-white/90 opacity-100" : "text-white/56 opacity-80",
                )}
              >
                {verification.sampleCheck}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
