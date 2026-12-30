import type { IndustryWorkedDecision as WorkedData } from "@/lib/content/industry-page-types";

type IndustryWorkedDecisionProps = {
  worked: WorkedData;
};

const ILLUSTRATIVE = "Illustrative example of a tested decision, not a measured customer result.";

type VerifyStep = {
  n: number;
  label: string;
  from: number;
  to: number;
  stops?: number;
  why?: string;
  best?: boolean;
};

function buildVerifySteps(worked: WorkedData): VerifyStep[] {
  const total = worked.tested;
  const safe = worked.passed;
  const stopped = Math.max(0, total - safe);

  // Split stopped candidates across 3 signed-limit checks matching the library verify() pattern
  const s1 = Math.ceil(stopped * 0.37);
  const s2 = Math.ceil((stopped - s1) * 0.58);
  const s3 = Math.max(0, stopped - s1 - s2);

  const limits = [
    { name: "thermal", stops: s1, why: "limit hit" },
    { name: "load", stops: s2, why: "overload" },
    { name: "spec", stops: s3, why: "out of spec" },
  ].filter((l) => l.stops > 0);

  let left = total;
  const steps: VerifyStep[] = [{ n: total, label: "tried", from: 0, to: 0 }];
  for (const l of limits) {
    const from = total - left;
    left -= l.stops;
    steps.push({
      n: left,
      label: `pass ${l.name}`,
      from,
      to: total - left,
      stops: l.stops,
      why: l.why,
    });
  }
  steps.push({
    n: safe,
    label: worked.bestLabel || `Best of ${safe} safe`,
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

  const cw = 94;
  const gut = 18;
  const W = cols * cw + (cols - 1) * gut;
  const top = 78;
  const D = 21;
  const px = 30;
  const py = 31;
  const gridBot = top + (rows - 1) * py + D;
  const H = gridBot + 36;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full min-w-[460px]"
      role="img"
      aria-label={`${worked.tested} fixes tried on the world model, ${worked.stopped} stopped by signed limits, ${worked.passed} safe, ${worked.bestLabel} selected for approval`}
    >
      {steps.map((q, g) => {
        const x0 = g * (cw + gut);
        const tone = q.best ? "#C2361F" : "#0B0E11";
        const shown = q.best ? total : total - q.from;
        const partial = shown % per;
        const groupRows = Math.ceil(shown / per);

        return (
          <g key={q.label}>
            <line x1={x0} y1={2} x2={x0 + cw} y2={2} stroke={q.best ? "#F75440" : "#0B0E11"} strokeWidth={2.5} />
            <text x={x0} y={36} fontSize={30} fontWeight={500} fill={tone} style={{ fontVariantNumeric: "tabular-nums" }}>
              {q.n}
            </text>
            <text x={x0} y={56} fontSize={13.5} fontWeight={500} fill={tone}>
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
              return <circle key={j} cx={cx} cy={cy} r={D / 2 - 0.8} fill="none" stroke="#5C6168" strokeWidth={1.4} />;
            })}

            {q.stops ? (
              <text x={x0} y={gridBot + 24} fontSize={12.5} fill="#5C6168">
                {q.stops} {q.why}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Light-surface worked decision band matching design-library/reference/deck-check.jpg:
 * Counted fix chart on left + faithful approval card on right + 5-stage lifecycle strip below.
 * Zero orange on obsidian, 100% SSR readable without JS.
 */
export function IndustryWorkedDecision({ worked }: IndustryWorkedDecisionProps) {
  const cleanTag = worked.tag.replace(/\s*·\s*/g, ", ");
  const lifecycle = [
    { stage: "Noticed", note: "Shift logs and live tags", active: false, done: true },
    { stage: "Proposed", note: `Best of ${worked.tested} fixes`, active: false, done: true },
    { stage: "Waiting", note: "Plant team signs", active: true, done: false },
    { stage: "Measuring", note: "Next production lots", active: false, done: false },
    { stage: "Verdict", note: "Recorded against baseline", active: false, done: false },
  ] as const;

  return (
    <section data-nav-theme="light" className="bg-[#F6F6F7] py-20 text-on-surface md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <h2 className="max-w-[22ch] font-display text-[clamp(2rem,4.5vw,3.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-on-surface">
          {worked.sectionHeading}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[1.05rem] leading-7 text-on-surface-variant">{worked.sectionIntro}</p>

        <div className="mt-12 overflow-hidden rounded-2xl border border-outline-variant bg-white">
          <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <div className="flex flex-col justify-center gap-6 bg-[#F6F6F7] p-6 md:p-8 lg:border-r lg:border-outline-variant">
              <div>
                <p className="font-display text-[0.95rem] font-medium text-on-surface">
                  {worked.tested} fixes tried on the model, {worked.passed} cleared every limit
                </p>
                <div className="mt-6 overflow-x-auto pb-1">
                  <CountedVerifyChart worked={worked} />
                </div>
              </div>
              <p className="text-[0.85rem] leading-5 text-[#5C6168]">
                Solid marks clear the limit. Open circles stop at that limit. The orange mark is the best of the {worked.passed} safe options.
              </p>
            </div>

            <article className="flex flex-col justify-between bg-white p-6 md:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display text-[0.9rem] font-medium text-[#5C6168]">{cleanTag}</p>
                  <span className="rounded bg-[#FFF2F0] px-2.5 py-1 font-display text-[0.82rem] font-medium text-[#C2361F]">
                    Needs a decision
                  </span>
                </div>

                <h3 className="mt-4 font-display text-[1.35rem] font-medium leading-[1.2] tracking-[-0.025em] text-on-surface md:text-[1.6rem]">
                  {worked.headline}
                </h3>

                <dl className="mt-6 space-y-4 border-t border-outline-variant pt-5 text-[0.96rem] leading-6">
                  <div>
                    <dt className="font-display font-medium text-on-surface">What we found</dt>
                    <dd className="mt-1 text-on-surface-variant">{worked.found}</dd>
                  </div>
                  <div>
                    <dt className="font-display font-medium text-on-surface">The opportunity</dt>
                    <dd className="mt-1 text-on-surface-variant">{worked.opportunity}</dd>
                  </div>
                  <div>
                    <dt className="font-display font-medium text-on-surface">How we capture it</dt>
                    <dd className="mt-1 text-on-surface-variant">{worked.capture}</dd>
                  </div>
                </dl>

                <div className="mt-6 border-t border-outline-variant pt-5">
                  <p className="font-display text-[0.92rem] font-medium text-on-surface">Signed limits checked</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.92rem] leading-6 text-on-surface-variant">
                    {worked.limits.map((limit) => (
                      <li key={limit}>{limit}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-2.5 border-t border-outline-variant pt-5" aria-hidden>
                <span className="rounded bg-primary px-4 py-2 font-display text-[0.88rem] font-medium text-white">
                  Approve
                </span>
                <span className="rounded border border-outline-variant bg-white px-4 py-2 font-display text-[0.88rem] font-medium text-on-surface">
                  Change the value
                </span>
                <span className="rounded border border-outline-variant bg-white px-4 py-2 font-display text-[0.88rem] font-medium text-on-surface-variant">
                  Decline
                </span>
              </div>
            </article>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-outline-variant bg-white px-6 py-5 sm:grid-cols-5 md:px-8">
            {lifecycle.map((item) => (
              <div key={item.stage} className="min-w-0">
                <div
                  className={
                    item.active
                      ? "h-[2.5px] w-full bg-primary"
                      : item.done
                        ? "h-[2px] w-full bg-on-surface"
                        : "h-[2px] w-full bg-outline-variant"
                  }
                />
                <p
                  className={
                    item.active
                      ? "mt-2.5 font-display text-[0.9rem] font-medium text-[#C2361F]"
                      : "mt-2.5 font-display text-[0.9rem] font-medium text-on-surface"
                  }
                >
                  {item.stage}
                </p>
                <p className="mt-0.5 text-[0.82rem] leading-5 text-[#5C6168]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-4 text-right text-[0.85rem] text-[#5C6168]">{ILLUSTRATIVE}</p>
      </div>
    </section>
  );
}
