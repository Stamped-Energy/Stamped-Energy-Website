import { useCurrentFrame, useVideoConfig } from "remotion";
import { progress } from "../motion";
import { SNAP_WORD_DURATION_S, SNAP_WORD_STAGGER_S, WORD_DURATION_S, WORD_STAGGER_S } from "../timing";

export interface WordRevealProps {
  text: string;
  /** local frame the first word starts */
  start?: number;
  style?: React.CSSProperties;
  /** words (exact match, punctuation included) drawn in this colour */
  accent?: { words: string[]; colour: string };
  /** ≤10-frame kicker / hinge reveal */
  snap?: boolean;
}

/** Per-word fade, 12px rise and 6px→0 blur, 60 ms stagger (PRODUCTION-PLAN section 4). */
export const WordReveal: React.FC<WordRevealProps> = ({ text, start = 0, style, accent, snap = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const staggerS = snap ? SNAP_WORD_STAGGER_S : WORD_STAGGER_S;
  const durationS = snap ? SNAP_WORD_DURATION_S : WORD_DURATION_S;
  const words = text.split(" ");
  return (
    <div style={style}>
      {words.map((w, i) => {
        const p = progress(frame, start + i * staggerS * fps, durationS * fps);
        const isAccent = accent?.words.includes(w);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: p,
              transform: `translateY(${(1 - p) * 12}px)`,
              filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined,
              color: isAccent ? accent?.colour : undefined,
            }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

/** Frames until the last word of `text` has fully revealed. */
export function revealFrames(text: string, fps: number) {
  return Math.ceil(((text.split(" ").length - 1) * WORD_STAGGER_S + WORD_DURATION_S) * fps);
}
