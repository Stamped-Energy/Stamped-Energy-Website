/** The forging line, drawn once and reused: the viewer always knows which machine we are at. */
import { useCurrentFrame } from "remotion";
import { expoOut, progress } from "../stamped-film/motion";
import { colours as c, fonts } from "../stamped-film/tokens";

export const STATIONS = ["Induction heater", "Forge press", "Hardening furnace", "Quench tank", "Lab"] as const;

/** 200 x 180 line icons. `k` is the ink colour, `a` the accent. */
const Icon: React.FC<{ i: number; k: string; a: string }> = ({ i, k, a }) => {
  const f = useCurrentFrame();
  const s = { fill: "none", stroke: k, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (i === 0)
    return (
      <>
        <rect {...s} x={20} y={55} width={160} height={90} rx={10} />
        <path {...s} d="M4 100 H196" />
        {[52, 76, 100, 124, 148].map((x) => (
          <ellipse key={x} {...s} stroke={a} cx={x} cy={100} rx={9} ry={32} />
        ))}
        <path {...s} d="M44 145 V170 M156 145 V170" />
      </>
    );
  if (i === 1) {
    const y = 8 * Math.abs(Math.sin(f / 11));
    return (
      <>
        <path {...s} d="M30 170 V20 H170 V170 M14 170 H186" />
        <path {...s} d={`M100 20 V${48 + y}`} />
        <rect {...s} x={62} y={48 + y} width={76} height={34} />
        <path {...s} stroke={a} d={`M80 ${82 + y} h40 l-8 14 h-24 z`} />
        <rect {...s} x={60} y={126} width={80} height={44} />
      </>
    );
  }
  if (i === 2)
    return (
      <>
        <rect {...s} x={22} y={30} width={156} height={140} rx={10} />
        <rect {...s} x={46} y={62} width={108} height={82} />
        {[72, 100, 128].map((x, j) => (
          <path key={x} {...s} stroke={a} d={`M${x} 130 c-12 -14 12 -22 0 -36 c-4 -6 0 -12 4 -16`} opacity={0.55 + 0.45 * Math.sin(f / 7 + j * 2)} />
        ))}
        <path {...s} d="M46 30 V12 H74 V30" />
      </>
    );
  if (i === 3) {
    const w = Math.sin(f / 9) * 5;
    return (
      <>
        <path {...s} d="M24 62 V158 Q24 170 36 170 H164 Q176 170 176 158 V62" />
        <path {...s} stroke={a} d={`M24 92 q19 ${-w - 6} 38 0 t38 0 t38 0 t38 0`} />
        <path {...s} d="M100 8 V70" />
        <rect {...s} x={78} y={70} width={44} height={20} />
      </>
    );
  }
  return (
    <>
      <circle {...s} cx={92} cy={82} r={58} />
      <path {...s} d="M134 126 L178 170" />
      <path {...s} stroke={a} d="M62 92 l18 -20 l18 14 l24 -30" />
    </>
  );
};

/**
 * The line, 1700 px wide at scale 1. `on` highlights stations, `draw` is when each one arrives,
 * `dark` flips the ink for green-band scenes.
 */
export const Line: React.FC<{ top: number; on?: number[]; draw?: number; dark?: boolean; scale?: number; names?: boolean }> = ({ top, on = [], draw, dark, scale = 1, names = true }) => {
  const f = useCurrentFrame();
  const ink = dark ? c.onDark.wordmark : c.ink;
  return (
    <div style={{ position: "absolute", left: 110, top, width: 1700, height: 250, transform: `scale(${scale})`, transformOrigin: "50% 0" }}>
      <div style={{ position: "absolute", left: 170, width: 1360 * (draw === undefined ? 1 : progress(f, draw, 50, expoOut)), top: 88, height: 4, background: dark ? "rgba(255,255,255,.18)" : c.borderStrong }} />
      {STATIONS.map((name, i) => {
        const p = draw === undefined ? 1 : progress(f, draw + i * 9, 14, expoOut);
        const hot = on.includes(i);
        const dim = on.length > 0 && !hot;
        return (
          <div key={name} style={{ position: "absolute", left: i * 340, width: 340, opacity: p * (dim ? 0.32 : 1), transform: `translateY(${(1 - p) * 30}px)` }}>
            <div style={{ width: 200, height: 180, margin: "0 auto", background: dark ? c.greenBand : c.canvas }}>
              <svg width={200} height={180} viewBox="0 0 200 180">
                <Icon i={i} k={ink} a={hot || on.length === 0 ? c.coral : ink} />
              </svg>
            </div>
            {names ? <div style={{ textAlign: "center", marginTop: 18, fontFamily: fonts.body, fontSize: 30, fontWeight: hot ? 700 : 500, color: hot ? c.coral : ink }}>{name}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

/** Centre x of station i when the line is at scale 1. */
export const stationX = (i: number) => 110 + i * 340 + 170;
