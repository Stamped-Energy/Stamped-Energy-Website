"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { V2VerificationPanel } from "@/components/v2/home/V2VerificationPanel";
import { v2HomeContent } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

const { worldModel } = v2HomeContent;

function WorldModelIntro() {
  return (
    <>
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-white/50">{worldModel.index}</p>
      <h2 className="mt-4 font-display text-3xl font-medium leading-[1.08] tracking-[-0.03em] lg:text-[clamp(1.75rem,2.8vw,2.5rem)]">
        {worldModel.title}
      </h2>
      <p className="mt-4 max-w-md text-sm leading-7 text-white/70">{worldModel.intro}</p>
    </>
  );
}

function SignalDiagram() {
  return (
    <div className="relative aspect-[4/3] w-full bg-white/5 p-4">
      <Image
        src={worldModel.signalSvg}
        alt="Signal path from plant records into a calibrated world model and operational outcomes"
        fill
        className="object-contain p-2"
        sizes="(min-width: 1024px) 40vw, 100vw"
      />
    </div>
  );
}

export function V2WorldModelScroll() {
  const pinRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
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
        ScrollTrigger.create({
          trigger: pinRef.current,
          start: "top top",
          end: "+=220%",
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => {
            const idx = Math.min(total - 1, Math.floor(self.progress * total));
            setActiveStep(idx);
            if (diagramRef.current) {
              gsap.set(diagramRef.current, { opacity: 0.35 + self.progress * 0.65 });
            }
          },
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  const step = worldModel.steps[activeStep] ?? worldModel.steps[0];

  return (
    <section ref={sectionRef} data-nav-theme="dark" className="bg-secondary text-white">
      {/* Mobile / reduced-motion stack: all steps visible for crawlers */}
      <div className="space-y-12 px-4 py-20 sm:px-6 lg:hidden">
        <WorldModelIntro />
        {worldModel.steps.map((s) => (
          <article key={s.id} className="border-t border-white/10 pt-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-white/50">
              {s.num} {s.label}
            </p>
            <h3 className="mt-2 font-display text-xl font-medium">{s.title}</h3>
            <p className="mt-2 text-sm leading-7 text-white/75">{s.body}</p>
          </article>
        ))}
        <SignalDiagram />
        <V2VerificationPanel sampleCheck={v2HomeContent.verification.sampleCheck} compact />
        <Link
          href={worldModel.platformCta.href}
          className="inline-flex font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary"
        >
          {worldModel.platformCta.label} →
        </Link>
      </div>

      <div ref={pinRef} className="hidden lg:block">
        <div className="mx-auto grid min-h-[100svh] max-w-[1400px] grid-cols-2 gap-12 px-8 py-24">
          <div>
            <WorldModelIntro />
            <div className="mt-10 border-t border-white/10 pt-8">
              <p className="font-mono text-xs tracking-[0.16em] text-primary">
                {step.num} {step.label}
              </p>
              <p className="mt-2 font-display text-2xl font-medium">{step.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{step.body}</p>
            </div>
            <div className="sr-only" aria-hidden={false}>
              {worldModel.steps.map((s) => (
                <p key={s.id}>
                  {s.num} {s.title}: {s.body}
                </p>
              ))}
            </div>
            <Link
              href={worldModel.platformCta.href}
              className="mt-10 inline-flex font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary"
            >
              {worldModel.platformCta.label} →
            </Link>
          </div>
          <div className="flex flex-col justify-center gap-8">
            <div ref={diagramRef}>
              <SignalDiagram />
            </div>
            <V2VerificationPanel sampleCheck={v2HomeContent.verification.sampleCheck} compact />
          </div>
        </div>
      </div>
    </section>
  );
}