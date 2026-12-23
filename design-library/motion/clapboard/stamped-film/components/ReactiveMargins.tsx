/**
 * ReactiveMargins — drafting ticks, corner + marks, calibration pulses and coral ripples in card margins.
 */
import { interpolate, useCurrentFrame } from "remotion";
import { colours, frame } from "../tokens";

export interface ReactiveMarginsProps {
  /** Inset from frame edge where ticks live (defaults to brand margin). */
  inset?: number;
  /** Local frame of pulse / lock (click, approve, calibrate). */
  pulseFrame?: number;
  /** Show corner registration + marks. */
  corners?: boolean;
  /** Horizontal tick count per edge. */
  tickCount?: number;
}

export const ReactiveMargins: React.FC<ReactiveMarginsProps> = ({
  inset = frame.marginX,
  pulseFrame,
  corners = true,
  tickCount = 24,
}) => {
  const f = useCurrentFrame();
  const pulse =
    pulseFrame !== undefined
      ? interpolate(f, [pulseFrame, pulseFrame + 18, pulseFrame + 36], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const tickStep = (frame.width - inset * 2) / tickCount;
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= tickCount; i++) {
    const x = inset + i * tickStep;
    const major = i % 4 === 0;
    ticks.push(
      <line
        key={`t-${i}`}
        x1={x}
        y1={inset - (major ? 10 : 6)}
        x2={x}
        y2={inset}
        stroke={colours.border}
        strokeWidth={major ? 1.2 : 0.8}
        opacity={0.85}
      />,
      <line
        key={`b-${i}`}
        x1={x}
        y1={frame.height - inset}
        x2={x}
        y2={frame.height - inset + (major ? 10 : 6)}
        stroke={colours.border}
        strokeWidth={major ? 1.2 : 0.8}
        opacity={0.85}
      />
    );
  }

  const corner = (cx: number, cy: number, key: string) => (
    <g key={key} opacity={corners ? 1 : 0}>
      <line x1={cx - 12} y1={cy} x2={cx + 12} y2={cy} stroke={colours.borderStrong} strokeWidth={1} />
      <line x1={cx} y1={cy - 12} x2={cx} y2={cy + 12} stroke={colours.borderStrong} strokeWidth={1} />
    </g>
  );

  return (
    <svg
      width={frame.width}
      height={frame.height}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {ticks}
      {corner(inset, inset, "tl")}
      {corner(frame.width - inset, inset, "tr")}
      {corner(inset, frame.height - inset, "bl")}
      {corner(frame.width - inset, frame.height - inset, "br")}
      {pulse > 0 && (
        <circle
          cx={frame.width / 2}
          cy={frame.height / 2}
          r={interpolate(pulse, [0, 1], [200, 520])}
          fill="none"
          stroke={colours.coral}
          strokeWidth={1.5}
          opacity={0.15 * (1 - pulse)}
        />
      )}
    </svg>
  );
};