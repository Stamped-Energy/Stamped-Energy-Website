import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { ReactiveMargins } from "../components/ReactiveMargins";
import { KickerCarry } from "../components/Kicker";
import { drawLinear, expoOut, progress, sec } from "../motion";
import { LINES } from "../timing";
import { FocusBracket } from "../components/FocusBracket";
import { colours, fonts, type } from "../tokens";

/**
 * S07 — blank shell → plant records → multi-line models → unified outputs (Granola build live).
 * Polish: the card fills more of the frame (type 30px), every element lands on a beat of the music
 * grid (S07 starts on downbeat f850; locals 8, 17, 25, 34 … are beats and half-beats, the whole build and
 * focus walk fit in 200f / 6.7 s), and once built an ink focus
 * bracket walks source → model → output on the beat so the scene never sits still.
 */
const CARD_W = 1640;
const CARD_H = 700;

const MONO_LABEL = 24;
const BODY = 30;
const ROW_H = 68;

const COPY = {
  header: "EXISTING PLANT DATA",
  pills: ["Machine and PLC logs", "Energy meters", "Lab sheets", "Paper registers"] as const,
  footer: "No extra hardware · Live in under a week",
  modelsHead: "PROCESS LINE MODELS",
  lines: ["Press line 1 · Calibrated", "Heat treat 2 · Calibrated", "Moulding cell 4 · Calibrated"] as const,
  badge: "Recalibrates as the plant changes",
  outputs: ["Live prescriptions", "Process simulation", "Answers and reports"] as const,
};

/** Beat-locked build (S07 locals). */
export const S07_T = {
  head: 4,
  pills: [8, 17, 25, 34] as const,
  footer: 42,
  modelsHead: 42,
  lines: [50, 59, 67] as const,
  badge: 75,
  outputs: [84, 92, 100] as const,
  /** Focus walk stops (downbeats / beats). */
  focus: [116, 133, 150, 167] as const,
} as const;

/** Focus bracket targets, in card-local px (left column / models / outputs / outputs row 0). */
const FOCUS_BOX = [
  { x: 22, y: 128, w: 520, h: 462 },
  { x: 560, y: 150, w: 548, h: 322 },
  { x: 1248, y: 206, w: 384, h: 270 },
  { x: 1248, y: 206, w: 384, h: 84 },
] as const;

export const S07ModelCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: colours.canvas, justifyContent: "center", alignItems: "center" }}>
      <ReactiveMargins pulseFrame={S07_T.badge} />
      <KickerCarry text={LINES.find((l) => l.id === "s07-kicker")!.text} until={60} />
      <div style={{ marginTop: 90 }}>
        <BlankCardShell width={CARD_W} height={CARD_H} embedded settleStart={0}>
          <div style={{ position: "relative", width: "100%", height: "100%" }}>
            <CardGrid frame={f} />
            <FocusBracket frame={f} stops={S07_T.focus} boxes={FOCUS_BOX} width={CARD_W} height={CARD_H} />
          </div>
        </BlankCardShell>
      </div>
    </AbsoluteFill>
  );
};

const CardGrid: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", height: "100%", padding: "56px 48px", gap: 40, alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
    <SourceColumn frame={frame} />
    <ModelsAndOutputs frame={frame} />
  </div>
);

const monoLabel: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: MONO_LABEL,
  letterSpacing: type.mono.tracking,
  textTransform: "uppercase",
  color: colours.muted,
  margin: 0,
};

/** Fade + 12px rise, expo-out (no linear moves). */
const enter = (frame: number, start: number, dur = 10): React.CSSProperties => {
  const p = progress(frame, start, dur, expoOut);
  return { opacity: p, transform: `translateY(${(1 - p) * 12}px)` };
};

const SourceColumn: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ width: 470, flexShrink: 0, display: "flex", flexDirection: "column" }}>
    <h3 style={{ ...monoLabel, marginBottom: 22, ...enter(frame, S07_T.head) }}>{COPY.header}</h3>
    {COPY.pills.map((label, i) => (
      <div
        key={label}
        style={{
          ...enter(frame, S07_T.pills[i]),
          marginBottom: 12,
          padding: "14px 20px",
          borderRadius: 6,
          border: `1px solid ${colours.border}`,
          fontFamily: fonts.body,
          fontSize: BODY,
          color: colours.ink,
        }}
      >
        {label}
      </div>
    ))}
    <p style={{ ...enter(frame, S07_T.footer), marginTop: 16, marginBottom: 0, fontFamily: fonts.body, fontSize: 25, color: colours.ink2, lineHeight: 1.35, whiteSpace: "nowrap" }}>
      {COPY.footer}
    </p>
  </div>
);

const ModelsAndOutputs: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column", borderLeft: `1px solid ${colours.border}`, paddingLeft: 36, alignSelf: "stretch", justifyContent: "center" }}>
    <h3 style={{ ...monoLabel, marginBottom: 18, ...enter(frame, S07_T.modelsHead) }}>{COPY.modelsHead}</h3>
    {COPY.lines.map((label, i) => (
      <ModelOutputRow key={label} lineLabel={label} outputLabel={COPY.outputs[i]} frame={frame} rowIndex={i} />
    ))}
    <div style={{ ...enter(frame, S07_T.badge), alignSelf: "flex-start", marginTop: 14, padding: "12px 18px", borderRadius: 6, border: `1px solid ${colours.success}`, background: colours.surface, display: "inline-flex", alignItems: "center", gap: 10, fontFamily: fonts.body, fontSize: 26, color: colours.ink }}>
      <span style={{ width: 10, height: 10, borderRadius: "50%", background: colours.success }} />
      {COPY.badge}
    </div>
  </div>
);

const SPARK_PATHS = [
  "M0,18 L14,13 L28,15 L42,9 L56,11 L70,6 L84,10",
  "M0,15 L14,11 L28,13 L42,7 L56,9 L70,12 L84,8",
  "M0,13 L14,17 L28,10 L42,12 L56,6 L70,9 L84,11",
];

const ModelOutputRow: React.FC<{ lineLabel: string; outputLabel: string; frame: number; rowIndex: number }> = ({ lineLabel, outputLabel, frame, rowIndex }) => {
  const lineStart = S07_T.lines[rowIndex];
  const outStart = S07_T.outputs[rowIndex];
  const tick = progress(frame, lineStart + 4, sec(0.35), drawLinear);
  const conn = progress(frame, outStart - 6, 10, expoOut);
  const out = progress(frame, outStart, 12, expoOut);
  const sparkLen = 104;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 64px 340px", alignItems: "center", minHeight: ROW_H, marginBottom: 10, gap: 10 }}>
      <div style={{ ...enter(frame, lineStart, 8), display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontFamily: fonts.body, fontSize: BODY, color: colours.ink, whiteSpace: "nowrap" }}>{lineLabel}</span>
        <svg width={84} height={24} style={{ flexShrink: 0 }}>
          <path d={SPARK_PATHS[rowIndex]} fill="none" stroke={colours.coral} strokeWidth={2.5} strokeLinecap="round" strokeDasharray={sparkLen} strokeDashoffset={sparkLen * (1 - tick)} />
        </svg>
      </div>
      <svg width={64} height={ROW_H}>
        <line x1={0} y1={ROW_H / 2} x2={64 * conn} y2={ROW_H / 2} stroke={colours.borderStrong} strokeWidth={2} />
      </svg>
      <div
        style={{
          opacity: out,
          transform: `translateX(${(1 - out) * 24}px)`,
          padding: "16px 22px",
          borderRadius: 6,
          border: `1px solid ${rowIndex === 0 ? colours.coral : colours.border}`,
          background: rowIndex === 0 ? colours.coral100 : colours.surface,
          fontFamily: fonts.body,
          fontSize: BODY,
          color: colours.ink,
          whiteSpace: "nowrap",
        }}
      >
        {outputLabel}
      </div>
    </div>
  );
};
