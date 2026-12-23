import { Img, useCurrentFrame } from "remotion";
import plates from "../plates.json";
import { plateSrc } from "../media";
import { progress } from "../motion";
import { type Box, type PlateName } from "./UiPlate";
import { frame as F, plateShadow } from "../tokens";

export interface ViewKey { at: number; scale: number; x: number; y: number }

/** Wide key: the whole page inside 1600px, with room for a caption under it. */
export function wideScale(width: number, height: number) {
  return Math.min(1600 / width, 880 / height);
}

export function centreOf(b: Box): { x: number; y: number } {
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

const ANCHOR_Y = 470;

/** A captured app page floating on the scene. The camera eases between keys; the page is never masked. */
export const PageWindow: React.FC<{ name: PlateName; keys: ViewKey[]; children?: React.ReactNode }> = ({ name, keys, children }) => {
  const frame = useCurrentFrame();
  const m = plates[name];
  const i = keys.findIndex((k, n) => n === keys.length - 1 || frame < keys[n + 1].at);
  const a = keys[Math.max(0, i)];
  const b = keys[Math.min(keys.length - 1, i + 1)];
  const p = a.at === b.at ? 1 : progress(frame, a.at, b.at - a.at);
  const scale = a.scale + (b.scale - a.scale) * p;
  const x = a.x + (b.x - a.x) * p;
  const y = a.y + (b.y - a.y) * p;
  return (
    <div style={{ position: "absolute", left: F.width / 2 - x * scale, top: ANCHOR_Y - y * scale, width: m.width * scale, height: m.height * scale, boxShadow: plateShadow }}>
      <Img src={plateSrc(name)} style={{ width: "100%", height: "100%", display: "block" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: m.width, height: m.height, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        {children}
      </div>
    </div>
  );
};
