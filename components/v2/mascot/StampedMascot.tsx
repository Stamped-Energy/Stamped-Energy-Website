"use client";

/**
 * Animated Stamped mascot (octagon + pinwheel silhouette with blinking, gaze and breathing).
 * Pure engine in lib/mascot (built on bloub, MIT license in lib/mascot/bloub/LICENSE).
 * Renders a deterministic resting SVG during SSR for zero hydration mismatch and pauses
 * cleanly when offscreen or under prefers-reduced-motion.
 */
import { useEffect, useId, useRef, useState } from "react";

import {
  MascotBehaviour,
  seeded,
  type BehaviourFrame,
  type MascotMode,
} from "@/lib/mascot/behaviour";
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
} from "@/lib/mascot/engine";

export type { MascotState, MascotMode, MascotExpression };

const RESTING: Record<MascotMode, MascotState> = {
  ambient: "idle",
  listening: "listening",
  thinking: "thinking",
  answering: "answering",
  success: "idle",
  warning: "warning",
  error: "error",
  asleep: "doze",
};

export interface StampedMascotProps {
  mode?: MascotMode;
  state?: MascotState;
  expression?: MascotExpression;
  size?: number;
  arrive?: boolean;
  label?: string;
  className?: string;
  live?: boolean;
  seed?: number;
  bodyColor?: string;
  small?: boolean;
  trackPointer?: boolean;
  onBehaviour?: (f: BehaviourFrame) => void;
}

function useReducedMotionPref() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

export function StampedMascot({
  mode = "ambient",
  state,
  expression,
  size = 52,
  arrive = false,
  label,
  className,
  live = true,
  seed = 3307,
  bodyColor = "#F75440",
  small: smallProp,
  trackPointer = true,
  onBehaviour,
}: StampedMascotProps) {
  const id = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const behRef = useRef<MascotBehaviour | null>(null);
  const cbRef = useRef(onBehaviour);
  cbRef.current = onBehaviour;

  const small = smallProp ?? size <= 44;
  const reduced = useReducedMotionPref();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(true);
  const [, setTick] = useState(0);

  const ctxRef = useRef<{
    t0: number;
    shown: MascotState;
    since: number;
    from: Pose | undefined;
    last: Pose | undefined;
    face: Face;
    faceFrom: Face;
    faceId: MascotExpression;
    faceAt: number;
    reported: number;
  }>({
    t0: 0,
    shown: state ?? RESTING[mode],
    since: 0,
    from: undefined,
    last: undefined,
    face: NEUTRAL_FACE,
    faceFrom: NEUTRAL_FACE,
    faceId: expression ?? "neutral",
    faceAt: 0,
    reported: 0,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Deterministic SSR & reduced-motion resting frame
  const isStill = !mounted || reduced;

  useEffect(() => {
    if (!mounted) return;
    if (!behRef.current) {
      behRef.current = new MascotBehaviour({
        rng: seeded(seed),
        small,
        fixed: state,
      });
    }
    const now = performance.now() / 1000;
    behRef.current.setMode(mode, now);
    behRef.current.setFixed(state);
    if (arrive && ctxRef.current.t0 === 0) {
      ctxRef.current.shown = "arrival";
    }
  }, [mounted, mode, state, small, seed, arrive]);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (isStill || small || !live || !trackPointer) return;
    const onMove = (e: PointerEvent) => {
      const el = svgRef.current;
      const b = behRef.current;
      if (!el || !b) return;
      const now = performance.now() / 1000;
      b.poke(now);
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < r.width * 5) {
        b.lookAt((dx / r.width) * 8, (-dy / r.height) * 6, now);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [isStill, small, live, trackPointer]);

  useEffect(() => {
    if (isStill || !visible) return;
    let raf = 0;
    let frameCount = 0;
    const loop = () => {
      // Throttle small ambient mascots to ~30fps
      if (!small || ++frameCount % 2 === 0) {
        setTick((v) => (v + 1) % 1000000);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isStill, visible, small]);

  const c = ctxRef.current;
  const now = mounted && !isStill && typeof performance !== "undefined" ? performance.now() / 1000 : 0;
  if (mounted && !isStill && !c.t0) {
    c.t0 = now || 0.0001;
    c.since = c.t0;
  }
  const t = c.t0 ? now - c.t0 : 0;

  let target: MascotState;
  let life: { dYaw: number; dPitch: number; dRoll: number; lid: number; breath: number } | undefined;
  let faceId: MascotExpression = expression ?? "neutral";

  if (isStill || !behRef.current || !live) {
    target = state ?? RESTING[mode];
    faceId = expression ?? "neutral";
  } else if (arrive && c.shown === "arrival" && t < STATE_INFO.arrival.duration) {
    target = "arrival";
  } else {
    const f = behRef.current.update(now);
    target = state ?? f.state;
    if (!expression) faceId = f.expression;
    life = { dYaw: f.dYaw, dPitch: f.dPitch, dRoll: f.dRoll, lid: f.lid, breath: f.breath };
    if (cbRef.current && now - c.reported > 0.25) {
      c.reported = now;
      cbRef.current(f);
    }
  }

  if (target !== c.shown) {
    c.from = c.last;
    c.since = now;
    c.shown = target;
  }
  if (faceId !== c.faceId) {
    c.faceFrom = c.face;
    c.faceId = faceId;
    c.faceAt = now;
  }
  const fk = isStill ? 1 : Math.min(1, (now - c.faceAt) / 0.4);
  c.face = isStill ? faceOf(faceId) : blendFace(c.faceFrom, faceOf(faceId), 1 - (1 - fk) ** 3);

  const pose = sample(c.shown, isStill ? 0 : Math.max(0, now - c.since), t, c.from, isStill, life, c.face);
  c.last = pose;
  const f = render(pose, { eyeBoost: small ? 1.4 : 1 });

  const fill =
    f.desat > 0.01
      ? `color-mix(in srgb, ${bodyColor} ${Math.round((1 - f.desat) * 100)}%, #8C8A86)`
      : bodyColor;

  return (
    <svg
      ref={svgRef}
      className={`stamped-mascot shrink-0${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox={small ? "-112 -112 224 224" : "-160 -160 320 320"}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-mascot-state={c.shown}
      data-mascot-mode={mode}
      data-mascot-live={!isStill ? "true" : "false"}
    >
      <defs>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320">
          <path d={f.body} fill="#fff" />
          <g opacity={f.spoke}>
            {f.spokes.map((d, i) => (
              <path key={i} d={d} fill="#000" />
            ))}
          </g>
          {f.hub > 0.5 ? <circle r={f.hub} fill="#fff" /> : null}
          <g opacity={f.eyeAlpha}>
            {f.eyes.map((e, i) => (
              <path key={i} d={e.d} transform={e.transform} fill="#000" />
            ))}
          </g>
          {f.notif ? <circle cx={f.notif.x} cy={f.notif.y} r={f.notif.notch} fill="#000" /> : null}
        </mask>
        {f.arcs.map((a) => (
          <linearGradient
            key={a.id}
            id={`g${id}${a.id}`}
            gradientUnits="userSpaceOnUse"
            x1={a.grad.x1}
            y1={a.grad.y1}
            x2={a.grad.x2}
            y2={a.grad.y2}
          >
            {a.grad.stops.map((s, i) => (
              <stop key={i} offset={i / Math.max(1, a.grad.stops.length - 1)} stopColor={s} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {f.arcs.map((a) => (
        <path
          key={`b${a.id}`}
          d={a.back}
          fill="none"
          stroke={`url(#g${id}${a.id})`}
          strokeWidth={a.width}
          strokeLinecap="round"
          opacity={a.o * 0.9}
        />
      ))}
      <g transform={f.transform}>
        <rect x="-160" y="-160" width="320" height="320" fill={fill} mask={`url(#m${id})`} />
      </g>
      {f.arcs.map((a) => (
        <path
          key={`f${a.id}`}
          d={a.front}
          fill="none"
          stroke={`url(#g${id}${a.id})`}
          strokeWidth={a.width}
          strokeLinecap="round"
          opacity={a.o}
        />
      ))}
      {f.dots.map((d, i) =>
        d.d ? (
          <path key={i} d={d.d} transform={d.transform} opacity={d.o} fill={bodyColor} />
        ) : (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} fill={bodyColor} />
        ),
      )}
      {f.notif ? <circle cx={f.notif.x} cy={f.notif.y} r={f.notif.r} fill="#2496E8" /> : null}
      {f.particles.map((p, i) => (
        <circle key={`p${i}`} cx={p.x} cy={p.y} r={p.r} opacity={p.o} fill={bodyColor} />
      ))}
    </svg>
  );
}
