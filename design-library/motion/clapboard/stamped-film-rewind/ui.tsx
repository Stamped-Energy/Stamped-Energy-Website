/** Shared pieces for the Rewind film. */
import { AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { expoOut, progress } from "../stamped-film/motion";
import { colours as c } from "../stamped-film/tokens";
import { mono, sans } from "../stamped-film-v2/fonts";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const footage = (name: string) => staticFile(`film/footage/cut/${name}.mp4`);

export const label: React.CSSProperties = { fontFamily: mono, fontSize: 26, letterSpacing: "0.04em", color: c.muted };
export const card: React.CSSProperties = { background: c.surface, border: `1px solid ${c.border}`, borderRadius: 12, color: c.ink, fontFamily: sans };

export const Clip: React.FC<{ name: string; from?: number; dim?: number; push?: number; filter?: string }> = ({ name, from = 0, dim = 0.45, push = 0.08, filter }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: c.greenBand }}>
      <OffthreadVideo
        src={footage(name)}
        startFrom={from}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + (push * f) / 300})`, filter }}
      />
      <AbsoluteFill style={{ background: c.greenBand, opacity: dim }} />
    </AbsoluteFill>
  );
};

/** Big line that snaps in: 1.12 to 1.0, no bounce. */
export const Slam: React.FC<{ at: number; size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, size = 96, color = c.onDark.wordmark, style, children }) => {
  const f = useCurrentFrame();
  const p = progress(f, at, 9, expoOut);
  return (
    <div style={{ fontFamily: sans, fontSize: size, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.06, color, opacity: f < at ? 0 : p, transform: `scale(${1.12 - 0.12 * p})`, transformOrigin: "left center", ...style }}>
      {children}
    </div>
  );
};

export const typed = (text: string, f: number, start: number, perFrame = 0.8) => text.slice(0, Math.max(0, Math.floor((f - start) * perFrame)));

/** Thirty parts, turning a colour one by one. */
export const Parts: React.FC<{ appear: number; turn: number; step: number; to: string; top: number }> = ({ appear, turn, step, to, top }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const p = progress(f, appear + i * 1.2, 10, expoOut);
        const on = f >= turn + i * step;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 150 + (i % 15) * 109,
              top: top + Math.floor(i / 15) * 56,
              width: 88,
              height: 30,
              borderRadius: 15,
              opacity: p,
              transform: `translateX(${(1 - p) * -60}px)`,
              background: on ? to : "rgba(255,255,255,0.10)",
              border: `2px solid ${on ? to : "rgba(255,255,255,0.55)"}`,
              boxShadow: on ? `0 0 22px ${to}88` : "none",
            }}
          />
        );
      })}
    </>
  );
};

/** The film's device: a playhead over before / now / next. */
export const Timeline: React.FC<{ keys: [number, number][] }> = ({ keys }) => {
  const f = useCurrentFrame();
  const at = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { ...clamp, easing: expoOut });
  const first = keys[0][0];
  const last = keys[keys.length - 1][0];
  const show = interpolate(f, [first, first + 15, last, last + 15], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 108, background: "rgba(0,10,7,0.94)" }} />
      <div style={{ position: "absolute", left: 140, width: 1640, top: 1006, height: 3, background: "rgba(255,255,255,0.22)" }} />
      {Array.from({ length: 83 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 140 + i * 20, top: 1000, width: 2, height: 8, background: "rgba(255,255,255,0.22)" }} />
      ))}
      {["BEFORE", "NOW", "NEXT"].map((t, i) => {
        const pos = [0.15, 0.5, 0.85][i];
        return (
          <div key={t} style={{ ...label, position: "absolute", left: 140 + pos * 1640 - 100, width: 200, textAlign: "center", top: 1028, color: Math.abs(at - pos) < 0.08 ? c.coral : c.onDark.label, fontWeight: 500 }}>
            {t}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 137 + at * 1640, top: 984, width: 6, height: 46, borderRadius: 3, background: c.coral, boxShadow: `0 0 24px ${c.coral}` }} />
    </div>
  );
};
