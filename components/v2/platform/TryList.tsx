"use client";

import { useRef } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { useTrack } from "@/lib/motion/useTrack";

const QUESTIONS = [
  "Can we take this order for Friday?",
  "What would a second press give us?",
  "The furnace tripped. How do we recover?",
  "Is Sunday overtime worth it?",
  "What if this job moves to Line B?",
  "Can the furnace run on the night tariff?",
  "When is the cheapest hour to fix it?",
  "Will the new steel lot behave?",
] as const;

/** Questions a plant head can put to the model. Only the one nearest to reading height is dark, so they are read one at a time. */
export function TryList() {
  const listRef = useRef<HTMLUListElement>(null);

  useTrack(
    listRef,
    () => {
      const eye = window.innerHeight * 0.52;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rows = [...(listRef.current?.querySelectorAll<HTMLElement>("li") ?? [])];
      const away = rows.map((li) => {
        const r = li.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - eye);
      });
      const nearest = away.indexOf(Math.min(...away));
      rows.forEach((li, i) => {
        li.style.opacity = still || i === nearest ? "1" : "0.2";
      });
    },
    { start: "top bottom", end: "bottom top", scrub: 0.2 },
  );

  return (
    <section id="try" data-nav-theme="light" className="scroll-mt-20 bg-white py-20 md:py-44">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:grid lg:grid-cols-[minmax(0,0.5fr)_minmax(0,1fr)] lg:gap-16 lg:px-10">
        <div className="h-fit lg:sticky lg:top-[38vh]">
          <RevealHeading className="max-w-[14ch] font-display text-[1.6rem] font-medium leading-[1.15] tracking-[-0.028em] text-on-surface md:text-[2rem]">
            Try anything on it.
          </RevealHeading>
          <p className="mt-4 max-w-[32ch] text-[1.02rem] leading-7 text-on-surface-variant">
            Ask in plain words. Every answer comes back with good parts, energy and dates, beside the orders you have already promised.
          </p>
        </div>
        <ul ref={listRef} className="mt-14 lg:mt-0">
          {QUESTIONS.map((q) => (
            <li key={q} className="text-balance py-3 font-display text-[clamp(1.9rem,4vw,3.7rem)] font-medium leading-[1.04] tracking-[-0.042em] text-on-surface transition-opacity duration-300 md:py-4">
              {q}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
