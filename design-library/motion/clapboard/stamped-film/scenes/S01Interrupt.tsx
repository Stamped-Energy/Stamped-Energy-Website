import { AbsoluteFill, interpolate, OffthreadVideo, useCurrentFrame } from "remotion";
import { FOOTAGE_GRADE, Grain } from "../components/Grain";
import { BENCH, HandoverLog, LOT_3307_CELL, MARKER_FONT } from "../components/PaperDocs";
import { hasMedia, mediaSrc } from "../media";
import { easeInOut, expoOut } from "../motion";
import { FADE_S, FPS, LINES } from "../timing";

/** Paperwork shot 2: the marker circles 3307 and writes "Is 3307 OK??". Its own pen scratch is the sound. */
export const S01Interrupt: React.FC = () => (hasMedia("paperShot2") ? <FootageInterrupt /> : <TypesetInterrupt />);

/** Wider start, most push in the first 40f, then creep — same envelope as the typeset stand-in. */
const pushScale = (frame: number) =>
  interpolate(frame, [0, 40, 108], [1.04, 1.18, 1.22], {
    easing: easeInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const FootageInterrupt: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = pushScale(frame);
  return (
    <AbsoluteFill style={{ background: BENCH, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          transformOrigin: "45% 48%",
        }}
      >
        <OffthreadVideo src={mediaSrc("paperShot2")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: FOOTAGE_GRADE }} />
      </div>
      <Grain />
    </AbsoluteFill>
  );
};

const NOTE_LINE = LINES.find((l) => l.id === "marker-note") ?? { start: 8 };
/** Longer draw so the pen tip reads mid-stroke around f40. */
const CIRCLE = { start: 2, end: 52 };
const NOTE = { start: NOTE_LINE.start, end: NOTE_LINE.start + Math.round(FADE_S * FPS), x: 330, y: 830, size: 72 };
/** Centre the 3307 row + circle in the safe area (critique: was low-right with empty bench). */
const ANCHOR = { x: 880, y: 500 };

const circlePath = () => {
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const a = -2.5 + t * Math.PI * 2.15;
    const wobble = 1 + 0.05 * Math.sin(t * 9) + 0.06 * t;
    pts.push(`${(LOT_3307_CELL.x + Math.cos(a) * 92 * wobble).toFixed(1)},${(LOT_3307_CELL.y + Math.sin(a) * 46 * wobble).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
};
const CIRCLE_D = circlePath();
const CIRCLE_LEN = 620;

/** v1 stand-in for shot 2 (PRODUCTION-PLAN section 10): the typeset log, marked by hand. */
const TypesetInterrupt: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = pushScale(frame);
  const drift = { x: Math.sin(frame / 17) * 2, y: Math.cos(frame / 23) * 1.5 };
  const ox = ANCHOR.x - LOT_3307_CELL.x * scale + drift.x;
  const oy = ANCHOR.y - LOT_3307_CELL.y * scale + drift.y;
  const circle = interpolate(frame, [CIRCLE.start, CIRCLE.end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: expoOut });
  const note = interpolate(frame, [NOTE.start, NOTE.end], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  /** Pen tip rides the stroke head while the circle draws, then stays put. */
  const tipOn = circle > 0.02 && circle < 0.995;
  const tipT = Math.min(1, Math.max(0, circle));
  const tipA = -2.5 + tipT * Math.PI * 2.15;
  const tipWobble = 1 + 0.05 * Math.sin(tipT * 9) + 0.06 * tipT;
  const tipX = LOT_3307_CELL.x + Math.cos(tipA) * 92 * tipWobble;
  const tipY = LOT_3307_CELL.y + Math.sin(tipA) * 46 * tipWobble;
  return (
    <AbsoluteFill style={{ background: BENCH }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${ox}px, ${oy}px) scale(${scale}) rotate(-1.2deg)` }}>
        <HandoverLog>
          <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
            <path d={CIRCLE_D} fill="none" stroke="#141414" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={CIRCLE_LEN} strokeDashoffset={CIRCLE_LEN * (1 - circle)} />
            {tipOn ? (
              <g transform={`translate(${tipX}, ${tipY}) rotate(${(tipA * 180) / Math.PI + 90})`}>
                <polygon points="0,-14 6,10 -6,10" fill="#141414" />
                <rect x={-2.5} y={10} width={5} height={18} rx={1} fill="#3a2a1a" />
              </g>
            ) : null}
          </svg>
          <div style={{ position: "absolute", left: NOTE.x, top: NOTE.y, fontFamily: MARKER_FONT, fontSize: NOTE.size, color: "#141414", whiteSpace: "nowrap", transform: "rotate(-5deg)", clipPath: `inset(-20% ${100 - note}% -20% -5%)` }}>
            Is 3307 OK??
          </div>
        </HandoverLog>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 50%, transparent 55%, rgba(40,30,15,.22) 100%)" }} />
      <Grain />
    </AbsoluteFill>
  );
};