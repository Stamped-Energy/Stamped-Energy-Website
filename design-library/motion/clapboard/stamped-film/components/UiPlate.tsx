import { Img, useCurrentFrame } from "remotion";
import plates from "../plates.json";
import { plateSrc } from "../media";
import { fadeUp, pushIn } from "../motion";
import { colours, frame as F, plateShadow } from "../tokens";

export type PlateName = keyof typeof plates;
export interface Box { x: number; y: number; w: number; h: number }

type Plates = typeof plates;
export function plateMeta<N extends PlateName>(name: N): Plates[N] {
  return plates[name];
}

/** Screen geometry of a plate laid out at `width` px with its top-left at (left, top). */
export function plateLayout(name: PlateName, width: number, centreY = F.height / 2, left?: number) {
  const m = plates[name];
  const s = width / m.width;
  const height = m.height * s;
  return { s, width, height, left: left ?? (F.width - width) / 2, top: centreY - height / 2 };
}

/** Screen point of a plate box centre for a layout (before any camera move). */
export function boxCentre(L: ReturnType<typeof plateLayout>, b: Box) {
  return { x: L.left + (b.x + b.w / 2) * L.s, y: L.top + (b.y + b.h / 2) * L.s };
}

export interface CameraMove {
  start: number;
  end: number;
  from: number;
  to: number;
  /** plate box (CSS px of the capture) the camera travels towards frame centre */
  focus: Box;
  /** where on screen the focus should end up; defaults to frame centre */
  target?: { x: number; y: number };
}

/** Screen-space transform for a camera move: scale about the focus point while it travels to the target. */
export function cameraTransform(frame: number, layout: ReturnType<typeof plateLayout>, cam?: CameraMove) {
  if (!cam) return { transform: "none", origin: "50% 50%" };
  const k = pushIn(frame, cam.start, cam.end, cam.from, cam.to);
  const p = cam.to === cam.from ? 0 : (k - cam.from) / (cam.to - cam.from);
  const fx = layout.left + (cam.focus.x + cam.focus.w / 2) * layout.s;
  const fy = layout.top + (cam.focus.y + cam.focus.h / 2) * layout.s;
  const tx = (cam.target?.x ?? F.width / 2) - fx;
  const ty = (cam.target?.y ?? F.height / 2) - fy;
  return {
    transform: `translate(${tx * p}px, ${ty * p}px) scale(${k})`,
    origin: `${fx}px ${fy}px`,
  };
}

export interface UiPlateProps {
  name: PlateName;
  width: number;
  centreY?: number;
  left?: number;
  enter?: number;
  camera?: CameraMove;
  opacity?: number;
  children?: React.ReactNode;
  /** drawn in screen space above the plate, inside the camera move */
  overlay?: React.ReactNode;
  /** plate-coloured margin (capture CSS px) around the image, outside the layout geometry */
  pad?: number;
}

/** A captured UI plate on its ground: rises in, then optional push-in. Children draw in plate CSS px. */
export const UiPlate: React.FC<UiPlateProps> = ({ name, width, centreY, left, enter = 0, camera, opacity = 1, children, overlay, pad = 0 }) => {
  const frame = useCurrentFrame();
  const L = plateLayout(name, width, centreY, left);
  const cam = cameraTransform(frame, L, camera);
  const rise = fadeUp(frame, enter, 18, 24);
  const p = pad * L.s;
  return (
    <div style={{ position: "absolute", inset: 0, transform: cam.transform, transformOrigin: cam.origin, opacity }}>
      <div style={{ position: "absolute", left: L.left, top: L.top, width: L.width, height: L.height, ...rise }}>
        <div style={{ position: "absolute", inset: -p, borderRadius: 6, overflow: "hidden", boxShadow: plateShadow, background: colours.canvas }}>
          <Img src={plateSrc(name)} style={{ position: "absolute", left: p, top: p, width: L.width, height: L.height, display: "block" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: plates[name].width, height: plates[name].height, transform: `scale(${L.s})`, transformOrigin: "0 0" }}>
          {children}
        </div>
      </div>
      {overlay}
    </div>
  );
};
