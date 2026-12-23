/**
 * S13 hero — Ask + FrameMascot + live 8D assembly on coral (11.8 s / 354f).
 */
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { FrameMascot, type MascotCue } from "../components/FrameMascot";
import { ReactiveMargins } from "../components/ReactiveMargins";
import { keyTimes } from "../components/TypedInput";
import { easeInOut, expoOut, fadeUp, progress, staggerStart } from "../motion";
import { colours, fonts } from "../tokens";

const CARD_CX = 960;
const CARD_TOP = 400;
const MASCOT_GAP = 24;
const INSET = 24;

const SZ = { title: 40, body: 28, mono: 20, head: 24, row: 24 } as const;

/** 8D rows land on beats and half-beats (S13 local frames, beat_map.json). */
const HEIGHT_EASE = Easing.bezier(0.25, 0.6, 0.35, 1);

export const S13_ROW_BEATS = [199, 207, 215, 224, 232] as const;

const COPY = {
  header: "Ask about your plant",
  question: "Why did Tuesday's batch fail? Draft the 8D.",
  answer: "Billet heater H1 drifted +25 °C across 4 press stops.",
  citations: ["Measured · Heater log", "Lab sheet 3307", "Scrap register"],
  reportHead: "8D REPORT · DRAFTED · Every line cited",
  rows: [
    "Root cause",
    "Lots 3307, 3296",
    "Fix verified",
    "Control plan",
    "Ready for QA sign-off",
  ],
  askBtn: "Ask",
} as const;

const T = {
  shell: 0,
  typeStart: 12,
  submit: 100,
  think: 100,
  glide: 146,
  glideEnd: 166,
  answer: 166,
  cites: 174,
  report: 182,
  success: 249,
} as const;

const MASCOT_SCRIPT: MascotCue[] = [
  { frame: 0, mode: "ambient" },
  { frame: T.typeStart, mode: "listening" },
  { frame: T.think, mode: "thinking", state: "thinking" },
  { frame: T.success, mode: "success", state: null },
  { frame: T.success + 20, mode: "ambient", state: "idle" },
];

function cardMetrics(frame: number) {
  /** Height follows each row over 10f with an even ease-out (the expo curve put 80% of each step in 2f and read as a snap). */
  const rowsP = S13_ROW_BEATS.reduce((a, b) => a + interpolate(frame, [b, b + 10], [0, 1], { easing: HEIGHT_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0);

  let cardW = 1100;
  let cardH = 268;

  if (frame >= T.typeStart && frame < T.think) {
    cardH = 268;
  } else if (frame >= T.think && frame < T.glideEnd) {
    cardW = interpolate(frame, [T.think, T.glideEnd], [1100, 1280], { easing: easeInOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    cardH = interpolate(frame, [T.think, T.glideEnd], [268, 380], { easing: easeInOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  } else if (frame >= T.think) {
    cardW = interpolate(frame, [T.answer, T.report + 60], [1280, 1500], { easing: easeInOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const reportOpen = interpolate(frame, [T.report, T.report + 10], [0, 1], { easing: HEIGHT_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    cardH = Math.min(572, 380 + reportOpen * 12 + rowsP * 36);
  }

  return { cardW, cardH };
}

export const S13AskMascot8D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cardW, cardH } = cardMetrics(frame);
  const cardLeft = CARD_CX - cardW / 2;

  const keys = keyTimes(COPY.question, T.typeStart, fps);
  const typed = keys.filter((k) => k <= frame).length;

  /** In-scene VIDEO glide is positional only; size stays 136 until S15 exit (next scene). */
  const heroSize = 136;
  const disc = heroSize + 20;
  const mascotY = CARD_TOP - MASCOT_GAP - disc / 2;

  return (
    <AbsoluteFill style={{ background: colours.coral }}>
      <ReactiveMargins inset={140} pulseFrame={T.think} corners />
      <BlankCardShell width={cardW} height={cardH} top={CARD_TOP} ground="coral" settleStart={T.shell} clip>
        <div style={{ padding: INSET, fontFamily: fonts.body, color: colours.ink, boxSizing: "border-box", height: "100%" }}>
          <div style={{ ...fadeUp(frame, 8), fontFamily: fonts.display, fontSize: SZ.title, fontWeight: 600 }}>{COPY.header}</div>
          {frame < T.glideEnd ? (
            <>
              <Composer frame={frame} typed={typed} />
              {frame >= T.think ? <div style={{ marginTop: 18 }}><ThinkingDots frame={frame} /></div> : null}
            </>
          ) : (
            <AnswerPane frame={frame} compact={frame >= T.success} />
          )}
        </div>
      </BlankCardShell>
      <div
        style={{
          position: "absolute",
          left: CARD_CX,
          top: mascotY,
          transform: "translate(-50%, -50%)",
          zIndex: 30,
          width: disc,
          height: disc,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(255,255,255,0.96)",
          borderRadius: "50%",
          boxShadow: "0 8px 28px rgba(32,32,32,.14)",
        }}
      >
        <FrameMascot
          size={heroSize}
          seed={3307}
          arrive
          script={MASCOT_SCRIPT}
          bodyColour={colours.coral}
          small={heroSize < 72}
        />
      </div>
    </AbsoluteFill>
  );
};

const Composer: React.FC<{ frame: number; typed: number }> = ({ frame, typed }) => (
  <div style={{ marginTop: 16, border: `1px solid ${colours.border}`, borderRadius: 6, padding: INSET, boxSizing: "border-box" }}>
    <div style={{ fontSize: SZ.body, lineHeight: 1.45, minHeight: 40 }}>
      {frame >= T.typeStart ? COPY.question.slice(0, typed) : null}
      {frame >= T.typeStart && typed < COPY.question.length ? (
        <span style={{ display: "inline-block", width: 2, height: "1.1em", background: colours.ink, marginLeft: 2, verticalAlign: "text-bottom" }} />
      ) : null}
    </div>
    <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end" }}>
      <span style={{ fontFamily: fonts.display, fontSize: SZ.body, fontWeight: 600, padding: "12px 20px", borderRadius: 6, background: colours.coral, color: colours.ink }}>
        {COPY.askBtn}
      </span>
    </div>
  </div>
);

const AnswerPane: React.FC<{ frame: number; thinking?: boolean; compact?: boolean }> = ({ frame, thinking, compact }) => (
  <div style={{ marginTop: thinking ? 10 : 14, paddingBottom: compact ? 4 : 0 }}>
    {thinking ? <ThinkingDots frame={frame} /> : null}
    <div style={{ fontSize: SZ.body, fontWeight: 500, opacity: progress(frame, T.answer, 8), lineHeight: 1.4 }}>{COPY.answer}</div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 14 }}>
      {COPY.citations.map((c, i) => (
        <span
          key={c}
          style={{
            fontFamily: fonts.mono,
            fontSize: SZ.mono,
            padding: "10px 14px",
            borderRadius: 999,
            border: `1px solid ${colours.border}`,
            background: colours.surface,
            opacity: progress(frame, staggerStart(i, T.cites, 60), 10),
          }}
        >
          {c}
        </span>
      ))}
    </div>
    <div style={{ marginTop: 16, border: `1px solid ${colours.border}`, borderRadius: 6, padding: compact ? "16px 18px 14px" : "18px 20px", background: "#FDFDFC", opacity: progress(frame, T.report, 14) }}>
      <div style={{ fontFamily: fonts.mono, fontSize: SZ.head, letterSpacing: "0.06em", textTransform: "uppercase", color: colours.muted, marginBottom: 12 }}>{COPY.reportHead}</div>
      {COPY.rows.map((row, i) => (
        <RowTick key={row} frame={frame} row={row} start={S13_ROW_BEATS[i]} />
      ))}
    </div>
  </div>
);

const ThinkingDots: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
    {[0, 1, 2].map((i) => (
      <span key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: colours.coral, opacity: 0.35 + 0.65 * ((frame / 10 + i) % 3 === 0 ? 1 : 0.3) }} />
    ))}
  </div>
);

const RowTick: React.FC<{ frame: number; row: string; start: number }> = ({ frame, row, start }) => {
  const p = interpolate(frame, [start, start + 8], [0, 1], { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginTop: 10, opacity: p }}>
      <span style={{ color: colours.success, fontWeight: 700, fontSize: SZ.row, transform: `scale(${0.6 + 0.4 * p})` }}>✓</span>
      <span style={{ fontSize: SZ.row, lineHeight: 1.35 }}>{row}</span>
    </div>
  );
};