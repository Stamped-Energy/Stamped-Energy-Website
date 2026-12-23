"use client";

import { useRef, useState } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { useMotion } from "@/components/motion/MotionProvider";
import { StampedMascot, type MascotMode } from "@/components/v2/mascot/StampedMascot";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

type LotRow = {
  lot: string;
  line: string;
  predicted: string;
  limit: string;
  note: string;
  hot?: boolean;
};

type QueueRow = {
  area: "Process" | "Quality" | "Planning";
  title: string;
  source: string;
  status: string;
};

type AskScenario = {
  id: string;
  tag: string;
  question: string;
  lead: string;
  subline: string;
  kind: "lots" | "drift" | "queue";
  rows?: LotRow[];
  band?: {
    caption: string;
    min: number;
    max: number;
    specFrom: number;
    specTo: number;
    specLabel: string;
    predFrom: number;
    predTo: number;
    predLabel: string;
    limitAt: number;
    limitLabel: string;
  };
  timeline?: { label: string; record: string; detail: string; hot?: boolean }[];
  queue?: QueueRow[];
  citations: string[];
};

const SCENARIOS: AskScenario[] = [
  {
    id: "lots",
    tag: "Quality",
    question: "Which lots are at risk today?",
    lead: "Four lots are at risk across two lines. Lot 3307 on Forge line needs attention first.",
    subline: "Modelled decarb band 0.76 to 0.82 mm against a 0.80 mm upper limit.",
    kind: "lots",
    rows: [
      { lot: "3307", line: "Forge line", predicted: "0.76 to 0.82 mm", limit: "0.80 mm", note: "Billets waited hot in coil", hot: true },
      { lot: "3296", line: "Forge line", predicted: "0.70 to 0.76 mm", limit: "0.80 mm", note: "Same heater stop as 3307" },
      { lot: "7713", line: "Moulding 4", predicted: "0.14 to 0.16 mm", limit: "0.15 mm", note: "Housing, cavity 2" },
      { lot: "7719", line: "Moulding 4", predicted: "0.12 to 0.14 mm", limit: "0.15 mm", note: "Same tool as 7713" },
    ],
    band: {
      caption: "Lot 3307 decarb depth, mm (example data)",
      min: 0.68,
      max: 0.86,
      specFrom: 0.7,
      specTo: 0.8,
      specLabel: "0.70 to 0.80",
      predFrom: 0.76,
      predTo: 0.82,
      predLabel: "0.76 to 0.82",
      limitAt: 0.8,
      limitLabel: "Limit 0.80",
    },
    citations: ["Modelled: Decarb band, lot 3307", "Measured: Handover log, heater H1"],
  },
  {
    id: "drift",
    tag: "Process",
    question: "Why did Tuesday's batch drift on Forge line?",
    lead: "Billet heater H1 sat above its matched good-run band across four consecutive press stops.",
    subline: "Proposed check routed to the shift lead before the next billet enters.",
    kind: "drift",
    timeline: [
      { label: "08:14", record: "Heater H1 log", detail: "Hold temperature drifted above the prior good run after first pause", hot: true },
      { label: "08:42", record: "Press stop sheet", detail: "Four stops held heated billets inside the coil longer than plan" },
      { label: "10:05", record: "Lab sheet 3307", detail: "Sampled decarb depth edged closest to the upper limit" },
    ],
    band: {
      caption: "Heater H1 hold temperature vs last good run (example data)",
      min: 0,
      max: 100,
      specFrom: 22,
      specTo: 62,
      specLabel: "Good-run band",
      predFrom: 54,
      predTo: 86,
      predLabel: "Tuesday shift",
      limitAt: 62,
      limitLabel: "Upper band",
    },
    citations: ["Measured: Heater H1 log", "Measured: Press stop register", "Lab sheet 3307"],
  },
  {
    id: "queue",
    tag: "Planning",
    question: "What is waiting for my decision?",
    lead: "Three recommendations are ready for review. Nothing moves on the line without sign-off.",
    subline: "Each item carries the plant records behind it and stays inside your limits.",
    kind: "queue",
    queue: [
      { area: "Process", title: "Restore last good run settings before the next changeover", source: "SCADA + batch history", status: "Awaiting approval" },
      { area: "Quality", title: "Sample lot 3307 at end of hold before downstream transfer", source: "Handover log + heater H1", status: "Ready for QA" },
      { area: "Planning", title: "Hold tool changeover until press cycle catches up with dispatch", source: "Line schedule + queue sheet", status: "Awaiting approval" },
    ],
    citations: ["Human approval: Read-only until signed off", "Audit trail: Every record cited"],
  },
];

function pct(value: number, min: number, max: number): number {
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

export function AskAiShowcase({
  id = "ask-ai",
  heading = "Ask your plant. Every figure cited.",
  body = "Reads SCADA, PLC, handover and lab records so shift leads get grounded answers with source links attached.",
  surface = "muted",
}: {
  id?: string;
  eyebrow?: string;
  heading?: string;
  body?: string;
  surface?: "light" | "muted";
}) {
  const trackRef = useRef<HTMLElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const [scrollP, setScrollP] = useState(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!trackRef.current) return;
      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.25,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = clamp(self.progress);
          setScrollP(p);
          if (railFillRef.current) {
            railFillRef.current.style.transform = `scaleX(${Math.max(0.05, p).toFixed(4)})`;
          }
        },
      });
      setScrollP(clamp(st.progress));
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  // Split 0..1 cleanly into 3 equal scenario slices
  const slice = 1 / SCENARIOS.length;
  const activeIdx = Math.min(SCENARIOS.length - 1, Math.floor(scrollP * SCENARIOS.length * 0.999));
  const localP = clamp((scrollP - activeIdx * slice) / slice);
  const scenario = SCENARIOS[activeIdx];

  // Under reduced motion, show full question & answer immediately per scroll step.
  const isTyping = !prefersReducedMotion && localP < 0.28;
  const isThinking = !prefersReducedMotion && localP >= 0.28 && localP < 0.44;
  const revealFactor = prefersReducedMotion ? 1 : clamp((localP - 0.42) / 0.3);

  const typedLen = prefersReducedMotion
    ? scenario.question.length
    : Math.max(1, Math.round(clamp(localP / 0.26) * scenario.question.length));
  const displayedQuestion = scenario.question.slice(0, typedLen);

  const mascotMode: MascotMode = prefersReducedMotion
    ? "answering"
    : isTyping
      ? "listening"
      : isThinking
        ? "thinking"
        : "answering";

  return (
    <section
      ref={trackRef}
      id={id}
      data-nav-theme="light"
      className={cn(
        "relative min-h-[205svh] scroll-mt-20 md:min-h-[220svh]",
        surface === "muted" ? "bg-[#F6F6F8]" : "bg-white",
      )}
    >
      <div className="sticky top-0 flex min-h-[100svh] flex-col justify-center overflow-hidden pb-10 pt-20 md:pb-12 md:pt-28">
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
            {/* Left column: headline + pure scroll-driven question index (zero buttons) */}
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-3">
                <span className="font-display text-[0.78rem] font-medium text-on-surface-variant">
                  Example data
                </span>
              </div>

              <RevealHeading bySentence className="mt-4 text-balance font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.05] tracking-[-0.032em] text-on-surface">
                {heading}
              </RevealHeading>
              <p className="mt-4 max-w-md text-[0.95rem] leading-7 text-on-surface-variant">
                {body}
              </p>

              <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-black/[0.08]">
                <div
                  ref={railFillRef}
                  className="h-full w-full origin-left bg-primary will-change-transform"
                  style={{ transform: "scaleX(0.05)" }}
                />
              </div>

              <ol className="mt-5 divide-y divide-outline-variant border-b border-outline-variant">
                {SCENARIOS.map((sc, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <li
                      key={sc.id}
                      className={cn(
                        "flex items-center justify-between gap-4 py-3.5 transition-opacity duration-300",
                        isActive ? "opacity-100" : "opacity-40",
                      )}
                    >
                      <span
                        className={cn(
                          "font-display text-[0.98rem] font-medium tracking-[-0.015em]",
                          isActive ? "text-on-surface" : "text-on-surface-variant",
                        )}
                      >
                        {sc.question}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-1 font-display text-[0.75rem] font-medium",
                          isActive ? "bg-primary text-white" : "bg-black/[0.05] text-on-surface-variant",
                        )}
                      >
                        {sc.tag}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Right column: live scroll-typed question + mascot reaction + assembled cited answer */}
            <div className="min-w-0 w-full overflow-hidden rounded-[24px] border border-black/[0.08] bg-white p-4 shadow-[0_22px_60px_rgba(11,14,17,0.08)] sm:rounded-[28px] sm:p-7 md:rounded-[32px] md:p-9">
              {/* Typed prompt bar */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-black/[0.08] bg-[#F6F6F8] px-4 py-3.5">
                <StampedMascot mode={mascotMode} size={42} className="shrink-0" label="Stamped assistant" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[0.76rem] font-medium text-on-surface-variant">
                    {isTyping ? "Reading question" : isThinking ? "Checking plant logs" : "Answer ready"}
                  </p>
                  <p className="mt-0.5 font-display text-[0.95rem] font-medium leading-snug text-on-surface sm:truncate sm:text-[1.1rem]">
                    {displayedQuestion}
                    {isTyping ? (
                      <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-primary" aria-hidden />
                    ) : null}
                  </p>
                </div>
              </div>

              {/* Answer canvas */}
              <div className="mt-6 min-h-[290px] sm:min-h-[310px]">
                {isThinking ? (
                  <div className="flex h-[240px] flex-col items-center justify-center gap-3 text-center">
                    <div className="flex items-center gap-1.5" aria-hidden>
                      <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                      <span className="h-2 w-2 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-pulse rounded-full bg-primary [animation-delay:300ms]" />
                    </div>
                    <p className="font-sans text-[0.8rem] text-on-surface-variant">
                      Matching SCADA, lab and handover records
                    </p>
                  </div>
                ) : isTyping ? (
                  <div className="space-y-4 pt-2" aria-hidden>
                    <div className="h-5 w-4/5 rounded-full bg-black/[0.05]" />
                    <div className="h-3.5 w-3/5 rounded-full bg-black/[0.04]" />
                    <div className="h-28 rounded-2xl bg-black/[0.03]" />
                  </div>
                ) : (
                  <div
                    key={scenario.id}
                    style={{
                      opacity: revealFactor,
                      transform: prefersReducedMotion ? undefined : `translate3d(0, ${((1 - revealFactor) * 10).toFixed(1)}px, 0)`,
                    }}
                  >
                    <p className="font-display text-[1.18rem] font-medium leading-snug tracking-[-0.02em] text-on-surface sm:text-[1.35rem]">
                      {scenario.lead}
                    </p>
                    <p className="mt-1.5 text-[0.86rem] leading-6 text-on-surface-variant">
                      {scenario.subline}
                    </p>

                    {scenario.kind === "lots" && scenario.rows ? (
                      <>
                      <div className="mt-4 grid gap-2 sm:hidden">
                        {scenario.rows.slice(0, 3).map((r) => (
                          <div
                            key={r.lot}
                            className={cn(
                              "flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5",
                              r.hot ? "border-primary/35 bg-primary/[0.06]" : "border-outline-variant bg-[#F6F6F8]",
                            )}
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-[0.76rem] font-semibold text-on-surface">
                                Lot {r.lot} · {r.line}
                              </p>
                              <p className="truncate text-[0.72rem] text-on-surface-variant">{r.note}</p>
                            </div>
                            <span className="shrink-0 font-mono text-[0.7rem] text-on-surface">{r.predicted}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-5 hidden overflow-x-auto sm:block">
                        <table className="w-full min-w-[440px] border-collapse text-left text-[0.82rem]">
                          <thead>
                            <tr className="border-b border-outline-variant font-display text-[0.76rem] font-medium text-on-surface-variant">
                              <th className="py-2 pr-3 font-medium">Lot</th>
                              <th className="py-2 pr-3 font-medium">Line</th>
                              <th className="py-2 pr-3 font-medium">Modelled</th>
                              <th className="py-2 pr-3 font-medium">Limit</th>
                              <th className="py-2 font-medium">Note</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant/60">
                            {scenario.rows.map((r, i) => (
                              <tr
                                key={r.lot}
                                style={{ opacity: revealFactor > i * 0.2 ? 1 : 0.25 }}
                                className={cn("transition-opacity duration-300", r.hot && "bg-primary/[0.06]")}
                              >
                                <td className="py-2.5 pr-3 font-mono text-[0.78rem] font-semibold text-on-surface">{r.lot}</td>
                                <td className="py-2.5 pr-3 text-on-surface-variant">{r.line}</td>
                                <td className="py-2.5 pr-3 font-mono text-[0.76rem] text-on-surface">{r.predicted}</td>
                                <td className="py-2.5 pr-3 font-mono text-[0.76rem] text-on-surface-variant">{r.limit}</td>
                                <td className="py-2.5 text-on-surface-variant">{r.note}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      </>
                    ) : null}

                    {scenario.kind === "drift" && scenario.timeline ? (
                      <ul className="mt-5 divide-y divide-outline-variant border-y border-outline-variant">
                        {scenario.timeline.map((ev, i) => (
                          <li
                            key={ev.label}
                            style={{ opacity: revealFactor > i * 0.25 ? 1 : 0.25 }}
                            className="grid gap-1.5 py-3 transition-opacity duration-300 sm:grid-cols-[4rem_9rem_1fr] sm:items-baseline sm:gap-4"
                          >
                            <span className={cn("font-mono text-[0.74rem] font-semibold", ev.hot ? "text-primary" : "text-on-surface")}>
                              {ev.label}
                            </span>
                            <span className="font-sans text-[0.78rem] text-on-surface-variant">
                              {ev.record}
                            </span>
                            <span className="text-[0.84rem] leading-6 text-on-surface-variant">{ev.detail}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {scenario.kind === "queue" && scenario.queue ? (
                      <ul className="mt-5 divide-y divide-outline-variant border-y border-outline-variant">
                        {scenario.queue.map((q, i) => (
                          <li
                            key={q.title}
                            style={{ opacity: revealFactor > i * 0.25 ? 1 : 0.25 }}
                            className="flex flex-col justify-between gap-2 py-3.5 transition-opacity duration-300 sm:flex-row sm:items-center sm:gap-4"
                          >
                            <div>
                              <span className="font-display text-[0.76rem] font-medium text-primary">
                                {q.area}
                              </span>
                              <p className="mt-0.5 text-[0.88rem] font-medium text-on-surface">{q.title}</p>
                              <p className="text-[0.76rem] text-on-surface-variant">{q.source}</p>
                            </div>
                            <span className="w-fit shrink-0 rounded-full bg-black/[0.05] px-3 py-1 font-display text-[0.75rem] font-medium text-on-surface-variant">
                              {q.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {scenario.band ? (
                      <div className="mt-5 rounded-2xl bg-[#F6F6F8] p-4">
                        <div className="flex items-center justify-between font-sans text-[0.76rem] text-on-surface-variant">
                          <span>{scenario.band.caption}</span>
                          <span className="text-primary">{scenario.band.limitLabel}</span>
                        </div>
                        <div className="relative mt-3 h-7 w-full rounded-full bg-white">
                          <div
                            className="absolute inset-y-1 rounded-full bg-black/[0.09]"
                            style={{
                              left: `${pct(scenario.band.specFrom, scenario.band.min, scenario.band.max)}%`,
                              width: `${pct(scenario.band.specTo, scenario.band.min, scenario.band.max) - pct(scenario.band.specFrom, scenario.band.min, scenario.band.max)}%`,
                            }}
                          />
                          <div
                            className="absolute inset-y-1.5 rounded-full bg-primary/85"
                            style={{
                              left: `${pct(scenario.band.predFrom, scenario.band.min, scenario.band.max)}%`,
                              width: `${pct(scenario.band.predTo, scenario.band.min, scenario.band.max) - pct(scenario.band.predFrom, scenario.band.min, scenario.band.max)}%`,
                            }}
                          />
                          <div
                            className="absolute inset-y-0 w-[2px] bg-on-surface"
                            style={{ left: `${pct(scenario.band.limitAt, scenario.band.min, scenario.band.max)}%` }}
                          />
                        </div>
                      </div>
                    ) : null}

                    {/* Citation pills */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {scenario.citations.map((c) => (
                        <span
                          key={c}
                          className="rounded-full border border-outline-variant bg-white px-3 py-1 font-mono text-[0.75rem] text-on-surface-variant"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
