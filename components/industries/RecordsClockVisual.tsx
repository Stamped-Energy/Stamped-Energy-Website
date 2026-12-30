import { IndustryScrollScene } from "@/components/industries/IndustryScrollScene";
import type { IndustryModelState, IndustryRecordRow } from "@/lib/content/industry-page-types";

const INK = "#0B0E11";
const HOT = "#F75440";
const HOT_DARK = "#C2361F";
const HOT_MID = "#FBB4AB";
const GREY = "#5C6168";
const GREY_MUTED = "#8A8D91";
const GRID = "#E6E8EB";
const RULE = "#D6D8DC";
const PLATE = "#F5F5F6";
const MONO = "var(--font-mono), ui-monospace, SFMono-Regular, monospace";
const SANS = "var(--font-sans), system-ui, sans-serif";

const DEFAULT_LANE_MOTIFS = ["trace", "samples", "runs", "energy", "orders"] as const;
const DEFAULT_RUN_LABELS = ["Run 41", "Run 42", "Run 43", "Stop", "Run 44", "Run 45"] as const;
const DEFAULT_ORDER_LABELS = ["3303", "3305", "3307", "3309"] as const;

const DEFAULT_MODEL_STATES: readonly IndustryModelState[] = [
  { label: "Thermal balance", value: "Heater soak high", fillPct: 0.86, alert: true },
  { label: "Quality margin", value: "Hardness near USL", fillPct: 0.78, alert: true },
  { label: "Energy load", value: "Idle hold 142 kW", isNumeric: true, fillPct: 0.64 },
  { label: "Schedule slack", value: "Order 3307 buffered", isNumeric: true, fillPct: 0.52 },
];

type RecordsClockVisualProps = {
  rows: readonly IndustryRecordRow[];
  eventTime?: string;
  modelStates?: readonly IndustryModelState[];
};

/**
 * Full-width precision engineering diagram showing five disparate plant records on different
 * native clocks aligning onto one shared shift clock and resolving into one world model.
 * Pure SSR SVG on desktop + clean stacked layout on mobile; zero JS required.
 */
export function RecordsClockVisual({
  rows,
  eventTime = "11:40",
  modelStates = DEFAULT_MODEL_STATES,
}: RecordsClockVisualProps) {
  const lanes = rows.slice(0, 5);
  const states = modelStates.slice(0, 4);

  // Desktop SVG coordinates (viewBox 0 0 1240 444)
  // Rendered at ~1320px width -> 1.064x scale, so fontSize >= 12 renders >= 12.7px
  const LANE_L = 212;
  const LANE_R = 842;
  const LANE_W = LANE_R - LANE_L; // 630px signal span
  const ALIGN_X = LANE_L + LANE_W * 0.62; // 11:40 shared shift clock (~602.6)
  const RULER_Y = 48;
  const LANE_TOP = 66;
  const LANE_H = 70;

  const MODEL_X = 954;
  const MODEL_W = 262;
  const MODEL_Y = 66;
  const MODEL_H = 350;

  const timeTicks: readonly [number, string, boolean][] = [
    [0.05, "08:00", false],
    [0.24, "09:30", false],
    [0.43, "10:30", false],
    [0.62, eventTime, true],
    [0.81, "12:30", false],
    [0.95, "13:30", false],
  ];

  return (
    <IndustryScrollScene className="border-y border-[#D6D8DC] bg-white" start="top 85%" end="bottom 60%">
      {/* Clean hairline instrument header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E8EB] px-5 py-3.5 md:px-7">
        <span className="font-display text-[0.98rem] font-medium text-[#0B0E11]">
          Five plant records powering one world model
        </span>
        <div className="flex flex-wrap items-center gap-5 text-[0.82rem] text-[#5C6168]">
          <span className="inline-flex items-center gap-2 font-medium text-[#C2361F]">
            <span className="h-2 w-2 rounded-full bg-[#F75440]" aria-hidden />
            <span>
              Shared event (<span className="font-mono tabular-nums">{eventTime}</span>)
            </span>
          </span>
          <span>Illustrative trace</span>
        </div>
      </div>

      {/* Desktop precision SVG instrument (md+) */}
      <div className="hidden md:block">
        <svg
          viewBox="0 0 1240 444"
          className="block h-auto w-full"
          role="img"
          aria-label={`Five plant record lanes meeting at one ${eventTime} event and powering one world model`}
        >
          <defs>
            <clipPath id="irc-lanes-clip" clipPathUnits="userSpaceOnUse">
              <rect className="irc-lanes" x={LANE_L} y={0} width={LANE_W} height={444} />
            </clipPath>
            <clipPath id="irc-event-clip" clipPathUnits="userSpaceOnUse">
              <rect className="irc-event" x={0} y={0} width={1240} height={444} />
            </clipPath>
          </defs>
          {/* Shift time ruler background */}
          <rect x={LANE_L} y={14} width={LANE_W} height={36} fill={PLATE} />
          <line x1={24} y1={RULER_Y + 4} x2={LANE_R} y2={RULER_Y + 4} stroke={RULE} strokeWidth={1} />

          {/* Ruler column title */}
          <text x={24} y={37} fontFamily={SANS} fontSize={12.5} fontWeight={500} fill={GREY}>
            Floor source and native clock
          </text>

          {/* Time ticks & vertical hairline grid */}
          {timeTicks.map(([frac, lbl, isHot]) => {
            const x = LANE_L + LANE_W * frac;
            return (
              <g key={lbl}>
                <line
                  clipPath={isHot ? "url(#irc-event-clip)" : undefined}
                  x1={x}
                  y1={RULER_Y + 4}
                  x2={x}
                  y2={LANE_TOP + lanes.length * LANE_H}
                  stroke={isHot ? HOT : GRID}
                  strokeWidth={isHot ? 1.5 : 0.85}
                  strokeDasharray={isHot ? "4 3" : undefined}
                />
                <line
                  x1={x}
                  y1={RULER_Y - 1}
                  x2={x}
                  y2={RULER_Y + 4}
                  stroke={isHot ? HOT : INK}
                  strokeWidth={isHot ? 1.75 : 1}
                />
                {isHot ? (
                  <>
                    <line x1={x - 24} y1={14} x2={x + 24} y2={14} stroke={HOT} strokeWidth={2.5} />
                    <text
                      x={x}
                      y={37}
                      textAnchor="middle"
                      fontFamily={MONO}
                      fontSize={12.5}
                      fontWeight={600}
                      fill={HOT_DARK}
                    >
                      {lbl}
                    </text>
                  </>
                ) : (
                  <text x={x} y={37} textAnchor="middle" fontFamily={MONO} fontSize={12} fill={GREY}>
                    {lbl}
                  </text>
                )}
              </g>
            );
          })}

          {/* Five horizontal signal lanes + convergence bezier connectors into World Model */}
          {lanes.map((row, idx) => {
            const motif = row.laneMotif ?? DEFAULT_LANE_MOTIFS[idx] ?? "trace";
            const runLabels = row.laneLabels ?? DEFAULT_RUN_LABELS;
            const orderLabels = row.laneLabels ?? DEFAULT_ORDER_LABELS;
            const y0 = LANE_TOP + idx * LANE_H;
            const cy = y0 + LANE_H / 2;
            const targetY = MODEL_Y + 72 + idx * 56;

            return (
              <g key={row.record}>
                {idx > 0 ? (
                  <line x1={24} y1={y0} x2={LANE_R} y2={y0} stroke={GRID} strokeWidth={0.85} />
                ) : null}

                {/* Left source name & native timestamp */}
                <text x={24} y={cy - 4} fontFamily={SANS} fontSize={13.5} fontWeight={500} fill={INK}>
                  {row.shortRecord ?? row.record}
                </text>
                <text x={24} y={cy + 15} fontFamily={MONO} fontSize={12} fill={GREY}>
                  {row.clockStamp ?? "Shift log"}
                </text>

                <g clipPath="url(#irc-lanes-clip)">
                {/* Lane 0: Continuous PLC pyrometer waveform with safe band & orange excursion */}
                {motif === "trace" ? (
                  <g>
                    <rect x={LANE_L + 8} y={cy - 14} width={LANE_W - 16} height={26} fill={PLATE} />
                    <line
                      x1={LANE_L + 8}
                      y1={cy - 14}
                      x2={LANE_R - 8}
                      y2={cy - 14}
                      stroke={RULE}
                      strokeWidth={0.9}
                      strokeDasharray="3 3"
                    />
                    <path
                      d={`M ${LANE_L + 12} ${cy + 1} L ${LANE_L + 58} ${cy - 2} L ${LANE_L + 108} ${cy + 3} L ${LANE_L + 162} ${cy - 1} L ${LANE_L + 216} ${cy + 2} L ${LANE_L + 272} ${cy - 3} L ${LANE_L + 332} ${cy + 1} L ${ALIGN_X - 38} ${cy - 1}`}
                      fill="none"
                      stroke={INK}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${ALIGN_X - 38} ${cy - 1} L ${ALIGN_X - 18} ${cy - 9} L ${ALIGN_X} ${cy - 24} L ${ALIGN_X + 20} ${cy - 11} L ${ALIGN_X + 42} ${cy - 1}`}
                      fill="none"
                      stroke={HOT}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M ${ALIGN_X + 42} ${cy - 1} L ${LANE_R - 140} ${cy + 2} L ${LANE_R - 82} ${cy - 2} L ${LANE_R - 16} ${cy + 1}`}
                      fill="none"
                      stroke={INK}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                    />
                    <circle cx={ALIGN_X} cy={cy - 24} r={4} fill={HOT} stroke="#FFFFFF" strokeWidth={1.5} />
                    <text x={ALIGN_X + 10} y={cy - 18} fontFamily={MONO} fontSize={12} fontWeight={500} fill={HOT_DARK}>
                      {row.laneTag ?? "+38 °C"}
                    </text>
                  </g>
                ) : null}

                {/* Lane 1: Discrete Lab & CMM samples against spec limit */}
                {motif === "samples" ? (
                  <g>
                    <line
                      x1={LANE_L + 10}
                      y1={cy + 9}
                      x2={LANE_R - 10}
                      y2={cy + 9}
                      stroke={GREY_MUTED}
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                    {[0.07, 0.15, 0.23, 0.31, 0.39, 0.47, 0.55, 0.62, 0.70, 0.78, 0.86, 0.94].map((f, i) => {
                      const px = LANE_L + LANE_W * f;
                      const isHot = Math.abs(f - 0.62) < 0.01;
                      const py = isHot ? cy + 19 : cy - 5 + ((i * 7) % 9) - 4;
                      return (
                        <g key={i}>
                          <line x1={px} y1={cy + 9} x2={px} y2={py} stroke={isHot ? HOT_MID : GRID} strokeWidth={1} />
                          <circle
                            cx={px}
                            cy={py}
                            r={isHot ? 4.5 : 3.2}
                            fill={isHot ? HOT : INK}
                            stroke="#FFFFFF"
                            strokeWidth={1.2}
                          />
                        </g>
                      );
                    })}
                    <text x={ALIGN_X + 10} y={cy + 23} fontFamily={SANS} fontSize={12} fontWeight={500} fill={HOT_DARK}>
                      {row.laneTag ?? "Soft lot"}
                    </text>
                  </g>
                ) : null}

                {/* Lane 2: MES shift runs & trim-die stop event */}
                {motif === "runs" ? (
                  <g>
                    {[
                      [0.02, 0.16, runLabels[0], false],
                      [0.20, 0.18, runLabels[1], false],
                      [0.40, 0.17, runLabels[2], false],
                      [0.585, 0.075, runLabels[3], true],
                      [0.68, 0.14, runLabels[4], false],
                      [0.84, 0.14, runLabels[5], false],
                    ].map(([f, wf, lbl, isHot], i) => {
                      const bx = LANE_L + LANE_W * (f as number);
                      const bw = LANE_W * (wf as number);
                      return (
                        <g key={i}>
                          <rect
                            x={bx}
                            y={cy - 12}
                            width={bw}
                            height={24}
                            rx={2}
                            fill={isHot ? HOT : PLATE}
                            stroke={isHot ? HOT : RULE}
                            strokeWidth={isHot ? 0 : 0.85}
                          />
                          <text
                            x={bx + bw / 2}
                            y={cy + 4}
                            textAnchor="middle"
                            fontFamily={isHot ? SANS : MONO}
                            fontSize={12}
                            fontWeight={isHot ? 600 : 400}
                            fill={isHot ? "#FFFFFF" : INK}
                          >
                            {lbl as string}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ) : null}

                {/* Lane 3: Sub-meter 15-min kW bars */}
                {motif === "energy" ? (
                  <g>
                    {Array.from({ length: 28 }, (_, i) => {
                      const bx = LANE_L + 12 + i * 22;
                      const isHot = i >= 16 && i <= 18;
                      const bh = isHot ? 14 : 24 + ((i * 11) % 14);
                      return (
                        <rect
                          key={i}
                          x={bx}
                          y={cy + 16 - bh}
                          width={12}
                          height={bh}
                          rx={1}
                          fill={isHot ? HOT : "#B8BCC2"}
                        />
                      );
                    })}
                    <text x={ALIGN_X + 24} y={cy - 8} fontFamily={MONO} fontSize={12} fontWeight={500} fill={HOT_DARK}>
                      {row.laneTag ?? "142 kW idle"}
                    </text>
                  </g>
                ) : null}

                {/* Lane 4: ERP order schedule blocks */}
                {motif === "orders" ? (
                  <g>
                    {[
                      [0.02, 0.22, orderLabels[0], false],
                      [0.26, 0.26, orderLabels[1], false],
                      [0.54, 0.16, orderLabels[2], true],
                      [0.72, 0.26, orderLabels[3], false],
                    ].map(([f, wf, lbl, isHot], i) => {
                      const bx = LANE_L + LANE_W * (f as number);
                      const bw = LANE_W * (wf as number);
                      return (
                        <g key={i}>
                          <rect
                            x={bx}
                            y={cy - 12}
                            width={bw}
                            height={24}
                            rx={2}
                            fill={isHot ? "#FFF2F0" : PLATE}
                            stroke={isHot ? HOT : RULE}
                            strokeWidth={isHot ? 1.25 : 0.85}
                          />
                          <text
                            x={bx + bw / 2}
                            y={cy + 4}
                            textAnchor="middle"
                            fontFamily={MONO}
                            fontSize={12}
                            fontWeight={isHot ? 600 : 400}
                            fill={isHot ? HOT_DARK : INK}
                          >
                            {lbl as string}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ) : null}

                </g>

                {/* Right-edge alignment node + bezier convergence into World Model */}
                <circle className="irc-node" cx={LANE_R} cy={cy} r={3} fill={INK} />
                <path
                  className="irc-link"
                  pathLength={1}
                  d={`M ${LANE_R} ${cy} C ${LANE_R + 52} ${cy}, ${MODEL_X - 52} ${targetY}, ${MODEL_X} ${targetY}`}
                  fill="none"
                  stroke={idx <= 1 ? HOT : "#B8BCC2"}
                  strokeWidth={idx <= 1 ? 1.4 : 1}
                  strokeOpacity={idx <= 1 ? 0.9 : 0.8}
                />
                <circle className="irc-node" cx={MODEL_X} cy={targetY} r={3} fill={idx <= 1 ? HOT : INK} />
              </g>
            );
          })}

          <g className="irc-model">
          {/* World model architectural readout plate (no nested rounded box chrome) */}
          <rect x={MODEL_X} y={MODEL_Y} width={MODEL_W} height={MODEL_H} fill={PLATE} />
          <line x1={MODEL_X} y1={MODEL_Y} x2={MODEL_X + MODEL_W} y2={MODEL_Y} stroke={INK} strokeWidth={2} />
          <line x1={MODEL_X} y1={MODEL_Y} x2={MODEL_X} y2={MODEL_Y + MODEL_H} stroke={RULE} strokeWidth={1} />

          <text x={MODEL_X + 20} y={MODEL_Y + 32} fontFamily={SANS} fontSize={15} fontWeight={600} fill={INK}>
            One world model
          </text>
          <text x={MODEL_X + 20} y={MODEL_Y + 52} fontFamily={MONO} fontSize={12} fill={GREY}>
            {`${eventTime} plant state`}
          </text>
          <line
            x1={MODEL_X + 20}
            y1={MODEL_Y + 66}
            x2={MODEL_X + MODEL_W - 20}
            y2={MODEL_Y + 66}
            stroke={RULE}
            strokeWidth={1}
          />

          {states.map((st, idx) => {
            const sy = MODEL_Y + 94 + idx * 58;
            const barW = MODEL_W - 40;
            return (
              <g key={st.label}>
                <text x={MODEL_X + 20} y={sy} fontFamily={SANS} fontSize={12.5} fontWeight={500} fill={INK}>
                  {st.label}
                </text>
                <text
                  x={MODEL_X + 20}
                  y={sy + 17}
                  fontFamily={st.isNumeric ? MONO : SANS}
                  fontSize={12}
                  fill={st.alert ? HOT_DARK : GREY}
                >
                  {st.value}
                </text>
                <rect x={MODEL_X + 20} y={sy + 26} width={barW} height={5} rx={1} fill={RULE} />
                <rect
                  x={MODEL_X + 20}
                  y={sy + 26}
                  width={Math.round(barW * st.fillPct)}
                  height={5}
                  rx={1}
                  fill={st.alert ? HOT : INK}
                />
              </g>
            );
          })}

          <text x={MODEL_X + 20} y={MODEL_Y + MODEL_H - 18} fontFamily={SANS} fontSize={12} fill={GREY}>
            Ready for all four agents
          </text>
          </g>
        </svg>
      </div>

      {/* Mobile clean stacked layout (< md) */}
      <ul className="divide-y divide-[#E6E8EB] md:hidden">
        {lanes.map((row) => (
          <li key={row.record} className="px-4 py-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-[0.95rem] font-medium text-[#0B0E11]">
                {row.shortRecord ?? row.record}
              </p>
              <span className="font-mono text-[0.8rem] text-[#C2361F]">{row.clockStamp ?? eventTime}</span>
            </div>
            <p className="mt-1 text-[0.88rem] leading-5 text-[#5C6168]">
              {row.signalReadout ?? row.tellsModel}
            </p>
          </li>
        ))}
        <li className="border-t-2 border-[#0B0E11] bg-[#F5F5F6] px-4 py-4">
          <p className="font-display text-[0.98rem] font-medium text-[#0B0E11]">One world model</p>
          <p className="mt-1 text-[0.85rem] leading-5 text-[#5C6168]">
            <span className="font-mono tabular-nums text-[#0B0E11]">{eventTime}</span> plant state:{" "}
            {states.map((s) => s.label.toLowerCase()).join(", ")} linked
          </p>
        </li>
      </ul>
    </IndustryScrollScene>
  );
}
