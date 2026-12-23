import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Mark } from "../components/Mark";
import { expoOut, fadeUp } from "../motion";
import { S05_LEAD } from "../timing";
import { colours, fonts, frame, type } from "../tokens";

/** Scene-local frame the wordmark starts fading up. */
const WORDMARK_AT = 6;

const TAGLINE_GAP = 48;
const TAGLINE_SIZE = 32;

/** green_band brand card. Mark and wordmark scale down from the S04 phrase on the same ground. */
export const S05Name: React.FC<{ tagline?: string }> = ({ tagline = "AI for plant operations that makes plants better every\u00a0shift." }) => {
  const f = useCurrentFrame() + S05_LEAD;
  const tickExpand = interpolate(f, [0, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cx = frame.width / 2;
  const cy = frame.height / 2;
  const tickLines: React.ReactNode[] = [];
  for (let i = -12; i <= 12; i++) {
    const len = 8 + tickExpand * (Math.abs(i) % 3 === 0 ? 28 : 14);
    tickLines.push(
      <line
        key={`h-${i}`}
        x1={cx + i * 48}
        y1={cy - len}
        x2={cx + i * 48}
        y2={cy + len}
        stroke={colours.onDark.wordmark}
        strokeWidth={0.8}
        opacity={0.06 * tickExpand}
      />,
      <line
        key={`v-${i}`}
        x1={cx - len}
        y1={cy + i * 40}
        x2={cx + len}
        y2={cy + i * 40}
        stroke={colours.onDark.wordmark}
        strokeWidth={0.8}
        opacity={0.06 * tickExpand}
      />
    );
  }

  const taglineFade = fadeUp(f, WORDMARK_AT, 10);
  /** Continue the Act-live resolve: lockup arrives as a short scale-down on green_band. */
  const lockupScale = interpolate(f, [0, 18], [1.28, 1], {
    easing: expoOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lockupOpacity = interpolate(f, [0, 10], [0.55, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: colours.greenBand, alignItems: "center", justifyContent: "center" }}>
      <svg width={frame.width} height={frame.height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {tickLines}
      </svg>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          zIndex: 1,
          opacity: lockupOpacity,
          transform: `scale(${lockupScale})`,
          transformOrigin: "50% 40%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 40, ...fadeUp(f, 0) }}>
          <div style={{ width: 168, height: 168 }}>
            <Mark size={168} />
          </div>
          <div
            style={{
              fontFamily: fonts.display,
              fontSize: type.wordmark.size,
              fontWeight: type.wordmark.weight,
              letterSpacing: type.wordmark.tracking,
              lineHeight: 1,
              color: colours.onDark.wordmark,
              ...fadeUp(f, WORDMARK_AT),
            }}
          >
            Stamped
          </div>
        </div>
        <p
          style={{
            margin: 0,
            marginTop: TAGLINE_GAP,
            padding: `0 ${frame.marginX}px`,
            maxWidth: 1600,
            textAlign: "center",
            whiteSpace: "nowrap",
            fontFamily: fonts.display,
            fontSize: TAGLINE_SIZE,
            fontWeight: 400,
            letterSpacing: type.sceneSub.tracking,
            lineHeight: 1.35,
            color: "rgba(250, 250, 249, 0.85)",
            ...taglineFade,
          }}
        >
          {tagline}
        </p>
      </div>
    </AbsoluteFill>
  );
};