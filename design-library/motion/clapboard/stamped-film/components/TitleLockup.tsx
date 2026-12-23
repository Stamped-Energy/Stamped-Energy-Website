import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fadeUp } from "../motion";
import { colours, fonts, type } from "../tokens";

export interface TitleLockupProps {
  /** the mark slot (168px); the caller draws the mark */
  mark: React.ReactNode;
  markAt: number;
  wordAt: number;
  categoryAt: number;
  category: string;
  /** optional line under the lockup (closing frame call to action) */
  sub?: { text: string; at: number };
}

/** FRAME.md title-frame: mark 168px + wordmark 200px with a 40px gap, centred; category in mono caps between two short rules at the bottom. */
export const TitleLockup: React.FC<TitleLockupProps> = ({ mark, markAt, wordAt, categoryAt, category, sub }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: colours.greenBand, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ width: 168, height: 168, ...fadeUp(frame, markAt) }}>{mark}</div>
        <div style={{ fontFamily: fonts.display, fontSize: type.wordmark.size, fontWeight: type.wordmark.weight, letterSpacing: type.wordmark.tracking, lineHeight: 1, color: colours.onDark.wordmark, ...fadeUp(frame, wordAt) }}>
          Stamped
        </div>
      </div>
      {sub ? (
        <div style={{ position: "absolute", top: 540 + 84 + 64, fontFamily: fonts.body, fontSize: 32, fontWeight: 400, color: colours.onDark.tagline, ...fadeUp(frame, sub.at) }}>
          {sub.text}
        </div>
      ) : null}
      <div style={{ position: "absolute", bottom: 96, display: "flex", alignItems: "center", gap: 24, ...fadeUp(frame, categoryAt) }}>
        <span style={{ width: 48, height: 1, background: colours.onDark.label, opacity: 0.6 }} />
        <span style={{ fontFamily: fonts.mono, fontSize: type.category.size, letterSpacing: type.category.tracking, color: colours.onDark.label, textTransform: "uppercase" }}>{category}</span>
        <span style={{ width: 48, height: 1, background: colours.onDark.label, opacity: 0.6 }} />
      </div>
    </AbsoluteFill>
  );
};
