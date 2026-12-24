"use client";

import { useRef, useState } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { useMotion } from "@/components/motion/MotionProvider";
import { StampedMascot, type MascotMode } from "@/components/v2/mascot/StampedMascot";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, lerp } from "@/lib/motion/scroll-curve";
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
  /** One line, for a phone. */
  short: string;
  source: string;
  status: string;
};

type AskScenario = {
  id: string;
  tag: string;
  question: string;
  lead: string;
  leadShort?: string;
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
    lead: "Four lots are at risk on two lines. Look at lot 3307 first.",
    subline: "Its decarb is modelled at 0.76 to 0.82 mm. The limit is 0.80 mm.",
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
      specFrom: 0.68,
      specTo: 0.8,
      specLabel: "Up to 0.80",
      predFrom: 0.76,
      predTo: 0.82,
      predLabel: "0.76 to 0.82",
      limitAt: 0.8,
      limitLabel: "Limit 0.80",
    },
    citations: ["Decarb model, lot 3307", "Handover log, heater H1"],
  },
  {
    id: "drift",
    tag: "Process",
    question: "Why did Tuesday's batch drift?",
    lead: "Heater H1 ran hotter than your good runs through four press stops.",
    subline: "The shift lead has a check to make before the next billet goes in.",
    kind: "drift",
    timeline: [
      { label: "11:12", record: "Heater H1 log", detail: "Holding temperature rose after the first stop", hot: true },
      { label: "11:40", record: "Press stop sheet", detail: "Four stops kept hot billets waiting in the coil" },
      { label: "14:05", record: "Lab sheet 3307", detail: "Decarb came closest to the limit" },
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
    citations: ["Heater H1 log", "Press stop register", "Lab sheet 3307"],
  },
  {
    id: "queue",
    tag: "Planning",
    question: "What is waiting for my decision?",
    lead: "Three recommendations are ready for review. Nothing moves on the line without sign-off.",
    leadShort: "Three recommendations wait for your sign-off.",
    subline: "Each item carries the plant records behind it and stays inside your limits.",
    kind: "queue",
    queue: [
      { area: "Process", title: "Go back to the last good settings before the changeover", short: "Go back to the last good settings", source: "SCADA + batch history", status: "Awaiting approval" },
      { area: "Quality", title: "Check lot 3307 for decarb before hardening", short: "Check lot 3307 before hardening", source: "Handover log + heater H1", status: "Ready for QA" },
      { area: "Planning", title: "Delay the die change until Friday's order is pressed", short: "Press Friday's order first", source: "Line schedule + queue sheet", status: "Awaiting approval" },
    ],
    citations: ["SCADA and batch history", "Handover log, heater H1", "Line schedule"],
  },
];

/** Where the first answer is fully shown, as a share of the whole run. */
const ANSWERED = 0.38 / SCENARIOS.length;

function pct(value: number, min: number, max: number): number {
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

export function AskAiShowcase({
  id = "ask-ai",
  heading = "Ask your plant. Every figure cited.",
  body = "Reads SCADA, PLC, handover and lab records so shift leads get answers with the records attached.",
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
      // The first question is typed and answered on the way in, so the card is never empty once it is in place.
      const read = (self: ScrollTrigger) => {
        const pinnedAt = Math.min(0.9, (0.7 * window.innerHeight) / Math.max(1, self.end - self.start));
        const p = clamp(self.progress);
        return p < pinnedAt ? (p / pinnedAt) * ANSWERED : lerp(ANSWERED, 1, (p - pinnedAt) / (1 - pinnedAt));
      };
      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top 70%",
        end: "bottom bottom",
        scrub: prefersReducedMotion ? true : 0.25,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = read(self);
          setScrollP(p);
          if (railFillRef.current) {
            railFillRef.current.style.transform = `scaleX(${Math.max(0.05, p).toFixed(4)})`;
          }
        },
      });
      setScrollP(read(st));
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion], revertOnUpdate: true },
  );

  // Split 0..1 cleanly into 3 equal scenario slices
  const slice = 1 / SCENARIOS.length;
  const activeIdx = Math.min(SCENARIOS.length - 1, Math.floor(scrollP * SCENARIOS.length * 0.999));
  const localP = clamp((scrollP - activeIdx * slice) / slice);
  const scenario = SCENARIOS[activeIdx];

  // Under reduced motion, show full question & answer immediately per scroll step.
  const isTyping = !prefersReducedMotion && localP < 0.13;
  const isThinking = !prefersReducedMotion && localP >= 0.13 && localP < 0.22;
  const shown = prefersReducedMotion ? 1 : clamp((localP - 0.13) / 0.24);

  const typedLen = prefersReducedMotion
    ? scenario.question.length
    : Math.max(1, Math.round(clamp(localP / 0.12) * scenario.question.length));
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
      <div className="sticky top-0 flex min-h-[100dvh] flex-col justify-center overflow-hidden pb-6 pt-20 md:pb-12 md:pt-28">
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
            {/* Left column: headline + pure scroll-driven question index (zero buttons) */}
            <div className="flex min-w-0 flex-col">
              <div className="hidden items-center gap-3 md:flex">
                <span className="font-display text-[0.88rem] font-medium text-on-surface-variant">
                  Example data
                </span>
              </div>

              <RevealHeading bySentence className="md:mt-4 text-balance font-display text-[clamp(2.1rem,4.3vw,3.9rem)] font-medium leading-[1.02] tracking-[-0.038em] text-on-surface">
                {heading}
              </RevealHeading>
              <p className="mt-4 hidden max-w-md text-[1rem] md:block leading-7 md:text-[1.08rem] text-on-surface-variant">
                {body}
              </p>

              <div className="mt-5 h-[2px] w-full md:mt-6 overflow-hidden rounded-full bg-black/[0.08]">
                <div
                  ref={railFillRef}
                  className="h-full w-full origin-left bg-primary will-change-transform"
                  style={{ transform: "scaleX(0.05)" }}
                />
              </div>

              {/* On a phone the question is typed in the card below, so the list would say it twice. */}
              <ol className="mt-5 hidden divide-y divide-outline-variant border-b border-outline-variant lg:block">
                {SCENARIOS.map((sc, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <li
                      key={sc.id}
                      className={cn(
                        "flex items-center justify-between gap-4 py-3.5 transition-opacity duration-300",
                        isActive ? "opacity-100" : "opacity-70",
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
                          "shrink-0 font-display text-[0.92rem]",
                          isActive ? "text-primary" : "text-on-surface-variant",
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
            <div className="min-w-0 w-full border border-on-surface/15 bg-white p-4 sm:p-7 md:p-9">
              {/* Typed prompt bar */}
              <div className="flex items-center gap-3.5 border-b border-on-surface pb-3 sm:pb-4">
                <StampedMascot mode={mascotMode} size={42} className="shrink-0" label="Stamped assistant" />
                <div className="min-w-0 flex-1">
                  <p className="flex justify-between gap-2 font-display text-[0.88rem] font-medium text-on-surface-variant">
                    <span>{isTyping || isThinking ? "Reading your records" : "From your records"}</span>
                    <span className="font-normal md:hidden">Example data</span>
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
              <div className="mt-4 grid sm:mt-6">
                {SCENARIOS.map((scenario, idx) => {
                  const revealFactor = idx === activeIdx ? shown : 0;
                  return (
                  <div
                    key={scenario.id}
                    className="col-start-1 row-start-1"
                    aria-hidden={idx !== activeIdx}
                    style={{
                      visibility: idx === activeIdx ? "visible" : "hidden",
                      opacity: revealFactor,
                      transform: prefersReducedMotion ? undefined : `translate3d(0, ${((1 - revealFactor) * 10).toFixed(1)}px, 0)`,
                    }}
                  >
                    <p className="font-display text-[1.12rem] font-medium leading-snug tracking-[-0.02em] text-on-surface sm:text-[1.35rem]">
                      {scenario.leadShort ? (
                        <>
                          <span className="sm:hidden">{scenario.leadShort}</span>
                          <span className="hidden sm:inline">{scenario.lead}</span>
                        </>
                      ) : (
                        scenario.lead
                      )}
                    </p>
                    <p className="mt-1.5 hidden text-[0.86rem] leading-6 text-on-surface-variant sm:block">
                      {scenario.subline}
                    </p>

                    {scenario.kind === "lots" && scenario.rows ? (
                      <>
                      <div className="mt-4 grid gap-2 sm:hidden">
                        {scenario.rows.slice(0, 2).map((r) => (
                          <div
                            key={r.lot}
                            className={cn(
                              "flex items-center justify-between gap-3 border px-3 py-2.5",
                              r.hot ? "border-primary/35 bg-primary/[0.06]" : "border-outline-variant bg-[#F6F6F8]",
                            )}
                          >
                            <div className="min-w-0">
                              <p className="font-display text-[0.88rem] font-semibold text-on-surface">
                                Lot {r.lot} · {r.line}
                              </p>
                              <p className="truncate text-[0.86rem] text-on-surface-variant">Limit {r.limit}</p>
                            </div>
                            <span className="shrink-0 font-display text-[0.86rem] text-on-surface">{r.predicted}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-5 hidden overflow-x-auto sm:block">
                        <table className="w-full min-w-[440px] border-collapse text-left text-[0.92rem]">
                          <thead>
                            <tr className="border-b border-outline-variant font-display text-[0.88rem] font-medium text-on-surface-variant">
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
                                <td className="py-2.5 pr-3 font-display text-[0.88rem] font-semibold text-on-surface">{r.lot}</td>
                                <td className="py-2.5 pr-3 text-on-surface-variant">{r.line}</td>
                                <td className="py-2.5 pr-3 font-display text-[0.88rem] text-on-surface">{r.predicted}</td>
                                <td className="py-2.5 pr-3 font-display text-[0.88rem] text-on-surface-variant">{r.limit}</td>
                                <td className="py-2.5 text-on-surface-variant">{r.note}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      </>
                    ) : null}

                    {scenario.kind === "drift" && scenario.timeline ? (
                      <ul className="mt-4 divide-y divide-outline-variant border-y border-outline-variant sm:mt-5">
                        {scenario.timeline.map((ev, i) => (
                          <li
                            key={ev.label}
                            style={{ opacity: revealFactor > i * 0.25 ? 1 : 0.25 }}
                            className="grid grid-cols-[3.4rem_1fr] items-baseline py-2.5 transition-opacity duration-300 sm:grid-cols-[4rem_9rem_1fr] sm:gap-4 sm:py-3"
                          >
                            <span className={cn("font-display text-[0.88rem] font-semibold", ev.hot ? "text-primary" : "text-on-surface")}>
                              {ev.label}
                            </span>
                            <span className="hidden text-[0.88rem] text-on-surface-variant sm:block">
                              {ev.record}
                            </span>
                            <span className="text-[0.94rem] leading-[1.4] text-on-surface-variant sm:leading-6">{ev.detail}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {scenario.kind === "queue" && scenario.queue ? (
                      <ul className="mt-4 divide-y divide-outline-variant border-y border-outline-variant sm:mt-5">
                        {scenario.queue.map((q, i) => (
                          <li
                            key={q.title}
                            style={{ opacity: revealFactor > i * 0.25 ? 1 : 0.25 }}
                            className="flex flex-col justify-between gap-2 py-2.5 transition-opacity duration-300 sm:flex-row sm:items-center sm:gap-4 sm:py-3.5"
                          >
                            <div>
                              <span className="font-display text-[0.88rem] font-medium text-primary">
                                {q.area}
                              </span>
                              <p className="mt-0.5 text-[0.96rem] font-medium leading-snug text-on-surface sm:text-[1rem]">
                                <span className="sm:hidden">{q.short}</span>
                                <span className="hidden sm:inline">{q.title}</span>
                              </p>
                              <p className="hidden text-[0.88rem] text-on-surface-variant sm:block">{q.source}</p>
                            </div>
                            <span className="hidden w-fit shrink-0 font-display text-[0.92rem] sm:block text-on-surface-variant">
                              {q.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {scenario.band ? (
                      <div className="mt-5 hidden sm:block">
                        <div className="flex items-center justify-between text-[0.88rem] text-on-surface-variant">
                          <span>{scenario.band.caption}</span>
                          <span className="text-primary">{scenario.band.limitLabel}</span>
                        </div>
                        <div className="relative mt-3 h-7 w-full bg-[#F6F6F8]">
                          <div
                            className="absolute inset-y-0 bg-black/[0.09]"
                            style={{
                              left: `${pct(scenario.band.specFrom, scenario.band.min, scenario.band.max)}%`,
                              width: `${pct(scenario.band.specTo, scenario.band.min, scenario.band.max) - pct(scenario.band.specFrom, scenario.band.min, scenario.band.max)}%`,
                            }}
                          />
                          <div
                            className="absolute inset-y-1.5 bg-primary"
                            style={{
                              left: `${pct(scenario.band.predFrom, scenario.band.min, scenario.band.max)}%`,
                              width: `${pct(scenario.band.predTo, scenario.band.min, scenario.band.max) - pct(scenario.band.predFrom, scenario.band.min, scenario.band.max)}%`,
                            }}
                          />
                          <div
                            className="absolute -inset-y-1.5 w-[2px] bg-on-surface"
                            style={{ left: `${pct(scenario.band.limitAt, scenario.band.min, scenario.band.max)}%` }}
                          />
                        </div>
                      </div>
                    ) : null}

                    {/* Citation pills */}
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 pt-0.5 text-[0.88rem] sm:mt-5 sm:gap-x-5 sm:border-t sm:border-outline-variant sm:pt-4 sm:text-[0.92rem] text-on-surface-variant">
                      <span className="text-on-surface">From</span>
                      {scenario.citations.map((c, i) => (
                        <span
                          key={c}
                          className={cn("underline decoration-on-surface/25 underline-offset-4", i > 0 && "hidden sm:inline")}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
