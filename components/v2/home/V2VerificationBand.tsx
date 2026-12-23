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
  { id: "thermal", label: "Temperature limit", detail: "Modelled peak inside approved thermal ceiling", at: 0.25 },
  { id: "cycle", label: "Cycle window", detail: "Charge lands on schedule without holding downstream", at: 0.46 },
  { id: "hardness", label: "Spec window", detail: "Part quality stays within target hardness band", at: 0.67 },
  { id: "load", label: "Equipment load", detail: "Demand stays below feeder operating limit", at: 0.86 },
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
          const rot = 42 - p * 165;
          const sc = 0.92 + p * 0.14;
          arcRef.current.style.transform = `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        }
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.2,
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress),
      });

      update(st.progress);
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const sweep = prefersReducedMotion ? (checkP > 0.45 ? 1 : 0) : smootherstep(clamp((checkP - 0.04) / 0.86));
  const passedCount = CHECK_GATES.filter((g) => (prefersReducedMotion ? checkP >= g.at : sweep >= g.at)).length;
  const allPassed = passedCount >= CHECK_GATES.length;

  // Curve ensures marker is visibly INSIDE the [22%..72%] approved envelope (<= 68.8%) by the moment the first gate clears (sweep >= 0.25).
  const travel = 1 - Math.pow(1 - sweep, 2.2);
  const dotX = 88 - travel * 41;
  const trailLeft = Math.min(dotX, 88);
  const trailWidth = Math.max(0, 88 - dotX);
  const insideWindow = dotX <= 70 && dotX >= 24;
  const progressPct = Math.round(sweep * 100);

  return (
    <section
      ref={trackRef}
      id="verification"
      data-nav-theme="dark"
      className="relative min-h-[160svh] scroll-mt-20 bg-white px-2 py-2 sm:px-3 md:min-h-[180svh] md:px-4"
    >
      <div className="sticky top-2 flex min-h-[calc(100svh-1rem)] flex-col justify-center overflow-hidden rounded-[28px] bg-secondary px-5 pb-10 pt-20 text-white sm:px-8 md:top-4 md:min-h-[calc(100svh-2rem)] md:rounded-[36px] md:px-12 md:pb-12 md:pt-24 lg:px-14">
        <div className="relative mx-auto grid w-full max-w-[1360px] items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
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

          <div className="relative flex flex-col gap-5">
            {/* Beethoven 16-band arc turning visibly with check progress */}
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex items-center gap-4">
                <div
                  ref={arcRef}
                  className="pointer-events-none relative hidden aspect-square w-[140px] shrink-0 select-none opacity-92 will-change-transform sm:block"
                  aria-hidden
                >
                  <Image
                    src={verification.beethovenSvg}
                    alt=""
                    fill
                    className="object-contain"
                    sizes="140px"
                  />
                </div>
                <div>
                  <p className="font-mono text-[0.75rem] tabular-nums text-white/62">
                    Check progress {progressPct}%
                  </p>
                  <p
                    className={cn(
                      "mt-1 whitespace-nowrap font-display text-[1.05rem] font-medium transition-colors duration-200 sm:text-[1.15rem]",
                      allPassed ? "text-emerald-300" : insideWindow ? "text-white" : "text-primary",
                    )}
                  >
                    {allPassed
                      ? "Envelope pass"
                      : insideWindow
                        ? "Inside operating limits"
                        : "Outside upper limit"}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 font-mono text-[0.75rem] font-medium tabular-nums transition-colors duration-200",
                  allPassed ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.10] text-white/82",
                )}
              >
                {passedCount}/{CHECK_GATES.length} cleared
              </span>
            </div>

            {/* Live scroll-driven physics envelope check panel */}
            <div className="rounded-3xl border border-white/[0.14] bg-white/[0.045] p-5 sm:p-7">
              <div className="flex items-center justify-between text-[0.8rem] text-white/68">
                <span>Example check</span>
                <span className="font-display text-[0.78rem] text-white/78">
                  {allPassed
                    ? "All limits cleared"
                    : insideWindow
                      ? "Checking remaining limits"
                      : "Outside approved envelope"}
                </span>
              </div>

              {/* Candidate sliding cleanly from over-limit into approved operating envelope */}
              <div className="mt-4">
                <div className="relative h-11 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  {/* Approved operating window */}
                  <div
                    className="absolute inset-y-0 left-[22%] w-[50%] rounded-full border border-emerald-400/40 bg-emerald-400/14"
                    aria-hidden
                  />
                  {/* Upper limit marker tick */}
                  <div
                    className="absolute inset-y-0 left-[72%] w-[2px] bg-white/45"
                    aria-hidden
                  />
                  {/* Continuous correction trail showing exact travel so far */}
                  {trailWidth > 0.5 ? (
                    <div
                      style={{ left: `${trailLeft.toFixed(1)}%`, width: `${trailWidth.toFixed(1)}%` }}
                      className={cn(
                        "absolute top-1/2 h-2 -translate-y-1/2 rounded-full transition-colors duration-200",
                        insideWindow ? "bg-emerald-400/55" : "bg-white/35",
                      )}
                      aria-hidden
                    />
                  ) : null}
                  {/* Candidate proposal marker */}
                  <div
                    style={{ left: `${dotX.toFixed(1)}%` }}
                    className={cn(
                      "absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-md transition-colors duration-200",
                      allPassed ? "bg-emerald-400" : insideWindow ? "bg-emerald-300" : "bg-primary",
                    )}
                    aria-hidden
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
                  </div>
                </div>
                <div className="mt-2 flex justify-between text-[0.76rem] text-white/58">
                  <span>Lower limit</span>
                  <span className="text-emerald-300/90">Approved envelope</span>
                  <span>Upper limit</span>
                </div>
              </div>

              {/* Sequential constraint gates with neutral white/grey in-progress state */}
              <ul className="mt-5 divide-y divide-white/[0.08] border-t border-white/[0.08]">
                {CHECK_GATES.map((gate, i) => {
                  const prevAt = i === 0 ? 0 : CHECK_GATES[i - 1].at;
                  const rowFill = clamp((sweep - prevAt) / (gate.at - prevAt));
                  const passed = prefersReducedMotion ? checkP >= gate.at : sweep >= gate.at;
                  const inProgress = !passed && rowFill > 0.04;
                  return (
                    <li key={gate.id} className="relative flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[0.95rem] font-medium text-white">
                          {gate.label}
                        </p>
                        <p className="text-[0.82rem] text-white/62">{gate.detail}</p>
                        <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className={cn(
                              "h-full w-full origin-left",
                              passed ? "bg-emerald-400" : inProgress ? "bg-white/75" : "bg-white/20",
                            )}
                            style={{ transform: `scaleX(${rowFill.toFixed(3)})` }}
                          />
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-3 py-1 font-display text-[0.76rem] font-medium transition-colors duration-200",
                          passed
                            ? "bg-emerald-500/20 text-emerald-300"
                            : inProgress
                              ? "bg-white/[0.14] text-white/92"
                              : "bg-white/[0.07] text-white/54",
                        )}
                      >
                        {passed ? "Pass" : inProgress ? "Checking" : "Queued"}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <p
                className={cn(
                  "mt-4 border-t border-white/[0.08] pt-4 text-[0.88rem] leading-6 transition-opacity duration-200",
                  allPassed ? "text-white/94 opacity-100" : "text-white/60 opacity-85",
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
