/**
 * MarkerStroke — hand-drawn ink or coral underlines, loops, and corner ticks (S01 marginalia grammar).
 */
import { useCurrentFrame } from "remotion";
import { drawLinear, progress, sec } from "../motion";
import { colours } from "../tokens";

export type MarkerVariant = "underline" | "loop" | "corner-tick" | "circle";

export interface MarkerStrokeProps {
  variant: MarkerVariant;
  /** Width of the stroke area in px. */
  width: number;
  /** Height of the stroke area in px. */
  height?: number;
  /** ink (charcoal) or coral accent. */
  colour?: "ink" | "coral";
  drawStart?: number;
  drawDurationS?: number;
  strokeWidth?: number;
}

const ink = "#141414";

export const MarkerStroke: React.FC<MarkerStrokeProps> = ({
  variant,
  width,
  height = 24,
  colour = "ink",
  drawStart = 0,
  drawDurationS = 0.4,
  strokeWidth = 5,
}) => {
  const frame = useCurrentFrame();
  const t = progress(frame, drawStart, sec(drawDurationS), drawLinear);
  const stroke = colour === "coral" ? colours.coral : ink;

  const path = (() => {
    switch (variant) {
      case "underline": {
        const wobble = `M4,${height * 0.6} Q${width * 0.35},${height * 0.45} ${width * 0.55},${height * 0.62} T${width - 8},${height * 0.52}`;
        return wobble;
      }
      case "loop":
        return `M${width * 0.1},${height * 0.5} Q${width * 0.5},${-height * 0.2} ${width * 0.85},${height * 0.55} Q${width * 0.5},${height * 1.1} ${width * 0.15},${height * 0.48}`;
      case "corner-tick":
        return `M0,${height} L${width * 0.35},${height * 0.65} L${width},0`;
      case "circle": {
        const pts: string[] = [];
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2.05;
          const wob = 1 + 0.06 * Math.sin(i * 0.7);
          pts.push(`${width / 2 + Math.cos(a) * (width * 0.42 * wob)},${height / 2 + Math.sin(a) * (height * 0.38 * wob)}`);
        }
        return `M${pts.join(" L")}`;
      }
    }
  })();

  const len = width * 2.2;
  const offset = len * (1 - t);

  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={offset}
      />
    </svg>
  );
};