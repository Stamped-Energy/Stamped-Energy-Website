import { interpolate } from "remotion";
import { expoOut, progress } from "../motion";
import { colours } from "../tokens";

export type FocusBox = { x: number; y: number; w: number; h: number };

/**
 * Ink focus bracket: draws in on the first stop, then glides stop to stop
 * (expo-out, 12f) on the beat. Coordinates are in the parent's space.
 */
export const FocusBracket: React.FC<{
  frame: number;
  stops: readonly number[];
  boxes: readonly FocusBox[];
  width: number;
  height: number;
}> = ({ frame, stops, boxes, width, height }) => {
  if (frame < stops[0]) return null;
  let i = 0;
  for (let k = 0; k < stops.length; k++) if (frame >= stops[k]) i = k;
  const from = boxes[Math.max(0, i - 1)];
  const to = boxes[i];
  const t = i === 0 ? 1 : progress(frame, stops[i], 12, expoOut);
  const box = {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    w: from.w + (to.w - from.w) * t,
    h: from.h + (to.h - from.h) * t,
  };
  const draw = progress(frame, stops[0], 12, expoOut);
  const perim = 2 * (box.w + box.h);
  return (
    <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", zIndex: 20 }}>
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx={8}
        fill="none"
        stroke={colours.ink}
        strokeWidth={2}
        strokeDasharray={perim}
        strokeDashoffset={perim * (1 - draw)}
        opacity={interpolate(frame, [stops[0], stops[0] + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </svg>
  );
};
