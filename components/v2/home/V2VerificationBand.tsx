"use client";

import Image from "next/image";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

const { verification } = v2HomeContent;

/** Approved window (from, to) and the candidate's start and resting point, as % of the rail. */
const LIMITS = [
  { id: "thermal", label: "Temperature", detail: "Below the approved ceiling", from: 24, to: 68, start: 90, rest: 57 },
  { id: "cycle", label: "Cycle time", detail: "Nothing held up downstream", from: 34, to: 82, start: 12, rest: 49 },
  { id: "spec", label: "Part spec", detail: "Inside the target hardness band", from: 18, to: 58, start: 80, rest: 40 },
  { id: "load", label: "Equipment load", detail: "Under the feeder limit", from: 42, to: 88, start: 22, rest: 64 },
] as const;

export function V2VerificationBand() {
  const trackRef = useRef<HTMLElement>(null);
  const arcRef = useRef<HTMLDivElement>(null);
  const verdictRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!trackRef.current) return;

      const update = (raw: number) => {
        const p = prefersReducedMotion ? 1 : clamp(raw);

        rowRefs.current.forEach((row, i) => {
          if (!row) return;
          const limit = LIMITS[i];
          const k = smootherstep((p - 0.06 - i * 0.16) / 0.26);
          const pos = lerp(limit.start, limit.rest, k);
          const inside = pos >= limit.from && pos <= limit.to;
          row.style.setProperty("--pos", `${pos.toFixed(2)}%`);
          row.style.setProperty("--trail-from", `${Math.min(limit.start, pos).toFixed(2)}%`);
          row.style.setProperty("--trail-size", `${Math.abs(limit.start - pos).toFixed(2)}%`);
          row.style.setProperty("--done", smootherstep((k - 0.82) / 0.18).toFixed(3));
          row.dataset.inside = inside ? "true" : "false";
        });

        if (arcRef.current && !prefersReducedMotion) {
          arcRef.current.style.transform = `rotate(${(48 - p * 130).toFixed(2)}deg)`;
        }
        if (verdictRef.current) {
          const v = smootherstep((p - 0.82) / 0.12);
          verdictRef.current.style.opacity = v.toFixed(3);
          verdictRef.current.style.transform = `translate3d(0, ${((1 - v) * 18).toFixed(1)}px, 0)`;
        }
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.3,
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress),
      });

      update(st.progress);
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <div id="verification" data-nav-theme="dark" className="scroll-mt-20 bg-secondary text-white">
      <section ref={trackRef} className="relative min-h-[210svh] motion-reduce:min-h-0 md:min-h-[230svh]">
        <div className="sticky top-0 flex h-[100svh] min-h-[660px] flex-col overflow-hidden pb-8 pt-24 md:pb-12 md:pt-28">
          {/* The page's single 16-band arc, cropped by the edge */}
          <div
            ref={arcRef}
            className="pointer-events-none absolute -right-[46vw] -top-[34vw] aspect-square w-[92vw] opacity-[0.16] will-change-transform md:-right-[17vw] md:-top-[19vw] md:w-[48vw] md:opacity-90"
            aria-hidden
          >
            <Image src={verification.beethovenSvg} alt="" fill unoptimized className="object-contain" sizes="48vw" />
          </div>

          <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-6 px-5 sm:px-6 lg:px-10">
            <div>
              <RevealHeading bySentence className="max-w-[24ch] text-balance font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-medium leading-[1.01] tracking-[-0.038em]">
                {verification.title}
              </RevealHeading>
              <p className="mt-4 max-w-[50ch] text-[0.95rem] leading-6 text-white/76 md:mt-6 md:text-[1.06rem] md:leading-8">
                {verification.body}
              </p>
            </div>

            <div>
              <ul>
                {LIMITS.map((limit, i) => (
                  <li
                    key={limit.id}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    data-inside="false"
                    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-8 gap-y-2 border-t border-white/[0.16] py-3 md:grid-cols-[15rem_minmax(0,1fr)_1.75rem] md:py-[1.05rem]"
                  >
                    <div>
                      <p className="font-display text-[1.02rem] font-medium leading-tight tracking-[-0.018em] md:text-[1.2rem]">
                        {limit.label}
                      </p>
                      <p className="mt-1 hidden text-[0.88rem] leading-5 text-white/68 md:block">{limit.detail}</p>
                    </div>

                    <div className="relative order-3 col-span-2 h-7 md:order-none md:col-span-1" aria-hidden>
                      <div className="absolute inset-x-0 top-1/2 h-px bg-white/[0.22]" />
                      <div
                        className="absolute inset-y-0 rounded-[4px] bg-white/[0.12]"
                        style={{ left: `${limit.from}%`, width: `${limit.to - limit.from}%` }}
                      />
                      <div
                        className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-primary"
                        style={{ left: "var(--trail-from, 0%)", width: "var(--trail-size, 0%)" }}
                      />
                      <div
                        className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-primary bg-secondary transition-colors duration-300 group-data-[inside=true]:bg-white"
                        style={{ left: `var(--pos, ${limit.start}%)` }}
                      />
                    </div>

                    <div
                      className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand-semantic-verified)] md:h-7 md:w-7"
                      style={{ opacity: "var(--done, 0)", transform: "scale(calc(0.7 + var(--done, 0) * 0.3))" }}
                    >
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" aria-hidden>
                        <path d="M3 8.4 6.6 12 13 4.8" />
                      </svg>
                      <span className="sr-only">Inside the limit</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div
                ref={verdictRef}
                style={{ opacity: 0 }}
                className="flex flex-col gap-2 border-t border-white/[0.16] pt-4 md:flex-row md:items-baseline md:justify-between md:gap-10 md:pt-6"
              >
                <p className="shrink-0 font-display text-[1.1rem] font-medium tracking-[-0.02em] md:text-[1.4rem]">
                  Ready for your team to approve.
                </p>
                <p className="max-w-[62ch] text-[0.86rem] leading-5 text-white/76 md:text-[0.95rem] md:leading-6">
                  {verification.sampleCheck}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ul className="key-numbers mx-auto grid max-w-[1400px] gap-10 px-5 pb-24 pt-14 sm:px-6 md:grid-cols-2 md:gap-20 md:pb-36 md:pt-20 lg:px-10">
        {verification.lines.map((item) => (
          <li key={item.id}>
            <p className="max-w-[34ch] font-display text-[1.3rem] font-medium leading-[1.32] tracking-[-0.02em] md:text-[1.7rem]">
              {item.text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
