/**
 * LimitBar — Deck Slide 5 live limit rail: plant envelope, hatched narrowing, Now dot, Proposed needle.
 * Used in S09 LivePrescriptionBox (410 → 395 kW). Labels sit on the marks.
 */
import { useCurrentFrame } from "remotion";
import { drawLinear, progress, sec } from "../motion";
import { colours, fonts, type } from "../tokens";

export interface LimitBarProps {
  /** Bar width in px (inside card). */
  width: number;
  /** Local frame when draw animation starts. */
  drawStart?: number;
  /** Draw duration in seconds (default 1.2). */
  drawDurationS?: number;
  /** 0–1 position of "Now" value on the bar. */
  nowPos?: number;
  /** 0–1 position of proposed needle (animates from now → proposed). */
  proposedPos?: number;
  /** Local frame when needle glide starts. */
  needleStart?: number;
  nowLabel?: string;
  proposedLabel?: string;
}

const HATCH_ID = "stamped-narrow-hatch";

export const LimitBar: React.FC<LimitBarProps> = ({
  width,
  drawStart = 0,
  drawDurationS = 1.2,
  nowPos = 0.72,
  proposedPos = 0.55,
  needleStart = sec(0.5),
  nowLabel = "410 kW",
  proposedLabel = "395 kW",
}) => {
  const frame = useCurrentFrame();
  const draw = progress(frame, drawStart, sec(drawDurationS), drawLinear);
  const barH = 48;
  /** Needle glides from the Now mark to Proposed across ~1.1 s after needleStart. */
  const needleT = progress(frame, needleStart, sec(1.1), drawLinear);
  const needleX = width * (nowPos + (proposedPos - nowPos) * needleT);
  const nowX = width * nowPos;
  const labelY = barH + 28;

  return (
    <div style={{ width, position: "relative" }}>
      <svg width={width} height={barH + 72} style={{ overflow: "visible" }}>
        <defs>
          <pattern id={HATCH_ID} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={6} stroke={colours.coral} strokeWidth={2} opacity={0.35} />
          </pattern>
        </defs>
        <rect
          x={0}
          y={8}
          width={width * draw}
          height={barH}
          fill="none"
          stroke={colours.borderStrong}
          strokeWidth={1.5}
          rx={4}
        />
        {draw > 0.4 && (
          <rect
            x={width * 0.22}
            y={8}
            width={width * 0.56 * Math.min(1, (draw - 0.4) / 0.4)}
            height={barH}
            fill={`url(#${HATCH_ID})`}
            opacity={0.9}
          />
        )}
        {draw > 0.65 && (
          <circle cx={nowX} cy={8 + barH / 2} r={6} fill={colours.ink} />
        )}
        {needleT > 0 && (
          <line
            x1={needleX}
            y1={4}
            x2={needleX}
            y2={8 + barH + 4}
            stroke={colours.coral}
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}
        <text
          x={nowX}
          y={labelY}
          textAnchor="middle"
          fill={colours.ink}
          fontFamily={fonts.body}
          fontSize={type.bodyMin.size}
          opacity={draw > 0.65 ? 1 : 0}
        >
          {nowLabel}
        </text>
        <text
          x={needleX}
          y={labelY + 28}
          textAnchor="middle"
          fill={colours.ink}
          fontFamily={fonts.body}
          fontSize={type.bodyMin.size}
          opacity={needleT}
        >
          {proposedLabel}
        </text>
      </svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 4,
          fontFamily: fonts.mono,
          fontSize: type.monoSm.size,
          letterSpacing: type.monoSm.tracking,
          color: colours.muted,
          textTransform: "uppercase",
        }}
      >
        <span style={{ opacity: draw }}>Plant-set limits</span>
        <span style={{ opacity: Math.min(1, (draw - 0.3) / 0.3) }}>Stamped narrowing</span>
      </div>
    </div>
  );
};
