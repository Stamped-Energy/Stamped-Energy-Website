// Packaged rotary-screw air compressor with receiver, dryer and header.
// One lit part: the discharge pressure transmitter on the receiver outlet.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const W = 760;
const H = 520;
const DEG = Math.PI / 180;

// ---------------------------------------------------------------- layout constants
const PLINTH = { x: -62, y: -14, w: 470, d: 128, r: 6 };
const PLINTH_H = 5;
const XL = -44; // door end
const XE = 190; // discharge end wall (outer face)
const OX = XE - 200; // outside pipework shift
const Z0 = 14; // enclosure floor
const ZR = 138; // roof underside
const YP = 50; // pipework plane
const REC = [262, 50]; // receiver axis
const REC_R = 30;
const REC_Z = 28;
const DRY = { x: 326, y: 22, w: 56, d: 56, z0: 5, z1: 85 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH, -PLINTH_H, 0),
    [REC[0], REC[1], 214],
    [XL, 0, 160],
    [408, 100, 0],
  ],
  W,
  H,
  { pad: 54, azimuth: 52, elevation: 27 },
);
const V = G.viewOf(P);
const KS = G.scaleOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Dots3 = (points, style = {}) => k.dotsSvg(points.map(at), { size: 0.45, tone: "mid", ...style });
const poly3 = (points, closed = false) => k.pathOf(points.map(at), closed);
const seg3 = (a, b) => k.pathOf([at(a), at(b)]);
const rectY = (y, x0, x1, z0, z1) => poly3([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
const rectX = (x, y0, y1, z0, z1) => poly3([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
const range = (a, b, step) => Array.from({ length: Math.floor((b - a) / step + 1e-6) + 1 }, (_, i) => a + i * step);

const R = A.recorder(P);
const record = R.solid;
const nameFor = R.nameFor;
function put(name, ref, svg, shapes = [], { bias = 0, ...rest } = {}) {
  return R.put({ name, at: ref, bias, svg, shapes, piece: "plant", ...rest });
}

// ---------------------------------------------------------------- part helpers
function box(name, [x0, y0, z0], [x1, y1, z1], style = {}, { r = 0.5, steps = 2, bevel = 0, extra = "", inner = "", bias = 0, owner, meta = {} } = {}) {
  const id = nameFor(name);
  const rr = Math.max(0.01, Math.min(r, (x1 - x0) / 2 - 0.01, (y1 - y0) / 2 - 0.01));
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: rr };
  const shape = record(A.slab(plan, z0, z1 - z0, { name: id, owner, ...meta }, steps));
  put(id, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone: "mid", ...style, inner }) + extra, [shape], { bias });
  return shape;
}

function turned(name, F, profile, style = {}, { extra = "", inner = "", bias = 0, smooth, steps, rims, bevel = 0, owner, radius, meta = {} } = {}) {
  const opts = { bevel, ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}), ...(rims ? { rims } : {}) };
  const paths = G.solidOf(profile, F, P, opts);
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const id = nameFor(name);
  const shape = record(A.solid(F, profile, { name: id, owner, radius: radius ?? null, curve: smooth && !smooth.slope ? profile : undefined, ...meta }));
  put(id, G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone: "mid", ...style, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [shape], { bias });
  return shape;
}

function disc(name, F, s0, s1, r, style = {}, options = {}) {
  const id = nameFor(name);
  const paths = G.disc(s0, s1, r, F, P, { ...(options.steps ? { steps: options.steps } : {}), ...(options.bevel ? { bevel: options.bevel } : {}) });
  const shape = record(A.disc(F, s0, s1, r, { name: id, owner: options.owner, ...(options.meta ?? {}) }));
  put(id, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(paths, { tone: "mid", ...style, inner: options.inner ? Ln(options.inner, { tone: "faint" }) : "" }) + (options.extra ?? ""), [shape], { bias: options.bias ?? 0 });
  return shape;
}

function prismAt(name, F, polygon, s0, s1, style = {}, { extra = "", bias = 0, owner } = {}) {
  const id = nameFor(name);
  const shape = record(A.prism(F, polygon, s0, s1, { name: id, owner }));
  const cx = polygon.reduce((a, p) => a + p[0], 0) / polygon.length;
  const cy = polygon.reduce((a, p) => a + p[1], 0) / polygon.length;
  const centre = G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cx)), G.mul3(F.v, cy));
  put(id, centre, S(G.prismOf(F, polygon, s0, s1, P), { tone: "mid", ...style }) + extra, [shape], { bias });
  return shape;
}

function ballAt(name, centre, r, style = {}, { owner, bias = 0, meta = {} } = {}) {
  const id = nameFor(name);
  const shape = record(A.ball(centre, r, { name: id, owner, ...meta }));
  put(id, centre, S(G.sphereOf(centre, r, P, { steps: 32 }), { tone: "mid", ...style }), [shape], { bias });
  return shape;
}

// saddle pad on a curved host (tank, vessel)
function padOn(name, host, point, outward, a, h, { tone = "mid", bias = 0.1, owner, ring = false, extra = "" } = {}) {
  const hosts = [host].flat();
  const inside = (p) => hosts.some((shape) => A.sdf(shape, p) < 0);
  const axis = G.unit3(outward);
  const F = G.frameAlong(point, axis);
  const start = (angle) => {
    let lo = -2.5 * a;
    let hi = h;
    if (!inside(G.pointOf(F, lo, a, angle))) return 0;
    for (let step = 0; step < 40; step++) {
      const mid = (lo + hi) / 2;
      if (inside(G.pointOf(F, mid, a, angle))) lo = mid;
      else hi = mid;
    }
    return hi;
  };
  const low = Math.min(...Array.from({ length: 48 }, (_, index) => start((index / 48) * Math.PI * 2)));
  const id = nameFor(name);
  const face = ring && G.dot3(axis, V) > 0.15 ? Ln(G.circleOf(F, h, a * 0.55, P, 20), { tone: "faint" }) : "";
  put(id, G.add3(point, G.mul3(axis, h / 2)), S(G.saddleOf(F, a, start, h, P), { tone }) + face + extra, [record(A.disc(F, low - 0.05, h, a, { name: id, owner, seated: true, cut: hosts }))], { bias });
  return G.add3(point, G.mul3(axis, h));
}

// ---------------------------------------------------------------- pipes
function pipe(control, r, { bend = 2.6, tone = "mid", flanges = [true, true], flangeR = 1.6, bands = [], name = "pipe", gaps: extra = [], rings, maxLength = 20, touch, ends = [true, true], valves = [], seatEnd = null } = {}) {
  const line = G.fillet(control, Math.max(r * bend, 3), 12, { P, tube: r });
  const total = G.pathLength(line);
  const collars = [];
  [[0, -1], [total, 1]].forEach(([along, sign], index) => {
    if (!flanges[index]) return;
    const thick = Math.max(0.9, r * 0.55);
    const tangent = G.tangentAlong(line, along);
    collars.push({ kind: "flange", centre: G.add3(G.pointAlong(line, along), G.mul3(tangent, (-sign * thick) / 2)), tangent, radius: r * flangeR, thick, end: index, gap: sign < 0 ? [0, thick] : [total - thick, total] });
  });
  for (const share of bands) {
    const along = share > 1 ? share : total * share;
    const thick = Math.max(0.8, r * 0.7);
    collars.push({ kind: "band", centre: G.pointAlong(line, along), tangent: G.tangentAlong(line, along), radius: r * 1.2, thick, gap: [along - thick / 2, along + thick / 2] });
  }
  const valveAts = valves.map(({ find }) => find(line));
  const gaps = [...collars.map(({ gap }) => gap), ...extra, ...valves.map(({ half }, i) => [valveAts[i] - half, valveAts[i] + half])];
  const id = nameFor(name);
  R.route(id, line, r, { owner: id, touch, gaps, ends, rims: flanges.map((f) => (f ? r * flangeR : r)), piece: "plant" });
  tubePieces(line, r, P, { maxLength, spacing: Math.max(0.8, Math.min(2.4, r * 0.3)), gaps, ...(rings ? { rings } : {}) }).forEach((part, index) =>
    put(`${id}:${index}`, part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { route: id, chunk: index }),
  );
  for (const { kind, centre, tangent, radius, thick, end } of collars) {
    const F = G.frameAlong(centre, tangent);
    const fid = nameFor(`${id}.${kind}`);
    const faces = [];
    const towards = G.dot3(F.a, V) > 0 ? thick / 2 : -thick / 2;
    if (kind === "flange" && Math.abs(G.dot3(F.a, V)) > 0.12) faces.push(Dots(G.dotsOf(F, towards, radius * 0.72, 6, P, { all: true }), { size: 0.42, tone: "mid" }));
    put(fid, centre, S(G.disc(-thick / 2, thick / 2, radius, F, P), { tone: kind === "flange" ? "hi" : "mid" }) + faces.join(""), [record(A.disc(F, -thick / 2, thick / 2, radius, { name: fid, owner: id, ...(end === 1 && seatEnd ? { seated: true, cut: [seatEnd] } : {}) }))], { bias: 0.05 });
  }
  line.owner = id;
  line.total = total;
  line.valveAts = valveAts;
  return line;
}

function alongWhere(line, test) {
  const total = G.pathLength(line);
  let best = 0;
  for (let at_ = 0; at_ <= total; at_ += 0.25) if (test(G.pointAlong(line, at_))) { best = at_; break; }
  return best;
}

// ball valve on a straight run; lever rides the run
function ballValve(line, along, r, { handle = [0, 1, 0], tone = "hi" } = {}) {
  const centre = G.pointAlong(line, along);
  const tangent = G.tangentAlong(line, along);
  const F = G.frameAlong(centre, tangent);
  const half = r * 2.2;
  const bulge = (x) => r * 1.5 + r * 0.9 * Math.sqrt(Math.max(0, 1 - (x / (r * 1.5)) ** 2));
  const slope = (x) => {
    if (Math.abs(x) >= r * 1.5 - 1e-9) return 0;
    const t = Math.max(-0.995, Math.min(0.995, x / (r * 1.5)));
    return (-(r * 0.9) * t) / (r * 1.5 * Math.sqrt(1 - t * t));
  };
  const meridian = [
    [-half, 0],
    [-half, r * 1.5],
    ...Array.from({ length: 13 }, (_, index) => {
      const x = r * 1.5 * Math.sin(((index - 6) / 6) * (Math.PI / 2));
      return [x, bulge(x), index && index < 12 ? 1 : 0];
    }),
    [half, r * 1.5],
    [half, 0],
  ];
  const id = nameFor(`${line.owner}.valve`);
  put(id, centre, S(G.lathe(meridian, F, P, { steps: 32, smooth: { slope, rows: 3 } }), { tone }) + Dots([...G.dotsOf(F, -half, r * 1.2, 6, P, { all: true }), ...G.dotsOf(F, half, r * 1.2, 6, P, { all: true })].filter((_, i) => i % 2 === 0), { size: 0.4, tone: "mid" }), [record(A.body(F, meridian, { name: id, owner: line.owner }))], { bias: 0.1 });
  // stem along the handle direction (perpendicular to the run), lever across it
  const up = G.unit3(handle);
  const top = r * 2.4 - 0.25;
  const SF = G.frameAlong(centre, up);
  disc(`${id}.stem`, SF, top, top + r * 1.1, r * 0.55, { tone }, { owner: line.owner, bias: 0.2 });
  const lever = G.unit3(G.cross3(up, tangent));
  const base = G.add3(centre, G.mul3(up, top + r * 1.1 + r * 0.42));
  const lf = G.frameAlong(base, lever);
  disc(`${id}.lever`, lf, -r * 1.1, r * 3.9, r * 0.42, { tone: "hi" }, { owner: line.owner, bias: 0.3, steps: 12 });
  const grip = G.add3(base, G.mul3(lever, r * 3.9));
  disc(`${id}.grip`, G.frameAlong(grip, lever), 0, r * 1.5, r * 0.8, { tone: "lo" }, { owner: line.owner, bias: 0.3, steps: 14 });
}

// ---------------------------------------------------------------- tank profile (dished heads, analytic)
function tankProfile({ r, s0 = 0, head, body, foot = null }) {
  // s runs 0..body+2*head; bottom head 0..head, cylinder, top head
  const top = body + 2 * head;
  const rad = (s) => {
    if (s <= head) return r * Math.sqrt(Math.max(0, 1 - ((head - s) / head) ** 2));
    if (s >= head + body) return r * Math.sqrt(Math.max(0, 1 - ((s - head - body) / head) ** 2));
    return r;
  };
  const slope = (s) => {
    if (s < head) {
      const t = (head - s) / head;
      return (r * t) / (head * Math.sqrt(Math.max(1e-6, 1 - t * t)));
    }
    if (s > head + body) {
      const t = (s - head - body) / head;
      return (-r * t) / (head * Math.sqrt(Math.max(1e-6, 1 - t * t)));
    }
    return 0;
  };
  const N = 14;
  const tp = [];
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * (Math.PI / 2);
    tp.push([head + body + head * Math.sin(th), r * Math.cos(th), 1]);
  }
  const profile = [[0, 0], ...Array.from({ length: N + 1 }, (_, i) => {
    const th = (i / N) * (Math.PI / 2);
    return [head * (1 - Math.cos(th)), r * Math.sin(th), 1];
  }), ...tp.slice(1, -1), [top, 0]];
  profile[1][2] = 0;
  return { profile, rad, slope, top };
}

// ================================================================= BUILD
const back = [];
back.push(`<path class="iso-halo" d="${k.haloOf(PLINTH, -PLINTH_H, PLINTH_H, P)}"/>`);

// ---- plinth (ground)
box("stand.plinth", [PLINTH.x, PLINTH.y, -PLINTH_H], [PLINTH.x + PLINTH.w, PLINTH.y + PLINTH.d, 0], { tone: "lo" }, {
  r: PLINTH.r,
  steps: 6,
  bevel: 0.8,
  extra:
    Ln(k.planOutline(k.insetPlan(PLINTH, 5), 0, P, 6), { tone: "faint" }) +
    Dots(k.corners(PLINTH, 10).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }) +
    Ln(k.corners(PLINTH, 10).map(([x, y]) => k.ring(x, y, 2.2, 0, P, 14)).join(""), { tone: "faint" }),
});

// ---- skid: three cross rails with forklift slots between, deck on top
for (const [i, [xa, xb]] of [[XL, XL + 24], [52, 76], [XE - 24, XE]].entries())
  box(`stand.rail${i}`, [xa, 0, 0], [xb, 100, 10], { tone: "lo" }, { r: 0.8, bevel: 0.5, extra: Dots3([[xa + 4, 100, 5], [xb - 4, 100, 5]], { tone: "mid", size: 0.5 }) });
box("frame.deck", [XL, 0, 10], [XE, 100, 14], { tone: "mid" }, {
  r: 1,
  bevel: 0.6,
  inner: Ln(k.sideSeam({ x: XL, y: 0, w: XE - XL, d: 100, r: 1 }, 12, P, 2), { tone: "faint" }),
  extra: Ln(k.planOutline({ x: XL + 8, y: 8, w: XE - XL - 16, d: 84, r: 2 }, 14, P, 3), { tone: "faint" }) + Dots3([[XL, 0], [XE, 0], [XL, 100], [XE, 100]].map(([x, y]) => [x + (x === XL ? 5 : -5), y + (y ? -5 : 5), 14]), { size: 0.5 }),
});

// ---- enclosure shell
const WALL_EXTRA_BACK = (() => {
  let s = Ln([-22, 48, 110].map((x) => seg3([x, 3, Z0], [x, 3, 138])).join(""), { tone: "faint" });
  s += Dots3(range(-34, 166, 20).flatMap((x) => [[x, 3, 20], [x, 3, 132]]), { size: 0.42 });
  return s;
})();
box("shell.back", [XL, 0, Z0], [XE, 3, 138], { tone: "mid" }, { r: 0.4, extra: WALL_EXTRA_BACK });
box("shell.left", [0, 3, Z0], [3, 96, 138], { tone: "mid" }, { r: 0.4, extra: Dots3([[3, 12, 22], [3, 12, 130], [3, 88, 22], [3, 88, 130]], { size: 0.42 }) + Ln(seg3([3, 48, Z0], [3, 48, 138]), { tone: "faint" }) });
const END_LOUVRES = range(60, 88, 5.5).map((z) => rectX(XE, 62, 92, z, z + 2.6)).join("");
const END_SLATS = range(60, 88, 5.5).map((z) => seg3([XE, 62, z + 1.3], [XE, 92, z + 1.3])).join("");
box("shell.end", [XE - 3, 3, Z0], [XE, 96, 138], { tone: "mid" }, {
  r: 0.4,
  extra:
    Ln(END_LOUVRES, { tone: "lo" }) +
    Ln(END_SLATS, { tone: "faint" }) +
    Ln(rectX(XE, 10, 40, 100, 124), { tone: "lo" }) +
    Ln([108, 114, 120].map((z) => seg3([XE, 14, z], [XE, 30 + (z === 114 ? 4 : z === 120 ? -6 : 0), z])).join(""), { tone: "faint", free: true }) +
    Dots3([[XE, 12, 102], [XE, 38, 102], [XE, 12, 122], [XE, 38, 122]], { size: 0.42 }) +
    Dots3([[XE, 8, 20], [XE, 8, 132], [XE, 92, 20], [XE, 92, 132]], { size: 0.45 }),
});
// roof: strip over the cooler, full cover over the controller (door) end
box("shell.roofStrip", [0, 0, ZR], [XE, 34, 142], { tone: "mid" }, {
  r: 0.6,
  bevel: 0.5,
  extra: Dots3([[6, 6], [6, 28], [XE - 6, 28], [XE - 6, 6], [60, 31], [138, 31]].map(([x, y]) => [x, y, 142]), { size: 0.45 }),
});
box("shell.roofDoor", [XL, 0, ZR], [0, 100, 142], { tone: "mid" }, {
  r: 0.6,
  bevel: 0.5,
  inner: Ln(k.sideSeam({ x: XL, y: 0, w: -XL, d: 100, r: 0.6 }, 140, P, 2), { tone: "faint" }),
  extra: Ln(k.planOutline({ x: XL + 6, y: 8, w: -XL - 12, d: 84, r: 2 }, 142, P, 3), { tone: "faint" }) + Dots3([[XL + 6, 8], [-6, 8], [XL + 6, 92], [-6, 92]].map(([x, y]) => [x, y, 142]), { size: 0.45 }),
});
box("shell.lip", [3, 34, 130], [XE - 3, 36, ZR], { tone: "mid" }, { r: 0.4, extra: Dots3(range(10, 166, 20).map((x) => [x, 36, 134]), { size: 0.42 }) });
// open-bay frame: post, post, kick rail
const POST_DOTS = (x) => Dots3(range(24, 130, 18).map((z) => [x + 2, 100, z]), { size: 0.42 });
box("frame.postL", [0, 96, Z0], [4, 100, 138], { tone: "mid" }, { r: 0.4, extra: POST_DOTS(0) });
box("frame.postR", [XE - 4, 96, Z0], [XE, 100, 138], { tone: "mid" }, { r: 0.4, extra: POST_DOTS(XE - 4) });
box("frame.kick", [4, 96, Z0], [XE - 4, 100, 22], { tone: "mid" }, { r: 0.4, extra: Dots3(range(16, XE - 18, 16).map((x) => [x, 100, 18]), { size: 0.42 }) + Ln(seg3([4, 100, 19.5], [XE - 4, 100, 19.5]), { tone: "faint" }) });
// door panel (the panel that is still on): louvres, HMI, hinges, latch
const LOUV = range(24, 66, 6);
box("shell.door", [XL, 96, Z0], [0, 100, 138], { tone: "mid" }, {
  r: 0.4,
  extra:
    Ln(LOUV.map((z) => rectY(100, -34, -8, z, z + 3)).join(""), { tone: "lo" }) +
    Ln(LOUV.map((z) => seg3([-34, 100, z + 1.5], [-8, 100, z + 1.5])).join(""), { tone: "faint" }) +
    Ln(rectY(100, -40, -4, 18, 72), { tone: "faint" }) +
    Dots3([...range(-38, -4, 8).flatMap((x) => [[x, 100, 17], [x, 100, 135]]), ...range(30, 130, 25).map((z) => [-2, 100, z])], { size: 0.45 }) +
    Ln(rectY(100, -40, -4, 84, 132), { tone: "faint" }),
});
for (const z of [30, 70, 112]) {
  box("door.hingeLeaf", [XL + 0.6, 100, z - 6], [XL + 7.4, 100.8, z + 6], { tone: "lo" }, { r: 0.3, extra: Dots3([[XL + 4, 100.8, z - 3.4], [XL + 4, 100.8, z + 3.4]], { size: 0.4 }) });
  disc("door.hingeBarrel", G.frameOf([XL + 2.2, 102.4, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]), -6.5, 6.5, 1.6, { tone: "mid" }, { steps: 16 });
}
const LATCH_F = G.frameAlong([-12, 100, 76], [0, 1, 0]);
disc("door.latchBase", LATCH_F, 0, 1.3, 3.6, { tone: "lo" }, { bevel: 0.2, steps: 24, extra: Dots(G.dotsOf(LATCH_F, 1.3, 2.6, 4, P, { all: true, phase: 0.78 }), { size: 0.38, tone: "mid" }) });
box("door.latchGrip", [-16.4, 101.3, 74.8], [-7.6, 102.6, 77.2], { tone: "mid" }, { r: 0.55, steps: 3, extra: Ln(seg3([-15, 102.6, 76], [-9, 102.6, 76]), { tone: "faint", free: true }) });
// HMI: bezel, screen recess, buttons, knob (no text)
box("hmi.bezel", [-36, 100, 94], [-6, 101.4, 124], { tone: "lo" }, { r: 1.2, steps: 3, bevel: 0.3, extra: Dots3([[-34.2, 101.4, 95.8], [-7.8, 101.4, 95.8], [-34.2, 101.4, 122.2], [-7.8, 101.4, 122.2]], { size: 0.4 }) });
box("hmi.screen", [-33, 101.4, 103], [-9, 102, 121], { tone: "faint" }, {
  r: 0.8,
  steps: 3,
  extra:
    Ln(rectY(102, -31.6, -10.4, 104.4, 119.6), { tone: "lo" }) +
    Ln([108, 112, 116].map((z) => seg3([-29.6, 102, z], [-20 + (z === 108 ? 4 : z === 112 ? -2 : 6), 102, z])).join(""), { tone: "lo", free: true }) +
    Ln(poly3([[-17, 102, 106], [-15, 102, 110], [-13, 102, 108], [-11.4, 102, 113.4]]), { tone: "mid", free: true }),
});
for (const [i, x] of [-30, -24.5, -19, -13.5].entries()) box("hmi.button", [x - 1.8, 101.4, 96.6], [x + 1.8, 102.5, 100], { tone: i === 3 ? "hi" : "mid" }, { r: 0.7, steps: 3 });
disc("hmi.knob", G.frameAlong([-9.4, 101.4, 98.2], [0, 1, 0]), 0, 2, 1.7, { tone: "hi" }, { steps: 20, bevel: 0.2 });
// bulkhead boss for the discharge on the end wall
const BULK_F = G.frameAlong([XE, YP, 44], [1, 0, 0]);
disc("shell.bulkhead", BULK_F, 0, 3, 7.2, { tone: "mid" }, { bevel: 0.3, steps: 32, extra: Dots(G.dotsOf(BULK_F, 3, 5.6, 8, P, { all: true }), { size: 0.4, tone: "mid" }) });

// ---- inner base plate
box("frame.plate", [6, 26, Z0], [XE - 6, 94, 17], { tone: "lo" }, { r: 1, bevel: 0.4, extra: Dots3([[10, 30], [XE - 10, 30], [10, 90], [XE - 10, 90]].map(([x, y]) => [x, y, 17]), { size: 0.45 }) });

// visible half of a polygon ring in the u,v plane of a frame at axial position s (for seams on prisms)
function ringSeamOf(F, polygon, s) {
  const flags = polygon.map(([u, v], i) => {
    const [pu, pv] = polygon[(i + polygon.length - 1) % polygon.length];
    const [nu, nv] = polygon[(i + 1) % polygon.length];
    const du = nu - pu;
    const dv = nv - pv;
    const n = G.unit3(G.add3(G.mul3(F.u, dv), G.mul3(F.v, -du)));
    return G.dot3(n, V) > 0.02;
  });
  const n = polygon.length;
  const start = flags.findIndex((f, i) => f && !flags[(i + n - 1) % n]);
  if (start < 0) return "";
  const pts = [];
  for (let step = 0; step < n; step++) {
    const i = (start + step) % n;
    if (!flags[i]) break;
    pts.push(at(G.pointOf(F, s, 0, 0).map((c, j) => c + F.u[j] * polygon[i][0] + F.v[j] * polygon[i][1])));
  }
  return k.pathOf(pts);
}
const scalePoly = (polygon, f) => polygon.map(([u, v]) => [u * f, v * f]);
const faceDots = (F, polygon, s, f, every, size = 0.42) => Dots(polygon.filter((_, i) => i % every === 0).map(([u, v]) => at(G.pointOf(F, s, 0, 0).map((c, j) => c + F.u[j] * u * f + F.v[j] * v * f))), { size, tone: "mid" });

// ---- motor (axis along x)
const FM = G.frameOf([8, 60, 46], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const MOTOR = [[0, 0], [0, 16], [3, 20], [3, 22], [12, 22], [12, 24.5], [14, 26], [40, 26], [42, 24.5], [42, 22], [46, 22], [46, 0]];
const motorRibs = G.ribsOf(FM, 14, 40, 26, 32, P, { fade: [0.1, 0.55], seams: true });
turned("motor.frame", FM, MOTOR, { tone: "hi" }, {
  inner: [12, 14, 40, 42].map((s) => G.arcOf(FM, s, s < 13 || s > 41 ? 24.5 : 26, P)).join(""),
  extra: Faded(motorRibs, { tone: "faint" }),
});
function Faded(list, style) {
  return k.fadedSvg(list, style);
}
const FMF = G.frameOf([54, 60, 46], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
disc("motor.flange", FMF, 0, 4, 28, { tone: "mid" }, { bevel: 0.3, extra: Dots(G.dotsOf(FMF, 4, 24.5, 12, P, { fade: [0.04, 0.42] }), { size: 0.42, tone: "mid" }) });
box("motor.foot", [14, 52, 18.4], [26, 68, 20.4], { tone: "lo" }, { r: 0.6, extra: Dots3([[17, 55, 20.4], [23, 65, 20.4]], { size: 0.4 }) });
box("motor.foot", [34, 52, 18.4], [46, 68, 20.4], { tone: "lo" }, { r: 0.6, extra: Dots3([[37, 55, 20.4], [43, 65, 20.4]], { size: 0.4 }) });
// terminal box on top of the motor
box("motor.terminal", [23, 52, 71.7], [39, 68, 82], { tone: "hi" }, {
  r: 1.2,
  steps: 3,
  bevel: 0.4,
  extra: Ln(k.planOutline(k.insetPlan({ x: 23, y: 52, w: 16, d: 16, r: 1.2 }, 2.2), 82, P, 3), { tone: "faint" }) + Dots3([[25.2, 54.2], [36.8, 54.2], [25.2, 65.8], [36.8, 65.8]].map(([x, y]) => [x, y, 82]), { size: 0.42 }),
});
disc("motor.gland", G.frameAlong([31, 68, 76], [0, 1, 0]), 0, 3, 2.2, { tone: "mid" }, { steps: 14 });
// coupling guard
const FG = G.frameOf([58, 60, 46], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
disc("drive.guard", FG, 0, 10, 14, { tone: "mid" }, { bevel: 0.3, inner: G.arcOf(FG, 5, 14, P), extra: Faded(G.ribsOf(FG, 0.6, 9.4, 14, 14, P, { fade: [0.12, 0.6] }), { tone: "faint" }) });

// ---- airend: male and female rotor housings (two overlapping bores) on a discharge manifold block
const circ = (cx, cy, r, n = 36) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)]);
const FEM = [18, -4];
const twin = (rm, rf) => G.hullOf([...circ(0, 0, rm), ...circ(FEM[0], FEM[1], rf)]);
const AIR_CASE = twin(17.4, 13.9);
const AIR_END = twin(18.6, 15.1);
const FA = G.frameOf([68, 60, 46], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FAF = G.frameOf([68, 60 + FEM[0], 46 + FEM[1]], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const housing = (r) => [[0, 0], [0, r], [22, r]];
const maleShape = turned("airend.male", FA, housing(16), { tone: "hi" }, { owner: "airend", inner: [2.2, 20.5].map((s) => G.arcOf(FA, s, 16, P)).join(""), extra: Dots(G.dotsOf(FA, 22, 16.6, 10, P, { fade: [0.04, 0.45] }), { size: 0.4, tone: "mid" }) });
turned("airend.female", FAF, housing(12.5), { tone: "hi" }, { owner: "airend", inner: [2.2, 20.5].map((s) => G.arcOf(FAF, s, 12.5, P)).join(""), extra: Dots(G.dotsOf(FAF, 22, 13.1, 8, P, { fade: [0.04, 0.45] }), { size: 0.4, tone: "mid" }) });
box("airend.pedestal", [71, 54, 18.4], [85, 66, 30.1], { tone: "lo" }, { r: 0.6, extra: Dots3([[74, 57, 30.1], [82, 63, 30.1]], { size: 0.4 }) });
box("airend.pedestal", [91, 54, 18.4], [101, 66, 28.4], { tone: "lo" }, { r: 0.6, extra: Dots3([[94, 57, 28.4], [98, 63, 28.4]], { size: 0.4 }) });
prismAt("airend.casing", FA, AIR_CASE, 22, 34, { tone: "hi" }, { owner: "airend", extra: Ln(ringSeamOf(FA, AIR_CASE, 28), { tone: "faint", free: "start" }) });
prismAt("airend.endplate", FA, AIR_END, 34, 37, { tone: "mid" }, { owner: "airend", extra: faceDots(FA, AIR_END, 37, 0.92, 4) + Ln(ringSeamOf(FA, scalePoly(AIR_END, 0.9), 37), { tone: "faint", free: "start" }) });
// discharge flange on the male bore axis
const FPORT = G.frameAlong([105, 60, 46], [1, 0, 0]);
disc("airend.port", FPORT, 0, 1.8, 6, { tone: "mid" }, { steps: 28, bevel: 0.2, owner: "airend", extra: Ln(G.circleOf(FPORT, 1.8, 3.4, P, 20), { tone: "faint" }) + Dots(G.dotsOf(FPORT, 1.8, 4.8, 6, P, { all: true }), { size: 0.38, tone: "mid" }) });
// anti-vibration mounts under the motor feet and airend pedestals
for (const [x, y, r] of [[17, 66.4, 2.6], [23, 66.4, 2.6], [37, 66.4, 2.6], [43, 66.4, 2.6], [75, 64.4, 2.6], [81, 64.4, 2.6], [93.8, 64.4, 2.2], [98.2, 64.4, 2.2]])
  disc("mount.avm", G.frameOf([x, y, 17], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 1.4, r, { tone: "lo" }, { steps: 16, extra: Ln(G.circleOf(G.frameOf([x, y, 17], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0.7, r, P, 16), { tone: "faint" }) });

// ---- intake: inlet valve on the airend, filter canister on top
const IV_TOP = padOn("airend.intakePad", maleShape, [80, 60, 62], [0, 0, 1], 6.2, 2.4, { tone: "mid", owner: "airend" })[2];
const FV = G.frameOf([80, 60, IV_TOP], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
turned("intake.valve", FV, [[0, 0], [0, 5.5], [2, 5.5], [2, 4.4], [9, 4.4], [9, 6.8], [12.6, 6.8], [12.6, 5.5], [16, 5.5], [16, 0]], { tone: "hi" }, {
  extra: Dots(G.dotsOf(FV, 2, 5, 6, P, { fade: [0.04, 0.42] }), { size: 0.4, tone: "mid" }),
});
const FAC = G.frameAlong([80, 60 + 6.8, IV_TOP + 9], [0, 1, 0]);
disc("intake.actuator", FAC, 0, 5.5, 3.6, { tone: "mid" }, { steps: 20, bevel: 0.3, extra: Ln(G.circleOf(FAC, 5.5, 1.8, P, 14), { tone: "faint" }) });
const FF = G.frameOf([80, 60, IV_TOP + 16], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const FILTER = [[0, 0], [0, 5.5], [2, 5.5], [2, 9], [4, 10.5], [10, 10.5], [10, 11.4], [12.4, 11.4], [12.4, 10.5], [22, 10.5], [24, 9], [26, 7], [26, 0]];
turned("intake.filter", FF, FILTER, { tone: "hi" }, {
  inner: [4, 16, 22].map((s) => G.arcOf(FF, s, 10.5, P)).join(""),
  extra: Faded(G.ribsOf(FF, 12.4, 22, 10.5, 28, P, { fade: [0.08, 0.5] }), { tone: "faint" }) + Dots(G.dotsOf(FF, 26, 4.2, 4, P, { all: true, phase: 0.78 }), { size: 0.42, tone: "mid" }) + Ln(G.circleOf(FF, 26, 6.4, P, 22), { tone: "faint" }),
});
const FI = G.frameAlong([80 + 10.5, 60, IV_TOP + 37], [1, 0, 0]);
disc("intake.indicator", FI, 0, 2.4, 2.2, { tone: "mid" }, { steps: 14, extra: Ln(G.circleOf(FI, 2.4, 1.2, P, 12), { tone: "faint" }) });

// ---- oil separator vessel (vertical, round)
const VESSEL_AT = [132, 60];
const FS = G.frameOf([VESSEL_AT[0], VESSEL_AT[1], 17], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const vesselRad = (s) => (s < 4 ? 13 : s <= 64 ? 15 : 15 * Math.sqrt(Math.max(0, 1 - ((s - 64) / 10) ** 2)));
const vesselSlope = (s) => {
  if (s <= 64 || s >= 74) return 0;
  const t = (s - 64) / 10;
  return (-15 * t) / (10 * Math.sqrt(Math.max(1e-6, 1 - t * t)));
};
const VESSEL = [[0, 0], [0, 13], [4, 13], [4, 15], [64, 15]];
for (let i = 1; i <= 14; i++) {
  const ph = (i / 14) * (Math.PI / 2);
  VESSEL.push([64 + 10 * Math.sin(ph), 15 * Math.cos(ph), i === 14 ? 0 : 1]);
}
VESSEL.push([74, 0]);
const vessel = turned("sep.vessel", FS, VESSEL, { tone: "hi" }, {
  smooth: { slope: vesselSlope, rows: 4 },
  radius: vesselRad,
  inner: [12, 34, 58, 64].map((s) => G.arcOf(FS, s, 15, P)).join(""),
  extra: Dots(G.dotsOf(FS, 4, 14, 12, P, { fade: [0.04, 0.42] }), { size: 0.4, tone: "mid" }),
});
// sight glass on the visible side
box("sep.sightPlate", [127, 74.8, 36], [137, 77, 60], { tone: "mid" }, { r: 1, steps: 3, extra: Dots3([[128.6, 77, 38], [135.4, 77, 38], [128.6, 77, 58], [135.4, 77, 58]], { size: 0.4 }) });
box("sep.sightGlass", [129.2, 77, 40.4], [134.8, 77.6, 55.6], { tone: "lo" }, { r: 1, steps: 3, extra: Ln(range(43, 53, 3.3).map((z) => seg3([129.8, 77.6, z], [134.2, 77.6, z])).join(""), { tone: "mid" }) });
// min-pressure valve on the dome
const MPV_BASE = padOn("sep.mpvPad", vessel, [VESSEL_AT[0], VESSEL_AT[1], 17 + 74], [0, 0, 1], 5.6, 3.2, { tone: "mid", ring: true });
const FMP = G.frameOf(MPV_BASE, [0, 0, 1], [1, 0, 0], [0, 1, 0]);
turned("sep.mpv", FMP, [[0, 0], [0, 5.6], [1.5, 5.6], [1.5, 4], [5, 4], [5, 6.2], [8, 6.2], [8, 4.4], [9.5, 4.4], [9.5, 0]], { tone: "hi" }, {
  inner: G.arcOf(FMP, 6.5, 6.2, P),
  extra: Dots(G.dotsOf(FMP, 1.5, 4.8, 6, P, { fade: [0.04, 0.42] }), { size: 0.4, tone: "mid" }),
});
const MPV_TOP = [MPV_BASE[0], MPV_BASE[1], MPV_BASE[2] + 9.5];
// inlet pad on the vessel (airend discharge lands here)
const PAD_IN = padOn("sep.inletPad", vessel, [VESSEL_AT[0] - 15, VESSEL_AT[1], 46], [-1, 0, 0], 6, 3, { tone: "mid", ring: true });

// ---- cooler: horizontal finned core under the roof strip, header tank at the right end
const FINS = range(45.6, 96.4, 1.6);
box("cooler.core", [44, 3, 114], [98, 30, 128], { tone: "hi" }, {
  r: 0.4,
  extra:
    Ln(rectY(30, 45.2, 96.8, 115.2, 126.8), { tone: "lo" }) +
    Ln(FINS.map((x) => seg3([x, 30, 115.2], [x, 30, 126.8])).join(""), { tone: "faint" }) +
    Ln(seg3([45.2, 30, 121], [96.8, 30, 121]), { tone: "lo" }),
});
box("cooler.header", [98, 3, 112], [112, 30, 130], { tone: "mid" }, {
  r: 1.2,
  steps: 3,
  bevel: 0.4,
  extra:
    Ln(seg3([105, 30, 112.6], [105, 30, 129.4]), { tone: "faint" }) +
    Ln(rectY(30, 99.6, 110.4, 113.6, 128.4), { tone: "lo" }) +
    Dots3([[100.8, 30, 115.4], [109.2, 30, 115.4], [100.8, 30, 126.6], [109.2, 30, 126.6]], { size: 0.45 }),
});
box("cooler.bracketL", [44, 3, 108], [48, 30, 114], { tone: "lo" }, { r: 0.3 });
box("cooler.drainBlock", [100, 3, 106], [114, 30, 112], { tone: "lo" }, { r: 0.4, extra: Ln(rectY(30, 101.4, 112.6, 107.4, 110.6), { tone: "faint" }) });
const HDR_PORT = [105, 30, 121];
const FHP = G.frameAlong(HDR_PORT, [0, 1, 0]);
const ELB_R = 5.6;
const ELB_C = [HDR_PORT[0], HDR_PORT[1] + 2.2 + Math.sqrt(ELB_R ** 2 - 3 ** 2), 121];
const elbowShape = ballAt("sep.elbow", ELB_C, ELB_R, { tone: "hi" });
disc("cooler.port", FHP, 0, 2.2, 3, { tone: "mid" }, { steps: 24, meta: { seated: true, cut: [elbowShape] } });

// ---- cooling fans on the roof
const FAN_Z = 150;
box("fan.cowl", [46, 3, 142], [104, 32, FAN_Z], { tone: "mid" }, {
  r: 1.4,
  steps: 3,
  bevel: 0.5,
  extra: Dots3([[49, 6], [101, 6], [49, 29], [101, 29], [75, 6], [75, 29]].map(([x, y]) => [x, y, FAN_Z]), { size: 0.45 }),
});
for (const cx of [62, 88]) {
  const cy = 17.5;
  const spokes = range(0, 7, 1).map((i) => {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    return k.lineOnTop([cx + 2.9 * Math.cos(a), cy + 2.9 * Math.sin(a)], [cx + 10.4 * Math.cos(a), cy + 10.4 * Math.sin(a)], FAN_Z + 0.4, P);
  });
  const blades = range(0, 5, 1).map((i) => {
    const a = (i / 6) * Math.PI * 2;
    return k.lineOnTop([cx + 3.2 * Math.cos(a), cy + 3.2 * Math.sin(a)], [cx + 8.6 * Math.cos(a + 0.5), cy + 8.6 * Math.sin(a + 0.5)], FAN_Z + 0.4, P);
  });
  const wid = nameFor("fan.well");
  put(wid, [cx, cy, FAN_Z + 0.2], S(k.cylinder(cx, cy, 10.4, FAN_Z, 0.4, P, 36), { tone: "lo" }) + Ln(k.ring(cx, cy, 8.0, FAN_Z + 0.4, P, 32) + k.ring(cx, cy, 5.2, FAN_Z + 0.4, P, 28), { tone: "faint" }) + Ln(spokes.join(""), { tone: "mid" }) + Ln(blades.join(""), { tone: "faint" }), [record(A.cylinder(cx, cy, 10.4, FAN_Z, 0.4, { name: wid }))], { bias: 0.4 });
  const hid = nameFor("fan.hub");
  put(hid, [cx, cy, FAN_Z + 1.6], S(k.cylinder(cx, cy, 2.9, FAN_Z + 0.4, 1.4, P, 20), { tone: "hi" }) + Dots([at([cx, cy, FAN_Z + 1.8])], { size: 0.5, tone: "hi" }), [record(A.cylinder(cx, cy, 2.9, FAN_Z + 0.4, 1.4, { name: hid }))], { bias: 0.6 });
}

// ---- pipes inside the package
const pAir = pipe([[106.8, 60, 46], PAD_IN], 3, { name: "pipe.airend" });
const SEP_BEND = [MPV_TOP[0], MPV_TOP[1], 121];
const ELB_END = G.add3(ELB_C, G.mul3(G.unit3(G.sub3(SEP_BEND, ELB_C)), Math.sqrt(ELB_R ** 2 - (2.4 * 1.6) ** 2)));
const pSep = pipe([MPV_TOP, SEP_BEND, ELB_END], 2.4, { name: "pipe.separator", bend: 4, seatEnd: elbowShape });

// ---- bay detail: left header tank, starter box, trunking, oil filter module, hoses, condensate drain
box("cooler.headerL", [32, 3, 112], [44, 30, 130], { tone: "mid" }, {
  r: 1.2,
  steps: 3,
  bevel: 0.4,
  extra:
    Ln(seg3([38, 30, 112.6], [38, 30, 129.4]), { tone: "faint" }) +
    Ln(rectY(30, 33.6, 42.4, 113.6, 128.4), { tone: "lo" }) +
    Dots3([[34.8, 30, 115.4], [41.2, 30, 115.4], [34.8, 30, 126.6], [41.2, 30, 126.6]], { size: 0.45 }),
});
for (const z of [118, 124]) disc("cooler.plug", G.frameAlong([38, 30, z], [0, 1, 0]), 0, 2, 2.6, { tone: "lo" }, { steps: 6, bevel: 0.2 });
// starter / contactor box on the back wall, trunking run and the motor cable
box("starter.box", [6, 3, 74], [30, 12.5, 110], { tone: "hi" }, {
  r: 1,
  steps: 3,
  bevel: 0.4,
  extra:
    Ln(rectY(12.5, 8.4, 27.6, 76.4, 107.6), { tone: "faint" }) +
    Ln(range(100, 105, 2.5).map((z) => seg3([8.4, 12.5, z], [27.6, 12.5, z])).join(""), { tone: "faint" }) +
    Dots3([[9.6, 12.5, 78], [26.4, 12.5, 78], [9.6, 12.5, 106], [26.4, 12.5, 106]], { size: 0.42 }) +
    Dots3([[11, 12.5, 98], [15, 12.5, 98], [19, 12.5, 98]], { size: 0.6, tone: "hi" }),
});
box("starter.handle", [22.6, 12.5, 94], [25, 14, 105], { tone: "lo" }, { r: 0.8, steps: 2 });
box("starter.contactor", [10, 12.5, 80], [21, 14.4, 92], { tone: "mid" }, { r: 0.6, extra: Ln(rectY(14.4, 11.2, 19.8, 81.2, 90.8), { tone: "faint" }) + Dots3([[12, 14.4, 82], [19, 14.4, 82], [12, 14.4, 90], [19, 14.4, 90]], { size: 0.4 }) });
box("trunk.run", [30, 3, 100], [98, 9.5, 106.5], { tone: "mid" }, {
  r: 0.4,
  extra: Ln(seg3([30, 9.5, 103.25], [98, 9.5, 103.25]), { tone: "faint" }) + Ln(range(52, 92, 20).map((x) => seg3([x, 9.5, 100], [x, 9.5, 106.5])).join(""), { tone: "faint" }),
});
box("trunk.cap", [98, 3, 100], [100, 9.5, 106.5], { tone: "lo" }, { r: 0.3 });
disc("starter.gland", G.frameAlong([26, 12.5, 88], [0, 1, 0]), 0, 1.8, 2.8, { tone: "lo" }, { steps: 16 });
disc("motor.glandTop", G.frameOf([26, 60, 82], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 2.2, 2.8, { tone: "lo" }, { steps: 16 });
pipe([[26, 14.3, 88], [26, 60, 88], [26, 60, 84.2]], 1.5, { name: "cable.motor", rings: { pitch: 1.8, twist: 0.8, cross: true, fade: [0.1, 0.55] }, flangeR: 1.5 });
// oil filter module on the back wall: manifold head under the cooler, hanging spin-on cartridge, braided hoses
const HOSE_RINGS = { pitch: 2.4, twist: 0.8, cross: true, fade: [0.1, 0.55] };
box("oil.head", [32, 3, 84], [50, 21, 96], { tone: "mid" }, {
  r: 1,
  steps: 3,
  bevel: 0.4,
  extra: Dots3([[34, 21, 86], [48, 21, 86], [34, 21, 94], [48, 21, 94]], { size: 0.42 }) + Ln(seg3([41, 21, 84.8], [41, 21, 95.2]), { tone: "faint" }),
});
const FOF = G.frameOf([41, 12, 84], [0, 0, -1], [1, 0, 0], [0, 1, 0]);
turned("oil.cartridge", FOF, [[0, 0], [0, 9.4], [3, 9.4], [3, 8.3], [28, 8.3], [29.6, 7.4], [30.6, 5.6]], { tone: "hi" }, {
  inner: [3, 17, 28].map((s) => G.arcOf(FOF, s, s === 3 ? 9.4 : 8.3, P)).join(""),
  extra: Faded(G.ribsOf(FOF, 4, 27, 8.3, 22, P, { fade: [0.08, 0.5] }), { tone: "faint" }),
});
disc("oil.bottomPlug", G.frameOf([41, 12, 84 - 30.6], [0, 0, -1], [1, 0, 0], [0, 1, 0]), 0, 1.4, 3.2, { tone: "mid" }, { steps: 6, bevel: 0.2 });
disc("cooler.oilPort", G.frameOf([36, 20, 112], [0, 0, -1], [1, 0, 0], [0, 1, 0]), 0, 1.6, 4.2, { tone: "mid" }, { steps: 20 });
disc("oil.portTop", G.frameOf([36, 20, 96], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 1.6, 4.2, { tone: "mid" }, { steps: 20 });
pipe([[36, 20, 97.6], [36, 20, 110.4]], 2.4, { name: "hose.oilCooler", tone: "mid", rings: HOSE_RINGS });
disc("oil.portSide", G.frameAlong([50, 14, 90], [1, 0, 0]), 0, 1.6, 4.2, { tone: "mid" }, { steps: 20 });
const AIR_PAD = padOn("airend.oilPad", maleShape, [75, 46, 46 + Math.sqrt(16 ** 2 - 14 ** 2)], [0, 0, 1], 5.4, 6.4, { tone: "mid" });
pipe([[51.6, 14, 90], [75, 14, 90], [75, 14, 71], [75, 46, 71], AIR_PAD], 2.4, { name: "hose.oilAirend", tone: "mid", bend: 3, rings: HOSE_RINGS });
// condensate drain from the separator down to the floor
const DRAIN_PAD = padOn("sep.drainPad", vessel, [VESSEL_AT[0], VESSEL_AT[1] + 15, 28], [0, 1, 0], 3.4, 3, { tone: "mid", ring: true });
disc("sep.drainCup", G.frameOf([VESSEL_AT[0], 86, 17], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 2.4, 3.8, { tone: "lo" }, { steps: 20 });
pipe([DRAIN_PAD, [VESSEL_AT[0], 86, 28], [VESSEL_AT[0], 86, 19.4]], 1.6, { name: "pipe.condensate", tone: "mid" });

// ================================================================= outside the package
// discharge pipe from the bulkhead, isolation valve on the riser, union, braided hose to the receiver
const BULK = [193, YP, 44];
const RISER = 210;
const pDis = pipe([BULK, [RISER, YP, 44], [RISER, YP, 100]], 3, { name: "pipe.discharge", valves: [{ find: (line) => alongWhere(line, (p) => p[2] >= 72 && p[0] > RISER - 1), half: 6.6 }] });
// receiver inlet pad (hose lands here), hose route
const FR = G.frameOf([REC[0], REC[1], REC_Z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const TANK = tankProfile({ r: REC_R, head: 10, body: 132, N: 16 });
const tankShape = turned("recv.tank", FR, TANK.profile, { tone: "hi" }, {
  smooth: { slope: TANK.slope, rows: 5 },
  radius: TANK.rad,
  inner: [10, 142].map((s) => G.arcOf(FR, s, REC_R, P)).join(""),
  extra: Faded(G.ribsOf(FR, 10, 142, REC_R, 1, P, { phase: 0.25, fade: [0.1, 0.55], seams: true }), { tone: "faint" }),
});
const INLET_PAD = padOn("recv.inletPad", tankShape, [REC[0] - REC_R, YP, 126], [-1, 0, 0], 5.8, 4, { tone: "mid", ring: true });
const OUTLET_PAD = padOn("recv.outletPad", tankShape, [REC[0] + REC_R, YP, 100], [1, 0, 0], 5.8, 4, { tone: "mid", ring: true });
const hose = pipe([[RISER, YP, 100], [RISER, YP, 126], [INLET_PAD[0], YP, 126]], 3, { name: "hose.receiver", tone: "mid", rings: { pitch: 2.4, twist: 0.8, cross: true, fade: [0.1, 0.55] } });
// isolation valve on the riser, lever pointing toward the viewer side
ballValve(pDis, pDis.valveAts[0], 3, { handle: [0, -1, 0] });

// ---- receiver legs, foot plates, details
for (const [name, bx, by] of [["+x", 1, 0], ["+y", 0, 1], ["-x", -1, 0], ["-y", 0, -1]]) {
  const cx = REC[0] + bx * 30.6;
  const cy = REC[1] + by * 30.6;
  const half = [3, 3];
  const x0 = cx - 3;
  const y0 = cy - 3;
  box("stand.recvFoot", [cx - 6.4, cy - 6.4, 0], [cx + 6.4, cy + 6.4, 2], { tone: "lo" }, { r: 1, steps: 3, extra: Dots3([[cx - 4, cy - 4, 2], [cx + 4, cy + 4, 2]], { size: 0.45 }) + Ln(k.ring(cx, cy, 2.4, 2, P, 10), { tone: "faint" }) });
  box("recv.leg", [x0, y0, 2], [x0 + 6, y0 + 6, 34], { tone: "mid" }, { r: 0.6, extra: Ln(by ? seg3([x0 + 3, y0 + 6, 2], [x0 + 3, y0 + 6, 34]) : "", { tone: "faint" }) + Ln(bx ? seg3([x0 + 6, y0 + 3, 2], [x0 + 6, y0 + 3, 34]) : "", { tone: "faint" }), bevel: 0 });
}
// manway
{
  const ang = 64 * DEG;
  const pt = [REC[0] + REC_R * Math.cos(ang), REC[1] + REC_R * Math.sin(ang), 94];
  const out_ = [Math.cos(ang), Math.sin(ang), 0];
  const face = padOn("recv.manwayPad", tankShape, pt, out_, 10, 4, { tone: "mid" });
  const MF = G.frameAlong(face, out_);
  disc("recv.manwayCover", MF, 0, 2.6, 11.4, { tone: "hi" }, { steps: 40, bevel: 0.4, extra: Dots(G.dotsOf(MF, 2.6, 8.8, 8, P, { all: true, phase: 0.2 }), { size: 0.45, tone: "mid" }) + Ln(G.circleOf(MF, 2.6, 6.2, P, 28), { tone: "faint" }) });
  disc("recv.manwayHandle", G.frameAlong(G.add3(face, G.mul3(out_, 2.6)), out_), 0, 1.6, 1.4, { tone: "mid" }, { steps: 12 });
}
// nameplate on a flat pad, weld seam, lifting lugs
{
  const ang = 108 * DEG;
  const out_ = [Math.cos(ang), Math.sin(ang), 0];
  const pt = [REC[0] + REC_R * out_[0], REC[1] + REC_R * out_[1], 74];
  const NF0 = G.frameAlong(G.add3(pt, G.mul3(out_, 0.8)), out_);
  const chord = (dy, a, b) => [a, b].map((x) => at(G.add3(G.add3(NF0.o, G.mul3(NF0.u, x)), G.mul3(NF0.v, dy))));
  const rules = [[-3.2, -4.4, 4.4], [-0.6, -4.4, 3.4], [2, -4.4, 4.4], [4.4, -4.4, 1.4]].map(([dy, a, b]) => k.pathOf(chord(dy, a, b))).join("");
  padOn("recv.namePad", tankShape, pt, out_, 7.4, 0.8, { tone: "lo", extra: Ln(rules, { tone: "mid", free: true }) + Ln(G.circleOf(NF0, 0, 6.2, P, 28), { tone: "faint" }) });
}
// safety valve on the top head
{
  const apex = [REC[0], REC[1], REC_Z + TANK.top];
  const face = padOn("recv.svPad", tankShape, apex, [0, 0, 1], 5, 2.8, { tone: "mid" });
  const SF = G.frameOf(face, [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  turned("recv.safety", SF, [[0, 0], [0, 5], [1.6, 5], [1.6, 3.8], [9, 3.8], [9, 5.4], [11.6, 5.4], [11.6, 4.2], [20, 4.2], [20, 5], [23, 5], [23, 3], [25.5, 3], [25.5, 0]], { tone: "hi" }, {
    extra: Dots(G.dotsOf(SF, 1.6, 4.4, 6, P, { fade: [0.04, 0.42] }), { size: 0.4, tone: "mid" }),
  });
  disc("recv.safetyOutlet", G.frameAlong([REC[0] + 5.2, REC[1], face[2] + 7.2], [1, 0, 0]), 0, 7, 2.1, { tone: "mid" }, { steps: 14, extra: Ln(G.circleOf(G.frameAlong([REC[0] + 5.2, REC[1], face[2] + 7.2], [1, 0, 0]), 7, 1.1, P, 12), { tone: "faint" }) });
}
// pressure gauge on a stub
{
  const ang = 22 * DEG;
  const dir = [Math.cos(ang), Math.sin(ang), 0];
  const pt = [REC[0] + REC_R * dir[0], REC[1] + REC_R * dir[1], 150];
  const face = padOn("recv.gaugePad", tankShape, pt, dir, 3.4, 3, { tone: "mid" });
  const GF = G.frameAlong(face, dir);
  disc("recv.gaugeStub", GF, 0, 6, 1.9, { tone: "mid" }, { steps: 14 });
  const CF = G.frameAlong(G.add3(face, G.mul3(dir, 6)), dir);
  const ticks = [];
  for (let i = 0; i <= 20; i++) {
    const a = (215 - (i / 20) * 260) * DEG;
    const longTick = i % 5 === 0;
    ticks.push(G.spokesOf(CF, 5.4, longTick ? 5.3 : 6.1, 7.1, 1, P, { phase: a, from: 0, to: 0 }));
  }
  const needleA = (215 - 0.62 * 260) * DEG;
  const needle = k.pathOf([at(G.pointOf(CF, 5.5, 0, 0)), at(G.pointOf(CF, 5.5, 5.4, needleA))]);
  disc("recv.gaugeCase", CF, 0, 5.4, 9.2, { tone: "hi" }, {
    steps: 40,
    bevel: 0.5,
    extra: Ln(G.circleOf(CF, 5.4, 7.8, P, 40), { tone: "lo" }) + Ln(ticks.join(""), { tone: "mid" }) + Ln(needle, { tone: "hi", free: "end" }) + Dots([at(G.pointOf(CF, 5.5, 0, 0))], { size: 0.6, tone: "hi" }),
  });
}
// auto drain at the bottom
{
  const base = [REC[0], REC[1], REC_Z];
  const face = padOn("recv.drainPad", tankShape, base, [0, 0, -1], 3.4, 2.4, { tone: "mid" });
  const DF = G.frameOf(face, [0, 0, -1], [1, 0, 0], [0, 1, 0]);
  turned("recv.drain", DF, [[0, 0], [0, 3.6], [1.2, 3.6], [1.2, 2.6], [5, 2.6], [5, 4.2], [8.4, 4.2], [8.4, 0]], { tone: "hi" }, {});
  disc("recv.drainNipple", G.frameAlong([REC[0], REC[1] + 4.2, face[2] - 6.6], [0, 1, 0]), 0, 5.4, 1.2, { tone: "mid" }, { steps: 12 });
  box("recv.drainCoil", [REC[0] - 3.4, REC[1] - 7, face[2] - 6.6 - 3.6], [REC[0] + 3.4, REC[1] - 4.2, face[2] - 6.6 + 3.6], { tone: "mid" }, { r: 0.8, steps: 2 });
}

// lifting lugs on the top head, nameplate bracket, drain valve lever
for (const dy of [13, -13]) {
  const ly = REC[1] + dy;
  box("recv.lug", [REC[0] - 3, ly - 1.3, 178.9], [REC[0] + 3, ly + 1.3, 188.5], { tone: "mid" }, { r: 1.3, steps: 3, extra: Ln(G.circleOf(G.frameAlong([REC[0], ly + 1.3, 184], [0, 1, 0]), 0, 1.7, P, 14), { tone: "lo" }) });
}
box("recv.nameBracket", [REC[0] - 11, REC[1] + 29.8, 112], [REC[0] + 11, REC[1] + 31.8, 126], { tone: "mid" }, {
  r: 0.6,
  steps: 2,
  extra:
    Ln(rectY(REC[1] + 31.8, REC[0] - 9.2, REC[0] + 9.2, 113.8, 124.2), { tone: "faint" }) +
    Ln([[117, 7.6], [120, 6], [123, 4.4]].map(([z, w]) => seg3([REC[0] - 7.4, REC[1] + 31.8, z - 0.5], [REC[0] + w, REC[1] + 31.8, z - 0.5])).join(""), { tone: "mid", free: true }) +
    Dots3([[REC[0] - 9.6, REC[1] + 31.8, 114.4], [REC[0] + 9.6, REC[1] + 31.8, 114.4], [REC[0] - 9.6, REC[1] + 31.8, 123.6], [REC[0] + 9.6, REC[1] + 31.8, 123.6]], { size: 0.42 }),
});
{
  const lz = REC_Z - 2.4 - 3.0;
  disc("recv.drainLever", G.frameAlong([REC[0] + 2.4, REC[1], lz], [1, 0, 0]), 0, 11, 0.55, { tone: "hi" }, { steps: 10 });
  disc("recv.drainKnob", G.frameAlong([REC[0] + 13.4, REC[1], lz], [1, 0, 0]), 0, 3, 1.3, { tone: "lo" }, { steps: 12 });
}

// ---- receiver outlet line to the dryer, with outlet valve and the pressure transmitter (the lit part)
const TEE = [330, YP, 100];
const TEE_R = 6.4;
const DRY_IN_X = 346;
const outLine = [[OUTLET_PAD[0], YP, 100], [DRY_IN_X, YP, 100], [DRY_IN_X, YP, 87.2]];
const teeHalf = Math.sqrt(TEE_R ** 2 - 2.8 ** 2);
const pOut = pipe(outLine, 2.8, { name: "pipe.outlet", gaps: [[TEE[0] - OUTLET_PAD[0] - teeHalf, TEE[0] - OUTLET_PAD[0] + teeHalf]], valves: [{ find: () => 16, half: 2.8 * 2.2 }] });
ballValve(pOut, pOut.valveAts[0], 2.8, { handle: [0, 0, 1] });
const teeShape = ballAt("tx.tee", TEE, TEE_R, { tone: "mid" }, { owner: "pipe.outlet" });
const STEM_R = 3.6;
const STEM_Z = TEE[2] + Math.sqrt(TEE_R ** 2 - STEM_R ** 2);
disc("tx.stem", G.frameOf([TEE[0], TEE[1], STEM_Z], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 5.5, STEM_R, { tone: "mid" }, { steps: 20, owner: "tx", meta: { seated: true, cut: [teeShape] }, extra: Ln(G.circleOf(G.frameOf([TEE[0], TEE[1], STEM_Z], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 5.5, STEM_R * 0.6, P, 16), { tone: "faint" }) });
disc("tx.hex", G.frameOf([TEE[0], TEE[1], STEM_Z + 5.5], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 4.6, 7.2, { tone: "mid" }, { steps: 6, owner: "tx", bevel: 0.2 });
const XF = G.frameOf([TEE[0], TEE[1], STEM_Z + 10.1], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const XPROFILE = [[0, 0], [0, 5.9], [19.5, 5.9], [20.6, 5.1], [21.4, 4.3]];
turned("tx.body", XF, XPROFILE, { tone: "hi", lit: true }, { owner: "tx", inner: [6, 13, 18.5].map((s_) => G.arcOf(XF, s_, 5.9, P)).join(""), bevel: 0.2 });
const XTOP = STEM_Z + 10.1 + 21.4;
const XH = G.frameOf([TEE[0], TEE[1], XTOP], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
turned("tx.housing", XH, [[0, 0], [0, 3.9], [6.6, 3.9], [8, 3.3], [8.4, 2.5]], { tone: "mid" }, { owner: "tx", inner: G.arcOf(XH, 4, 3.9, P), bevel: 0.15 });
const GLAND = [TEE[0] + 3.8, TEE[1], XTOP + 4.2];
disc("tx.gland", G.frameAlong(GLAND, [1, 0, 0]), 0, 2.4, 1.9, { tone: "mid" }, { steps: 14, owner: "tx" });
// cable from the transmitter to the dryer's I/O box
const CABLE_X = 360;
const JBOX = [CABLE_X - 4, YP - 4, 85];
box("dryer.io", JBOX, [CABLE_X + 4, YP + 4, 91], { tone: "mid" }, { r: 0.8, steps: 2, extra: Ln(k.planOutline({ x: CABLE_X - 2.5, y: YP - 2.5, w: 5, d: 5, r: 0.6 }, 91, P, 2), { tone: "faint" }) + Dots3([[CABLE_X - 2.8, YP - 3.2], [CABLE_X + 2.8, YP + 3.2]].map(([x, y]) => [x, y, 91]), { size: 0.4 }) });
const cableStart = [GLAND[0] + 2.4, GLAND[1], GLAND[2]];
const cableRoute = G.fillet([cableStart, [CABLE_X, YP, GLAND[2]], [CABLE_X, YP, 91]], 3, 12, { P, tube: 0.5 });
const cableTotal = G.pathLength(cableRoute);
R.route("tx.cable", cableRoute, 0.5, { limp: true, gaps: [[cableTotal - 1.6, cableTotal]], rims: [0.5, 1.3], piece: "plant" });
tubePieces(cableRoute, 0.5, P, { maxLength: 14, spacing: 0.8, gaps: [[cableTotal - 1.6, cableTotal]] }).forEach((part, index) =>
  put(`tx.cable:${index}`, part.mid, tubeSvg(part, { tone: "mid" }), [A.tube(part.points, part.radii)], { route: "tx.cable", chunk: index, bias: 0.1 }),
);
{
  const end = cableRoute[cableRoute.length - 1];
  const CF2 = G.frameAlong(end, [0, 0, -1]);
  disc("tx.cableShell", CF2, -1.6, 0, 1.3, { tone: "mid" }, { steps: 12, owner: "tx.cable" });
  put("tx.cableStart", cableStart, Dots([at(cableStart)], { size: 0.5, tone: "hi" }), [A.ball(cableStart, 0.5 / KS, { name: "tx.cableStart", owner: "tx.cable" })], { bias: 0.2 });
}

// ---- dryer box
const DRY_CX = DRY.x;
const DRY_FACE_Y = DRY.y + DRY.d;
const DRY_VENTS = range(14, 40, 5).map((z) => rectY(DRY_FACE_Y, 332, 376, z, z + 2.6)).join("");
const DRY_SLATS = range(14, 40, 5).map((z) => seg3([332, DRY_FACE_Y, z + 1.3], [376, DRY_FACE_Y, z + 1.3])).join("");
for (const [fx, fy] of [[DRY.x + 2, DRY.y + 2], [DRY.x + DRY.w - 8, DRY.y + 2], [DRY.x + 2, DRY.y + DRY.d - 8], [DRY.x + DRY.w - 8, DRY.y + DRY.d - 8]])
  box("stand.dryerFoot", [fx, fy, 0], [fx + 6, fy + 6, 5], { tone: "lo" }, { r: 0.8, steps: 2 });
box("dryer.cabinet", [DRY.x, DRY.y, DRY.z0], [DRY.x + DRY.w, DRY.y + DRY.d, DRY.z1], { tone: "mid" }, {
  r: 1.2,
  steps: 3,
  bevel: 0.7,
  inner: Ln(k.sideSeam({ x: DRY.x, y: DRY.y, w: DRY.w, d: DRY.d, r: 1.2 }, 48, P, 3), { tone: "faint" }),
  extra:
    Ln(k.planOutline({ x: DRY.x + 5, y: DRY.y + 5, w: DRY.w - 10, d: DRY.d - 10, r: 2 }, 85, P, 3), { tone: "faint" }) +
    Dots3([[DRY.x + 3, DRY.y + 3], [DRY.x + DRY.w - 3, DRY.y + 3], [DRY.x + 3, DRY.y + DRY.d - 3], [DRY.x + DRY.w - 3, DRY.y + DRY.d - 3]].map(([x, y]) => [x, y, 85]), { size: 0.45 }) +
    Ln(DRY_VENTS, { tone: "lo" }) +
    Ln(DRY_SLATS, { tone: "faint" }) +
    Ln(rectY(DRY_FACE_Y, 330, 378, 9, 44), { tone: "faint" }) +
    Ln(rectY(DRY_FACE_Y, 330, 378, 50, 82), { tone: "faint" }) +
    Ln(rectY(DRY_FACE_Y, 336, 356, 60, 74), { tone: "lo" }) + // display recess
    Dots3([[362, DRY_FACE_Y, 70], [368, DRY_FACE_Y, 70], [374, DRY_FACE_Y, 70], [362, DRY_FACE_Y, 62], [368, DRY_FACE_Y, 62]], { size: 0.55, tone: "hi" }) +
    Dots3([[331.4, DRY_FACE_Y, 7], [376.6, DRY_FACE_Y, 7], [331.4, DRY_FACE_Y, 83], [376.6, DRY_FACE_Y, 83], [331.4, DRY_FACE_Y, 47], [376.6, DRY_FACE_Y, 47]], { size: 0.45 }) +
    // condenser grille on the +x face
    Ln(range(14, 70, 5.6).map((z) => rectX(382, 30, 70, z, z + 2.6)).join(""), { tone: "lo" }) +
    Ln(range(14, 70, 5.6).map((z) => seg3([382, 30, z + 1.3], [382, 70, z + 1.3])).join(""), { tone: "faint" }),
});
// top ports: inlet boss and outlet boss
const DRY_IN = [DRY_IN_X, YP, 85];
const DRY_OUT = [372, YP, 85];
disc("dryer.inBoss", G.frameAlong(DRY_IN, [0, 0, 1]), 0, 2.2, 5.4, { tone: "mid" }, { steps: 24, extra: Ln(G.circleOf(G.frameAlong(DRY_IN, [0, 0, 1]), 2.2, 3.2, P, 18), { tone: "faint" }) });
disc("dryer.outBoss", G.frameAlong(DRY_OUT, [0, 0, 1]), 0, 2.2, 5.4, { tone: "mid" }, { steps: 24, extra: Ln(G.circleOf(G.frameAlong(DRY_OUT, [0, 0, 1]), 2.2, 3.2, P, 18), { tone: "faint" }) });
const pHeader = pipe([[DRY_OUT[0], YP, 87.2], [DRY_OUT[0], YP, 106], [402, YP, 106]], 2.8, { name: "pipe.header", flanges: [true, true], bands: [] });
{
  const endP = pHeader[pHeader.length - 1];
  disc("header.cap", G.frameAlong([endP[0], endP[1], endP[2]], [1, 0, 0]), 0, 2.4, 4.6, { tone: "hi" }, { steps: 24, bevel: 0.3, extra: Dots(G.dotsOf(G.frameAlong(endP, [1, 0, 0]), 2.4, 3.3, 5, P, { all: true }), { size: 0.4, tone: "mid" }) });
}

// ================================================================= finish
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
A.auditOrExit(R, P, { crowd: [["pipe.separator", "sep.vessel"]] });

const label =
  "A packaged rotary-screw air compressor on a forklift skid with its front panel removed: motor, twin-rotor airend, inlet valve and filter, oil separator vessel and finned cooler under the cooling fans. The discharge line leaves through the end wall, passes an isolation ball valve and a braided hose into a vertical air receiver with manway, safety valve, gauge and auto drain. The receiver outlet runs through an outlet valve and a pressure transmitter to a refrigerated dryer and the plant header.";
// Recolourable sections, by part name. Each depth-sorted item carries its own wrapper.
const SECTION_RULES = [
  [/^tx\.tee/, "utilities"],
  [/^tx\./, "sensor"],
  [/^(hmi|starter)\.|^dryer\.io/, "controls"],
  [/^(motor|airend|drive)\./, "drive"],
  [/^(sep|cooler|oil|fan|intake)\.|^hose\.oil|^pipe\.(airend|separator|condensate)/, "process"],
  [/^(recv)\./, "receiver"],
  [/^dryer\./, "dryer"],
  [/^(shell|door)\.|^frame\.(post|plate)/, "structure"],
  [/^(stand|mount)\.|^frame\.(deck|kick)/, "base"],
  [/^(pipe|hose|cable|trunk|header)\./, "utilities"],
];
const sectionOf = (name) => (SECTION_RULES.find(([re]) => re.test(name)) ?? [, "UNTAGGED"])[1];
const body = (back.length ? [section("base", back)] : []).concat(R.items.map((item) => section(sectionOf(item.name), item.svg))).join("");
// Optional: node build.mjs --states drive=constraint,sensor=proposed (section=state or section=#hex)
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));
writeFigure({
  name: "air-compressor",
  title: "Screw air compressor",
  svgOpts: { width: W, height: H, label, body },
  states,
  plate: {
    fig: "Fig 4",
    title: "Screw air compressor",
    hint: "Screw compressor package, side panel off",
    readout: "7.2 bar(g) \u00b7 18.6 m\u00b3/min \u00b7 load 82 %",
    keys: [
      { mark: "lit", label: "Discharge pressure transmitter: what the twin reads" },
      { mark: "raised", label: "Package, receiver and dryer" },
    ],
    caption: "A rotary-screw compressor package with its side panel off, feeding a vertical receiver and a refrigerated dryer. The discharge pressure at the receiver outlet is the signal the twin follows. Values are illustrative.",
  },
});
console.log("items", R.items.length, "solids", R.solids.length);
