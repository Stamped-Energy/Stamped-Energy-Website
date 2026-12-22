"use client";

import { useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { StampedMascot, type MascotMode } from "@/components/v2/mascot/StampedMascot";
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
      caption: "Lot 3307 decarb depth, mm",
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
      caption: "Heater H1 hold temperature vs last good run",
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
    lead: "Three recommendations are ready for review. Nothing moves on the line without your sign-off.",
    subline: "Each item carries the plant records behind it and stays inside your limits.",
    kind: "queue",
    queue: [
      { area: "Process", title: "Restore last good run settings before the next changeover", source: "SCADA + batch history", status: "Awaiting approval" },
      { area: "Quality", title: "Sample lot 3307 at end of hold before downstream transfer", source: "Handover log + heater H1", status: "Ready for QA" },
      { area: "Planning", title: "Hold tool changeover until press cycle catches up with dispatch", source: "Line schedule + queue sheet", status: "Awaiting approval" },
    ],
    citations: ["Human-in-the-loop: Read-only until approved", "Audit trail: Every record cited"],
  },
];

type Phase = "idle" | "thinking" | "streaming";

export function AskAiShowcase({
  id = "ask-ai",
  eyebrow = "Ask about your plant",
  heading = "Ask your plant. Every figure cited.",
  body = "Reads SCADA, PLC, handover and lab records. Never changes a setting on its own.",
  surface = "light",
}: {
  id?: string;
  eyebrow?: string;
  heading?: string;
  body?: string;
  surface?: "light" | "muted";
}) {
  const { prefersReducedMotion } = useMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [typedLen, setTypedLen] = useState<number>(SCENARIOS[0].question.length);
  const [answerPct, setAnswerPct] = useState(1);
  const [bandDraw, setBandDraw] = useState(1);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const timerRef = useRef<number[]>([]);

  const scenario = SCENARIOS[activeIdx];

  const clearTimers = () => {
    timerRef.current.forEach((t) => window.clearTimeout(t));
    timerRef.current = [];
  };

  // Run one smooth clapboard-style transition when switching scenarios interactively or cycling
  const playScenario = (idx: number) => {
    clearTimers();
    const target = SCENARIOS[idx];
    setActiveIdx(idx);

    if (prefersReducedMotion) {
      setPhase("idle");
      setTypedLen(target.question.length);
      setAnswerPct(1);
      setBandDraw(1);
      return;
    }

    setPhase("thinking");
    setTypedLen(0);
    setAnswerPct(0.08);
    setBandDraw(0.06);

    const typeSteps = 10;
    for (let s = 1; s <= typeSteps; s++) {
      timerRef.current.push(
        window.setTimeout(() => {
          setTypedLen(Math.ceil((target.question.length * s) / typeSteps));
        }, s * 36),
      );
    }

    timerRef.current.push(
      window.setTimeout(() => {
        setPhase("streaming");
        setAnswerPct(0.45);
        setBandDraw(0.28);
      }, 620),
    );

    timerRef.current.push(
      window.setTimeout(() => {
        setAnswerPct(1);
        setBandDraw(1);
      }, 920),
    );

    timerRef.current.push(
      window.setTimeout(() => {
        setPhase("idle");
      }, 1520),
    );
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle auto-cycle only while in view, not paused, and motion is allowed
  useEffect(() => {
    if (!inView || userPaused || prefersReducedMotion) return;
    const cycle = window.setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % SCENARIOS.length;
        playScenario(next);
        return next;
      });
    }, 6800);
    return () => window.clearInterval(cycle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, userPaused, prefersReducedMotion]);

  useEffect(() => () => clearTimers(), []);

  const mascotMode: MascotMode =
    phase === "thinking" ? "thinking" : phase === "streaming" ? "answering" : "ambient";

  const handleSelect = (idx: number) => {
    setUserPaused(true);
    playScenario(idx);
  };

  const leadVisibleChars = Math.max(12, Math.round(scenario.lead.length * answerPct));
  const displayedLead = phase === "idle" ? scenario.lead : scenario.lead.slice(0, leadVisibleChars);

  return (
    <section
      ref={sectionRef}
      id={id}
      data-nav-theme="light"
      className={cn(
        "relative py-24 md:py-32",
        surface === "muted" ? "bg-[#F6F6F7]" : "bg-white",
      )}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-16">
          {/* Left editorial column */}
          <div className="lg:sticky lg:top-28">
            <p className="inline-flex items-center gap-2 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              {eyebrow}
            </p>
            <h2 className="mt-4 max-w-md text-balance font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              {heading}
            </h2>
            <p className="mt-4 max-w-md text-[0.98rem] leading-7 text-on-surface-variant">
              {body}
            </p>

            {/* Clean hairline prompt selector */}
            <div className="mt-10 divide-y divide-outline-variant border-y border-outline-variant" role="tablist" aria-label="Sample plant questions">
              {SCENARIOS.map((item, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelect(idx)}
                    className="group relative flex w-full items-center justify-between gap-4 py-5 text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <span
                        className={cn(
                          "font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] transition-colors",
                          active ? "text-primary" : "text-on-surface-variant/75",
                        )}
                      >
                        {item.tag}
                      </span>
                      <span
                        className={cn(
                          "mt-1 block font-display text-[1.06rem] leading-snug tracking-[-0.015em] transition-colors",
                          active ? "font-medium text-on-surface" : "font-normal text-on-surface-variant group-hover:text-on-surface",
                        )}
                      >
                        {item.question}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm transition-all",
                        active
                          ? "border-primary bg-primary text-white"
                          : "border-outline-variant bg-white text-on-surface-variant group-hover:border-on-surface group-hover:text-on-surface",
                      )}
                      aria-hidden
                    >
                      →
                    </span>
                    {active ? (
                      <span
                        className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-primary"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right architectural Ask AI card stage */}
          <div
            className="iso-floor-canvas relative overflow-hidden rounded-[28px] border border-[#0B0E11]/[0.08] p-4 sm:p-7 md:rounded-[34px] md:p-9"
            onMouseEnter={() => setUserPaused(true)}
          >
            <div className="iso-floor-dots-plane pointer-events-none absolute -inset-[10%]" aria-hidden />

            {/* White clapboard-inspired product card */}
            <div className="relative flex min-h-[490px] flex-col rounded-[22px] border border-[#0B0E11]/[0.08] bg-white p-5 shadow-[0_28px_70px_-28px_rgba(11,14,17,0.18)] sm:p-7">
              {/* Top row: mascot + answer bubble & submitted question pill */}
              <div className="flex flex-col-reverse gap-4 border-b border-outline-variant/80 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <div className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-white shadow-[0_6px_20px_-4px_rgba(11,14,17,0.14)] ring-1 ring-[#0B0E11]/[0.06]">
                    <StampedMascot
                      mode={mascotMode}
                      size={42}
                      seed={3307}
                      small
                      label="Stamped assistant mascot"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    {phase === "thinking" ? (
                      <div className="pt-1.5">
                        <p className="font-mono text-[0.64rem] font-medium uppercase tracking-[0.14em] text-primary">
                          Reading plant records...
                        </p>
                        <div className="mt-2.5 h-1.5 w-44 overflow-hidden rounded-full bg-[#F2F2F0]">
                          <div className="h-full w-2/3 animate-pulse rounded-full bg-primary/70" />
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="font-display text-[1.08rem] font-medium leading-[1.35] tracking-[-0.015em] text-on-surface sm:text-[1.15rem]">
                          {displayedLead}
                        </p>
                        <p className="mt-1.5 text-[0.84rem] leading-6 text-on-surface-variant">
                          {scenario.subline}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* User question bubble */}
                <div className="self-end rounded-2xl bg-secondary px-4 py-2 text-[0.8rem] font-medium leading-snug text-white sm:max-w-[240px] sm:self-start">
                  {scenario.question.slice(0, typedLen)}
                  {typedLen < scenario.question.length ? (
                    <span className="ml-0.5 inline-block h-3 w-[1.5px] bg-white/80 align-middle" aria-hidden />
                  ) : null}
                </div>
              </div>

              {/* Body visual: Lot table + Band / Drift timeline / Approval queue */}
              <div className="flex flex-1 flex-col justify-between pt-5">
                {scenario.kind === "lots" && scenario.rows ? (
                  <>
                    {/* Crisp stacked lot rows on phones (zero horizontal table clipping) */}
                    <ul className="divide-y divide-outline-variant/60 sm:hidden">
                      {scenario.rows.map((r) => (
                        <li
                          key={r.lot + "-m"}
                          className={cn(
                            "rounded-lg px-2.5 py-2.5 transition-colors",
                            r.hot ? "bg-[#FFF1EE]" : "bg-transparent",
                          )}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-mono text-[0.8rem] font-semibold text-on-surface">
                              Lot {r.lot}
                            </span>
                            <span className="text-[0.74rem] text-on-surface-variant">{r.line}</span>
                          </div>
                          <div className="mt-1 flex items-baseline justify-between gap-2 font-mono text-[0.72rem]">
                            <span className="text-on-surface">{r.predicted}</span>
                            <span className="text-on-surface-variant">limit {r.limit}</span>
                          </div>
                          <p className="mt-1 text-[0.74rem] text-on-surface-variant">{r.note}</p>
                        </li>
                      ))}
                    </ul>
                    <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full border-collapse text-left text-[0.82rem]">
                      <thead>
                        <tr className="border-b border-outline-variant/80 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-on-surface-variant">
                          <th className="py-2 pr-3 font-medium">Lot</th>
                          <th className="px-3 py-2 font-medium">Line</th>
                          <th className="px-3 py-2 font-medium">Predicted</th>
                          <th className="px-3 py-2 font-medium">Limit</th>
                          <th className="py-2 pl-3 font-medium">Driver</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/50">
                        {scenario.rows.map((r) => (
                          <tr
                            key={r.lot}
                            className={cn(
                              "transition-colors duration-300",
                              r.hot ? "bg-[#FFF1EE]" : "bg-transparent",
                            )}
                          >
                            <td className="py-2.5 pr-3 font-mono text-[0.78rem] font-semibold text-on-surface">
                              {r.lot}
                            </td>
                            <td className="px-3 py-2.5 text-on-surface-variant">{r.line}</td>
                            <td className="px-3 py-2.5 font-mono text-[0.74rem] text-on-surface">{r.predicted}</td>
                            <td className="px-3 py-2.5 font-mono text-[0.74rem] text-on-surface-variant">{r.limit}</td>
                            <td className="py-2.5 pl-3 text-on-surface-variant">{r.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </>
                ) : null}

                {scenario.kind === "drift" && scenario.timeline ? (
                  <ol className="divide-y divide-outline-variant/60">
                    {scenario.timeline.map((step) => (
                      <li
                        key={step.label}
                        className={cn(
                          "grid grid-cols-[3.5rem_1fr] gap-3 rounded-xl px-3 py-3 sm:grid-cols-[3.8rem_9rem_1fr]",
                          step.hot && "bg-[#FFF1EE]",
                        )}
                      >
                        <span className="font-mono text-[0.7rem] font-semibold text-primary">
                          {step.label}
                        </span>
                        <span className="font-display text-[0.86rem] font-medium text-on-surface">
                          {step.record}
                        </span>
                        <span className="col-span-2 text-[0.82rem] leading-6 text-on-surface-variant sm:col-span-1">
                          {step.detail}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : null}

                {scenario.kind === "queue" && scenario.queue ? (
                  <ul className="divide-y divide-outline-variant/60">
                    {scenario.queue.map((q) => (
                      <li
                        key={q.title}
                        className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[0.56rem] font-semibold uppercase tracking-[0.14em] text-primary">
                            {q.area}
                          </span>
                          <p className="mt-0.5 font-display text-[0.94rem] font-medium leading-snug text-on-surface">
                            {q.title}
                          </p>
                          <p className="mt-0.5 text-[0.76rem] text-on-surface-variant">{q.source}</p>
                        </div>
                        <span className="inline-flex shrink-0 self-start rounded-full border border-outline-variant bg-[#F6F6F7] px-3 py-1 font-mono text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-on-surface sm:self-center">
                          {q.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {/* Range Band Comparison (echoes clapboard DecarbBand visual) */}
                {scenario.band ? (
                  <div className="mt-5 border-t border-outline-variant/70 pt-4">
                    <p className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
                      {scenario.band.caption}
                    </p>
                    <div className="mt-3 space-y-2.5">
                      {[
                        {
                          label: "Spec",
                          from: scenario.band.specFrom,
                          to: scenario.band.specTo,
                          val: scenario.band.specLabel,
                          color: "bg-[#B8BBB6]",
                        },
                        {
                          label: scenario.kind === "lots" ? "Predicted" : "Observed",
                          from: scenario.band.predFrom,
                          to: scenario.band.predTo,
                          val: scenario.band.predLabel,
                          color: "bg-primary",
                        },
                      ].map((bar) => {
                        const span = scenario.band!.max - scenario.band!.min;
                        const leftPct = ((bar.from - scenario.band!.min) / span) * 100;
                        const widthPct = ((bar.to - bar.from) / span) * 100 * bandDraw;
                        const limitPct = ((scenario.band!.limitAt - scenario.band!.min) / span) * 100;
                        return (
                          <div key={bar.label} className="grid grid-cols-[4.25rem_1fr_auto] items-center gap-2.5 sm:grid-cols-[4.5rem_1fr_7.2rem] sm:gap-3">
                            <span className="text-[0.76rem] font-medium text-on-surface-variant">
                              {bar.label}
                            </span>
                            <div className="relative h-7 rounded-md border border-[#0B0E11]/[0.07] bg-[#F7F7F5]">
                              <div
                                className={cn("absolute top-1.5 bottom-1.5 rounded-sm transition-all duration-700 ease-out", bar.color)}
                                style={{ left: `${leftPct}%`, width: `${Math.max(4, widthPct)}%` }}
                              />
                              <div
                                className="absolute -top-1 -bottom-1 w-[1.5px] bg-secondary/70"
                                style={{ left: `${limitPct}%` }}
                                aria-hidden
                              />
                            </div>
                            <span className="whitespace-nowrap text-right font-mono text-[0.66rem] text-on-surface sm:text-[0.68rem]">
                              {bar.val}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Evidence chips + Illustrative note */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {scenario.citations.map((cite) => (
                      <span
                        key={cite}
                        className="rounded-full border border-outline-variant bg-[#F7F7F5] px-2.5 py-1 font-mono text-[0.56rem] text-on-surface-variant"
                      >
                        {cite}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[0.54rem] uppercase tracking-[0.12em] text-on-surface-variant/70">
                    Illustrative
                  </span>
                </div>

                {/* Docked composer bar echoing clapboard */}
                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#0B0E11]/[0.1] bg-[#FAFAFA] px-3.5 py-2.5">
                  <span className="truncate text-[0.82rem] text-on-surface-variant/85">
                    {scenario.question}
                  </span>
                  <span className="inline-flex shrink-0 items-center rounded-lg bg-primary px-4 py-1.5 font-display text-[0.78rem] font-medium text-white">
                    Ask
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
