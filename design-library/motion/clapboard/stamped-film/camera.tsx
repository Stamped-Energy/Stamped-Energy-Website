/**
 * Film camera + transition layer (polish pass).
 *
 * Every scene renders inside a SceneFrame: a flat ground underlay (so pull-backs never show an edge),
 * a breathing camera (slow eased push on holds) and the transition into / out of the neighbouring
 * scene. Cuts stay where timing.ts puts them, so readability QA keeps its meaning: the incoming scene
 * always starts on its `from` frame, and an outgoing scene may keep running for a few frames *under*
 * a matte (or above it, for a kicker lift) as the transition plays.
 *
 * Transition kinds (reel lessons, /workspace/reel-cuts/cut-types.md):
 * - punch: the drop. Outgoing card pulls back fast (accelerating), the hinge lands 1.3 → 1.0 (expo-out)
 *   with a velocity blur that clears as it settles.
 * - matte: incoming scene is revealed through a circle that grows (expo-in) from an element the eye is on.
 * - lift: kicker line lifts toward the top header slot of the next card while its ground drops away
 *   (multiply blend), and the incoming header picks it up.
 * - pullback: outgoing card eases back a few frames before the cut; incoming settles from 1.04.
 * - settle: hard cut on the beat, incoming settles from 1.03 so the cut lands on motion.
 */
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { easeInOut, expoOut } from "./motion";
import { S05_LEAD, SCENES, type SceneId } from "./timing";
import { colours } from "./tokens";

export type TransitionKind = "settle" | "punch" | "matte" | "lift" | "pullback";

export interface Transition {
  kind: TransitionKind;
  /** Frames the effect spans on the incoming side (matte growth, settle). */
  frames: number;
  /** Frames the outgoing scene keeps moving before the cut (punch / pullback). */
  pre?: number;
  /** Matte origin in film pixels. */
  x?: number;
  y?: number;
  /** Kicker lift: vertical centre of the outgoing headline (px). */
  fromY?: number;
}

/** Transition INTO each scene (S01 opens the film). */
export const TRANSITIONS: Partial<Record<SceneId, Transition>> = {
  N2: { kind: "settle", frames: 10 },
  S04: { kind: "punch", frames: 5, pre: 6 },
  // The Mark is the doorway back: canvas opens from its centre.
  S06: { kind: "matte", frames: 12, x: 519, y: 470 },
  N3: { kind: "settle", frames: 10 },
  S07: { kind: "lift", frames: 10, fromY: 100 },
  S08: { kind: "pullback", frames: 10, pre: 6 },
  // The "Needs a decision" pill grows into the coral ground of the live prescription.
  S09: { kind: "matte", frames: 13, x: 1657, y: 347 },
  S10: { kind: "pullback", frames: 10, pre: 6 },
  S11a: { kind: "lift", frames: 10, fromY: 470 },
  /** Twin zoom-down from whole-plant order into the moulding cell card. */
  S11b: { kind: "pullback", frames: 12, pre: 8 },
  S12: { kind: "pullback", frames: 10, pre: 6 },
  // Ask card settles from the S12 mascot (no full-frame coral wipe).
  S13: { kind: "settle", frames: 10 },
  S14: { kind: "pullback", frames: 10, pre: 6 },
  // Black opens from where the mascot starts its glide.
  S15: { kind: "matte", frames: 14, x: 1480, y: 876 },
};

/** Frames an outgoing scene keeps rendering past its cut (under a matte / above a lift). */
export function tailFrames(next: SceneId | undefined) {
  const t = next ? TRANSITIONS[next] : undefined;
  if (!t) return 0;
  return t.kind === "matte" || t.kind === "lift" ? t.frames : 0;
}

/** Flat ground for the underlay at a scene-local frame. */
export function groundAt(id: SceneId, local: number): string {
  switch (id) {
    case "N1":
    case "S04":
    case "S05":
    case "S15":
      return colours.greenBand;
    case "N2":
      return local >= 12 ? colours.coral : colours.canvas;
    case "S09":
    case "S13":
      return colours.coral;
    default:
      return colours.canvas;
  }
}

/** Accelerating but alive from frame 0 (pure expo-in hides the first third of a move). */
const matteEase = Easing.bezier(0.5, 0, 0.75, 0.2);

type Push = { at: [number, number]; scale: [number, number]; ox?: number; oy?: number };

/**
 * Breathing camera: slow eased pushes over the holds. Origins keep text inside the 96px safe area
 * (headers at the top margin use oy = 96 so they do not ride up).
 */
const PUSH: Partial<Record<SceneId, Push[]>> = {
  N1: [{ at: [0, 60], scale: [1, 1.03] }],
  N2: [{ at: [0, 156], scale: [1, 1.04] }],
  N3: [{ at: [0, 120], scale: [1, 1.02] }],
  S04: [{ at: [5, 66], scale: [1, 1.03] }],
  // S05 is entered S05_LEAD frames into its 117-frame push.
  S05: [{ at: [-S05_LEAD, 117 - S05_LEAD], scale: [1, 1.04] }],
  S06: [{ at: [0, 185], scale: [1, 1.025] }],
  S07: [{ at: [10, 236], scale: [1, 1.03], oy: 96 }],
  S08: [{ at: [0, 120], scale: [1, 1.03] }],
  /** S09 drives its own build camera; the film push only takes over once the post-approval pull-back settles. */
  S09: [{ at: [226, 330], scale: [1, 1.03] }],
  S10: [{ at: [0, 100], scale: [1, 1.03] }],
  S11a: [{ at: [0, 330], scale: [1, 1.02], oy: 96 }],
  S11b: [
    { at: [0, 170], scale: [1, 1.012] },
    { at: [170, 280], scale: [1.012, 1.04], ox: 960, oy: 700 },
  ],
  S12: [{ at: [0, 110], scale: [1, 1.025] }],
  S13: [
    { at: [0, 240], scale: [1, 1.015], ox: 720, oy: 420 },
    { at: [240, 450], scale: [1.015, 1.05], ox: 960, oy: 700 },
  ],
  S14: [
    { at: [0, 150], scale: [1, 1.03] },
    { at: [150, 280], scale: [1, 1.03] },
  ],
  S15: [{ at: [30, 150], scale: [1, 1.025], oy: 520 }],
};

/**
 * Breathing push: eases in, but keeps a third of its speed at the end so the camera never
 * settles to a dead stop before the next cut (an easeInOut tail read as a static hold).
 */
const PUSH_EASE = Easing.bezier(0.45, 0, 0.55, 0.85);

function pushAt(id: SceneId, local: number) {
  const segs = PUSH[id];
  if (!segs) return { s: 1, ox: 960, oy: 540 };
  let seg = segs[0];
  for (const g of segs) if (local >= g.at[0]) seg = g;
  const s = interpolate(local, seg.at, seg.scale, { easing: PUSH_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { s, ox: seg.ox ?? 960, oy: seg.oy ?? 540 };
}

/** Scale + origin a scene's own transitions add at this local frame. */
function transitionScale(id: SceneId, local: number, next: SceneId | undefined, len: number = SCENES[id].length) {
  let s = 1;
  const tin = TRANSITIONS[id];
  if (tin?.kind === "punch") s *= interpolate(local, [0, tin.frames], [1.3, 1], { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (tin?.kind === "settle") {
    const from = id === "S13" ? 1.08 : 1.03;
    s *= interpolate(local, [0, tin.frames], [from, 1], { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  if (tin?.kind === "pullback") s *= interpolate(local, [0, tin.frames], [1.04, 1], { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (tin?.kind === "matte") s *= interpolate(local, [0, tin.frames + 8], [1.06, 1], { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tout = next ? TRANSITIONS[next] : undefined;
  // drop: the outgoing card pulls back fast, the hinge then lands from 1.3
  if (tout?.kind === "punch" && tout.pre) s *= interpolate(local, [len - tout.pre, len - 1], [1, 0.8], { easing: matteEase, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (tout?.kind === "pullback" && tout.pre) s *= interpolate(local, [len - tout.pre, len - 1], [1, 0.93], { easing: matteEase, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return s;
}

const MAX_R = Math.hypot(1920, 1080);

/** The camera itself: reads the (possibly motion-blur shifted) frame so blur follows the move. */
const CameraLayer: React.FC<{ id: SceneId; next?: SceneId; length?: number; children: React.ReactNode }> = ({ id, next, length, children }) => {
  const local = useCurrentFrame();
  const len = length ?? SCENES[id].length;
  const p = pushAt(id, local);
  const t = transitionScale(id, local, next, len);
  const tout = next ? TRANSITIONS[next] : undefined;
  let lift = "";
  let opacity = 1;
  if (tout?.kind === "lift" && local >= len - 2) {
    // headline rides from its centre to the header slot (y ≈ 128) and shrinks to header size
    const k = interpolate(local, [len - 2, len + tout.frames], [0, 1], { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const fromY = tout.fromY ?? 540;
    lift = ` translateY(${(128 - fromY) * k}px) scale(${1 - 0.3 * k})`;
    opacity = interpolate(k, [0, 0.35, 1], [1, 0.9, 0]);
  }
  const origin = tout?.kind === "lift" && local >= len - 2 ? `960px ${tout.fromY ?? 540}px` : `${p.ox}px ${p.oy}px`;
  // Velocity blur on the punch only: blur follows the zoom speed (|Δscale| per frame), then clears to
  // razor sharp as the hinge lands. Samples the scale curve, so it never lingers on held type.
  const punch = (TRANSITIONS[id]?.kind === "punch" && local < (TRANSITIONS[id]?.frames ?? 0) + 1) || (tout?.kind === "punch" && local >= len - (tout.pre ?? 0));
  const speed = punch ? Math.abs(transitionScale(id, local + 0.5, next, len) - transitionScale(id, local - 0.5, next, len)) : 0;
  const blurPx = Math.min(5, speed * 60);
  return (
    <AbsoluteFill style={{ transform: `scale(${p.s * t})${lift}`, transformOrigin: origin, opacity, filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined }}>{children}</AbsoluteFill>
  );
};

/** Wraps one scene inside its Sequence (local frames). `length` and `ground` override the v1 table for other cuts. */
export const SceneFrame: React.FC<{ id: SceneId; next?: SceneId; length?: number; ground?: string; children: React.ReactNode }> = ({ id, next, length, ground, children }) => {
  const local = useCurrentFrame();
  const len = length ?? SCENES[id].length;
  const tin = TRANSITIONS[id];
  const tout = next ? TRANSITIONS[next] : undefined;

  let clipPath: string | undefined;
  if (tin?.kind === "matte" && local < tin.frames) {
    // starts as a visible dot on the beat, accelerates, snaps to full frame
    const r = interpolate(local, [0, tin.frames], [28, MAX_R], { easing: matteEase, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    clipPath = `circle(${r.toFixed(1)}px at ${tin.x ?? 960}px ${tin.y ?? 540}px)`;
  }
  const lifting = tout?.kind === "lift" && local >= len;
  const camera = (
    <CameraLayer id={id} next={next} length={len}>
      {children}
    </CameraLayer>
  );
  return (
    <AbsoluteFill
      style={{
        background: lifting ? "transparent" : ground ?? groundAt(id, Math.min(local, len - 1)),
        clipPath,
        zIndex: lifting ? 3 : 1,
        mixBlendMode: lifting ? "multiply" : undefined,
        overflow: "hidden",
      }}
    >
      {camera}
    </AbsoluteFill>
  );
};
