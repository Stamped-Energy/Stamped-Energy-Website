import { AbsoluteFill } from "remotion";
import { Caption } from "../components/Caption";
import { PageWindow, centreOf, wideScale, type ViewKey } from "../components/PageWindow";
import { plateMeta } from "../components/UiPlate";
import { colours } from "../tokens";

export const S09_TICK = 160;

/** Process page: close on the signed band, pull out, drift to Stop. */
export const S09ActionPlate: React.FC = () => {
  const m = plateMeta("action-page");
  const wide = wideScale(m.width, m.height);
  const close = Math.max(wide * 1.55, 520 / m.boxes.signed.w);
  const signed = centreOf(m.boxes.signed);
  const stop = centreOf(m.boxes.stop);
  const page = { x: m.width / 2, y: m.height / 2 };
  const keys: ViewKey[] = [
    { at: 0, scale: close, ...signed },
    { at: 60, scale: close, ...signed },
    { at: 120, scale: wide, ...page },
    { at: 190, scale: close, ...stop },
    { at: 285, scale: close, x: stop.x, y: stop.y - 16 },
  ];
  return (
    <AbsoluteFill style={{ background: colours.coral }}>
      <PageWindow name="action-page" keys={keys} />
      <Caption id="better" row={1} />
      <Caption id="limits" />
    </AbsoluteFill>
  );
};
