/** Scenes for the Rewind film. Script: stamped/launch-video/iterations/v2-rewind/SCRIPT.md */
import { AbsoluteFill, Freeze, interpolate, useCurrentFrame } from "remotion";
import { Cursor } from "../stamped-film/components/Cursor";
import { Mark } from "../stamped-film/components/Mark";
import { drawLinear, expoOut, progress } from "../stamped-film/motion";
import { colours as c } from "../stamped-film/tokens";
import { mono, sans } from "../stamped-film-v2/fonts";
import { card, clamp, Clip, label, Parts, Slam, typed } from "./ui";

const dark: React.CSSProperties = { background: c.greenBand, fontFamily: sans, color: c.onDark.wordmark };
const tag: React.CSSProperties = { ...label, position: "absolute", right: 140, top: 60, color: c.onDark.label };
const green = "#5FD39B";

/** 1. The frozen line. */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const FREEZE = 54;
  const temp = Math.round(interpolate(f, [0, FREEZE], [4, 25], clamp));
  const video = <Clip name="pexels-5846379" from={30} dim={interpolate(f, [FREEZE, FREEZE + 12], [0.05, 0.55], clamp)} push={0.35} />;
  return (
    <AbsoluteFill style={dark}>
      {f < FREEZE ? video : <Freeze frame={FREEZE}>{video}</Freeze>}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [FREEZE, FREEZE + 2, FREEZE + 8], [0, 0.7, 0], clamp) }} />
      <div style={{ position: "absolute", right: 140, top: 100, textAlign: "right" }}>
        <div style={{ ...label, color: c.onDark.tagline }}>BILLET TEMPERATURE</div>
        <div style={{ fontFamily: mono, fontSize: 96, fontWeight: 500, color: c.coral }}>+{temp} °C</div>
      </div>
      <div style={{ position: "absolute", left: 140, top: 250 }}>
        <Slam at={66} size={112}>30 parts from now,</Slam>
        <Slam at={122} size={112} color={c.coral}>this batch is scrap.</Slam>
      </div>
      <Parts appear={72} turn={118} step={2} to={c.coral} top={760} />
    </AbsoluteFill>
  );
};

/** 2. Name. */
export const Name: React.FC = () => {
  const f = useCurrentFrame();
  const p = progress(f, 0, 14, expoOut);
  return (
    <AbsoluteFill style={{ ...dark, justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 48, transform: `scale(${1.25 - 0.25 * p + f * 0.0004})`, opacity: p }}>
        <Mark size={190} style={{ transform: `rotate(${(1 - p) * -90}deg)` }} />
        <div style={{ fontSize: 210, fontWeight: 600, letterSpacing: "-0.045em" }}>Stamped</div>
      </div>
      <Slam at={22} size={66} color={c.onDark.tagline} style={{ marginTop: 40, transformOrigin: "center" }}>AI for plant operations.</Slam>
    </AbsoluteFill>
  );
};

/** 3. Records fly in, then one sweep turns the plant into its twin. */
export const Twin: React.FC = () => {
  const f = useCurrentFrame();
  const sweep = interpolate(f, [86, 136], [0, 1920], { ...clamp, easing: expoOut });
  const RECORDS = [
    { t: "Load card", s: "Heat 7 · 0340 h · 6 baskets", x: 140, y: 150, r: -5 },
    { t: "Lab register", s: "Lot 214 · 52 HRC", x: 1240, y: 120, r: 4 },
    { t: "ERP export", s: "18,000 axle shafts · Fri", x: 200, y: 650, r: 3 },
    { t: "PLC log", s: "Heater kW · 1 s", x: 1180, y: 690, r: -4 },
  ];
  const NODES = [
    { n: "Induction heater", v: "395 kW", x: 190, y: 420 },
    { n: "Press line 1", v: "cycle 11.2 s", x: 620, y: 660 },
    { n: "Quench", v: "31 °C", x: 1060, y: 380 },
    { n: "Heat treat 2", v: "845 °C", x: 1450, y: 630 },
  ];
  return (
    <AbsoluteFill style={dark}>
      <Clip name="pexels-32386533" dim={0.2} />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${1920 - sweep}px 0 0)` }}>
        <Clip name="pexels-32386533" dim={0.5} filter="grayscale(1) invert(1) contrast(1.5) brightness(0.7)" />
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,106,85,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,106,85,0.16) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
      </div>
      {sweep > 0 && sweep < 1915 ? <div style={{ position: "absolute", left: sweep - 4, top: 0, bottom: 0, width: 8, background: c.coral, boxShadow: `0 0 60px 20px ${c.coral}88` }} /> : null}
      {RECORDS.map((r, i) => {
        const inP = progress(f, i * 7, 14, expoOut);
        const out = progress(f, 66 + i * 3, 22, expoOut);
        return (
          <div key={r.t} style={{ ...card, position: "absolute", left: r.x + (690 - r.x) * out, top: r.y + (470 - r.y) * out, width: 540, padding: "30px 36px", opacity: inP * (1 - out), transform: `rotate(${r.r * (1 - out)}deg) scale(${(1.15 - 0.15 * inP) * (1 - 0.7 * out)})`, boxShadow: "0 30px 70px rgba(0,0,0,.5)" }}>
            <div style={{ fontSize: 46, fontWeight: 600 }}>{r.t}</div>
            <div style={{ ...label, marginTop: 8 }}>{r.s}</div>
          </div>
        );
      })}
      {NODES.map((n, i) => {
        const p = progress(f, 108 + i * 9, 12, expoOut);
        return (
          <div key={n.n} style={{ position: "absolute", left: n.x, top: n.y, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: "rgba(0,10,7,0.9)", border: `2px solid ${c.coral}`, borderRadius: 10, padding: "16px 24px" }}>
            <div style={{ ...label, color: c.onDark.tagline, fontSize: 24 }}>{n.n}</div>
            <div style={{ fontFamily: mono, fontSize: 40, fontWeight: 500 }}>{n.v}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "linear-gradient(rgba(0,10,7,0.92), rgba(0,10,7,0))", opacity: progress(f, 104, 10, expoOut) }} />
      <div style={{ position: "absolute", left: 140, top: 70 }}>
        <Slam at={112} size={68}>Your records become a living model of your line.</Slam>
        <Slam at={168} size={50} color={c.coral}>No new sensors. Running in about a week.</Slam>
      </div>
      <div style={{ ...tag, top: 900 }}>Illustrative</div>
    </AbsoluteFill>
  );
};

/** 4a. Hundreds of tries on the model; one holds. */
export const Wall: React.FC = () => {
  const f = useCurrentFrame();
  const COLS = 18;
  const TOTAL = COLS * 9;
  const WIN = 4 * COLS + 9;
  const zoom = progress(f, 118, 40, expoOut);
  const tried = Math.min(TOTAL, Math.floor(interpolate(f, [10, 108], [0, TOTAL], { ...clamp, easing: drawLinear })));
  return (
    <AbsoluteFill style={dark}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "1054px 582px", transform: `scale(${1 + zoom * 2.2})` }}>
        {Array.from({ length: TOTAL }, (_, i) => {
          const done = (i * 37) % TOTAL < tried;
          const win = i === WIN && f > 108;
          const bg = win ? c.success : done ? "rgba(247,84,64,0.26)" : "rgba(255,255,255,0.05)";
          const d = Array.from({ length: 7 }, (_, k) => `${k ? "L" : "M"}${8 + k * 12} ${win ? 46 - k * 5 : 30 + (((i * 13 + k * 29) % 30) - 15)}`).join(" ");
          return (
            <svg key={i} width={90} height={60} style={{ position: "absolute", left: 100 + (i % COLS) * 96, top: 284 + Math.floor(i / COLS) * 66, background: bg, borderRadius: 6, opacity: win ? 1 : 1 - zoom * 0.85 }}>
              <path d={d} fill="none" strokeWidth={2.5} stroke={win ? "#fff" : done ? c.coral : "rgba(255,255,255,0.25)"} />
            </svg>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 270, background: c.greenBand }} />
      <div style={{ position: "absolute", left: 100, top: 56 }}>
        <Slam at={4} size={84}>Tried on the model.</Slam>
        <Slam at={36} size={84} color={c.coral}>Not on your steel.</Slam>
      </div>
      <div style={{ position: "absolute", right: 110, top: 66, textAlign: "right" }}>
        <div style={{ fontFamily: mono, fontSize: 90, fontWeight: 500 }}>{tried}</div>
        <div style={{ ...label, color: c.onDark.label }}>cases tried · Illustrative</div>
      </div>
    </AbsoluteFill>
  );
};

/** 4b. The tempting setting is rejected by the physics. */
export const PhysicsNo: React.FC = () => {
  const f = useCurrentFrame();
  const draw = progress(f, 8, 36, drawLinear);
  const limit = progress(f, 40, 6, expoOut);
  const stamp = progress(f, 52, 7, expoOut);
  const shake = f >= 52 && f < 62 ? Math.sin(f * 3) * (62 - f) * 1.4 : 0;
  return (
    <AbsoluteFill style={{ ...dark, transform: `translateX(${shake}px)` }}>
      <div style={{ position: "absolute", left: 140, top: 80 }}>
        <div style={{ ...label, color: c.onDark.label }}>A FASTER SETTING</div>
        <Slam at={2} size={96}>430 kW. More parts an hour.</Slam>
      </div>
      <svg width={1640} height={520} style={{ position: "absolute", left: 140, top: 320 }}>
        <path d="M0 470 C 300 450, 620 380, 900 260 S 1400 40, 1640 20" fill="none" stroke="#fff" strokeWidth={8} strokeDasharray={2100} strokeDashoffset={2100 * (1 - draw)} />
        <line x1={0} x2={1640 * limit} y1={150} y2={150} stroke={c.coral} strokeWidth={9} />
        <text x={0} y={126} style={{ fontFamily: mono, fontSize: 32, fill: c.coral, opacity: limit }}>forging window, upper limit</text>
        <circle cx={1145} cy={150} r={22 * stamp} fill={c.coral} />
      </svg>
      <div style={{ position: "absolute", left: 560, top: 470, opacity: stamp, transform: `rotate(-6deg) scale(${2 - stamp})`, border: `10px solid ${c.coral}`, borderRadius: 16, padding: "8px 54px", fontSize: 150, fontWeight: 600, color: c.coral, background: "rgba(0,10,7,0.92)" }}>
        Rejected
      </div>
      <Slam at={72} size={52} color={c.onDark.tagline} style={{ position: "absolute", left: 140, top: 870 }}>Outside the forging window.</Slam>
      <div style={tag}>Illustrative</div>
    </AbsoluteFill>
  );
};

/** 4c. The change that holds, and a person's click. */
export const Approve: React.FC = () => {
  const f = useCurrentFrame();
  const p = progress(f, 0, 12, expoOut);
  const done = f >= 52;
  return (
    <AbsoluteFill style={{ background: c.canvas, fontFamily: sans }}>
      <div style={{ ...card, position: "absolute", left: 260, top: 100, width: 1400, height: 800, padding: "56px 76px", boxSizing: "border-box", borderTop: `8px solid ${done ? c.success : c.coral}`, boxShadow: "0 30px 80px rgba(32,32,32,.12)", transform: `scale(${1.06 - 0.06 * p + f * 0.0003})`, opacity: p }}>
        <div style={label}>PRESS LINE 1 · BILLET HEATER</div>
        <div style={{ fontSize: 40, color: c.ink2, marginTop: 24 }}>Induction power</div>
        <div style={{ fontSize: 170, fontWeight: 600, letterSpacing: "-0.04em" }}>
          410 <span style={{ color: c.coral }}>→</span> 395 <span style={{ fontSize: 80 }}>kW</span>
        </div>
        <div style={{ display: "flex", gap: 110, fontSize: 56, fontWeight: 600, marginTop: 10 }}>
          <div>
            <div style={label}>SCRAP · EST.</div>2.8% → 1.3%
          </div>
          <div>
            <div style={label}>ENERGY PER GOOD PART</div>6% lower
          </div>
        </div>
        <div style={{ marginTop: 50, display: "inline-block", background: done ? c.success : c.coral, color: "#fff", fontSize: 48, fontWeight: 600, padding: "26px 62px", borderRadius: 12 }}>
          {done ? "✓ Approved" : "Approve 395 kW"}
        </div>
      </div>
      <Cursor scale={3} keyframes={[{ at: 14, x: 1500, y: 980 }, { at: 46, x: 570, y: 712 }]} clickFrame={50} />
      <div style={{ ...label, position: "absolute", right: 140, top: 40 }}>Demo plant, sample data</div>
    </AbsoluteFill>
  );
};

/** 4d. The same thirty parts, now good. */
export const Replay: React.FC = () => (
  <AbsoluteFill style={dark}>
    <Clip name="pexels-5846379" from={150} dim={0.4} push={0.3} />
    <Slam at={2} size={100} style={{ position: "absolute", left: 140, top: 200 }}>The same 30 parts.</Slam>
    <Slam at={24} size={100} color={green} style={{ position: "absolute", left: 140, top: 316 }}>Good.</Slam>
    <Parts appear={-40} turn={6} step={1.3} to={c.success} top={760} />
  </AbsoluteFill>
);

/** Giant agent figure with its required attribution. */
export const Figure: React.FC<{ agent: string; pct: number; unit: string }> = ({ agent, pct, unit }) => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [0, 22], [0, pct], { ...clamp, easing: expoOut }));
  return (
    <AbsoluteFill style={{ background: c.coral, fontFamily: sans, color: "#fff", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", transform: `scale(${1 + f * 0.0008})`, marginBottom: 80 }}>
        <div style={{ fontFamily: mono, fontSize: 34 }}>{agent}</div>
        <div style={{ fontSize: 56, fontWeight: 500, marginTop: 20 }}>Up to</div>
        <div style={{ fontSize: 380, fontWeight: 600, letterSpacing: "-0.06em", lineHeight: 0.95 }}>{n}%</div>
        <div style={{ fontSize: 90, fontWeight: 600 }}>{unit}</div>
        <div style={{ fontFamily: mono, fontSize: 30, marginTop: 30 }}>Seen across plants using Stamped.</div>
      </div>
    </AbsoluteFill>
  );
};

/** 5. Rewind a failed lot to its cause, then draft the 8D. */
export const Before: React.FC = () => {
  const f = useCurrentFrame();
  const STATIONS = [
    { n: "Heater", r: "in window", x: 140, seen: 104 },
    { n: "Press", r: "force normal", x: 560, seen: 92 },
    { n: "Quench", r: "water +12 °C", x: 980, seen: 144 },
    { n: "Inspection", r: "Lot 214 failed", x: 1400, seen: 44 },
  ];
  const head = interpolate(f, [56, 82, 100, 126, 144, 168], [1590, 1590, 750, 750, 1170, 1170], { ...clamp, easing: expoOut });
  const doc = progress(f, 196, 16, expoOut);
  return (
    <AbsoluteFill style={dark}>
      <div style={{ position: "absolute", left: 140, top: 90, fontSize: 104, fontWeight: 600, letterSpacing: "-0.03em", opacity: 1 - doc * 0.6 }}>
        {typed("Why did lot 214 fail?", f, 6, 0.6)}
        <span style={{ color: c.coral, opacity: f % 20 < 10 ? 1 : 0 }}>|</span>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-doc * 90}px) scale(${1 - doc * 0.06})`, opacity: 1 - doc * 0.9 }}>
        <div style={{ position: "absolute", left: 140, width: 1640, top: 560, height: 4, background: "rgba(255,255,255,0.25)" }} />
        {STATIONS.map((s, i) => {
          const visited = f >= s.seen;
          const bad = i === 3 || (i === 2 && visited);
          return (
            <div key={s.n} style={{ position: "absolute", left: s.x, top: 420, width: 380, height: 290, boxSizing: "border-box", borderRadius: 14, padding: 34, background: bad && visited ? "#3A130E" : "#141D1A", border: `3px solid ${bad && visited ? c.coral : "rgba(255,255,255,0.18)"}`, transform: `scale(${i === 2 ? 1 + 0.08 * progress(f, 150, 10, expoOut) : 1})` }}>
              <div style={{ fontSize: 48, fontWeight: 600 }}>{s.n}</div>
              <div style={{ fontFamily: mono, fontSize: 32, marginTop: 70, color: bad ? c.coral : c.onDark.tagline, opacity: visited ? 1 : 0 }}>{s.r}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: head - 4, top: 370, width: 8, height: 390, background: c.coral, opacity: f >= 44 && f < 150 ? 0.9 : 0, boxShadow: `0 0 40px ${c.coral}` }} />
        <Slam at={158} size={60} color={c.coral} style={{ position: "absolute", left: 140, top: 800 }}>Cause: quench water ran 12 °C above its usual run.</Slam>
      </div>
      <div style={{ ...card, position: "absolute", left: 420, top: 230, width: 1080, padding: "44px 60px", opacity: doc, transform: `translateY(${(1 - doc) * 500}px)`, boxShadow: "0 40px 120px rgba(0,0,0,.6)" }}>
        <div style={{ fontSize: 56, fontWeight: 600 }}>8D report · Lot 214</div>
        {[
          ["D2 · Problem", "Hardness below specification at inspection."],
          ["D4 · Root cause", "Quench water 12 °C above its usual run."],
          ["D5 · Action", "Hold quench water in range before loading."],
        ].map(([k, v], i) => (
          <div key={k} style={{ marginTop: 30, minHeight: 82, opacity: f > 212 + i * 18 ? 1 : 0 }}>
            <div style={{ ...label, color: c.coral700 }}>{k} · cited from plant records</div>
            <div style={{ fontSize: 36, marginTop: 6 }}>{typed(v, f, 212 + i * 18, 2.5)}</div>
          </div>
        ))}
      </div>
      <Slam at={268} size={52} style={{ position: "absolute", left: 420, top: 850 }}>8D report drafted from your plant's records.</Slam>
      <div style={{ ...tag, top: 40 }}>Illustrative</div>
    </AbsoluteFill>
  );
};

const Night: React.FC<{ clip: string; from?: number; time: string; agent: string; line: string; sub: string; fig: string }> = ({ clip, from, time, agent, line, sub, fig }) => {
  const f = useCurrentFrame();
  const p = progress(f, 2, 12, expoOut);
  return (
    <AbsoluteFill style={dark}>
      <Clip name={clip} from={from} dim={0.55} push={0.3} />
      <div style={{ position: "absolute", left: 140, top: 70, fontFamily: mono, fontSize: 150, fontWeight: 500 }}>{time}</div>
      <div style={{ ...card, position: "absolute", left: 140, top: 310, width: 1100, padding: "38px 52px", borderLeft: `12px solid ${c.coral}`, opacity: p, transform: `translateX(${(1 - p) * -90}px)` }}>
        <div style={{ ...label, color: c.coral700 }}>{agent}</div>
        <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.15, marginTop: 14 }}>{line}</div>
        <div style={{ fontSize: 36, color: c.ink2, marginTop: 18, lineHeight: 1.35 }}>{sub}</div>
      </div>
      <div style={{ position: "absolute", left: 140, top: 760, textShadow: "0 4px 24px rgba(0,0,0,.9)" }}>
        <Slam at={14} size={66}>{fig}</Slam>
        <div style={{ ...label, color: c.onDark.tagline, marginTop: 8 }}>Seen across plants using Stamped.</div>
      </div>
      <div style={{ ...tag, top: 40 }}>Illustrative</div>
    </AbsoluteFill>
  );
};

/** 7. While you slept. */
export const Uptime: React.FC = () => <Night clip="pexels-1183118" time="02:14" agent="UPTIME AGENT" line="Compressor 2 is drifting." sub="Tuesday: standby air too low to isolate. Moved to Thursday, after Job 447." fig="Up to 30% less downtime" />;
export const Throughput: React.FC = () => <Night clip="pexels-30288953" from={120} time="03:40" agent="THROUGHPUT AGENT" line="Cycle time is creeping above its best run." sub="A setting that wins it back is tested and ready." fig="Up to 15% better process efficiency" />;
export const Energy: React.FC = () => <Night clip="pexels-5846379" from={190} time="05:05" agent="ENERGY AGENT" line="Power per good part is above its band." sub="One change brings it back, inside your limits." fig="Up to 10% lower energy costs" />;
export const Morning: React.FC = () => (
  <AbsoluteFill style={dark}>
    <Clip name="pexels-31016926" dim={0.3} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,10,7,0.92) 30%, rgba(0,10,7,0) 75%)" }} />
    <div style={{ position: "absolute", left: 140, top: 340 }}>
      <div style={{ fontFamily: mono, fontSize: 90 }}>08:00</div>
      <Slam at={6} size={92}>3 checked changes,</Slam>
      <Slam at={18} size={92} color={c.coral}>waiting for your yes.</Slam>
    </div>
  </AbsoluteFill>
);

/** 8. Proof in the plant's own units. */
export const Proof: React.FC = () => {
  const f = useCurrentFrame();
  const n = (to: number, at: number) => Math.round(interpolate(f, [at, at + 40], [0, to], { ...clamp, easing: expoOut })).toLocaleString("en-GB");
  return (
    <AbsoluteFill style={{ background: c.canvas, fontFamily: sans, color: c.ink }}>
      <div style={{ position: "absolute", left: 140, top: 150 }}>
        <Slam at={0} size={84} color={c.ink}>Measured against matched batches.</Slam>
        <Slam at={16} size={84} color={c.coral700}>Rechecked weeks later.</Slam>
      </div>
      <div style={{ position: "absolute", left: 140, top: 500, display: "flex", gap: 40 }}>
        {[
          ["Parts saved", n(312, 20)],
          ["Engineer hours saved", n(46, 28)],
          ["kWh saved", n(4180, 36)],
        ].map(([k, v]) => (
          <div key={k} style={{ ...card, width: 520, padding: "44px 48px", borderTop: `6px solid ${c.success}` }}>
            <div style={{ fontSize: 150, fontWeight: 600, letterSpacing: "-0.04em" }}>{v}</div>
            <div style={label}>{k}</div>
          </div>
        ))}
      </div>
      <div style={{ ...label, position: "absolute", right: 140, top: 900 }}>One line, sample month · Illustrative</div>
    </AbsoluteFill>
  );
};

/** 9. Trust, then the name. */
export const Close: React.FC = () => {
  const f = useCurrentFrame();
  const end = progress(f, 112, 18, expoOut);
  return (
    <AbsoluteFill style={dark}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - end }}>
        <Clip name="pexels-32386533" from={60} dim={0.72} />
        <Slam at={4} size={96} style={{ position: "absolute", left: 140, top: 270 }}>The AI proposes.</Slam>
        <Slam at={30} size={96} color={c.coral} style={{ position: "absolute", left: 140, top: 390 }}>Your plant's own physics decides.</Slam>
        <Slam at={62} size={52} color={c.onDark.tagline} style={{ position: "absolute", left: 140, top: 560 }}>Your team approves each change.</Slam>
        <Parts appear={40} turn={66} step={1.2} to={c.success} top={780} />
      </div>
      <AbsoluteFill style={{ opacity: end, justifyContent: "center", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 44, transform: `scale(${1.08 - 0.08 * end})` }}>
          <Mark size={160} />
          <div style={{ fontSize: 180, fontWeight: 600, letterSpacing: "-0.045em" }}>Stamped</div>
        </div>
        <div style={{ fontSize: 60, color: c.onDark.tagline, marginTop: 30 }}>AI for plant operations.</div>
        <div style={{ fontFamily: mono, fontSize: 38, color: c.coral, marginTop: 56 }}>stamped.work</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
