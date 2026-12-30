import { IndustryScrollScene } from "@/components/industries/IndustryScrollScene";
import type { IndustryWorkedDecision as WorkedData } from "@/lib/content/industry-page-types";

import type { CSSProperties } from "react";

type IndustryWorkedDecisionProps = {
  worked: WorkedData;
};

const ILLUSTRATIVE = "Illustrative example of a tested decision, not a measured customer result.";
const MONO = "var(--font-mono), ui-monospace, SFMono-Regular, monospace";
const SANS = "var(--font-sans), system-ui, sans-serif";

type VerifyStep = {
  n: number;
  label: string;
  shortLabel: string;
  from: number;
  to: number;
  stops?: number;
  why?: string;
  shortWhy?: string;
  best?: boolean;
};

function buildVerifySteps(worked: WorkedData): VerifyStep[] {
  const total = worked.tested;
  const safe = worked.passed;
  const stopped = Math.max(0, total - safe);

  const s1 = Math.ceil(stopped * 0.37);
  const s2 = Math.ceil((stopped - s1) * 0.58);
  const s3 = Math.max(0, stopped - s1 - s2);

  const limits = [
    { name: "thermal", short: "thermal", stops: s1, why: "limit hit", shortWhy: "hit" },
    { name: "load", short: "load", stops: s2, why: "overload", shortWhy: "load" },
    { name: "spec", short: "spec", stops: s3, why: "out of spec", shortWhy: "spec" },
  ].filter((l) => l.stops > 0);

  let left = total;
  const steps: VerifyStep[] = [{ n: total, label: "tried", shortLabel: "tried", from: 0, to: 0 }];
  for (const l of limits) {
    const from = total - left;
    left -= l.stops;
    steps.push({
      n: left,
      label: `pass ${l.name}`,
      shortLabel: l.short,
      from,
      to: total - left,
      stops: l.stops,
      why: l.why,
      shortWhy: l.shortWhy,
    });
  }
  steps.push({
    n: safe,
    label: worked.bestLabel || `Best of ${safe} safe`,
    shortLabel: "best",
    from: total - safe,
    to: total,
    best: true,
  });
  return steps;
}

function CountedVerifyChart({ worked }: { worked: WorkedData }) {
  const steps = buildVerifySteps(worked);
  const total = worked.tested;
  const per = 3;
  const rows = Math.ceil(total / per);
  const cols = steps.length;

  // Desktop SVG (sm+): 542 x 424, rendered ~600px+ -> fontSize >= 12.5 renders >= 13.8px
  const cw = 94;
  const gut = 18;
  const W = cols * cw + (cols - 1) * gut;
  const top = 80;
  const D = 20;
  const px = 30;
  const py = 31;
  const gridBot = top + (rows - 1) * py + D;
  const H = gridBot + 36;

  // Compact mobile SVG (< sm): 330 x 304, rendered ~318px -> fontSize >= 12.5 renders >= 12.0px
  const mcw = 56;
  const mgut = 12;
  const MW = cols * mcw + (cols - 1) * mgut;
  const mTop = 64;
  const mD = 14;
  const mpx = 19;
  const mpy = 21;
  const mGridBot = mTop + (rows - 1) * mpy + mD;
  const MH = mGridBot + 28;

  const ariaLabel = `${worked.tested} fixes tried on the world model, ${worked.stopped} stopped by signed limits, ${worked.passed} safe, ${worked.bestLabel} selected for approval`;

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="hidden h-auto w-full sm:block" role="img" aria-label={ariaLabel}>
        {steps.map((q, g) => {
          const x0 = g * (cw + gut);
          const tone = q.best ? "#C2361F" : "#0B0E11";
          const shown = q.best ? total : total - q.from;
          const partial = shown % per;
          const groupRows = Math.ceil(shown / per);

          return (
            <g key={q.label} className="ivc-col" style={{ ["--i" as string]: g } as CSSProperties}>
              <line x1={x0} y1={2} x2={x0 + cw} y2={2} stroke={q.best ? "#F75440" : "#0B0E11"} strokeWidth={2} />
              <text
                x={x0}
                y={36}
                fontFamily={MONO}
                fontSize={28}
                fontWeight={500}
                fill={tone}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {q.n}
              </text>
              <text x={x0} y={56} fontFamily={SANS} fontSize={13} fontWeight={500} fill={tone}>
                {q.label}
              </text>

              {Array.from({ length: shown }, (_, j) => {
                const i = q.best ? j : q.from + j;
                const local = !partial ? Math.floor(j / per) : j < partial ? 0 : 1 + Math.floor((j - partial) / per);
                const row = rows - groupRows + local;
                const col = !partial ? j % per : j < partial ? j : (j - partial) % per;
                const cx = x0 + D / 2 + col * px;
                const cy = top + D / 2 + row * py;

                if (q.best && row === rows - 1 && col === 0) {
                  return <circle key={j} cx={cx} cy={cy} r={D / 2} fill="#F75440" />;
                }
                if (i >= q.to || (q.best && i >= q.from)) {
                  return (
                    <g key={j}>
                      <circle cx={cx} cy={cy} r={D / 2} fill="#0B0E11" />
                      <circle cx={cx} cy={cy} r={D * 0.18} fill="#FFFFFF" />
                    </g>
                  );
                }
                return (
                  <circle key={j} cx={cx} cy={cy} r={D / 2 - 0.8} fill="none" stroke="#8A8D91" strokeWidth={1.25} />
                );
              })}

              {q.stops ? (
                <text x={x0} y={gridBot + 24} fontFamily={SANS} fontSize={12.5} fill="#5C6168">
                  <tspan fontFamily={MONO}>{q.stops}</tspan> {q.why}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <svg viewBox={`0 0 ${MW} ${MH}`} className="block h-auto w-full sm:hidden" role="img" aria-label={ariaLabel}>
        {steps.map((q, g) => {
          const x0 = g * (mcw + mgut);
          const tone = q.best ? "#C2361F" : "#0B0E11";
          const shown = q.best ? total : total - q.from;
          const partial = shown % per;
          const groupRows = Math.ceil(shown / per);

          return (
            <g key={q.label} className="ivc-col" style={{ ["--i" as string]: g } as CSSProperties}>
              <line x1={x0} y1={2} x2={x0 + mcw} y2={2} stroke={q.best ? "#F75440" : "#0B0E11"} strokeWidth={2} />
              <text
                x={x0}
                y={28}
                fontFamily={MONO}
                fontSize={21}
                fontWeight={500}
                fill={tone}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {q.n}
              </text>
              <text x={x0} y={46} fontFamily={SANS} fontSize={13} fontWeight={500} fill={tone}>
                {q.shortLabel}
              </text>

              {Array.from({ length: shown }, (_, j) => {
                const i = q.best ? j : q.from + j;
                const local = !partial ? Math.floor(j / per) : j < partial ? 0 : 1 + Math.floor((j - partial) / per);
                const row = rows - groupRows + local;
                const col = !partial ? j % per : j < partial ? j : (j - partial) % per;
                const cx = x0 + mD / 2 + col * mpx;
                const cy = mTop + mD / 2 + row * mpy;

                if (q.best && row === rows - 1 && col === 0) {
                  return <circle key={j} cx={cx} cy={cy} r={mD / 2} fill="#F75440" />;
                }
                if (i >= q.to || (q.best && i >= q.from)) {
                  return (
                    <g key={j}>
                      <circle cx={cx} cy={cy} r={mD / 2} fill="#0B0E11" />
                      <circle cx={cx} cy={cy} r={mD * 0.2} fill="#FFFFFF" />
                    </g>
                  );
                }
                return (
                  <circle key={j} cx={cx} cy={cy} r={mD / 2 - 0.7} fill="none" stroke="#8A8D91" strokeWidth={1.15} />
                );
              })}

              {q.stops ? (
                <text x={x0} y={mGridBot + 20} fontFamily={SANS} fontSize={13} fill="#5C6168">
                  <tspan fontFamily={MONO}>-{q.stops}</tspan>
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </>
  );
}

/**
 * Light-surface worked decision band matching v6 editorial chart craft:
 * Counted fix chart on left + approval record on right + 5-stage lifecycle strip below.
 * Zero pills, zero fake buttons, zero clipping on mobile, 100% SSR readable without JS.
 */
export function IndustryWorkedDecision({ worked }: IndustryWorkedDecisionProps) {
  const cleanTag = worked.tag.replace(/\s*·\s*/g, ", ");
  const lifecycle = [
    { stage: "Noticed", note: "Shift logs and live tags", active: false, done: true },
    { stage: "Proposed", note: worked.bestLabel || `Best of ${worked.passed} safe`, active: false, done: true },
    { stage: "Waiting", note: "Plant team signs", active: true, done: false },
    { stage: "Measuring", note: "Next production lots", active: false, done: false },
    { stage: "Verdict", note: "Recorded against baseline", active: false, done: false },
  ] as const;

  return (
    <section data-nav-theme="light" className="bg-[#F5F5F6] py-20 text-[#0B0E11] md:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,26rem)] lg:items-end lg:gap-12">
          <h2 className="max-w-[20ch] font-display text-[clamp(2rem,4.4vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-[#0B0E11]">
            {worked.sectionHeading}
          </h2>
          <p className="max-w-[42ch] text-[1.05rem] leading-7 text-[#5C6168] lg:pb-1">
            {worked.sectionIntro}
          </p>
        </div>

        <div className="mt-12 border-y border-[#D6D8DC] bg-white">
          <div className="grid lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col justify-between gap-6 bg-[#FAFAFB] p-5 sm:p-6 md:p-8 lg:border-r lg:border-[#E6E8EB]">
              <div className="min-w-0">
                <p className="font-display text-[0.98rem] font-medium text-[#0B0E11]">
                  <span className="font-mono tabular-nums">{worked.tested}</span> fixes tried on the model,{" "}
                  <span className="font-mono tabular-nums">{worked.passed}</span> cleared every limit
                </p>
                <IndustryScrollScene className="mt-6" start="top 90%" end="bottom 60%">
                  <CountedVerifyChart worked={worked} />
                </IndustryScrollScene>
              </div>
              <p className="text-[0.85rem] leading-5 text-[#5C6168]">
                Solid marks clear the limit. Open circles stop at that limit. The orange mark is the best of the{" "}
                <span className="font-mono tabular-nums">{worked.passed}</span> safe options.
              </p>
            </div>

            <article className="flex min-w-0 flex-col justify-between bg-white p-5 sm:p-6 md:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[0.88rem] font-medium text-[#5C6168]">{cleanTag}</p>
                  <p className="inline-flex items-center gap-2 text-[0.86rem] font-medium text-[#C2361F]">
                    <span className="h-2 w-2 rounded-full bg-[#F75440]" aria-hidden />
                    Needs a decision
                  </p>
                </div>

                <h3 className="mt-4 font-display text-[1.35rem] font-medium leading-[1.2] tracking-[-0.025em] text-[#0B0E11] md:text-[1.6rem]">
                  {worked.headline}
                </h3>

                <dl className="mt-6 space-y-4 border-t border-[#E6E8EB] pt-5 text-[0.96rem] leading-6">
                  <div>
                    <dt className="font-display font-medium text-[#0B0E11]">What we found</dt>
                    <dd className="mt-1 text-[#5C6168]">{worked.found}</dd>
                  </div>
                  <div>
                    <dt className="font-display font-medium text-[#0B0E11]">The opportunity</dt>
                    <dd className="mt-1 text-[#5C6168]">{worked.opportunity}</dd>
                  </div>
                  <div>
                    <dt className="font-display font-medium text-[#0B0E11]">How we capture it</dt>
                    <dd className="mt-1 text-[#5C6168]">{worked.capture}</dd>
                  </div>
                </dl>

                <div className="mt-6 border-t border-[#E6E8EB] pt-5">
                  <p className="font-display text-[0.92rem] font-medium text-[#0B0E11]">Signed limits checked</p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {worked.limits.map((limit) => (
                      <li key={limit} className="flex items-start gap-2 text-[0.88rem] leading-5 text-[#5C6168]">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B0E11]" aria-hidden />
                        <span>{limit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#E6E8EB] pt-4 text-[0.88rem]">
                <span className="text-[#5C6168]">Operator sign-off</span>
                <span className="font-display font-medium text-[#0B0E11]">
                  Approve <span className="mx-1.5 text-[#D6D8DC]">/</span>{" "}
                  <span className="font-normal text-[#5C6168]">Change the value</span>{" "}
                  <span className="mx-1.5 text-[#D6D8DC]">/</span>{" "}
                  <span className="font-normal text-[#5C6168]">Decline</span>
                </span>
              </div>
            </article>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[#E6E8EB] bg-white px-5 py-5 sm:grid-cols-5 sm:px-6 md:px-8">
            {lifecycle.map((item, idx) => (
              <div key={item.stage} className={`min-w-0 ${idx === lifecycle.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}>
                <div
                  className={
                    item.active
                      ? "h-[2.5px] w-full bg-[#F75440]"
                      : item.done
                        ? "h-[2px] w-full bg-[#0B0E11]"
                        : "h-[1.5px] w-full bg-[#E6E8EB]"
                  }
                />
                <p
                  className={
                    item.active
                      ? "mt-2.5 font-display text-[0.9rem] font-medium text-[#C2361F]"
                      : "mt-2.5 font-display text-[0.9rem] font-medium text-[#0B0E11]"
                  }
                >
                  {item.stage}
                </p>
                <p className="mt-0.5 text-[0.82rem] leading-5 text-[#5C6168]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-4 text-left text-[0.9rem] text-[#5C6168] sm:text-right">{ILLUSTRATIVE}</p>
      </div>
    </section>
  );
}
