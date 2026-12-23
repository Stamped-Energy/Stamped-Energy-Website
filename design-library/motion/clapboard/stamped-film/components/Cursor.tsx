/**
 * Cursor — minimal pointer that glides between points and plays a click-press animation.
 * Use in S09 (Approve), S11 (Promote), S13 (Ask composer).
 */
import { interpolate, useCurrentFrame } from "remotion";
import { expoOut, progress } from "../motion";

export interface CursorKeyframe {
  /** Local frame when the pointer should reach this point. */
  at: number;
  x: number;
  y: number;
}

export interface CursorProps {
  keyframes: CursorKeyframe[];
  /** Local frame of click press (optional). */
  clickFrame?: number;
  /** Pointer scale (default 1). */
  scale?: number;
  /** Local frame after which the pointer fades out (optional). */
  hideAfter?: number;
}

const POINTER = `M0,0 L0,22 L6,17 L11,26 L14,24 L9,15 L16,15 Z`;

export const Cursor: React.FC<CursorProps> = ({ keyframes, clickFrame, scale = 1, hideAfter }) => {
  const frame = useCurrentFrame();
  const sorted = [...keyframes].sort((a, b) => a.at - b.at);
  let x = sorted[0]?.x ?? 0;
  let y = sorted[0]?.y ?? 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.at && frame <= b.at) {
      const t = progress(frame, a.at, b.at - a.at, expoOut);
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
      break;
    }
    if (frame > b.at) {
      x = b.x;
      y = b.y;
    }
  }

  const press =
    clickFrame !== undefined
      ? interpolate(frame, [clickFrame, clickFrame + 4, clickFrame + 8], [1, 0.88, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  // The pointer fades in just before its first move instead of idling on screen (polish).
  const first = sorted[0]?.at ?? 0;
  const appear = interpolate(frame, [first - 8, first], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const leave = hideAfter === undefined ? 1 : interpolate(frame, [hideAfter, hideAfter + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (appear * leave <= 0) return null;

  return (
    <svg
      width={28}
      height={28}
      viewBox="0 0 28 28"
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale * press})`,
        transformOrigin: "2px 2px",
        opacity: appear * leave,
        filter: "drop-shadow(0 1px 2px rgba(25,28,26,.25))",
        pointerEvents: "none",
      }}
    >
      <path d={POINTER} fill="#191C1A" stroke="#FFFFFF" strokeWidth={1.2} />
    </svg>
  );
};