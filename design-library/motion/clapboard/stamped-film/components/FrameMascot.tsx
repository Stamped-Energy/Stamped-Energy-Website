/**
 * Deterministic Stamped mascot for film. Same engine and behaviour as the demo's StampedMascot
 * (imported through the @stamped-demo alias), but the clock is the Remotion frame, so a frame
 * always renders the same picture. Pointer-following is off; blinking, gaze and breathing stay on.
 *
 * Root cause of the recurring "gear / wrong icon" bug: `vendor/stamped-demo` is a CI stub with a
 * fake GEAR silhouette. Remotion silently used it whenever `STAMPED_DEMO_DIR` was unset. The real
 * engine is the Stamped octagon + pinwheel (private demo). remotion.config.ts now prefers the real
 * path; this component refuses the stub unless ALLOW_MASCOT_STUB=1.
 */
import { useId } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  NEUTRAL_FACE,
  STATE_INFO,
  blendFace,
  faceOf,
  render,
  sample,
  type Face,
  type MascotExpression,
  type MascotState,
  type Pose,
} from "@stamped-demo/lib/mascot/engine";
import { MascotBehaviour, seeded, type MascotMode } from "@stamped-demo/lib/mascot/behaviour";

declare const __STAMPED_MASCOT_STUB__: boolean | undefined;

export type { MascotMode, MascotState };

function assertRealMascot() {
  // Injected by remotion.config.ts DefinePlugin from the resolved @stamped-demo path.
  const stub = typeof __STAMPED_MASCOT_STUB__ !== "undefined" && __STAMPED_MASCOT_STUB__;
  if (stub && process.env.ALLOW_MASCOT_STUB !== "1") {
    throw new Error(
      [
        "FrameMascot refused the GEAR stub — that is not the Stamp mascot.",
        "Set STAMPED_DEMO_DIR to the demo package root before render, e.g.",
        "  STAMPED_DEMO_DIR=D:\\Startups\\Stamped\\Core\\stamped\\ui\\app",
        "Or ALLOW_MASCOT_STUB=1 for CI-only stub renders.",
      ].join("\n"),
    );
  }
}

/** At `frame` (local to the enclosing Sequence), switch activity mode and/or pin a state (null unpins). */
export interface MascotCue {
  frame: number;
  mode?: MascotMode;
  state?: MascotState | null;
}

export interface FrameMascotProps {
  size: number;
  script?: MascotCue[];
  seed?: number;
  arrive?: boolean;
  bodyColour?: string;
  /** 0..1 multiplier on the eyes, for fading to the plain mark */
  eyeOpacity?: number;
  /** draw at a different internal size class than `size` (behaviour and eye boost) */
  small?: boolean;
  style?: React.CSSProperties;
}

const RESTING: Record<MascotMode, MascotState> = {
  ambient: "idle", listening: "listening", thinking: "thinking", answering: "answering",
  success: "idle", warning: "warning", error: "error", asleep: "doze",
};
/** behaviour clock starts at 1s so nothing sits on t = 0 */
const T0 = 1;

type RenderFrame = ReturnType<typeof render>;

interface Sim {
  beh: MascotBehaviour;
  fixed: MascotState | undefined;
  shown: MascotState;
  since: number;
  from: Pose | undefined;
  last: Pose | undefined;
  face: Face;
  faceFrom: Face;
  faceId: MascotExpression;
  faceAt: number;
  frames: { r: RenderFrame; state: MascotState }[];
}

const cache = new Map<string, Sim>();

function createSim(script: MascotCue[], seed: number, small: boolean, arrive: boolean): Sim {
  const first = script.find((c) => c.frame <= 0);
  const mode = first?.mode ?? "ambient";
  const fixed = first?.state ?? undefined;
  const beh = new MascotBehaviour({ rng: seeded(seed), small, fixed });
  beh.setMode(mode, T0);
  return {
    beh, fixed,
    shown: arrive ? "arrival" : fixed ?? RESTING[mode],
    since: T0, from: undefined, last: undefined,
    face: NEUTRAL_FACE, faceFrom: NEUTRAL_FACE, faceId: "neutral", faceAt: T0,
    frames: [],
  };
}

function step(sim: Sim, i: number, fps: number, script: MascotCue[], small: boolean, arrive: boolean) {
  const now = T0 + i / fps;
  for (const cue of script) {
    if (cue.frame !== i || i === 0) continue;
    if (cue.mode) sim.beh.setMode(cue.mode, now);
    if (cue.state !== undefined) { sim.fixed = cue.state ?? undefined; sim.beh.setFixed(sim.fixed); }
  }
  const t = now - T0;
  let target: MascotState;
  let faceId: MascotExpression = "neutral";
  let life: { dYaw: number; dPitch: number; dRoll: number; lid: number; breath: number } | undefined;
  if (arrive && sim.shown === "arrival" && t < STATE_INFO.arrival.duration) target = "arrival";
  else {
    const b = sim.beh.update(now);
    target = sim.fixed ?? b.state;
    faceId = b.expression;
    life = { dYaw: b.dYaw, dPitch: b.dPitch, dRoll: b.dRoll, lid: b.lid, breath: b.breath };
  }
  if (target !== sim.shown) { sim.from = sim.last; sim.since = now; sim.shown = target; }
  if (faceId !== sim.faceId) { sim.faceFrom = sim.face; sim.faceId = faceId; sim.faceAt = now; }
  const fk = Math.min(1, (now - sim.faceAt) / 0.4);
  sim.face = blendFace(sim.faceFrom, faceOf(faceId), 1 - (1 - fk) ** 3);
  const pose = sample(sim.shown, now - sim.since, t, sim.from, false, life, sim.face);
  sim.last = pose;
  sim.frames.push({ r: render(pose, { eyeBoost: small ? 1.45 : 1 }), state: sim.shown });
}

/** Replays behaviour from frame 0 in 1/fps steps; memoised per script so each frame is computed once per tab. */
function frameAt(frame: number, fps: number, script: MascotCue[], seed: number, small: boolean, arrive: boolean) {
  const key = JSON.stringify([script, seed, small, arrive, fps]);
  let sim = cache.get(key);
  if (!sim) { sim = createSim(script, seed, small, arrive); cache.set(key, sim); }
  const target = Math.max(0, Math.floor(frame));
  while (sim.frames.length <= target) step(sim, sim.frames.length, fps, script, small, arrive);
  return sim.frames[target];
}

export const FrameMascot: React.FC<FrameMascotProps> = ({
  size, script = [], seed = 3307, arrive = false, bodyColour = "#F75440", eyeOpacity = 1, small, style,
}) => {
  assertRealMascot();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useId().replace(/:/g, "");
  const isSmall = small ?? size < 40;
  const { r: f, state } = frameAt(frame, fps, script, seed, isSmall, arrive);
  const fill = f.desat > 0.01
    ? `color-mix(in srgb, ${bodyColour} ${Math.round((1 - f.desat) * 100)}%, #8C8A86)`
    : bodyColour;

  return (
    <svg
      width={size}
      height={size}
      viewBox={isSmall ? "-112 -112 224 224" : "-160 -160 320 320"}
      aria-hidden
      data-state={state}
      style={{ overflow: "visible", ...style }}
    >
      <defs>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320">
          <path d={f.body} fill="#fff" />
          <g opacity={f.spoke}>{f.spokes.map((d, i) => <path key={i} d={d} fill="#000" />)}</g>
          {f.hub > 0.5 ? <circle r={f.hub} fill="#fff" /> : null}
          <g opacity={f.eyeAlpha * eyeOpacity}>{f.eyes.map((e, i) => <path key={i} d={e.d} transform={e.transform} fill="#000" />)}</g>
          {f.notif ? <circle cx={f.notif.x} cy={f.notif.y} r={f.notif.notch} fill="#000" /> : null}
        </mask>
        {f.arcs.map((a) => (
          <linearGradient key={a.id} id={`g${id}${a.id}`} gradientUnits="userSpaceOnUse" x1={a.grad.x1} y1={a.grad.y1} x2={a.grad.x2} y2={a.grad.y2}>
            {a.grad.stops.map((s, i) => <stop key={i} offset={i / (a.grad.stops.length - 1)} stopColor={s} />)}
          </linearGradient>
        ))}
      </defs>
      {f.arcs.map((a) => <path key={`b${a.id}`} d={a.back} fill="none" stroke={`url(#g${id}${a.id})`} strokeWidth={a.width} strokeLinecap="round" opacity={a.o * 0.9} />)}
      <g transform={f.transform}>
        <rect x="-160" y="-160" width="320" height="320" fill={fill} mask={`url(#m${id})`} />
      </g>
      {f.arcs.map((a) => <path key={`f${a.id}`} d={a.front} fill="none" stroke={`url(#g${id}${a.id})`} strokeWidth={a.width} strokeLinecap="round" opacity={a.o} />)}
      {f.dots.map((d, i) => d.d
        ? <path key={i} d={d.d} transform={d.transform} opacity={d.o} fill={bodyColour} />
        : <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} fill={bodyColour} />)}
      {f.notif ? <circle cx={f.notif.x} cy={f.notif.y} r={f.notif.r} fill="#2496E8" /> : null}
      {f.particles.map((p, i) => <circle key={`p${i}`} cx={p.x} cy={p.y} r={p.r} opacity={p.o} fill={bodyColour} />)}
      {f.badge > 0.01 ? (
        <g transform={`translate(${isSmall ? 72 : 98} ${isSmall ? -72 : -98}) scale(${(f.badge * (isSmall ? 1.2 : 1)).toFixed(3)})`}>
          <circle r="34" fill="#D98E04" />
          <rect x="-5" y="-20" width="10" height="24" rx="5" fill="#fff" />
          <circle cy="15" r="5.5" fill="#fff" />
        </g>
      ) : null}
    </svg>
  );
};
