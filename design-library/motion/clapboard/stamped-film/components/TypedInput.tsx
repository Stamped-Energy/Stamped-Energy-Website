import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPE_CPS } from "../timing";

/** Frame (local) each character lands, at `cps` with ±20 ms human jitter. Deterministic per text. */
export function keyTimes(text: string, start: number, fps: number, cps: number = TYPE_CPS) {
  const out: number[] = [];
  let t = start;
  for (let i = 0; i < text.length; i++) {
    t += fps / cps + (random(`key-${text}-${i}`) - 0.5) * 0.04 * fps;
    out.push(Math.round(t));
  }
  return out;
}

export interface TypedInputProps {
  text: string;
  start: number;
  /** stop drawing the caret from this frame (submit) */
  submitAt: number;
  font: { family: string; size: string; weight: string; colour: string };
  box: { x: number; y: number; w: number; h: number };
  paddingLeft?: number;
}

/** Letter-by-letter typing drawn over the captured composer input, in plate CSS px. */
export const TypedInput: React.FC<TypedInputProps> = ({ text, start, submitAt, font, box, paddingLeft = 2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const times = keyTimes(text, start, fps);
  const n = times.filter((t) => t <= frame).length;
  const typing = frame >= start - 6 && frame < submitAt;
  const caretOn = typing && (n < text.length || Math.floor((frame - times[times.length - 1]) / 15) % 2 === 0);
  return (
    <div
      style={{
        position: "absolute", left: box.x + paddingLeft, top: box.y, height: box.h, width: box.w,
        display: "flex", alignItems: "center", whiteSpace: "pre",
        fontFamily: font.family, fontSize: font.size, fontWeight: Number(font.weight), color: font.colour,
      }}
    >
      {text.slice(0, n)}
      {caretOn ? <span style={{ display: "inline-block", width: 1.5, height: "1.2em", background: font.colour, marginLeft: 1 }} /> : null}
    </div>
  );
};
