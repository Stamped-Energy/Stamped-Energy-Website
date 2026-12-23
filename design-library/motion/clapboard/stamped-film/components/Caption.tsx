import { WordReveal } from "./WordReveal";
import { LINES, SCENES } from "../timing";
import { colours, fonts, type } from "../tokens";

/** A line in the bottom band. The coral behind it keeps the words off the page. */
export const Caption: React.FC<{ id: string; row?: number }> = ({ id, row = 0 }) => {
  const line = LINES.find((l) => l.id === id)!;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 28 + row * 78, textAlign: "center" }}>
      <WordReveal
        text={line.text}
        start={line.start - sceneStart(line.start)}
        style={{ display: "inline-block", background: colours.coral, padding: "6px 18px", fontFamily: fonts.display, fontSize: type.kicker.size, fontWeight: type.kicker.weight, letterSpacing: type.kicker.tracking, color: colours.onDark.wordmark }}
      />
    </div>
  );
};

/** The scene that contains this film frame. Captions are local to whichever scene is showing. */
function sceneStart(filmFrame: number) {
  const scenes = Object.values(SCENES).filter((s) => s.length > 0 && s.from <= filmFrame);
  return scenes[scenes.length - 1].from;
}
