import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PageWindow, wideScale, type ViewKey } from "../components/PageWindow";
import { plateMeta, type Box } from "../components/UiPlate";
import { progress } from "../motion";
import { LINES } from "../timing";
import { colours } from "../tokens";

const QUESTION = LINES.find((l) => l.id === "question")!.text;

/** Ask stays one page. A small drift in while the question appears, then back out and down the rows. */
export const S11AskMascot: React.FC = () => {
  const frame = useCurrentFrame();
  const m = plateMeta("ask-page");
  const wide = wideScale(m.width, m.height);
  const q = m.boxes.question;
  const rows = m.boxes.lines.filter((b) => b.x < m.width);
  const last = rows[rows.length - 1];
  const keys: ViewKey[] = [
    { at: 0, scale: wide, x: m.width / 2, y: 420 },
    { at: 105, scale: wide * 1.12, x: q.x + q.w / 2, y: q.y + 80 },
    { at: 195, scale: wide, x: m.width / 2, y: 460 },
    { at: 292, scale: wide, x: m.width / 2, y: last.y },
  ];
  return (
    <AbsoluteFill style={{ background: colours.coral }}>
      <PageWindow name="ask-page" keys={keys}>
        <BubbleWipe frame={frame} box={q} />
      </PageWindow>
    </AbsoluteFill>
  );
};

/** The question is already in the capture. It uncovers left to right, as if typed. */
const BubbleWipe: React.FC<{ frame: number; box: Box }> = ({ frame, box }) => {
  if (frame < 105) return null;
  const p = progress(frame, 105, (QUESTION.length / 15) * 30);
  if (p >= 1) return null;
  return <div style={{ position: "absolute", left: box.x + box.w * p, top: box.y, width: box.w * (1 - p), height: box.h, background: "#F4F4F5" }} />;
};
