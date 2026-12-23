import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FrameMascot } from "../components/FrameMascot";
import { LimitBar } from "../components/LimitBar";
import { MarkerStroke } from "../components/MarkerStroke";
import { OrbitingChips, type TextAvoidRect } from "../components/OrbitingChips";
import { S06DecarbCard } from "./S06DecarbCard";
import { WordReveal } from "../components/WordReveal";
import { drawLinear, expoOut, progress, sec } from "../motion";
import { LINES, SCENES, WORD_STAGGER_S } from "../timing";
import { colours, fonts, frame as F, type } from "../tokens";

const text = (id: string) => LINES.find((l) => l.id === id)!.text;
const lineB = () => LINES.find((l) => l.id === "kicker-1b")!;
const lineLocal = (id: string, scene: keyof typeof SCENES) =>
  LINES.find((l) => l.id === id)!.start - SCENES[scene].from;

/** Granola-scale kicker headlines (72–96px band). */
const HEADLINE_SIZE = 92;

const kickerStyle: React.CSSProperties = {
  fontFamily: fonts.display,
  fontSize: HEADLINE_SIZE,
  fontWeight: type.kicker.weight,
  letterSpacing: type.kicker.tracking,
  lineHeight: 1.08,
  color: colours.ink,
};

const splitPhrase = (full: string, phrase: string) => {
  const idx = full.indexOf(phrase);
  if (idx < 0) return { before: full, mid: "", after: "" };
  return {
    before: full.slice(0, idx),
    mid: phrase,
    after: full.slice(idx + phrase.length),
  };
};

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

const PhraseHeadline: React.FC<{
  full: string;
  phrase: string;
  start?: number;
  headlineStart?: number;
  style?: React.CSSProperties;
  markerColour?: "ink" | "coral";
  markerDrawStart?: number;
}> = ({
  full,
  phrase,
  start = 4,
  headlineStart,
  style = kickerStyle,
  markerColour = "ink",
  markerDrawStart = 30,
}) => {
  const headAt = headlineStart ?? start;
  const { before, mid, after } = splitPhrase(full, phrase);
  if (!mid) return <WordReveal text={full} start={headAt} snap style={style} />;
  const staggerFrames = Math.round(WORD_STAGGER_S * 30);
  const midStart = start + wordCount(before) * staggerFrames;
  const afterStart = midStart + wordCount(mid) * staggerFrames;
  const underlineW = Math.max(140, mid.length * (HEADLINE_SIZE * 0.42));
  return (
    <div style={{ display: "inline-block", textAlign: "center", maxWidth: F.width - F.marginX * 2 }}>
      {before ? <WordReveal text={before} start={headAt} snap style={{ ...style, display: "inline" }} /> : null}
      <span style={{ position: "relative", display: "inline-block" }}>
        <WordReveal text={mid} start={midStart} snap style={{ ...style, display: "inline" }} />
        <div style={{ position: "absolute", left: 0, bottom: -6, width: underlineW }}>
          <MarkerStroke variant="underline" width={underlineW} colour={markerColour} drawStart={markerDrawStart} />
        </div>
      </span>
      {after ? <WordReveal text={after} start={afterStart} snap style={{ ...style, display: "inline" }} /> : null}
    </div>
  );
};

/** S06 — forge decarb card under the foundation kicker. Headline stays one line, as in the previous cut. */
const S06_HEADLINE: React.CSSProperties = {
  ...kickerStyle,
  fontSize: 58,
  whiteSpace: "nowrap",
};

export const S06Kicker: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: colours.canvas }}>
      <div
        style={{
          position: "absolute",
          left: F.marginX,
          right: F.marginX,
          top: 48,
          textAlign: "center",
        }}
      >
        <WordReveal text={text("kicker-1")} start={lineLocal("kicker-1", "S06")} snap style={S06_HEADLINE} />
        <SecondKickerLine text={lineB().text} start={8} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center" }}>
        <S06DecarbCard />
      </div>
    </AbsoluteFill>
  );
};

const SecondKickerLine: React.FC<{ text: string; start: number }> = ({ text: t, start }) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [start, start + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        ...kickerStyle,
        fontSize: type.sceneSub.size,
        marginTop: 18,
        color: colours.ink2,
        fontWeight: 400,
        opacity: op,
      }}
    >
      {t}
    </div>
  );
};

/** S08 — limit-bar DOF peek, pulsing Needs a decision pill, marker on "still be saved". */
export const S08Kicker: React.FC = () => {
  const full = text("kicker-2");
  return (
    <AbsoluteFill style={{ background: colours.canvas }}>
      <S08PeekPanel />
      <NeedsDecisionPill />
      <div
        style={{
          position: "absolute",
          left: F.marginX,
          right: F.marginX,
          top: (F.height - HEADLINE_SIZE) / 2 - 20,
          textAlign: "center",
        }}
      >
        <PhraseHeadline
          full={full}
          phrase="still be saved."
          markerDrawStart={32}
          headlineStart={lineLocal("kicker-2", "S08")}
        />
      </div>
    </AbsoluteFill>
  );
};

/**
 * The next card waits just off the right edge: it slides in from off-frame (expo-out, on the
 * second beat) and only the frame edge crops it. No blur filter, so no filter-box crop line.
 */
const S08PeekPanel: React.FC = () => {
  const f = useCurrentFrame();
  const p = progress(f, 17, 16, expoOut);
  return (
    <div
      style={{
        position: "absolute",
        left: F.width - 340 + (1 - p) * 400,
        top: F.height / 2 - 140,
        width: 520,
        padding: 28,
        borderRadius: 8,
        background: colours.surface,
        border: `1px solid ${colours.border}`,
        boxShadow: plateShadowPeek,
        opacity: 0.5 + 0.5 * p,
        pointerEvents: "none",
      }}
    >
      <LimitBar width={440} drawStart={17} />
    </div>
  );
};

const plateShadowPeek = "0 4px 24px rgba(32,32,32,.08)";

const NeedsDecisionPill: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 0.92 + 0.08 * Math.sin((f / 18) * Math.PI * 2);
  return (
    <div
      style={{
        position: "absolute",
        right: F.marginX + 8,
        top: F.height / 2 - 220,
        transform: `scale(${pulse})`,
        padding: "14px 22px",
        borderRadius: 999,
        background: colours.coral100,
        border: `1px solid ${colours.coral}`,
        fontFamily: fonts.body,
        fontSize: 24,
        fontWeight: 500,
        color: colours.ink,
      }}
    >
      Needs a decision
    </div>
  );
};

/** S10 — live spec curve under dashed limit + ✓ In spec at settle. */
export const S10Kicker: React.FC = () => {
  const f = useCurrentFrame();
  const full = text("kicker-3");
  const sub = text("kicker-3b");
  const dashDraw = progress(f, 8, sec(0.5), drawLinear);
  const curveDraw = progress(f, 16, sec(1.15), drawLinear);
  const badgeOpacity = interpolate(curveDraw, [0.88, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chips = progress(f, 28, 12, expoOut);
  const curveW = 1100;
  const svgH = 200;
  const limitY = 48;
  const settleY = limitY + 56;
  const startY = limitY + 118;
  const path = `M 0 ${startY} C ${curveW * 0.12} ${limitY + 96}, ${curveW * 0.35} ${limitY + 78}, ${curveW * 0.55} ${limitY + 66} S ${curveW * 0.88} ${settleY}, ${curveW} ${settleY}`;
  const len = curveW * 1.55;
  const tipX = curveW * curveDraw;
  const tipY = interpolate(curveDraw, [0, 0.62, 1], [startY, limitY + 48, settleY]);

  return (
    <AbsoluteFill style={{ background: colours.canvas, justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: "100%",
          padding: `0 ${F.marginX}px`,
          textAlign: "center",
        }}
      >
        <WordReveal text={full} start={lineLocal("kicker-3", "S10")} snap style={kickerStyle} />
        <SecondKickerLine text={sub} start={lineLocal("kicker-3b", "S10")} />
        <div style={{ marginTop: 36, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", width: curveW, height: svgH }}>
            <svg width={curveW} height={svgH} style={{ display: "block", overflow: "visible" }}>
              <line
                x1={0}
                y1={limitY}
                x2={curveW * dashDraw}
                y2={limitY}
                stroke={colours.borderStrong}
                strokeWidth={2}
                strokeDasharray="10 8"
              />
              <path
                d={path}
                fill="none"
                stroke={colours.coral}
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - curveDraw)}
              />
              <circle cx={tipX} cy={tipY} r={6} fill={colours.coral} opacity={curveDraw > 0.05 ? 1 : 0} />
            </svg>
            <InlineSpecBadge
              label="✓ In spec"
              opacity={badgeOpacity}
              style={{ position: "absolute", left: curveW + 12, top: settleY - 18 }}
            />
          </div>
        </div>
        <div
          style={{
            marginTop: 28,
            display: "flex",
            justifyContent: "center",
            gap: 14,
            opacity: chips,
            transform: `translateY(${(1 - chips) * 8}px)`,
          }}
        >
          {["Whole-plant order", "Process line"].map((label) => (
            <span
              key={label}
              style={{
                padding: "10px 18px",
                borderRadius: 999,
                border: `1px solid ${colours.border}`,
                background: colours.surface,
                fontFamily: fonts.body,
                fontSize: 22,
                fontWeight: 500,
                color: colours.ink,
              }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** S12 — inline FrameMascot + orbiting citation chips + marker on "finished reports". */
const s12AvoidRects = (centreY: number): TextAvoidRect[] => [
  { x: F.marginX, y: centreY - 148, width: F.width - F.marginX * 2, height: 148 },
  { x: F.marginX, y: centreY + 4, width: F.width - F.marginX * 2, height: 112 },
];

export const S12Kicker: React.FC = () => {
  const full = text("kicker-4");
  const [askPart, ...rest] = full.split(". ");
  const citeFull = rest.join(". ");
  const f = useCurrentFrame();
  const centreY = F.height / 2;
  return (
    <AbsoluteFill style={{ background: colours.canvas }}>
      <OrbitingChips
        chips={[
          { label: "Heater log", dot: "coral" },
          { label: "Lab 3307", dot: "success" },
          { label: "Lot risk note", dot: "warning" },
        ]}
        centreX={F.width / 2}
        centreY={centreY + 100}
        radius={320}
        start={24}
        chipFontSize={24}
        chipReadable
        avoidRects={s12AvoidRects(centreY)}
        clearance={56}
        settleInlineFrame={42}
        inlineRowY={centreY + HEADLINE_SIZE + 110}
        inlineGap={20}
        chipHalfWidth={120}
        chipHalfHeight={28}
      />
      <div
        style={{
          position: "absolute",
          left: F.marginX,
          right: F.marginX,
          top: centreY - 120,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
          flexWrap: "wrap",
          zIndex: 2,
        }}
      >
        <FrameMascot
          size={120}
          seed={3307}
          script={[
            { frame: 0, mode: "listening" },
            { frame: 12, state: "listening" },
          ]}
          style={{
            flexShrink: 0,
            opacity: interpolate(f, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        />
        <WordReveal text={`${askPart}.`} start={lineLocal("kicker-4", "S12")} snap style={kickerStyle} />
      </div>
      <p
        style={{
          position: "absolute",
          left: F.marginX,
          right: F.marginX,
          top: centreY + 16,
          margin: 0,
          textAlign: "center",
          zIndex: 2,
        }}
      >
        <PhraseHeadline full={citeFull} phrase="finished reports." markerDrawStart={36} />
      </p>
    </AbsoluteFill>
  );
};

const InlineSpecBadge: React.FC<{ label: string; opacity: number; style?: React.CSSProperties }> = ({
  label,
  opacity,
  style,
}) => (
  <span
    style={{
      display: "inline-flex",
      opacity,
      alignItems: "center",
      gap: 8,
      padding: "10px 18px",
      borderRadius: 999,
      background: colours.surface,
      border: `1px solid ${colours.success}`,
      fontFamily: fonts.body,
      fontSize: 26,
      fontWeight: 500,
      color: colours.success,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {label}
  </span>
);