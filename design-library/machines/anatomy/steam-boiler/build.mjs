// steam-boiler: packaged fire-tube steam boiler on its skid, with gas burner, gas train, steam trim,
// feedwater pump, finned-tube economizer and flue stack.
// One lit part: the flue-gas O2 analyser probe in the stack after the economizer.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const ZS = 86; // shell axis height
const RC = 46; // cladding radius
const AZ = 55;
const EL = 27;

const PLINTH = { x: -198, y: -78, w: 420, d: 232, r: 5 };
const SKID = { x: -188, y: -68, w: 400, d: 212, r: 4 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH, -8, 0),
    [-152, 0, 200],
    [-20, 0, 205],
    [196, 0, 120],
    [-152, 60, 175],
    [-100, 100, 150],
  ],
  W,
  H,
  { pad: 40, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const KS = G.scaleOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);

const R = A.recorder(P);
const rec = R.solid;
let OWN = "boiler";
const FX = (x, z, y = 0) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part") });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner: owner ?? OWN }, steps))], { bias, name: id });
}
function cyl(cx, cy, r, z0, h, { tone = "mid", name = "cyl", owner, steps = 24, bevel = 0, extra = "", crease, bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([cx, cy, z0 + h / 2], S(k.cylinder(cx, cy, r, z0, h, P, steps, bevel), { tone, ...(crease ? { crease } : {}) }) + extra, [rec(A.cylinder(cx, cy, r, z0, h, { name: id, owner: owner ?? OWN }))], { bias, name: id });
}
function turned(F, profile, { tone = "mid", name = "turned", owner, extra = "", inner = "", smooth, radius, bias = 0, lit = false, steps } = {}) {
  const id = R.nameFor(name);
  const paths = G.solidOf(profile, F, P, { ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) });
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const shape = rec(A.solid(F, profile, { name: id, owner: owner ?? OWN, ...(radius ? { radius } : {}) }));
  put(G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone, lit, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [shape], { bias, name: id });
  return shape;
}
function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0, bevel = 0 } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, bevel ? { bevel } : {}), { tone }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner: owner ?? OWN }))], { bias, name: id });
}
function ball(c, r, { tone = "mid", name = "ball", owner } = {}) {
  const id = R.nameFor(name);
  put(c, S(G.sphereOf(c, r, P, { steps: G.stepsFor(r, 24) }), { tone }), [rec(A.ball(c, r, { name: id, owner: owner ?? OWN }))], { name: id });
}
function padOn(host, point, outward, a, h, { name = "pad", tone = "hi", owner, ring = false, bias = 0.1 } = {}) {
  const hosts = [host].flat();
  const inside = (p) => hosts.some((shape) => A.sdf(shape, p) < 0);
  const axis = G.unit3(outward);
  const F = G.frameAlong(point, axis);
  const start = (angle) => {
    let lo = -2.5 * a;
    let hi = h;
    if (!inside(G.pointOf(F, lo, a, angle))) return 0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (inside(G.pointOf(F, mid, a, angle))) lo = mid;
      else hi = mid;
    }
    return hi;
  };
  const low = Math.min(...Array.from({ length: 48 }, (_, i) => start((i / 48) * Math.PI * 2)));
  const id = R.nameFor(name);
  const face = ring && G.dot3(axis, V) > 0.15 ? Ln(G.circleOf(F, h, a * 0.6, P, 20), { tone: "faint" }) : "";
  put(G.add3(point, G.mul3(axis, h / 2)), S(G.saddleOf(F, a, start, h, P), { tone }) + face, [rec(A.disc(F, low - 0.05, h, a, { name: id, owner: owner ?? OWN, seated: true, cut: hosts }))], { bias, name: id });
  return G.add3(point, G.mul3(axis, h));
}
function tubeItems(name, route, r, { tone = "mid", maxLength = 30, spacing, closed = false, gaps = [], owner, ends = [true, true], rims, limp = false, caps = true, bias = 0, touch, breaks = [] } = {}) {
  const id = name;
  R.route(id, route, r, { owner: owner ?? id, gaps, closed, ends, rims, limp, touch });
  tubePieces(route, r, P, { maxLength, ...(spacing ? { spacing } : {}), closed, gaps, caps, breaks }).forEach((part, index) =>
    put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { bias, name: `${id}:${index}` }),
  );
  return id;
}

// ---- recipes --------------------------------------------------------------------------------
const byDepth = (list) => [...list].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

function slotsOn(F, s0, s1, r, count, span, phase = 0, least = 0.3) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * Math.PI * 2;
    if (G.facingOf(F, a, P) < least) continue;
    const h = (span * DEG) / 2;
    const pts = [];
    for (let t = 0; t <= 4; t++) pts.push(at(G.pointOf(F, s0, r, a - h + (t / 4) * 2 * h)));
    for (let t = 4; t >= 0; t--) pts.push(at(G.pointOf(F, s1, r, a - h + (t / 4) * 2 * h)));
    out.push(k.pathOf(pts, true));
  }
  return out.join("");
}

function flangeDisc(F, s0, s1, r, { dots = null, bolts = 8, boltR, name = "flange", owner, tone = "mid" } = {}) {
  let extra = "";
  if (dots !== null) extra = Dots(G.dotsOf(F, dots, boltR ?? r * 0.78, bolts, P, { all: true }), { size: 0.45, tone: "hi" });
  disc(F, s0, s1, r, { tone, name, owner, extra });
}

// A straight pipe route with real flange collars at its ends. dots = [startFace, endFace] (null = none, "+"/"-" along tangent).
function pipe(points, r, { name = "pipe", bend, rf = r * 1.55, flanges = [true, true], dots = [null, null], t = 3.2, tone = "mid", gaps: extra = [], maxLength = 30, bolts = 8, touch, blind = false } = {}) {
  const line = G.fillet(points, bend ?? Math.max(r * 2.7, 3), 14, { P, tube: r });
  const total = G.pathLength(line);
  const id = R.nameFor(name);
  const collars = [];
  [0, 1].forEach((index) => {
    if (!flanges[index]) return;
    const along = index ? total : 0;
    const sign = index ? 1 : -1;
    const tangent = G.tangentAlong(line, along);
    collars.push({ index, centre: G.add3(G.pointAlong(line, along), G.mul3(tangent, (-sign * t) / 2)), tangent, gap: index ? [total - t, total] : [0, t] });
  });
  tubeItems(id, line, r, { tone, gaps: [...collars.map((c) => c.gap), ...extra], maxLength, owner: id, rims: flanges.map((f) => (f ? rf : r)), touch });
  for (const c of collars) {
    const F = G.frameAlong(c.centre, c.tangent);
    const mode = dots[c.index];
    const faceS = mode === "+" ? t / 2 : -t / 2;
    flangeDisc(F, -t / 2, t / 2, rf, { dots: mode ? faceS : null, bolts, name: `${id}.flange`, owner: id, tone });
  }
  if (blind) {
    // the mating flange of the line that carries on off the skid
    const tangent = G.tangentAlong(line, total);
    const end = G.pointAlong(line, total);
    const Fb = G.frameAlong(G.add3(end, G.mul3(tangent, t / 2)), tangent);
    flangeDisc(Fb, -t / 2, t / 2, rf, { dots: t / 2, bolts, name: `${id}.offskid-flange`, owner: `${id}.offskid`, tone: "hi" });
  }
  line.owner = id;
  return line;
}
// pressure gauge: stub from a boss on the pipe to a case whose face points at the viewer.
function gauge(name, pipeTop, upDir, rGauge, { stubLen, angle, bossR = 3.4 }) {
  const up = G.unit3(upDir);
  const bossEnd = (() => {
    const F = G.frameAlong(pipeTop, up);
    disc(F, 0, 2.6, bossR, { tone: "mid", name: `${name}.boss`, owner: name });
    return G.add3(pipeTop, G.mul3(up, 2.6));
  })();
  const stubEnd = G.add3(bossEnd, G.mul3(up, stubLen));
  const Fs = G.frameAlong(bossEnd, up);
  disc(Fs, 0, stubLen, 1.9, { tone: "mid", name: `${name}.stub`, owner: name });
  const centre = G.add3(stubEnd, G.mul3(up, rGauge * 0.9));
  const Fg = G.frameOf(centre, [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const prof = [
    [-4, rGauge * 0.74],
    [-2, rGauge * 0.9],
    [3.2, rGauge * 0.9],
    [3.2, rGauge],
    [5, rGauge],
  ];
  const step = (270 * DEG) / 27;
  const from = -45 * DEG;
  const minor = G.spokesOf(Fg, 5.05, rGauge * 0.66, rGauge * 0.78, 28, P, { from, to: from + step * 28 });
  const majorAngles = Array.from({ length: 10 }, (_, i) => from + (i * 3 * step));
  const major = majorAngles.map((a) => G.spokesOf(Fg, 5.05, rGauge * 0.58, rGauge * 0.78, 1, P, { phase: a })).join("");
  const needle = G.spokesOf(Fg, 5.12, 0, rGauge * 0.62, 1, P, { phase: angle * DEG });
  const face =
    Ln(G.circleOf(Fg, 5.05, rGauge * 0.84, P, 40), { tone: "faint" }) +
    Ln(minor, { tone: "lo" }) +
    Ln(major, { tone: "mid" }) +
    Ln(needle, { tone: "hi", free: true }) +
    Dots([at(G.pointOf(Fg, 5.12, 0, 0))], { size: 0.7, tone: "hi" }) +
    Dots(G.dotsOf(Fg, 5, rGauge * 0.96, 6, P, { all: true, phase: 0.3 }), { size: 0.3, tone: "lo" });
  turned(Fg, prof, { tone: "hi", name: `${name}.case`, owner: name, extra: face, bias: 0.2 });
  return centre;
}

// handwheel: rim and spokes as tubes in a horizontal plane
function handwheel(name, cx, cy, z, Rw, rt, owner, hubR) {
  const ring = Array.from({ length: 28 }, (_, i) => [cx + Rw * Math.cos((i / 28) * Math.PI * 2), cy + Rw * Math.sin((i / 28) * Math.PI * 2), z]);
  tubeItems(`${name}.rim`, ring, rt, { closed: true, owner, tone: "mid", maxLength: 400, spacing: 1.6, touch: [`${name}.spoke*`], breaks: [45, 135, 225, 315].map((a) => (a / 360) * G.pathLength([...ring, ring[0]])) });
  for (const a of [45, 135, 225, 315]) {
    const p0 = [cx + hubR * Math.cos(a * DEG), cy + hubR * Math.sin(a * DEG), z];
    const p1 = [cx + (Rw - rt) * Math.cos(a * DEG), cy + (Rw - rt) * Math.sin(a * DEG), z];
    const Fs = G.frameAlong(p0, G.unit3(G.sub3(p1, p0)));
    disc(Fs, 0, G.len3(G.sub3(p1, p0)), Math.max(0.7, rt * 0.6), { tone: "mid", name: `${name}.spoke`, owner });
  }
}

// polygon prism in a frame plane and plan-polygon extrusions
function prismPart(F, polygon, s0, s1, { tone = "mid", name = "prism", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const mid = G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2));
  put(mid, S(G.prismOf(F, polygon, s0, s1, P), { tone }) + extra, [rec(A.prism(F, polygon, s0, s1, { name: id, owner: owner ?? OWN }))], { bias, name: id });
}
function planPart(ring, z0, z1, { tone = "mid", name = "plan", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length;
  const cy = ring.reduce((a, p) => a + p[1], 0) / ring.length;
  put([cx, cy, (z0 + z1) / 2], S(k.extrude(ring, z0, z1 - z0, P, { convex: true, bevel: 0.4 }), { tone }) + extra, [rec(A.extruded(ring, z0, z1 - z0, { name: id, owner: owner ?? OWN }))], { bias, name: id });
}
const hexOf = (r) => Array.from({ length: 6 }, (_, i) => [r * Math.cos((i / 6) * Math.PI * 2), r * Math.sin((i / 6) * Math.PI * 2)]);
const bx = (x0, y0, z0, x1, y1, z1, opts = {}) => box({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: opts.r ?? 0.8 }, z0, z1, opts);
// outline of a rectangle on a vertical face (plane y = const or x = const)
const rectY = (x0, x1, z0, z1, y) => k.pathOf([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]].map(at), true);
const rectX = (y0, y1, z0, z1, x) => k.pathOf([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]].map(at), true);
const hline = (a, b) => k.segment(a, b, P);

// =============================================================================================
// BASE: plinth, skid, rim, anchors, lugs
// =============================================================================================
OWN = "stand";
const back = [`<path class="iso-halo" d="${k.haloOf(PLINTH, -8, 8, P)}"/>`];
box(PLINTH, -8, 0, { tone: "lo", name: "stand.plinth", bevel: 1.2, steps: 4, extra: Ln(k.planOutline(k.insetPlan(PLINTH, 5), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }), bias: -50 });
box(SKID, 0, 8, { tone: "lo", name: "stand.skid", bevel: 1.0, steps: 4, extra: Ln(k.planOutline(k.insetPlan(SKID, 6), 8, P), { tone: "faint" }), inner: Ln(k.sideSeam(SKID, 4, P, 4), { tone: "faint" }) });
for (const rim of [
  { x: SKID.x, y: SKID.y, w: SKID.w, d: 3, r: 0.6 },
  { x: SKID.x, y: SKID.y + SKID.d - 3, w: SKID.w, d: 3, r: 0.6 },
  { x: SKID.x, y: SKID.y + 3, w: 3, d: SKID.d - 6, r: 0.4 },
  { x: SKID.x + SKID.w - 3, y: SKID.y + 3, w: 3, d: SKID.d - 6, r: 0.4 },
])
  box(rim, 8, 11, { tone: "mid", name: "stand.rim", steps: 2, bevel: 0.3 });
for (const [x, y] of [[-176, -56], [200, -56], [10, -56], [-176, 132], [120, 132], [10, 132]]) {
  cyl(x, y, 4.6, 8, 3.6, { tone: "mid", name: "stand.anchor-nut", steps: 16, extra: Ln(k.sideArc(x, y, 4.6, 10, P, 12), { tone: "faint" }) + Ln(k.ring(x, y, 1.6, 11.6, P, 12), { tone: "lo" }) });
  cyl(x, y, 1.7, 11.6, 3.4, { tone: "hi", name: "stand.anchor-stud", steps: 10 });
}
for (const x of [-130, 84]) {
  bx(x - 9, 134, 8, x + 9, 137, 34, { tone: "mid", name: "stand.lifting-lug", steps: 2, bevel: 0.4, extra: Ln(k.sideRing([x, 137.2, 26], 4.4, "y", P, 16), { tone: "faint" }) });
}
{
  const F = G.frameOf([150, 144, 5], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  disc(F, 0, 6, 2.4, { tone: "mid", name: "stand.drain", extra: Ln(G.circleOf(F, 6, 1.3, P, 14), { tone: "faint" }) });
  disc(F, 6, 8, 3.0, { tone: "hi", name: "stand.drain-plug", extra: Ln(G.circleOf(F, 8, 1.4, P, 14), { tone: "lo" }) });
}

// =============================================================================================
// BOILER: saddles, shell with cladding, straps, rear smoke box, front door
// =============================================================================================
OWN = "boiler";
const zc = (y) => ZS - Math.sqrt(RC * RC - y * y);
function saddle(cx) {
  const hw = 9;
  bx(cx - hw - 3, -34, 8, cx + hw + 3, 34, 11.4, { tone: "lo", name: "saddle.plate", steps: 2, bevel: 0.4, extra: Dots(k.corners({ x: cx - hw - 3, y: -34, w: 2 * hw + 6, d: 68 }, 2.2).map(([x, y]) => at([x, y, 11.4])), { size: 0.45, tone: "hi" }) });
  bx(cx - hw, -10, 11.4, cx + hw, 10, zc(0) + 0.1, { tone: "mid", name: "saddle.core", steps: 2, bevel: 0.3 });
  for (const sy of [-1, 1]) {
    bx(cx - hw, sy > 0 ? 10 : -20, 11.4, cx + hw, sy > 0 ? 20 : -10, zc(10) + 0.1, { tone: "mid", name: "saddle.step", steps: 2, bevel: 0.3 });
    bx(cx - hw, sy > 0 ? 20 : -30, 11.4, cx + hw, sy > 0 ? 30 : -20, zc(20) + 0.1, { tone: "mid", name: "saddle.step", steps: 2, bevel: 0.3 });
  }
}
saddle(-66);
saddle(48);
const F0 = FX(-84, ZS);
const STRAPS = [40, 80, 118];
const SEGS = [[0, 38.4], [41.6, 78.4], [81.6, 116.4], [119.6, 164]];
const SHELL = SEGS.map(([a, z]) => {
  const F = FX(-84 + a, ZS);
  return turned(F, [[0, RC], [z - a, RC]], { tone: "mid", name: "shell.body", extra: Faded(G.ribsOf(F, 0, z - a, RC, 22, P, { fade: [0.12, 0.6] }), { tone: "lo" }) });
});
// banding straps at the cladding joints and a buckle on each
for (const s of STRAPS) {
  disc(FX(-84 + s, ZS), -1.6, 1.6, RC + 1.4, { tone: "hi", name: "shell.strap" });
  bx(-84 + s - 4, -3.5, ZS + RC + 1.4, -84 + s + 4, 3.5, ZS + RC + 4, { tone: "hi", name: "shell.buckle", steps: 2, bevel: 0.3 });
}
// rear smoke box and cleanout cover
turned(FX(-98, ZS), [[0, 44], [14, 44]], { tone: "mid", name: "shell.smokebox", inner: G.arcOf(FX(-98, ZS), 7, 44, P) });
turned(FX(-103, ZS), [[0, 40], [5, 40]], { tone: "mid", name: "shell.rear-cover", extra: Dots(G.dotsOf(FX(-103, ZS), 0, 35, 12, P, {}), { size: 0.5, tone: "hi" }) });

// front door: ring, bolts, hinge on the near side, sight port
const DOOR = turned(FX(80, ZS), [[0, RC], [10, RC]], {
  tone: "mid",
  name: "door.ring",
  extra: Ln(G.circleOf(FX(80, ZS), 10, 42.4, P, 56), { tone: "faint" }) + Dots(G.dotsOf(FX(80, ZS), 10, 38.5, 16, P, { all: true, phase: 0.1 }), { size: 0.6, tone: "hi" }) + Ln(G.circleOf(FX(80, ZS), 10, 30, P, 44), { tone: "faint" }),
  inner: G.arcOf(FX(80, ZS), 5, RC, P),
});
cyl(86, 50.6, 2.4, ZS - 32, 64, { tone: "hi", name: "door.hinge-pin", steps: 12, extra: Ln(k.sideArc(86, 50.6, 2.4, ZS, P, 10), { tone: "faint" }) });
for (const dz of [-24, 24]) {
  const ys = Math.sqrt(RC * RC - dz * dz);
  padOn(DOOR, [86, ys, ZS + dz], [0, 1, 0], 4, 48.3 - ys, { name: "door.hinge-boss", tone: "hi" });
}
{
  const Fs = FX(90, ZS, -30);
  const F2 = G.frameOf([90, -29, ZS + 18], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  disc(F2, 0, 3, 5.4, { tone: "hi", name: "door.sight-boss", extra: Dots(G.dotsOf(F2, 3, 4.1, 6, P, { all: true }), { size: 0.35, tone: "lo" }) });
  disc(F2, 3, 3.9, 3.2, { tone: "lo", name: "door.sight-glass", extra: Ln(G.circleOf(F2, 3.9, 2.1, P, 14), { tone: "faint" }) });
  void Fs;
}

// =============================================================================================
// BURNER: mount plate, flange, blast sleeve, housing, fan drum, inlet cone, silencer, motor
// =============================================================================================
disc(FX(90, ZS), 0, 4, 27, { tone: "mid", name: "burner.mount", extra: Dots(G.dotsOf(FX(90, ZS), 4, 23, 8, P, { all: true, phase: 0.2 }), { size: 0.55, tone: "hi" }) });
disc(FX(94, ZS), 0, 5, 21, { tone: "hi", name: "burner.flange", extra: Dots(G.dotsOf(FX(94, ZS), 5, 17, 8, P, { all: true }), { size: 0.55, tone: "mid" }) + Ln(G.circleOf(FX(94, ZS), 5, 13, P, 24), { tone: "faint" }) });
turned(FX(99, ZS), [[0, 15], [13, 15]], { tone: "hi", name: "burner.sleeve", inner: G.arcOf(FX(99, ZS), 6, 15, P) });
disc(FX(112, ZS), 0, 4, 26, { tone: "hi", name: "burner.head-plate", extra: Dots(G.dotsOf(FX(112, ZS), 4, 21.5, 10, P, { all: true, phase: 0.1 }), { size: 0.55, tone: "mid" }) + Ln(G.circleOf(FX(112, ZS), 4, 17, P, 28), { tone: "faint" }) });
const HOUSING = turned(FX(116, ZS), [[0, 24], [24, 24]], { tone: "hi", name: "burner.housing", extra: Ln(slotsOn(FX(116, ZS), 3, 7, 24, 14, 12, 0.1, 0.35), { tone: "lo" }), inner: G.arcOf(FX(116, ZS), 14, 24, P) });
const DRUM = turned(FX(140, ZS), [[0, 29], [2, 31], [20, 31], [22, 29]], {
  tone: "hi",
  name: "burner.fan-drum",
  smooth: false,
  extra: Ln(G.arcOf(FX(140, ZS), 11, 31, P), { tone: "faint" }) + Dots(G.dotsOf(FX(140, ZS), 22, 25, 12, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "mid" }),
});
turned(FX(162, ZS), [[0, 27], [12, 19.5]], { tone: "hi", name: "burner.inlet-cone", smooth: false, inner: G.arcOf(FX(162, ZS), 6, 23.2, P, { slope: -0.62 }) });
{
  const Fs = FX(174, ZS);
  turned(Fs, [[0, 19.5], [24, 19.5]], {
    tone: "mid",
    name: "burner.silencer",
    extra: Faded(G.ribsOf(Fs, 0, 24, 19.5, 30, P, { fade: [0.1, 0.5] }), { tone: "lo" }) + Ln(G.circleOf(Fs, 24, 15.5, P, 30) + G.circleOf(Fs, 24, 10, P, 24) + G.spokesOf(Fs, 24, 0, 15.5, 10, P, {}), { tone: "faint" }) + Dots([at(G.pointOf(Fs, 24, 0, 0))], { size: 0.8, tone: "hi" }),
    inner: G.arcOf(Fs, 4, 19.5, P),
  });
}
// fan motor on top of the drum
for (const x of [147, 155]) padOn(DRUM, [x, 0, ZS + 31], [0, 0, 1], 6, 2, { name: "burner.motor-pad", tone: "mid" });
{
  const Fm = FX(142, ZS + 46);
  turned(Fm, [[0, 13], [24, 13]], { tone: "hi", name: "burner.motor", extra: Faded(G.ribsOf(Fm, 0, 24, 13, 40, P, { fade: [0.1, 0.55] }), { tone: "lo" }), inner: G.arcOf(Fm, 2, 13, P) });
  const Fc = FX(166, ZS + 46);
  turned(Fc, [[0, 11], [4, 11]], { tone: "mid", name: "burner.motor-cowl", extra: Ln(G.circleOf(Fc, 4, 7, P, 20) + G.spokesOf(Fc, 4, 0, 11, 8, P, {}), { tone: "faint" }) + Dots([at(G.pointOf(Fc, 4, 0, 0))], { size: 0.7, tone: "hi" }) });
  bx(147, -6, ZS + 58.7, 158, 6, ZS + 66, { tone: "mid", name: "burner.motor-terminal", steps: 2, bevel: 0.5, extra: Dots(k.corners({ x: 147, y: -6, w: 11, d: 12 }, 2).map(([x, y]) => at([x, y, ZS + 66])), { size: 0.45, tone: "hi" }) });
}
// ignition transformer and flame scanner on the housing
padOn(HOUSING, [124.5, 0, ZS + 24], [0, 0, 1], 6, 1.5, { name: "burner.ign-pad", tone: "mid" });
bx(118, -6, ZS + 25.5, 131, 6, ZS + 36, { tone: "mid", name: "burner.ignition", steps: 2, bevel: 0.5, extra: Dots(k.corners({ x: 118, y: -6, w: 13, d: 12 }, 2).map(([x, y]) => at([x, y, ZS + 36])), { size: 0.45, tone: "hi" }) + Ln(k.planOutline(k.insetPlan({ x: 118, y: -6, w: 13, d: 12, r: 1 }, 2.6), ZS + 36, P, 2), { tone: "faint" }) });
cyl(136, 0, 2.8, ZS + 23.9, 6.1, { tone: "mid", name: "burner.scanner", steps: 12 });
cyl(136, 0, 3.8, ZS + 30, 3, { tone: "hi", name: "burner.scanner-cap", steps: 14, extra: Ln(k.ring(136, 0, 2, ZS + 33, P, 10), { tone: "lo" }) });
// damper servo on the drum
bx(145, 30.2, ZS - 7, 157, 38, ZS + 7, { tone: "mid", name: "burner.servo", steps: 2, bevel: 0.5, extra: Ln(rectY(147, 155, ZS - 4.5, ZS + 4.5, 38.1), { tone: "faint" }) + Dots([at([151, 38.1, ZS])], { size: 0.8, tone: "hi" }) });
// gas inlet nozzle on the housing, facing the viewer side
const GAS_PAD = padOn(HOUSING, [128, 24, ZS], [0, 1, 0], 9, 5, { name: "burner.gas-pad", tone: "hi" });
disc(FY(128, GAS_PAD[1], ZS), 0, 3.4, 12.5, { tone: "hi", name: "burner.gas-flange", extra: Dots(G.dotsOf(FY(128, GAS_PAD[1], ZS), 3.4, 10, 6, P, { all: true, phase: 0.5 }), { size: 0.55, tone: "mid" }) });
const GAS_FACE = GAS_PAD[1] + 3.4;
// handhole and nameplate on the shell flank
{
  const end = padOn(SHELL, [-24, Math.sqrt(RC * RC - 64), ZS - 8], [0, 1, 0], 8, 3.5, { name: "shell.handhole-boss", tone: "mid" });
  const Fh = FY(-24, end[1], ZS - 8);
  disc(Fh, 0, 2, 10, { tone: "hi", name: "shell.handhole-cover", extra: Dots(G.dotsOf(Fh, 2, 7.6, 6, P, { all: true, phase: 0.4 }), { size: 0.5, tone: "mid" }) + Ln(G.circleOf(Fh, 2, 4.6, P, 20), { tone: "faint" }) });
  const rules = [ZS + 5.4, ZS + 2.6, ZS - 0.2].map((z, i) => hline([-1 + 10 + 5, RC - 0.6 + 1.6, z], [-1 + 10 + 5 + [14, 11, 13][i], RC - 0.6 + 1.6, z])).join("");
  void rules;
  const nx = -78;
  bx(nx, RC - 0.8, ZS - 6, nx + 22, RC + 0.4, ZS + 7, { tone: "hi", name: "shell.nameplate", steps: 2, bevel: 0.3, extra: Ln([ZS + 3.4, ZS + 0.4, ZS - 2.6].map((z, i) => hline([nx + 2.5, RC + 0.5, z], [nx + 2.5 + [15, 11, 13][i], RC + 0.5, z])).join(""), { tone: "lo", free: true }) + Dots([at([nx + 2, RC + 0.5, ZS - 4.7]), at([nx + 20, RC + 0.5, ZS + 5])], { size: 0.4, tone: "mid" }) });
}

// =============================================================================================
// STEAM TRIM: main stop valve, two safety valves, water-level column, pressure gauge
// =============================================================================================
// yoke, stem and handwheel on a vertical valve (flange top at zTop)
function stemTop(name, xc, yc, zTop, r) {
  const fb = FZ(xc, yc, zTop);
  disc(fb, 0, r * 0.25, r * 0.92, { tone: "mid", name: `${name}.bonnet-flange`, extra: Dots(G.dotsOf(fb, r * 0.25, r * 0.74, 8, P, { all: true }), { size: 0.42, tone: "hi" }) });
  const z1 = zTop + r * 0.25;
  disc(FZ(xc, yc, z1), 0, r * 0.55, r * 0.5, { tone: "mid", name: `${name}.neck` });
  const zp = z1 + r * 1.5;
  for (const sy of [-1, 1]) cyl(xc, yc + sy * r * 0.72, r * 0.17, z1, zp - z1, { tone: "mid", name: `${name}.yoke-post`, steps: 14 });
  const zs = z1 + r * 0.55;
  cyl(xc, yc, r * 0.12, zs, zp - zs, { tone: "hi", name: `${name}.stem`, steps: 12 });
  bx(xc - r * 0.4, yc - r * 0.95, zp, xc + r * 0.4, yc + r * 0.95, zp + r * 0.22, { tone: "mid", name: `${name}.yoke`, steps: 2, bevel: 0.3, extra: Dots([at([xc, yc - r * 0.72, zp + r * 0.22]), at([xc, yc + r * 0.72, zp + r * 0.22])], { size: 0.4, tone: "hi" }) });
  const zh = zp + r * 0.22;
  cyl(xc, yc, r * 0.12, zh, r * 0.5, { tone: "hi", name: `${name}.stem-top`, steps: 12 });
  const zw = zh + r * 0.5;
  cyl(xc, yc, r * 0.3, zw, r * 0.3, { tone: "mid", name: `${name}.hub`, steps: 18, extra: Ln(k.ring(xc, yc, r * 0.2, zw + r * 0.3, P, 16), { tone: "lo" }) });
  handwheel(`${name}.wheel`, xc, yc, zw + r * 0.15, r * 0.95, r * 0.1, OWN, r * 0.3);
  cyl(xc, yc, r * 0.14, zw + r * 0.3, r * 0.2, { tone: "hi", name: `${name}.nut`, steps: 10 });
}

// main steam stop valve and the steam outlet line
{
  const xv = -20;
  const zt = ZS + RC;
  const e1 = padOn(SHELL, [xv, 0, zt], [0, 0, 1], 10, 9, { name: "trim.steam-neck", tone: "mid" });
  const f0 = e1[2];
  disc(FZ(xv, 0, f0), 0, 3.2, 15.5, { tone: "hi", name: "trim.steam-flange", extra: Dots(G.dotsOf(FZ(xv, 0, f0), 3.2, 12.6, 8, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "mid" }) });
  const zb = f0 + 3.2;
  const Fb = FZ(xv, 0, zb);
  const prof = [[0, 11], [2, 11]];
  for (let i = 1; i < 12; i++) prof.push([2 + (i * 18) / 12, 11 + 5 * Math.sin((Math.PI * i) / 12), 1]);
  prof.push([20, 11], [22, 11]);
  const body = turned(Fb, prof, { tone: "hi", name: "trim.steam-valve", smooth: true, inner: G.arcOf(Fb, 5, 12.8, P) });
  const zTop = zb + 22;
  stemTop("trim.steam-valve", xv, 0, zTop, 9);
  const zo = zb + 11;
  const out = padOn(body, [xv, -16, zo], [0, -1, 0], 6.5, 6, { name: "trim.steam-outlet", tone: "hi" });
  const Fo = G.frameOf([xv, out[1], zo], [0, -1, 0], [1, 0, 0], [0, 0, 1]);
  disc(Fo, 0, 3.4, 11, { tone: "hi", name: "trim.steam-outlet-flange", extra: Dots(G.dotsOf(Fo, 3.4, 8.8, 6, P, { all: true, phase: 0.3 }), { size: 0.5, tone: "mid" }) });
  pipe([[xv, out[1] - 3.4, zo], [xv, -70, zo]], 7, { name: "steam.line", flanges: [false, true], dots: [null, null], rf: 11, blind: true, touch: ["steam.support*"], maxLength: 40 });
  // pipe rack post under the steam line
  const yp = -56;
  bx(xv - 10, yp - 10, 11, xv + 10, yp + 10, 14, { tone: "mid", name: "steam.support-base", steps: 3, bevel: 0.4, extra: Dots(k.corners({ x: xv - 10, y: yp - 10, w: 20, d: 20 }, 2.8).map(([x, y]) => at([x, y, 14])), { size: 0.5, tone: "hi" }) });
  cyl(xv, yp, 4.2, 14, zo - 7 - 6 - 14, { tone: "mid", name: "steam.support-column", steps: 20 });
  bx(xv - 5.5, yp - 4.9, zo - 7 - 6, xv + 5.5, yp + 4.9, zo - 7, { tone: "mid", name: "steam.support-cradle", steps: 3, bevel: 0.5 });
}
// safety valves
function safety(x) {
  const zt = ZS + RC;
  const e1 = padOn(SHELL, [x, 0, zt], [0, 0, 1], 7.5, 6, { name: "trim.sv-neck", tone: "mid" });
  disc(FZ(x, 0, e1[2]), 0, 3, 11, { tone: "hi", name: "trim.sv-flange", extra: Dots(G.dotsOf(FZ(x, 0, e1[2]), 3, 8.8, 6, P, { all: true, phase: 0.2 }), { size: 0.45, tone: "mid" }) });
  const zb = e1[2] + 3;
  const Fb = FZ(x, 0, zb);
  const body = turned(Fb, [[0, 9], [14, 9], [14, 7.2], [38, 7.2], [38, 8.8], [42, 8.8]], {
    tone: "hi",
    name: "trim.sv-body",
    smooth: false,
    extra: Ln(slotsOn(Fb, 21, 33, 7.2, 8, 22, 0.3, 0.35), { tone: "lo" }) + Ln(G.circleOf(Fb, 42, 4.4, P, 16), { tone: "faint" }),
  });
  bx(x - 12, -1.2, zb + 42, x + 9, 1.2, zb + 44.4, { tone: "mid", name: "trim.sv-lever", steps: 2, bevel: 0.3, extra: Dots([at([x + 6.5, 0, zb + 44.4])], { size: 0.45, tone: "hi" }) });
  const out = padOn(body, [x, 9, zb + 8], [0, 1, 0], 4.6, 6, { name: "trim.sv-outlet", tone: "mid" });
  cyl(x, out[1] + 4, 4, zb + 3.4, 34, { tone: "hi", name: "trim.sv-vent", steps: 18, extra: Ln(k.sideArc(x, out[1] + 4, 4, zb + 30, P, 12), { tone: "faint" }) });
  cyl(x, out[1] + 4, 5.2, zb + 37.4, 2.2, { tone: "mid", name: "trim.sv-vent-cap", steps: 18 });
}
safety(14);
safety(52);
// water-level column on the shell flank, with gauge glass
{
  const xc = 20;
  const yc = 62;
  const up = padOn(SHELL, [xc, Math.sqrt(RC * RC - 26 * 26), ZS + 26], [0, 1, 0], 5, 8, { name: "trim.level-pad-top", tone: "mid" });
  const lo = padOn(SHELL, [xc, Math.sqrt(RC * RC - 6 * 6), ZS + 6], [0, 1, 0], 5, 4, { name: "trim.level-pad-low", tone: "mid" });
  cyl(xc, yc, 6, ZS - 6, 42, { tone: "hi", name: "trim.level-column", steps: 24, extra: Ln(k.sideArc(xc, yc, 6, ZS + 20, P, 14), { tone: "faint" }) });
  cyl(xc, yc, 7.2, ZS + 36, 4, { tone: "mid", name: "trim.level-cap", steps: 20, extra: Ln(k.ring(xc, yc, 3.6, ZS + 40, P, 12), { tone: "lo" }) });
  cyl(xc, yc, 2.2, ZS - 12, 6, { tone: "mid", name: "trim.level-drain", steps: 10 });
  cyl(xc, yc, 3.4, ZS - 14.4, 2.4, { tone: "hi", name: "trim.level-drain-plug", steps: 10 });
  for (const [e, z] of [[up, ZS + 26], [lo, ZS + 6]]) {
    const y0 = e[1];
    disc(FY(xc, y0, z), 0, yc - 6 - y0 + 1, 3.2, { tone: "mid", name: "trim.level-stub" });
  }
  // gauge glass beside the column
  const gx = 9;
  bx(gx - 5, yc - 5, ZS + 3, gx + 5, yc + 5, ZS + 7, { tone: "mid", name: "trim.glass-foot", steps: 2, bevel: 0.4 });
  bx(gx - 5, yc - 5, ZS + 31, gx + 5, yc + 5, ZS + 35, { tone: "mid", name: "trim.glass-head", steps: 2, bevel: 0.4 });
  cyl(gx, yc, 2.6, ZS + 7, 24, { tone: "lo", name: "trim.glass", steps: 14 });
  for (const sx of [-1, 1]) cyl(gx + sx * 3.9, yc + 3.6, 0.8, ZS + 7, 24, { tone: "mid", name: "trim.glass-rod", steps: 8 });
}
// pressure gauge with siphon cock on the shell top
{
  const x = 74;
  const e = padOn(SHELL, [x, 0, ZS + RC], [0, 0, 1], 5, 6, { name: "trim.gauge-pad", tone: "mid" });
  cyl(x, 0, 3.4, e[2], 8, { tone: "hi", name: "trim.gauge-cock", steps: 14, extra: Ln(k.sideArc(x, 0, 3.4, e[2] + 4, P, 10), { tone: "faint" }) });
  gauge("trim.gauge", [x, 0, e[2] + 8], [0, 0, 1], 9.4, { stubLen: 5, angle: 58, bossR: 3.2 });
}

// =============================================================================================
// GAS TRAIN: isolation valve, filter, regulator, two safety shut-off valves, gauges
// =============================================================================================
const YG = 96;
const ZG = 32;
const RG = 7.5;
const RF = 11.6;
function bulge(L, r0, amp, n = 10) {
  const prof = [[0, r0]];
  for (let i = 1; i < n; i++) prof.push([(L * i) / n, r0 + amp * Math.sin((Math.PI * i) / n), 1]);
  prof.push([L, r0]);
  return prof;
}
function flangesOf(name, x0, L) {
  disc(FX(x0, ZG, YG), 0, 3.2, RF, { tone: "hi", name: `${name}.flange-a` });
  disc(FX(x0 + L - 3.2, ZG, YG), 0, 3.2, RF, { tone: "hi", name: `${name}.flange-b` });
}
function gasPipe(name, x0, x1, extra = {}) {
  return pipe([[x0, YG, ZG], [x1, YG, ZG]], RG, { name, rf: RF, flanges: [true, true], dots: ["+", null], maxLength: 40, ...extra });
}
let gx = -82;
// stub with the off-skid mating flange
pipe([[gx + 8, YG, ZG], [gx, YG, ZG]], RG, { name: "gas.inlet", rf: RF, flanges: [true, true], dots: [null, null], blind: true, maxLength: 40 });
gx += 8;
// manual isolation ball valve
{
  const L = 24;
  flangesOf("gas.ball-valve", gx, L);
  const xm = gx + L / 2;
  turned(FX(gx + 3.2, ZG, YG), bulge(L - 6.4, 8.5, 3.4), { tone: "hi", name: "gas.ball-valve", smooth: true, inner: G.arcOf(FX(gx + 3.2, ZG, YG), 8.8, 11.5, P, { slope: 0 }) });
  cyl(xm, YG, 1.9, ZG + 11.8, 5.4, { tone: "mid", name: "gas.ball-stem", steps: 10 });
  bx(xm - 3, YG - 1.7, ZG + 17.2, xm + 15, YG + 1.7, ZG + 19.6, { tone: "mid", name: "gas.ball-lever", steps: 2, bevel: 0.3 });
  cyl(xm + 13.4, YG, 2.4, ZG + 19.6, 2.6, { tone: "hi", name: "gas.ball-grip", steps: 10 });
}
gx += 24;
gasPipe("gas.pipe-1", gx, gx + 8);
gx += 8;
// filter
const FILTER_X = gx;
{
  const L = 36;
  flangesOf("gas.filter", gx, L);
  const xm = gx + L / 2;
  disc(FX(gx + 3.2, ZG, YG), 0, 2.8, 8.5, { tone: "mid", name: "gas.filter-neck-a" });
  disc(FX(gx + L - 6, ZG, YG), 0, 2.8, 8.5, { tone: "mid", name: "gas.filter-neck-b" });
  bx(gx + 6, YG - 12, ZG - 12, gx + L - 6, YG + 12, ZG + 12, { tone: "hi", name: "gas.filter-body", steps: 3, bevel: 0.7, inner: Ln(k.sideSeam({ x: gx + 6, y: YG - 12, w: L - 12, d: 24, r: 0.8 }, ZG - 6, P, 3), { tone: "faint" }) });
  bx(gx + 9, YG - 9, ZG + 12, gx + L - 9, YG + 9, ZG + 15, { tone: "mid", name: "gas.filter-cover", steps: 3, bevel: 0.5, extra: Dots(k.corners({ x: gx + 9, y: YG - 9, w: L - 18, d: 18 }, 2.2).map(([x, y]) => at([x, y, ZG + 15])).concat([at([xm, YG - 6.8, ZG + 15]), at([xm, YG + 6.8, ZG + 15])]), { size: 0.5, tone: "hi" }) });
  gauge("gas.gauge-in", [xm, YG, ZG + 15], [0, 0, 1], 8, { stubLen: 5, angle: 40, bossR: 3.2 });
  cyl(xm, YG, 3, ZG - 15, 3, { tone: "mid", name: "gas.filter-drain", steps: 12 });
}
gx += 36;
gasPipe("gas.pipe-2", gx, gx + 8);
gx += 8;
// pressure regulator
{
  const L = 32;
  flangesOf("gas.regulator", gx, L);
  const xm = gx + L / 2;
  turned(FX(gx + 3.2, ZG, YG), bulge(L - 6.4, 8.5, 3.4), { tone: "hi", name: "gas.regulator-body", smooth: true });
  cyl(xm, YG, 15, ZG + 11.8, 6, { tone: "hi", name: "gas.regulator-case", steps: 28, extra: Dots(G.dotsOf(FZ(xm, YG, ZG + 17.8), 0, 13, 10, P, { all: true, phase: 0.2 }), { size: 0.45, tone: "mid" }) + Ln(k.sideArc(xm, YG, 15, ZG + 13, P, 16), { tone: "faint" }) });
  const Fd = FZ(xm, YG, ZG + 17.8);
  turned(Fd, [[0, 13.5], [1.6, 13.5], [4, 12, 1], [9, 8.6, 1], [13, 5.6]], { tone: "mid", name: "gas.regulator-dome", smooth: true });
  cyl(xm, YG, 2.6, ZG + 30.8, 3, { tone: "hi", name: "gas.regulator-screw", steps: 10 });
  cyl(xm, YG, 4.2, ZG + 33.8, 3, { tone: "mid", name: "gas.regulator-cap", steps: 12, extra: Ln(k.knurl(xm, YG, 4.2, ZG + 33.8, ZG + 36.8, 12, P), { tone: "lo" }) });
}
gx += 32;
gasPipe("gas.pipe-3", gx, gx + 8);
gx += 8;
// two safety shut-off valves with solenoid actuators
function ssv(name, x0, reset) {
  const L = 22;
  flangesOf(name, x0, L);
  const xm = x0 + L / 2;
  turned(FX(x0 + 3.2, ZG, YG), bulge(L - 6.4, 8.5, 3), { tone: "hi", name: `${name}-body`, smooth: true });
  bx(xm - 6.5, YG - 6.5, ZG + 11.4, xm + 6.5, YG + 6.5, ZG + 19, { tone: "mid", name: `${name}-actuator`, steps: 3, bevel: 0.5, extra: Dots(k.corners({ x: xm - 6.5, y: YG - 6.5, w: 13, d: 13 }, 2).map(([x, y]) => at([x, y, ZG + 19])), { size: 0.45, tone: "hi" }) });
  cyl(xm, YG, 5.4, ZG + 19, 9, { tone: "hi", name: `${name}-coil`, steps: 20, extra: Ln(k.sideArc(xm, YG, 5.4, ZG + 23, P, 12), { tone: "faint" }) });
  cyl(xm, YG, 4, ZG + 28, 2, { tone: "mid", name: `${name}-coil-cap`, steps: 14 });
  bx(xm - 2.6, YG + 5.2, ZG + 21, xm + 2.6, YG + 9.4, ZG + 26.5, { tone: "mid", name: `${name}-plug`, steps: 2, bevel: 0.3, extra: Dots([at([xm, YG + 9.5, ZG + 24])], { size: 0.5, tone: "hi" }) });
  if (reset) {
    cyl(xm, YG, 2, ZG + 30, 4, { tone: "hi", name: `${name}-reset-stem`, steps: 10 });
    cyl(xm, YG, 3.2, ZG + 34, 2.6, { tone: "hi", name: `${name}-reset-knob`, steps: 12, extra: Ln(k.knurl(xm, YG, 3.2, ZG + 34, ZG + 36.6, 10, P), { tone: "lo" }) });
  }
}
ssv("gas.ssv-1", gx, false);
gx += 22;
gasPipe("gas.pipe-4", gx, gx + 12, { touch: ["gas.gauge-mid*"] });
gauge("gas.gauge-mid", [gx + 6, YG, ZG + RG], [0, 0, 1], 8, { stubLen: 6, angle: 74, bossR: 3.2 });
gx += 12;
ssv("gas.ssv-2", gx, true);
gx += 22;
// riser to the burner nozzle
pipe([[gx, YG, ZG], [128, YG, ZG], [128, YG, ZS], [128, GAS_FACE, ZS]], RG, { name: "gas.riser", rf: RF, flanges: [true, false], dots: ["+", null], maxLength: 30 });
// rails under the train
for (const dy of [-11, 7]) bx(-84, YG + dy, 8, 100, YG + dy + 4, 20.4, { tone: "lo", name: "gas.rail", steps: 2, bevel: 0.4, extra: Dots([at([-80, YG + dy + 2, 20.4]), at([30, YG + dy + 2, 20.4]), at([96, YG + dy + 2, 20.4])], { size: 0.45, tone: "mid" }) });
for (const x of [-80, -20, 40, 96]) bx(x - 2.5, YG - 7, 8, x + 2.5, YG + 7, 12, { tone: "lo", name: "gas.cross", steps: 2, bevel: 0.3 });


// =============================================================================================
// FEEDWATER PUMP on the right strip: motor, coupling guard, multistage pump, line to the shell flank
// =============================================================================================
const YP = 118;
const ZP = 34;
bx(140, YP - 20, 8, 206, YP + 20, 14, {
  tone: "mid",
  name: "feed.base",
  steps: 3,
  bevel: 0.8,
  extra: Ln(k.planOutline(k.insetPlan({ x: 140, y: YP - 20, w: 66, d: 40, r: 1 }, 3.5), 14, P, 3), { tone: "faint" }) + Dots(k.corners({ x: 140, y: YP - 20, w: 66, d: 40 }, 2).map(([x, y]) => at([x, y, 14])), { size: 0.5, tone: "hi" }),
});
for (const x of [150, 163]) bx(x, YP - 11, 14, x + 9, YP + 11, ZP - 15 + 0.3, { tone: "mid", name: "feed.motor-foot", steps: 2, bevel: 0.4, extra: Dots(k.corners({ x, y: YP - 11, w: 9, d: 22 }, 2).map(([a, b]) => at([a, b, ZP - 14.7])), { size: 0.45, tone: "hi" }) });
{
  const Fm = FX(147, ZP, YP);
  turned(Fm, [[0, 15], [26, 15]], { tone: "mid", name: "feed.motor", extra: Faded(G.ribsOf(Fm, 0, 26, 15, 40, P, { fade: [0.1, 0.55] }), { tone: "lo" }), inner: G.arcOf(Fm, 20, 15, P) });
  turned(FX(142, ZP, YP), [[0, 12.5], [5, 12.5]], { tone: "mid", name: "feed.motor-cowl", extra: Ln(slotsOn(FX(142, ZP, YP), 0.8, 4.2, 12.5, 14, 10, 0.2, 0.3), { tone: "lo" }) });
  bx(154, YP - 6, ZP + 14.7, 166, YP + 6, ZP + 22.5, { tone: "mid", name: "feed.motor-terminal", steps: 2, bevel: 0.5, extra: Dots(k.corners({ x: 154, y: YP - 6, w: 12, d: 12 }, 2).map(([x, y]) => at([x, y, ZP + 22.5])), { size: 0.45, tone: "hi" }) });
  const Fg = FX(173, ZP, YP);
  disc(Fg, 0, 1.4, 12, { tone: "mid", name: "feed.guard-lip-a" });
  turned(Fg, [[1.4, 10], [8.6, 10]], { tone: "mid", name: "feed.guard", extra: Ln(slotsOn(Fg, 2.4, 4.2, 10, 14, 9, 0.2, 0.2) + slotsOn(Fg, 5.2, 7, 10, 14, 9, 0.2, 0.2), { tone: "lo" }) });
  disc(Fg, 8.6, 10, 12, { tone: "mid", name: "feed.guard-lip-b" });
}
const PUMP = turned(FX(183, ZP, YP), [[0, 11], [20, 11]], { tone: "hi", name: "feed.pump", inner: G.arcOf(FX(183, ZP, YP), 4, 11, P) + G.arcOf(FX(183, ZP, YP), 16, 11, P), extra: Ln(G.arcOf(FX(183, ZP, YP), 10, 11, P), { tone: "faint" }) });
disc(FX(203, ZP, YP), 0, 2, 9.5, { tone: "mid", name: "feed.pump-end", extra: Dots(G.dotsOf(FX(203, ZP, YP), 2, 7.2, 6, P, { all: true }), { size: 0.45, tone: "hi" }) });
bx(188, YP - 11, 14, 198, YP + 11, ZP - 11 + 0.3, { tone: "mid", name: "feed.pump-foot", steps: 2, bevel: 0.4 });
// discharge nozzle on top, line up and back over the gas train, then to the shell flank
{
  const dn = padOn(PUMP, [193, YP, ZP + 11], [0, 0, 1], 5, 6, { name: "feed.discharge-pad", tone: "hi" });
  disc(FZ(193, YP, dn[2]), 0, 3, 9, { tone: "hi", name: "feed.discharge-flange", extra: Dots(G.dotsOf(FZ(193, YP, dn[2]), 3, 7, 6, P, { all: true, phase: 0.2 }), { size: 0.45, tone: "mid" }) });
  const ZF = ZS + 30;
  const yz = Math.sqrt(RC * RC - 30 * 30);
  const sn = padOn(SHELL, [64, yz, ZF], [0, 1, 0], 5, 7, { name: "feed.shell-pad", tone: "mid" });
  disc(FY(64, sn[1], ZF), 0, 3, 9, { tone: "hi", name: "feed.shell-flange", extra: Dots(G.dotsOf(FY(64, sn[1], ZF), 3, 7, 6, P, { all: true, phase: 0.3 }), { size: 0.45, tone: "mid" }) });
  const xa = 130;
  const L = 20;
  disc(FX(xa, ZF, YP), 0, 3, 9, { tone: "hi", name: "feed.check-flange-a" });
  disc(FX(xa + L - 3, ZF, YP), 0, 3, 9, { tone: "hi", name: "feed.check-flange-b" });
  turned(FX(xa + 3, ZF, YP), bulge(L - 6, 6, 3.4, 8), { tone: "hi", name: "feed.check-valve", smooth: true });
  cyl(xa + L / 2, YP, 7.5, ZF + 9.3, 5, { tone: "mid", name: "feed.check-cover", steps: 18, extra: Dots(G.dotsOf(FZ(xa + L / 2, YP, ZF + 14.3), 0, 5.8, 6, P, { all: true }), { size: 0.4, tone: "hi" }) });
  cyl(xa + L / 2, YP, 2.6, ZF + 14.3, 3, { tone: "hi", name: "feed.check-plug", steps: 10 });
  pipe([[193, YP, dn[2] + 3], [193, YP, ZF], [xa + L, YP, ZF]], 5, { name: "feed.pipe-a", rf: 9, flanges: [true, true], dots: ["+", null], maxLength: 30 });
  pipe([[xa, YP, ZF], [64, YP, ZF], [64, sn[1] + 3, ZF]], 5, { name: "feed.pipe-b", rf: 9, flanges: [true, true], dots: [null, null], maxLength: 30 });
}
// pump suction nozzle on the near side
{
  const sn = padOn(PUMP, [199, YP + 11, ZP], [0, 1, 0], 5.5, 4, { name: "feed.suction-pad", tone: "hi" });
  disc(FY(199, sn[1], ZP), 0, 3, 9.5, { tone: "hi", name: "feed.suction-flange", extra: Dots(G.dotsOf(FY(199, sn[1], ZP), 3, 7.4, 6, P, { all: true, phase: 0.3 }), { size: 0.45, tone: "mid" }) });
  disc(FY(199, sn[1] + 3, ZP), 0, 3, 9.5, { tone: "hi", name: "feed.suction-blind", extra: Dots(G.dotsOf(FY(199, sn[1] + 3, ZP), 3, 7.4, 6, P, { all: true, phase: 0.3 }), { size: 0.45, tone: "mid" }) });
}

// =============================================================================================
// ECONOMIZER: casing, open inspection door, finned-tube bank, headers
// =============================================================================================
const EX0 = -176;
const EX1 = -122;
bx(EX0, -28, 8, EX1, 28, 12, { tone: "lo", name: "econ.floor", steps: 2, bevel: 0.4 });
bx(EX0, -28, 12, EX1, -25, 108, { tone: "mid", name: "econ.back-wall", steps: 2, bevel: 0.4 });
bx(EX0, -25, 12, EX0 + 4, 25, 108, { tone: "mid", name: "econ.end-wall", steps: 2, bevel: 0.4 });
bx(EX1 - 4, -25, 12, EX1, 25, 108, {
  tone: "mid",
  name: "econ.duct-wall",
  steps: 2,
  bevel: 0.4,
  extra: Ln(rectX(-21, 21, 20, 100, EX1 + 0.05) + rectX(-23, 23, 16, 104, EX1 + 0.05), { tone: "faint" }) + Dots([-20, 20].flatMap((y) => [24, 96].map((z) => at([EX1 + 0.05, y, z]))), { size: 0.45, tone: "hi" }),
});
bx(EX0 - 2, -30, 108, EX1 + 2, 30, 112, { tone: "mid", name: "econ.roof", steps: 3, bevel: 0.6, extra: Ln(k.planOutline(k.insetPlan({ x: EX0 - 2, y: -30, w: 58, d: 60, r: 0.8 }, 3), 112, P, 3), { tone: "faint" }) });
// front frame of the open inspection window
bx(EX0, 25, 12, EX0 + 5, 31, 108, { tone: "mid", name: "econ.post", steps: 2, bevel: 0.4, extra: Dots([30, 56, 82].map((z) => at([EX0 + 2.5, 31.05, z])), { size: 0.45, tone: "hi" }) });
bx(EX1 - 5, 25, 12, EX1, 31, 108, { tone: "mid", name: "econ.post", steps: 2, bevel: 0.4, extra: Dots([30, 56, 82].map((z) => at([EX1 - 2.5, 31.05, z])), { size: 0.45, tone: "hi" }) });
bx(EX0 + 5, 25, 12, EX1 - 5, 31, 20, { tone: "mid", name: "econ.sill", steps: 2, bevel: 0.4, extra: Dots([-160, -148, -136].map((x) => at([x, 31.05, 16])), { size: 0.45, tone: "hi" }) });
bx(EX0 + 5, 25, 100, EX1 - 5, 31, 108, { tone: "mid", name: "econ.head", steps: 2, bevel: 0.4, extra: Dots([-160, -148, -136].map((x) => at([x, 31.05, 104])), { size: 0.45, tone: "hi" }) });
// headers and finned tubes (tubes lie along x, fins as stacked discs)
const HX = [-166, -132];
for (const yh of [12, -6]) for (const x of HX) bx(x - 4, yh - 4, 12, x + 4, yh + 4, 108, { tone: "mid", name: "econ.header", steps: 2, bevel: 0.3, extra: Dots([24, 44, 64, 84, 100].map((z) => at([x, yh + 4.05, z])), { size: 0.4, tone: "hi" }) + Ln(rectY(x - 2.4, x + 2.4, 18, 102, yh + 4.05), { tone: "faint" }) });
function finTube(y, z) {
  const F = FX(HX[0] + 4, z, y);
  const prof = [[0, 3.4], [2, 3.4]];
  for (let i = 0; i < 7; i++) {
    const s = 3.4 + i * 3.2;
    prof.push([s, 3.4], [s, 7], [s + 1.2, 7], [s + 1.2, 3.4]);
  }
  prof.push([HX[1] - HX[0] - 8, 3.4]);
  turned(F, prof, { tone: "hi", name: "econ.tube", smooth: false });
}
for (const z of [28, 44, 60, 76, 92]) finTube(12, z);
for (const z of [36, 52, 68, 84]) finTube(-6, z);
// open inspection door, swung back about the left post
{
  const H0 = [EX0 + 0.3, 30.6];
  const th = 95 * DEG;
  const rot = (dx, dy) => [H0[0] + dx * Math.cos(th) - dy * Math.sin(th), H0[1] + dx * Math.sin(th) + dy * Math.cos(th)];
  const ring = [rot(0, 0), rot(54, 0), rot(54, 3), rot(0, 3)];
  const p3 = (dx, z) => [...rot(dx, -0.05), z];
  const lines = Ln(k.pathOf([[4, 20], [50, 20], [50, 100], [4, 100]].map(([dx, z]) => at(p3(dx, z))), true) + k.pathOf([[8, 26], [46, 26], [46, 94], [8, 94]].map(([dx, z]) => at(p3(dx, z))), true), { tone: "faint" });
  const bolts = Dots([[6, 22], [27, 22], [48, 22], [6, 98], [27, 98], [48, 98], [6, 60], [48, 60]].map(([dx, z]) => at(p3(dx, z))), { size: 0.5, tone: "hi" });
  planPart(ring, 14, 106, { tone: "mid", name: "econ.door", extra: lines + bolts });
  for (const z of [26, 60, 90]) bx(EX0 + 0.4, 31, z, EX0 + 4.6, 32.4, z + 9, { tone: "hi", name: "econ.door-leaf", steps: 2, bevel: 0.2, extra: Dots([at([EX0 + 2.5, 32.45, z + 4.5])], { size: 0.45, tone: "mid" }) });
}

// =============================================================================================
// FLUE: rear smoke box duct into the economizer, stack with O2 probe flange, rain cap
// =============================================================================================
disc(FX(-106, ZS), 0, 3, 21, { tone: "mid", name: "flue.flange-a", extra: Dots(G.dotsOf(FX(-106, ZS), 0, 18, 12, P, {}), { size: 0.45, tone: "hi" }) });
turned(FX(-119, ZS), [[0, 16], [13, 16]], { tone: "mid", name: "flue.duct", inner: G.arcOf(FX(-119, ZS), 4, 16, P) + G.arcOf(FX(-119, ZS), 9, 16, P) });
disc(FX(-122, ZS), 0, 3, 20, { tone: "hi", name: "flue.flange-c", extra: Dots(G.dotsOf(FX(-122, ZS), 3, 17.4, 12, P, { all: true, phase: 0.1 }), { size: 0.5, tone: "mid" }) });
const XS = -152;
disc(FZ(XS, 0, 112), 0, 3, 19, { tone: "hi", name: "flue.stack-flange", extra: Dots(G.dotsOf(FZ(XS, 0, 112), 3, 16.4, 12, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "mid" }) });
for (const [gx0, gy0, gx1, gy1] of [[12.4, -1.5, 18, 1.5], [-18, -1.5, -12.4, 1.5], [-1.5, 12.4, 1.5, 18], [-1.5, -18, 1.5, -12.4]]) bx(XS + gx0, gy0, 115, XS + gx1, gy1, 125, { tone: "mid", name: "flue.gusset", steps: 2, bevel: 0.2 });
const STACK = turned(FZ(XS, 0, 115), [[0, 13], [56, 13]], { tone: "hi", name: "flue.stack", inner: G.arcOf(FZ(XS, 0, 115), 18, 13, P) + G.arcOf(FZ(XS, 0, 115), 40, 13, P) });
disc(FZ(XS, 0, 115 + 56), 0, 3, 17, { tone: "hi", name: "flue.stack-top", extra: Dots(G.dotsOf(FZ(XS, 0, 171), 3, 14.4, 12, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "mid" }) });
for (const a of [0, 120, 240]) cyl(XS + 9 * Math.cos(a * DEG), 9 * Math.sin(a * DEG), 1, 174, 6, { tone: "mid", name: "flue.hat-post", steps: 8 });
turned(FZ(XS, 0, 180), [[0, 18], [1.4, 18], [8, 1]], { tone: "mid", name: "flue.hat", smooth: false, inner: G.arcOf(FZ(XS, 0, 180), 1.4, 18, P) });
// sample port on the stack above the probe
{
  const e = padOn(STACK, [XS, 13, 160], [0, 1, 0], 3.4, 3, { name: "flue.sample-pad", tone: "mid" });
  disc(FY(XS, e[1], 160), 0, 2.4, 5.4, { tone: "hi", name: "flue.sample-cap", extra: Ln(G.circleOf(FY(XS, e[1], 160), 2.4, 2.6, P, 12), { tone: "faint" }) });
}

// =============================================================================================
// THE LIT PART: flue-gas O2 analyser probe after the economizer
// =============================================================================================
{
  const zp = 142;
  const e = padOn(STACK, [XS, 13, zp], [0, 1, 0], 8, 3.5, { name: "sensor.pad", tone: "mid" });
  const y0 = e[1];
  const Ff = FY(XS, y0, zp);
  disc(Ff, 0, 3, 12, { tone: "hi", name: "sensor.flange", extra: Dots(G.dotsOf(Ff, 3, 9.4, 4, P, { all: true, phase: Math.PI / 4 }), { size: 0.6, tone: "mid" }) + Ln(G.circleOf(Ff, 3, 7, P, 24), { tone: "faint" }) });
  const Fh = FY(XS, y0 + 3, zp);
  prismPart(Fh, hexOf(8.4), 0, 6, { tone: "hi", name: "sensor.hex", extra: Ln(G.circleOf(Fh, 6, 4, P, 6), { tone: "faint" }) });
  const Ft = FY(XS, y0 + 9, zp);
  turned(Ft, [[0, 3], [22.4, 3]], { tone: "hi", name: "sensor.tube", bias: 0.3, inner: G.arcOf(Ft, 11, 3, P) });
  const Fp = FY(XS, y0 + 9 + 22, zp);
  turned(Fp, [[0, 9], [15, 9], [15, 9.8], [19, 9.8]], {
    tone: "hi",
    lit: true,
    name: "sensor.probe",
    bias: 0.3,
    smooth: false,
    extra: Ln(G.circleOf(Fp, 19, 6.6, P, 28), { tone: "faint" }) + Dots(G.dotsOf(Fp, 19, 8.2, 3, P, { all: true, phase: 0.5 }), { size: 0.7, tone: "mid" }) + Dots([at(G.pointOf(Fp, 19, 0, 0))], { size: 0.6, tone: "hi" }),
  });
  const gy = y0 + 9 + 22 + 7;
  const Fg = FX(XS + 8.7, zp, gy);
  disc(Fg, 0, 2.4, 3.8, { tone: "hi", name: "sensor.gland-nut", bias: 0.3 });
  disc(Fg, 2.4, 7, 2.6, { tone: "mid", name: "sensor.gland", bias: 0.3, extra: Ln(G.circleOf(Fg, 7, 1.2, P, 10), { tone: "faint" }) });
  const route = G.fillet([[XS + 15.7, gy, zp], [-128, gy, zp], [-128, 21, zp], [-128, 21, 130]], 6, 14, { P, tube: 1.0 });
  tubeItems("sensor.cable", route, 1.0, { tone: "mid", maxLength: 16, spacing: 1, owner: "sensor.cable", limp: true, rims: [2.6, 2.2] });
}
bx(-133, 15, 112, -123, 27, 124, { tone: "mid", name: "jbox.body", steps: 3, bevel: 0.6, extra: Ln(k.sideSeam({ x: -133, y: 15, w: 10, d: 12, r: 0.8 }, 118, P, 3), { tone: "faint" }) });
bx(-132, 16, 124, -124, 26, 126, { tone: "mid", name: "jbox.lid", steps: 2, bevel: 0.4, extra: Dots(k.corners({ x: -132, y: 16, w: 8, d: 10 }, 1.4).map(([x, y]) => at([x, y, 126])), { size: 0.45, tone: "hi" }) });
cyl(-128, 21, 2.4, 126, 4, { tone: "hi", name: "jbox.gland", steps: 12 });

// =============================================================================================
// BURNER CONTROL PANEL on the skid beside the burner
// =============================================================================================
{
  bx(164, 44, 8, 202, 66, 13, { tone: "mid", name: "panel.base", steps: 3, bevel: 0.6, extra: Dots(k.corners({ x: 164, y: 44, w: 38, d: 22 }, 2.4).map(([x, y]) => at([x, y, 13])), { size: 0.5, tone: "hi" }) });
  const yf = 63.05;
  const lamps = [175.5, 183, 190.5].map((x) => at([x, yf, 41]));
  const knobs = [176, 190].map((x) => at([x, yf, 31]));
  const hinges = [20, 40, 60].map((z) => hline([170.8, yf, z], [170.8, yf, z + 4])).join("");
  bx(167, 47, 13, 199, 63, 72, {
    tone: "mid",
    name: "panel.cabinet",
    steps: 3,
    bevel: 0.8,
    inner: Ln(k.sideSeam({ x: 167, y: 47, w: 32, d: 16, r: 0.8 }, 40, P, 3), { tone: "faint" }),
    extra: Ln(rectY(170, 196, 17, 68, yf) + rectY(174, 192, 46, 62, yf) + hinges + rectY(176, 190, 49, 59, yf), { tone: "faint" }) + Dots(lamps, { size: 0.9, tone: "mid" }) + Dots(knobs, { size: 1.1, tone: "hi" }) + Ln(hline([175, yf, 24], [191, yf, 24]) + hline([175, yf, 21.4], [187, yf, 21.4]), { tone: "lo", free: true }),
  });
  bx(194, 63, 38, 196, 65, 58, { tone: "hi", name: "panel.handle", steps: 2, bevel: 0.3 });
  bx(165, 45, 72, 201, 65, 76, { tone: "mid", name: "panel.hood", steps: 3, bevel: 0.6 });
  cyl(183, 55, 3.4, 76, 4, { tone: "mid", name: "panel.beacon-base", steps: 14 });
  cyl(183, 55, 3, 80, 4, { tone: "hi", name: "panel.beacon-lens", steps: 14, extra: Ln(k.sideArc(183, 55, 3, 82, P, 10), { tone: "faint" }) });
  cyl(183, 55, 3, 84, 4, { tone: "mid", name: "panel.beacon-lens-b", steps: 14 });
  cyl(183, 55, 2.2, 88, 1.6, { tone: "hi", name: "panel.beacon-cap", steps: 12 });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const SECTION_RULES = [
  [/^stand\./, "base"],
  [/^(shell|saddle|door)\./, "structure"],
  [/^trim\./, "process"],
  [/^burner\./, "burner"],
  [/^gas\./, "fuel"],
  [/^econ\./, "economizer"],
  [/^(flue|feed|steam)\./, "utilities"],
  [/^(panel|jbox)\./, "controls"],
  [/^sensor\./, "sensor"],
];
const sectionOf = (name) => (SECTION_RULES.find(([re]) => re.test(name)) ?? [, "UNTAGGED"])[1];
const body = [section("base", back), ...R.items.map((item) => section(sectionOf(item.name), `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "An industrial packaged fire-tube steam boiler on a steel skid. A horizontal insulated shell with banding straps sits on saddles; the front smoke box door carries a hinge, bolts and a sight port, and a gas burner with a combustion-air fan, silencer and motor is mounted on it, fed by a gas train of isolation valve, filter, regulator and two safety shut-off valves with gauges. On top are the main steam stop valve, two safety valves, a water-level column with gauge glass and a pressure gauge. A feedwater pump skid stands beside the boiler. At the rear a flue duct leads to a finned-tube economizer with its inspection door open, and a flue stack rises from it carrying one highlighted part: a flue-gas oxygen analyser probe with its electronics head and cable to a junction box.",
  body,
};

writeFigure({
  name: "steam-boiler",
  title: "Steam boiler",
  svgOpts,
  states,
  plate: {
    fig: "Fig 14",
    title: "Steam boiler",
    hint: "Fire-tube boiler, burner and economizer",
    readout: "Flue gas O2 · 3.4 % · 11 bar steam",
    keys: [
      { mark: "lit", label: "Flue-gas O2 analyser after the economizer: what the twin reads" },
      { mark: "raised", label: "Boiler, burner, gas train, economizer and feed system" },
    ],
    caption:
      "A packaged fire-tube steam boiler with its burner and gas train, steam trim, feedwater pump and a finned-tube economizer in the flue. The twin watches the oxygen analyser in the flue after the economizer and tunes fuel and air before heat leaves up the stack. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
