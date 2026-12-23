import { AbsoluteFill } from "remotion";
import { PageWindow, centreOf, wideScale, type ViewKey } from "../components/PageWindow";
import { plateMeta } from "../components/UiPlate";
import { Caption } from "../components/Caption";
import { colours } from "../tokens";

export const S07_TICK = 190;

/** Quality page: close on the decarb band, pull out to the whole app, drift down to Hold. */
export const S07LotPlate: React.FC = () => {
  const m = plateMeta("lot-page");
  const wide = wideScale(m.width, m.height);
  const close = 520 / m.boxes.band.w;
  const band = centreOf(m.boxes.band);
  const hold = centreOf(m.boxes.hold);
  const page = { x: m.width / 2, y: m.height / 2 };
  const keys: ViewKey[] = [
    { at: 0, scale: close, ...band },
    { at: 69, scale: close, ...band },
    { at: 129, scale: wide, ...page },
    { at: 200, scale: close, ...hold },
    { at: 273, scale: close, x: hold.x, y: hold.y + 24 },
  ];
  return (
    <AbsoluteFill style={{ background: colours.coral }}>
      <PageWindow name="lot-page" keys={keys} />
      <Caption id="hold" />
    </AbsoluteFill>
  );
};
