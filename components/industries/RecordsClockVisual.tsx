import type { IndustryRecordRow } from "@/lib/content/industry-page-types";

const INK = "#0B0E11";
const HOT = "#F75440";
const HOT_DARK = "#C2361F";
const HOT_TINT = "#FFF2F0";
const HOT_MID = "#FBB4AB";
const GREY = "#5C6168";
const GREY_LIGHT = "#9CA3AF";
const GRID = "#ECEEF0";
const RULE = "#E5E7EB";
const MONO = "var(--font-mono), ui-monospace, SFMono-Regular, monospace";
const SANS = "var(--font-sans), system-ui, sans-serif";

type RecordsClockVisualProps = {
  rows: readonly IndustryRecordRow[];
};

/**
 * Full-width precision engineering diagram showing five disparate plant records on different
 * native clocks aligning onto one shared shift clock (11:40) and resolving into one world model.
 * Pure SSR SVG on desktop + clean stacked card layout on mobile; zero JS required.
 */
export function RecordsClockVisual({ rows }: RecordsClockVisualProps) {
  const lanes = rows.slice(0, 5);

  // Desktop SVG coordinates (viewBox 0 0 1240 430)
  const LANE_L = 204;
  const LANE_R = 840;
  const LANE_W = LANE_R - LANE_L; // 636px signal span
  const ALIGN_X = LANE_L + LANE_W * 0.62; // 11:40 shared shift clock (~598.3)
  const RULER_Y = 44;
  const LANE_TOP = 64;
  const LANE_H = 68;

  const MODEL_X = 958;
  const MODEL_W = 258;
  const MODEL_Y = 66;
  const MODEL_H = 336;

  const timeTicks: readonly [number, string, boolean][] = [
    [0.05, "08:00", false],
    [0.24, "09:30", false],
    [0.43, "10:30", false],
    [0.62, "11:40", true],
    [0.81, "12:30", false],
    [0.96, "13:30", false],
  ];

  const modelStates: readonly { label: string; value: string; fillPct: number; alert?: boolean }[] = [
    { label: "Thermal balance", value: "Heater soak high", fillPct: 0.86, alert: true },
    { label: "Quality margin", value: "Hardness near USL", fillPct: 0.78, alert: true },
    { label: "Energy load", value: "Idle hold 142 kW", fillPct: 0.64 },
    { label: "Schedule slack", value: "Order 3307 buffered", fillPct: 0.52 },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6E8EB] bg-white">
      {/* Instrument top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEEF0] bg-[#FAFAFB] px-5 py-3.5 md:px-7">
        <div className="flex items-center gap-3">
          <span className="font-display text-[0.95rem] font-medium text-[#0B0E11]">
            Five plant records aligned onto one shift clock
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4 font-mono text-[0.72rem] text-[#5C6168]">
          <span className="inline-flex items-center gap-1.5 text-[#C2361F]">
            <span className="h-2 w-2 rounded-full bg-[#F75440]" aria-hidden />
            Shared event (11:40)
          </span>
          <span>Illustrative trace</span>
        </div>
      </div>

      {/* Desktop precision SVG instrument (md+) */}
      <div className="hidden md:block">
        <svg
          viewBox="0 0 1240 432"
          className="block h-auto w-full"
          role="img"
          aria-label="Five plant record lanes (PLC, lab sheets, MES, sub-meters, ERP) aligning on one shared 11:40 shift clock and converging into one world model"
        >
          {/* Shift time ruler background */}
          <rect x={LANE_L} y={14} width={LANE_W} height={34} fill="#FAFAFB" />
          <line x1={24} y1={RULER_Y + 6} x2={LANE_R} y2={RULER_Y + 6} stroke={RULE} strokeWidth={1} />

          {/* Ruler column title */}
          <text x={28} y={36} fontFamily={SANS} fontSize={11.5} fontWeight={500} fill={GREY}>
            Floor source &amp; native clock
          </text>

          {/* Time ticks & vertical hairline grid */}
          {timeTicks.map(([frac, lbl, isHot]) => {
            const x = LANE_L + LANE_W * frac;
            return (
              <g key={lbl}>
                <line
                  x1={x}
                  y1={RULER_Y + 6}
                  x2={x}
                  y2={LANE_TOP + lanes.length * LANE_H}
                  stroke={isHot ? HOT : GRID}
                  strokeWidth={isHot ? 1.5 : 1}
                  strokeDasharray={isHot ? "4 3" : undefined}
                />
                {isHot ? (
                  <>
                    <rect x={x - 32} y={18} width={64} height={22} rx={11} fill={HOT} />
                    <text x={x} y={33} textAnchor="middle" fontFamily={MONO} fontSize={11} fontWeight={600} fill="#FFFFFF">
                      {lbl}
                    </text>
                  </>
                ) : (
                  <text x={x} y={34} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={GREY}>
                    {lbl}
                  </text>
                )}
              </g>
            );
          })}

          {/* Five horizontal signal lanes + convergence bezier connectors into World Model */}
          {lanes.map((row, idx) => {
            const y0 = LANE_TOP + idx * LANE_H;
            const cy = y0 + LANE_H / 2;
            const targetY = MODEL_Y + 68 + idx * 54;

            return (
              <g key={row.record}>
                {/* Subtle lane divider */}
                {idx > 0 ? (
                  <line x1={24} y1={y0} x2={LANE_R} y2={y0} stroke={GRID} strokeWidth={1} />
                ) : null}

                {/* Left source name & native timestamp */}
                <text x={28} y={cy - 4} fontFamily={SANS} fontSize={13.5} fontWeight={500} fill={INK}>
                  {row.shortRecord ?? row.record}
                </text>
                <text x={28} y={cy + 14} fontFamily={MONO} fontSize={11} fill={GREY}>
                  {row.clockStamp ?? "Shift log"}
                </text>

                {/* Lane 0: Continuous PLC pyrometer waveform with safe band & orange excursion */}
                {idx === 0 ? (
                  <g>
                    <rect x={LANE_L + 8} y={cy - 14} width={LANE_W - 16} height={26} fill="#F6F6F7" />
                    <line x1={LANE_L + 8} y1={cy - 14} x2={LANE_R - 8} y2={cy - 14} stroke="#D6D8DC" strokeWidth={1} strokeDasharray="3 3" />
                    <path
                      d={`M ${LANE_L + 12} ${cy + 1} L ${LANE_L + 58} ${cy - 2} L ${LANE_L + 108} ${cy + 3} L ${LANE_L + 162} ${cy - 1} L ${LANE_L + 216} ${cy + 2} L ${LANE_L + 272} ${cy - 3} L ${LANE_L + 332} ${cy + 1} L ${ALIGN_X - 38} ${cy - 1}`}
                      fill="none"
                      stroke={INK}
                      strokeWidth={1.7}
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
                      strokeWidth={1.7}
                      strokeLinecap="round"
                    />
                    <circle cx={ALIGN_X} cy={cy - 24} r={4} fill={HOT} stroke="#FFFFFF" strokeWidth={1.5} />
                    <text x={ALIGN_X + 10} y={cy - 19} fontFamily={MONO} fontSize={10.5} fill={HOT_DARK}>
                      +38 °C
                    </text>
                  </g>
                ) : null}

                {/* Lane 1: Discrete Lab & CMM samples against spec limit */}
                {idx === 1 ? (
                  <g>
                    <line x1={LANE_L + 10} y1={cy + 9} x2={LANE_R - 10} y2={cy + 9} stroke={GREY_LIGHT} strokeWidth={1} strokeDasharray="3 3" />
                    {[0.07, 0.15, 0.23, 0.31, 0.39, 0.47, 0.55, 0.62, 0.70, 0.78, 0.86, 0.94].map((f, i) => {
                      const px = LANE_L + LANE_W * f;
                      const isHot = Math.abs(f - 0.62) < 0.01;
                      const py = isHot ? cy + 19 : cy - 5 + ((i * 7) % 9) - 4;
                      return (
                        <g key={i}>
                          <line x1={px} y1={cy + 9} x2={px} y2={py} stroke={isHot ? HOT_MID : "#E5E7EB"} strokeWidth={1} />
                          <circle cx={px} cy={py} r={isHot ? 4.5 : 3.2} fill={isHot ? HOT : INK} stroke="#FFFFFF" strokeWidth={1.2} />
                        </g>
                      );
                    })}
                    <text x={ALIGN_X + 10} y={cy + 22} fontFamily={MONO} fontSize={10.5} fill={HOT_DARK}>
                      Soft lot
                    </text>
                  </g>
                ) : null}

                {/* Lane 2: MES shift runs & trim-die stop event */}
                {idx === 2 ? (
                  <g>
                    {[
                      [0.02, 0.16, "Run 41", false],
                      [0.20, 0.18, "Run 42", false],
                      [0.40, 0.17, "Run 43", false],
                      [0.585, 0.075, "Stop", true],
                      [0.68, 0.14, "Run 44", false],
                      [0.84, 0.14, "Run 45", false],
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
                            rx={4}
                            fill={isHot ? HOT : "#E5E7EB"}
                          />
                          <text
                            x={bx + bw / 2}
                            y={cy + 4}
                            textAnchor="middle"
                            fontFamily={MONO}
                            fontSize={10.5}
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
                {idx === 3 ? (
                  <g>
                    {Array.from({ length: 28 }, (_, i) => {
                      const bx = LANE_L + 12 + i * 22;
                      const isHot = i >= 16 && i <= 18;
                      const bh = isHot ? 14 : 24 + ((i * 11) % 14);
                      return (
                        <rect
                          key={i}
                          x={bx}
                          y={cy + 20 - bh}
                          width={14}
                          height={bh}
                          rx={2}
                          fill={isHot ? HOT : "#272A2E"}
                          opacity={isHot ? 1 : 0.78}
                        />
                      );
                    })}
                  </g>
                ) : null}

                {/* Lane 4: ERP & CMMS order cards */}
                {idx === 4 ? (
                  <g>
                    {[
                      [0.025, "3303", false],
                      [0.16, "3304", false],
                      [0.295, "3305", false],
                      [0.435, "3306", false],
                      [0.575, "3307", true],
                      [0.715, "3308", false],
                      [0.855, "3309", false],
                    ].map(([f, code, isHot], i) => {
                      const bx = LANE_L + LANE_W * (f as number);
                      const bw = 56;
                      return (
                        <g key={i}>
                          <rect
                            x={bx}
                            y={cy - 12}
                            width={bw}
                            height={24}
                            rx={4}
                            fill={isHot ? HOT_TINT : "#FFFFFF"}
                            stroke={isHot ? HOT : "#D6D8DC"}
                            strokeWidth={isHot ? 1.6 : 1.1}
                          />
                          <text
                            x={bx + bw / 2}
                            y={cy + 4}
                            textAnchor="middle"
                            fontFamily={MONO}
                            fontSize={10.5}
                            fontWeight={isHot ? 600 : 400}
                            fill={isHot ? HOT_DARK : GREY}
                          >
                            {code as string}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ) : null}

                {/* Smooth hairline convergence curve from lane end -> World Model state plate */}
                <path
                  d={`M ${LANE_R + 6} ${cy} C ${LANE_R + 58} ${cy}, ${MODEL_X - 58} ${targetY}, ${MODEL_X - 6} ${targetY}`}
                  fill="none"
                  stroke={idx === 0 || idx === 2 ? HOT : "#C7CCD1"}
                  strokeWidth={idx === 0 || idx === 2 ? 1.5 : 1.1}
                />
                <circle cx={LANE_R + 6} cy={cy} r={2.5} fill={idx === 0 || idx === 2 ? HOT : "#9CA3AF"} />
                <circle cx={MODEL_X - 6} cy={targetY} r={2.5} fill={idx === 0 || idx === 2 ? HOT : "#9CA3AF"} />
              </g>
            );
          })}

          {/* Right-side unified World Model state plate */}
          <rect
            x={MODEL_X}
            y={MODEL_Y}
            width={MODEL_W}
            height={MODEL_H}
            rx={12}
            fill="#F6F6F7"
            stroke="#D6D8DC"
            strokeWidth={1.2}
          />
          <text x={MODEL_X + 20} y={MODEL_Y + 30} fontFamily={SANS} fontSize={14.5} fontWeight={600} fill={INK}>
            One world model
          </text>
          <text x={MODEL_X + 20} y={MODEL_Y + 48} fontFamily={MONO} fontSize={10.5} fill={GREY}>
            11:40 plant state, linked
          </text>
          <line x1={MODEL_X + 20} y1={MODEL_Y + 62} x2={MODEL_X + MODEL_W - 20} y2={MODEL_Y + 62} stroke="#E2E5E9" strokeWidth={1} />

          {/* Four resolved plant-state bars inside the World Model plate */}
          {modelStates.map((st, i) => {
            const sy = MODEL_Y + 84 + i * 56;
            const barW = MODEL_W - 40;
            return (
              <g key={st.label}>
                <text x={MODEL_X + 20} y={sy} fontFamily={SANS} fontSize={12} fontWeight={500} fill={INK}>
                  {st.label}
                </text>
                <text
                  x={MODEL_X + 20}
                  y={sy + 16}
                  fontFamily={MONO}
                  fontSize={10.5}
                  fill={st.alert ? HOT_DARK : GREY}
                >
                  {st.value}
                </text>
                <rect x={MODEL_X + 20} y={sy + 24} width={barW} height={6} rx={3} fill="#E5E7EB" />
                <rect
                  x={MODEL_X + 20}
                  y={sy + 24}
                  width={Math.round(barW * st.fillPct)}
                  height={6}
                  rx={3}
                  fill={st.alert ? HOT : INK}
                />
              </g>
            );
          })}

          <text x={MODEL_X + 20} y={MODEL_Y + MODEL_H - 18} fontFamily={SANS} fontSize={11} fill={GREY}>
            Ready for all four agents
          </text>
        </svg>
      </div>

      {/* Mobile clean stacked layout (< md) */}
      <ul className="divide-y divide-[#ECEEF0] md:hidden">
        {lanes.map((row) => (
          <li key={row.record} className="px-4 py-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-[0.95rem] font-medium text-[#0B0E11]">
                {row.shortRecord ?? row.record}
              </p>
              <span className="font-mono text-[0.72rem] text-[#C2361F]">{row.clockStamp ?? "11:40"}</span>
            </div>
            <p className="mt-1 text-[0.86rem] leading-5 text-[#5C6168]">
              {row.signalReadout ?? row.tellsModel}
            </p>
          </li>
        ))}
        <li className="bg-[#F6F6F7] px-4 py-4">
          <p className="font-display text-[0.95rem] font-medium text-[#0B0E11]">One world model</p>
          <p className="mt-1 font-mono text-[0.72rem] text-[#5C6168]">
            11:40 plant state: thermal, quality, energy and orders linked
          </p>
        </li>
      </ul>
    </div>
  );
}
