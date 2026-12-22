"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { industriesContent } from "@/lib/content";
import { clamp, measureTrackProgress, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

export function IndustriesScrollShowcase() {
  const { byIndustry } = industriesContent.hub;
  const rows = byIndustry.rows;
  const count = rows.length;

  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const lastIdxRef = useRef(0);
  const { prefersReducedMotion } = useMotion();

  const applyProgress = useCallback(
    (p: number) => {
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleY(${clamp(p).toFixed(4)})`;
      }

      const step = 1 / count;
      let nextActive = Math.min(count - 1, Math.floor(p * count));
      if (p >= 0.99) nextActive = count - 1;
      if (nextActive !== lastIdxRef.current) {
        lastIdxRef.current = nextActive;
        setActiveIdx(nextActive);
      }

      for (let i = 0; i < count; i += 1) {
        const start = i * step;
        const end = (i + 1) * step;
        const fadeIn = i === 0 ? 0 : start - step * 0.14;
        const holdStart = i === 0 ? 0 : start + step * 0.12;
        const holdEnd = i === count - 1 ? 1 : end - step * 0.12;
        const fadeOut = i === count - 1 ? 1 : end + step * 0.14;

        let w = 0;
        if (i === 0 && p < holdEnd) w = 1;
        else if (i === count - 1 && p > holdStart) w = 1;
        else w = sampleWindow(p, [fadeIn, holdStart, holdEnd, fadeOut]);

        const localT = clamp((p - start) / step, -0.4, 1.4);

        const imgEl = imgRefs.current[i];
        if (imgEl) {
          imgEl.style.opacity = w.toFixed(3);
          const scale = prefersReducedMotion ? 1 : 1.02 + smootherstep(clamp(localT)) * 0.06;
          const ty = prefersReducedMotion ? 0 : (0.5 - clamp(localT)) * 18;
          imgEl.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        }

        const copyEl = copyRefs.current[i];
        if (copyEl) {
          copyEl.style.opacity = w.toFixed(3);
          copyEl.style.transform = `translate3d(0, ${((1 - w) * 20).toFixed(1)}px, 0)`;
          copyEl.style.pointerEvents = w > 0.45 ? "auto" : "none";
        }
      }
    },
    [count, prefersReducedMotion],
  );

  useEffect(() => {
    let rafId = 0;
    let targetP = 0;
    let currentP = 0;
    let initialized = false;

    const tick = () => {
      const diff = targetP - currentP;
      if (prefersReducedMotion || !initialized || Math.abs(diff) < 0.0004) {
        currentP = targetP;
        initialized = true;
        applyProgress(currentP);
        rafId = 0;
        return;
      }
      const factor = Math.abs(diff) > 0.14 ? 0.24 : 0.15;
      currentP += diff * factor;
      applyProgress(currentP);
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      targetP = measureTrackProgress(trackRef.current);
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onResize = () => {
      targetP = measureTrackProgress(trackRef.current);
      currentP = targetP;
      applyProgress(currentP);
    };

    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
    };
  }, [applyProgress, prefersReducedMotion]);

  const jumpToSector = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const trackTop = rect.top + window.scrollY;
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      const targetP = (idx + 0.5) / count;
      window.scrollTo({ top: trackTop + targetP * totalScrollable, behavior: "smooth" });
    },
    [count],
  );

  return (
    <section
      id="comparison"
      data-nav-theme="dark"
      aria-label={byIndustry.title}
      className="relative mx-2 scroll-mt-24 rounded-[28px] bg-secondary text-white sm:mx-3 md:mx-4 md:rounded-[36px]"
    >
      {/* Desktop pinned photographic sector progression */}
      <div ref={trackRef} className="relative hidden lg:block" style={{ height: `${count * 70}vh` }}>
        <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden rounded-[36px] px-10">
          {/* Subtle architectural grid lines inside dark obsidian surface */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(255,255,255,0.65) 1px, transparent 1.2px)",
              backgroundSize: "30px 30px",
            }}
            aria-hidden
          />

          <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-[12px_minmax(0,0.88fr)_minmax(0,1.12fr)] items-center gap-12 pt-10">
            {/* Vertical scrubbed Signal Orange datum line */}
            <div className="relative h-[420px] w-[2px] self-center overflow-hidden rounded-full bg-white/15">
              <span
                ref={progressRef}
                style={{ transform: "scaleY(0.2)", transformOrigin: "top" }}
                className="absolute inset-0 rounded-full bg-primary"
                aria-hidden
              />
            </div>

            {/* Left narrative panel */}
            <div className="flex flex-col justify-between">
              <div>
                <h2 className="max-w-md text-balance font-display text-[clamp(2rem,3vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
                  {byIndustry.title}
                </h2>
                <p className="mt-3 max-w-md text-[0.9rem] leading-6 text-white/60">
                  {byIndustry.disclaimer}
                </p>
              </div>

              {/* Active sector readout stack (CSS Grid stacking prevents any button/pill overlap) */}
              <div className="mt-8 grid">
                {rows.map((row, idx) => (
                  <div
                    key={row.id}
                    ref={(el) => {
                      copyRefs.current[idx] = el;
                    }}
                    style={{
                      opacity: idx === 0 ? 1 : 0,
                      pointerEvents: idx === 0 ? "auto" : "none",
                    }}
                    className="col-start-1 row-start-1 flex flex-col justify-start"
                  >
                    <div className="flex items-center gap-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-primary">
                      <span>0{idx + 1} / 0{count}</span>
                      <span className="h-px w-8 bg-primary/50" aria-hidden />
                      <span className="text-white/55">{row.footerNote}</span>
                    </div>
                    <h3 className="mt-4 font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-medium leading-[1.08] tracking-[-0.025em] text-white">
                      {row.name}
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {row.equipment.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/[0.16] bg-white/[0.06] px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.11em] text-white/80"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="mt-5 max-w-md text-[0.95rem] leading-7 text-white/74">{row.body}</p>
                    <Link
                      href={row.href}
                      className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-display text-[0.86rem] font-medium text-white transition-all hover:brightness-105"
                    >
                      Explore {row.name.toLowerCase()}
                      <span aria-hidden>→</span>
                    </Link>
                  </div>
                ))}
              </div>

              {/* Sector selector rail */}
              <div className="mt-8 flex flex-wrap gap-2">
                {rows.map((row, idx) => (
                  <button
                    key={row.id + "-btn"}
                    type="button"
                    onClick={() => jumpToSector(idx)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 font-mono text-[0.6rem] font-medium uppercase tracking-[0.11em] transition-colors",
                      activeIdx === idx
                        ? "border-primary bg-primary text-white"
                        : "border-white/15 bg-white/[0.04] text-white/62 hover:border-white/30 hover:text-white",
                    )}
                  >
                    0{idx + 1} {row.name.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Right photographic parallax plate */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#14181C] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.55)]">
              {rows.map((row, idx) => (
                <div
                  key={row.id + "-img"}
                  ref={(el) => {
                    imgRefs.current[idx] = el;
                  }}
                  style={{ opacity: idx === 0 ? 1 : 0 }}
                  className="absolute inset-0 will-change-transform"
                >
                  <Image
                    src={row.imageSrc}
                    alt={row.imageAlt}
                    fill
                    sizes="52vw"
                    className="object-cover"
                    priority={idx === 0}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary/65 via-transparent to-secondary/15" />
                </div>
              ))}

              {/* Subtle architectural corner index ticks */}
              <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full bg-secondary/72 px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-white/86 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                {rows[activeIdx]?.name}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile clean vertical sector plates */}
      <div className="px-5 py-16 lg:hidden">
        <div className="mx-auto max-w-xl">
          <h2 className="text-balance font-display text-[2rem] font-medium leading-[1.08] tracking-[-0.028em] text-white">
            {byIndustry.title}
          </h2>
          <p className="mt-3 text-[0.9rem] leading-6 text-white/64">{byIndustry.disclaimer}</p>
          <ul className="mt-10 space-y-6">
            {rows.map((row, idx) => (
              <li key={row.id + "-m"}>
                <Link
                  href={row.href}
                  className="block overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.04]"
                >
                  <div className="relative aspect-[16/10] w-full">
                    <Image src={row.imageSrc} alt={row.imageAlt} fill sizes="100vw" className="object-cover" />
                  </div>
                  <div className="p-6">
                    <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-primary">
                      0{idx + 1} · {row.footerNote}
                    </p>
                    <h3 className="mt-2 font-display text-[1.4rem] font-medium text-white">{row.name}</h3>
                    <p className="mt-2 text-[0.88rem] leading-6 text-white/70">{row.body}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-display text-[0.86rem] font-medium text-primary">
                      View industry →
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
