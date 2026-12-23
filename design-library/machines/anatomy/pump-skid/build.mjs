// pump-skid: end-suction centrifugal pump + TEFC motor on a grouted baseplate, with pipework.
// One lit part: the vibration sensor on the pump drive-end bearing housing.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 480;
const ZA = 62; // shaft centre line height
const ZD = 162; // discharge line height
const RS = 13; // suction pipe radius
const RD = 10.5; // discharge pipe radius
const AZ = 60;
const EL = 28;

const PLINTH = { x: -176, y: -62, w: 420, d: 124, r: 5 };
const GROUT = { x: -162, y: -44, w: 264, d: 88, r: 3 };
const PLATE = { x: -166, y: -48, w: 272, d: 96, r: 3 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH, -8, 0),
    [-150, 0, 100],
    [212, 0, 150],
    [159, 0, 224],
    [-30, 0, 112],
    [244, 60, 0],
  ],
  W,
  H,
  { pad: 84, azimuth: AZ, elevation: EL },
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
const F0 = G.frameOf([0, 0, ZA], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FX = (x, z, y = 0) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part") });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
function cyl(cx, cy, r, z0, h, { tone = "mid", name = "cyl", owner, steps = 24, bevel = 0, extra = "", crease, bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([cx, cy, z0 + h / 2], S(k.cylinder(cx, cy, r, z0, h, P, steps, bevel), { tone, ...(crease ? { crease } : {}) }) + extra, [rec(A.cylinder(cx, cy, r, z0, h, { name: id, owner }))], { bias, name: id });
}
function turned(F, profile, { tone = "mid", name = "turned", owner, extra = "", inner = "", smooth, radius, bias = 0, lit = false, steps } = {}) {
  const id = R.nameFor(name);
  const paths = G.solidOf(profile, F, P, { ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) });
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const shape = rec(A.solid(F, profile, { name: id, owner, ...(radius ? { radius } : {}) }));
  put(G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone, lit, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [shape], { bias, name: id });
  return shape;
}
function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0, bevel = 0 } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, bevel ? { bevel } : {}), { tone }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
}
function ball(c, r, { tone = "mid", name = "ball", owner } = {}) {
  const id = R.nameFor(name);
  put(c, S(G.sphereOf(c, r, P, { steps: G.stepsFor(r, 24) }), { tone }), [rec(A.ball(c, r, { name: id, owner }))], { name: id });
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
  put(G.add3(point, G.mul3(axis, h / 2)), S(G.saddleOf(F, a, start, h, P), { tone }) + face, [rec(A.disc(F, low - 0.05, h, a, { name: id, owner, seated: true, cut: hosts }))], { bias, name: id });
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

function gateValve(name, xc, zc, r, Lh) {
  const rn = r * 1.12;
  const cr = r * 1.6;
  const xb = Lh - 3;
  const Fv = FX(xc, zc);
  const bulge = (x) => rn + (cr - rn) * Math.sqrt(Math.max(0, 1 - (x / xb) ** 2));
  const slope = (x) => {
    if (Math.abs(x) >= xb - 1e-9) return 0;
    const t = Math.max(-0.995, Math.min(0.995, x / xb));
    return (-(cr - rn) * t) / (xb * Math.sqrt(1 - t * t));
  };
  const prof = [[-Lh, rn], [-xb, rn]];
  for (let i = 1; i < 16; i++) {
    const x = -xb + (2 * xb * i) / 16;
    prof.push([x, bulge(x), 1]);
  }
  prof.push([xb, rn], [Lh, rn]);
  const bodyShape = turned(Fv, prof, { tone: "mid", name: `${name}.body`, owner: name, smooth: { slope: (s) => slope(s), rows: 4 } });
  const zt = zc + cr;
  const top = padOn(bodyShape, [xc, 0, zt - 1.2], [0, 0, 1], r * 0.62, r * 0.55 + 1.2, { name: `${name}.bonnet-pad`, owner: name, tone: "mid" });
  const FT = zt + r * 0.55;
  const fb = FZ(xc, 0, FT);
  disc(fb, 0, r * 0.25, r * 0.92, { tone: "mid", name: `${name}.bonnet-flange`, owner: name, extra: Dots(G.dotsOf(fb, r * 0.25, r * 0.74, 8, P, { all: true }), { size: 0.42, tone: "hi" }) });
  const z1 = FT + r * 0.25;
  disc(FZ(xc, 0, z1), 0, r * 0.55, r * 0.5, { tone: "mid", name: `${name}.neck`, owner: name });
  const zp = z1 + r * 1.5;
  for (const sy of [-1, 1]) cyl(xc, sy * r * 0.72, r * 0.17, z1, zp - z1, { tone: "mid", name: `${name}.yoke-post`, owner: name, steps: 14 });
  const zs = z1 + r * 0.55;
  cyl(xc, 0, r * 0.12, zs, zp - zs, { tone: "hi", name: `${name}.stem`, owner: name, steps: 12 });
  box({ x: xc - r * 0.4, y: -r * 0.95, w: r * 0.8, d: r * 1.9, r: 0.8 }, zp, zp + r * 0.22, { tone: "mid", name: `${name}.yoke`, owner: name, steps: 2, bevel: 0.3, extra: Dots([at([xc, -r * 0.72, zp + r * 0.22]), at([xc, r * 0.72, zp + r * 0.22])], { size: 0.4, tone: "hi" }) });
  const zh = zp + r * 0.22;
  cyl(xc, 0, r * 0.12, zh, r * 0.5, { tone: "hi", name: `${name}.stem-top`, owner: name, steps: 12 });
  const zw = zh + r * 0.5;
  cyl(xc, 0, r * 0.3, zw, r * 0.3, { tone: "mid", name: `${name}.hub`, owner: name, steps: 18, extra: Ln(k.ring(xc, 0, r * 0.2, zw + r * 0.3, P, 16), { tone: "lo" }) });
  handwheel(`${name}.wheel`, xc, 0, zw + r * 0.15, r * 0.95, r * 0.1, name, r * 0.3);
  cyl(xc, 0, r * 0.14, zw + r * 0.3, r * 0.2, { tone: "hi", name: `${name}.nut`, owner: name, steps: 10 });
  return top;
}

function checkValve(name, xc, zc, r, Lh) {
  const rn = r * 1.12;
  const cr = r * 1.5;
  const xb = Lh - 3;
  const Fv = FX(xc, zc);
  const bulge = (x) => rn + (cr - rn) * Math.sqrt(Math.max(0, 1 - (x / xb) ** 2));
  const slope = (x) => {
    if (Math.abs(x) >= xb - 1e-9) return 0;
    const t = Math.max(-0.995, Math.min(0.995, x / xb));
    return (-(cr - rn) * t) / (xb * Math.sqrt(1 - t * t));
  };
  const prof = [[-Lh, rn], [-xb, rn]];
  for (let i = 1; i < 14; i++) {
    const x = -xb + (2 * xb * i) / 14;
    prof.push([x, bulge(x), 1]);
  }
  prof.push([xb, rn], [Lh, rn]);
  const bodyShape = turned(Fv, prof, { tone: "mid", name: `${name}.body`, owner: name, smooth: { slope: (s) => slope(s), rows: 4 } });
  const zt = zc + cr;
  padOn(bodyShape, [xc, 0, zt - 1.0], [0, 0, 1], r * 0.82, 1.0 + r * 0.25, { name: `${name}.cap-pad`, owner: name, tone: "mid" });
  const z0 = zt + r * 0.25;
  const fc = FZ(xc, 0, z0);
  disc(fc, 0, r * 0.34, r * 1.0, { tone: "mid", name: `${name}.cover`, owner: name, extra: Dots(G.dotsOf(fc, r * 0.34, r * 0.82, 8, P, { all: true }), { size: 0.45, tone: "hi" }) + Ln(G.circleOf(fc, r * 0.34, r * 0.4, P, 20), { tone: "faint" }) });
  cyl(xc, 0, r * 0.3, z0 + r * 0.34, r * 0.28, { tone: "hi", name: `${name}.plug`, owner: name, steps: 14 });
  // cast side lug (hinge pin boss) on the near side
  const side = G.frameOf([xc - Lh * 0.45, 0, zc], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const pinHost = bodyShape;
  padOn(pinHost, [xc - Lh * 0.45, cr * 0.55, zc], [0, 1, 0.0], r * 0.42, cr * 0.5, { name: `${name}.hinge-boss`, owner: name, tone: "mid", ring: true });
  void side;
}

const flangeX = (x0, t, zc, rf, opts) => flangeDisc(FX(x0, zc), 0, t, rf, opts);

// =============================================================================================
// FOUNDATION AND SKID
// =============================================================================================
const back = [`<path class="iso-halo" d="${k.haloOf(PLINTH, -8, 8, P)}"/>`];
box(PLINTH, -8, 0, { tone: "lo", name: "stand.plinth", bevel: 1.2, steps: 4, extra: Ln(k.planOutline(k.insetPlan(PLINTH, 5), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }), bias: -50 });
box(GROUT, 0, 5, { tone: "lo", name: "stand.grout", bevel: 0.5, steps: 3 });
box(PLATE, 5, 15, {
  tone: "mid",
  name: "stand.baseplate",
  bevel: 1.2,
  steps: 4,
  extra: Ln(k.planOutline(k.insetPlan(PLATE, 6), 15, P), { tone: "faint" }) + Ln([[-150, 24], [-150, -24], [98, 22], [98, -22]].map(([x, y]) => k.ring(x, y, 4, 15, P, 18) + k.ring(x, y, 2, 15, P, 14)).join(""), { tone: "lo" }),
  inner: Ln(k.sideSeam(PLATE, 10, P, 4), { tone: "faint" }),
});
// drip rim
for (const rim of [
  { x: PLATE.x, y: 45.2, w: PLATE.w, d: 2.8, r: 0.8 },
  { x: PLATE.x, y: -48, w: PLATE.w, d: 2.8, r: 0.8 },
  { x: PLATE.x, y: -45.2, w: 2.8, d: 90.4, r: 0.4 },
  { x: PLATE.x + PLATE.w - 2.8, y: -45.2, w: 2.8, d: 90.4, r: 0.4 },
])
  box(rim, 15, 18, { tone: "mid", name: "stand.rim", steps: 2, bevel: 0.3 });
// leveling screws under ears on the near edge
for (const x of [-130, -20, 60]) {
  box({ x: x - 9, y: 48, w: 18, d: 7, r: 1.2 }, 7, 11, { tone: "mid", name: "stand.ear", steps: 2, bevel: 0.4, extra: Dots([at([x, 53, 11])], { size: 0.45, tone: "hi" }) });
  cyl(x, 52.2, 1.8, 0, 1.5, { tone: "lo", name: "stand.jack-a", steps: 12 });
  cyl(x, 52.2, 3.3, 1.5, 2.8, { tone: "mid", name: "stand.jack-nut", steps: 16, extra: Ln(k.sideArc(x, 52.2, 3.3, 2.9, P, 12), { tone: "faint" }) });
  cyl(x, 52.2, 1.8, 4.3, 2.7, { tone: "lo", name: "stand.jack-b", steps: 12 });
}
// anchor bolts
for (const [x, y] of byDepth([[-152, -38], [-152, 38], [-24, -40], [-24, 40], [92, -38], [92, 38]])) {
  cyl(x, y, 4.9, 15, 0.8, { tone: "lo", name: "stand.washer", steps: 18 });
  cyl(x, y, 3.4, 15.8, 3.2, { tone: "mid", name: "stand.anchor-nut", steps: 18, extra: Ln(k.sideArc(x, y, 3.4, 17.4, P, 12), { tone: "faint" }) + Ln(k.ring(x, y, 1.4, 19, P, 12), { tone: "lo" }) });
  cyl(x, y, 1.7, 19, 3.2, { tone: "hi", name: "stand.anchor-stud", steps: 12 });
}
// grout holes and lifting lugs
for (const x of [-160, 100]) {
  const lug = { x: x - 1.5, y: -8, w: 3, d: 16, r: 1 };
  box(lug, 15, 30, { tone: "mid", name: "stand.lifting-lug", steps: 3, bevel: 0.4, extra: Ln(k.sideRing([x + 1.5, 0, 24], 3.4, "x", P, 16), { tone: "faint" }) });
}
// drain spout on the near edge
{
  const F = G.frameOf([88, 48, 10], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  disc(F, 0, 6, 2.6, { tone: "mid", name: "stand.drain", extra: Ln(G.circleOf(F, 6, 1.4, P, 14), { tone: "faint" }) });
  disc(F, 6, 8.2, 3.3, { tone: "hi", name: "stand.drain-plug", extra: Ln(G.circleOf(F, 8.2, 1.5, P, 14), { tone: "lo" }) });
}

// =============================================================================================
// MOTOR (TEFC)
// =============================================================================================
const MOTOR_R = 32;
// foot pads and cradles
function cradle(cx, w, rBody, name, { padW = 28, ear = 20, earD = 18 } = {}) {
  const zTop = ZA - rBody;
  const earTop = ZA - Math.sqrt(rBody * rBody - ear * ear);
  const yp = ear + earD + 3;
  box({ x: cx - padW / 2, y: -yp, w: padW, d: yp * 2, r: 2 }, 15, 18, { tone: "lo", name: `stand.pad-${name}`, steps: 3, bevel: 0.5, extra: Ln(k.planOutline(k.insetPlan({ x: cx - padW / 2, y: -yp, w: padW, d: yp * 2, r: 2 }, 1.6), 18, P, 3), { tone: "faint" }) });
  box({ x: cx - w / 2, y: -ear, w, d: ear * 2, r: 1 }, 18, zTop, { tone: "mid", name: `stand.${name}-core`, steps: 2, bevel: 0.3 });
  for (const sy of [-1, 1]) {
    const y0 = sy > 0 ? ear : -ear - earD;
    const fl = { x: cx - w / 2 - 1, y: sy > 0 ? y0 - 0.5 : y0 - 1.5, w: w + 2, d: earD + 2, r: 1.2 };
    const shim = k.insetPlan(fl, 0.8);
    box(shim, 18, 19.4, { tone: "lo", name: `stand.${name}-shim`, steps: 2, bevel: 0.2, inner: Ln(k.sideSeam(shim, 18.7, P, 2), { tone: "faint" }) });
    const bolts = [cx - w / 2 + 3.5, cx + w / 2 - 3.5].map((bx) => [bx, sy > 0 ? y0 + earD - 2.5 : y0 + 2.5]);
    box(fl, 19.4, 23.4, { tone: "mid", name: `stand.${name}-flange`, steps: 2, bevel: 0.7, inner: Ln(k.sideSeam(fl, 21.4, P, 2), { tone: "faint" }) });
    const web = { x: cx - w / 2 + 1.5, y: sy > 0 ? y0 : y0 + 8, w: w - 3, d: earD - 8, r: 1 };
    box(web, 23.4, earTop, { tone: "mid", name: `stand.${name}-web`, steps: 2, bevel: 0.8 });
    for (const [bx, by] of bolts) {
      cyl(bx, by, 3.6, 23.4, 0.8, { tone: "lo", name: `stand.${name}-washer`, steps: 14 });
      cyl(bx, by, 2.7, 24.2, 2.6, { tone: "hi", name: `stand.${name}-nut`, steps: 12, extra: Ln(k.ring(bx, by, 1.1, 26.8, P, 10), { tone: "lo" }) });
      cyl(bx, by, 1.3, 26.8, 2.6, { tone: "mid", name: `stand.${name}-stud`, steps: 10 });
    }
    const lx = cx + w / 2 + 1.5;
    const ly = sy > 0 ? y0 + earD - 8 : y0 + 2;
    box({ x: lx, y: ly, w: 3.2, d: 6, r: 0.6 }, 18, 27, { tone: "mid", name: `stand.${name}-jack-lug`, steps: 2, bevel: 0.4 });
    cyl(lx + 1.6, ly + 3, 2.4, 27, 2.2, { tone: "mid", name: `stand.${name}-jack-nut`, steps: 10 });
    cyl(lx + 1.6, ly + 3, 1.4, 29.2, 3.8, { tone: "hi", name: `stand.${name}-jack-bolt`, steps: 10 });
  }
}
cradle(-111, 22, MOTOR_R, "motor-a", { padW: 34 });
cradle(-67, 22, MOTOR_R, "motor-b", { padW: 34 });

// frame with cooling fins
turned(F0, [[-128, MOTOR_R], [-52, MOTOR_R]], {
  tone: "mid",
  name: "motor.frame",
  extra: Faded(G.ribsOf(F0, -128, -52, MOTOR_R, 48, P, { fade: [0.1, 0.55] }), { tone: "lo" }),
});
// fan cowl with domed end and vent slots
{
  const R1 = 24;
  const R2 = MOTOR_R + 1;
  const sw = 7;
  const dome = [];
  for (let i = 0; i <= 12; i++) {
    const th = (i / 12) * (Math.PI / 2);
    dome.push([-143 - sw * Math.cos(th), R1 + (R2 - R1) * Math.sin(th), i && i < 12 ? 1 : 0]);
  }
  const slope = (s) => {
    const c = Math.max(1e-3, Math.min(1, (-143 - s) / sw));
    const si = Math.sqrt(Math.max(1e-4, 1 - c * c));
    return Math.max(-30, ((R2 - R1) * c) / (sw * si)) * -1;
  };
  void slope;
  const profile = [...dome, [-128, R2]];
  turned(F0, profile, {
    tone: "mid",
    name: "motor.cowl",
    smooth: true,
    extra: Ln(slotsOn(F0, -141, -131, R2, 20, 9, 0.1, 0.25), { tone: "lo" }) + Ln(G.arcOf(F0, -135.5, R2, P), { tone: "faint" }),
  });
}
// drive-end shield
turned(F0, [[-52, 33.5], [-47, 33.5]], {
  tone: "mid",
  name: "motor.shield",
  extra: Dots(G.dotsOf(F0, -47, 30.4, 8, P, { all: true }), { size: 0.5, tone: "hi" }),
  inner: G.arcOf(F0, -50, 33.5, P),
});
// terminal box, cable gland, conduit
{
  const TB = { x: -102, y: -12, w: 24, d: 24, r: 2 };
  box(TB, 94, 112, {
    tone: "mid",
    name: "motor.terminal-box",
    bevel: 0.7,
    steps: 3,
    inner: Ln(k.sideSeam(TB, 103, P, 3), { tone: "faint" }),
  });
  const lid = k.insetPlan(TB, 1.4);
  box(lid, 112, 115, {
    tone: "mid",
    name: "motor.terminal-lid",
    steps: 3,
    bevel: 0.6,
    extra: Dots(k.corners(lid, 3.4).map(([x, y]) => at([x, y, 115])), { size: 0.55, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(lid, 2.2), 115, P, 3), { tone: "faint" }),
  });
  const Fg = G.frameOf([-90, 12, 103], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  disc(Fg, 0, 1.4, 4.6, { tone: "hi", name: "motor.gland-nut" });
  disc(Fg, 1.4, 7, 3.0, { tone: "mid", name: "motor.gland" });
  disc(Fg, 7, 10, 3.7, { tone: "hi", name: "motor.gland-cap", extra: Ln(G.circleOf(Fg, 10, 1.9, P, 14), { tone: "faint" }) });
  tubeItems("motor.conduit", G.fillet([[-90, 22, 103], [-90, 40, 103], [-90, 40, 27]], 8, 12, { P, tube: 2.0 }), 2.0, { tone: "hi", maxLength: 16, spacing: 1, owner: "motor.conduit" });
  box({ x: -94, y: 33, w: 8, d: 10, r: 1.2 }, 15, 27, {
    tone: "mid",
    name: "stand.junction",
    bevel: 0.6,
    steps: 2,
    extra: Dots(k.corners({ x: -94, y: 33, w: 8, d: 10 }, 2).map(([x, y]) => at([x, y, 27])), { size: 0.45, tone: "hi" }),
  });
}
// lifting eye
{
  cyl(-118, 0, 4.2, 94, 3, { tone: "hi", name: "motor.eye-boss", steps: 16 });
  const eye = Array.from({ length: 24 }, (_, i) => [-118 + 6 * Math.sin((i / 24) * Math.PI * 2), 0, 104.7 - 6 * Math.cos((i / 24) * Math.PI * 2)]);
  tubeItems("motor.eye", eye, 1.7, { closed: true, tone: "hi", maxLength: 400, spacing: 1.2, owner: "motor.eye", touch: ["motor.eye-boss"] });
}
// nameplate
{
  const rules = [60.8, 63, 65.2].map((z, i) => k.segment([-75.4, 32.9, z], [-75.4 + [14, 11, 13][i], 32.9, z], P)).join("");
  box({ x: -78, y: 32, w: 20, d: 0.9, r: 0.4 }, 56, 68, { tone: "hi", name: "motor.nameplate", steps: 2, bevel: 0.3, extra: Ln(rules, { tone: "lo", free: true }) + Dots([at([-76.6, 32.9, 57.4]), at([-59.4, 32.9, 66.6])], { size: 0.4, tone: "mid" }) });
}

// =============================================================================================
// COUPLING GUARD
// =============================================================================================
{
  const GR = 24.5;
  for (const gx of [-36, -22]) {
    const earTop = ZA - Math.sqrt(GR * GR - 10 * 10);
    box({ x: gx - 4, y: -10, w: 8, d: 20, r: 0.8 }, 15, ZA - GR, { tone: "mid", name: "guard.bracket-core", steps: 2, bevel: 0.3 });
    for (const sy of [-1, 1]) box({ x: gx - 4, y: sy > 0 ? 10 : -24, w: 8, d: 14, r: 0.8 }, 15, earTop, { tone: "mid", name: "guard.bracket-ear", steps: 2, bevel: 0.3 });
  }
  const Fa = F0;
  disc(Fa, -47, -45.5, 27, { tone: "mid", name: "guard.lip-a", extra: Dots(G.dotsOf(Fa, -45.5, 26, 10, P, { all: true, phase: 0.2 }), { size: 0.35, tone: "lo" }) });
  let slots = "";
  for (const [a, b] of [[-42, -36], [-34, -28], [-26, -20], [-18, -14]]) slots += slotsOn(F0, a, b, GR, 28, 8, 0.05, 0.2);
  turned(F0, [[-45.5, GR], [-12.5, GR]], { tone: "mid", name: "guard.body", extra: Ln(slots, { tone: "lo" }) });
  disc(Fa, -12.5, -11, 27, { tone: "mid", name: "guard.lip-b" });
}

// =============================================================================================
// PUMP: bearing frame, casing, nozzles
// =============================================================================================
turned(F0, [[-11, 24], [-8, 24]], { tone: "mid", name: "pump.de-cover", extra: Dots(G.dotsOf(F0, -8, 22.2, 8, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "hi" }) });
const HOUSING = turned(F0, [[-8, 20], [-4, 20], [-4, 21.5], [14, 21.5], [14, 20], [26, 20]], {
  tone: "hi",
  name: "pump.bearing-housing",
  extra: Ln(G.arcOf(F0, 4.5, 21.5, P), { tone: "faint" }),
});
cradle(13, 18, 21.5, "pump", { padW: 32, ear: 12, earD: 16 });
turned(F0, [[26, 30], [32, 30]], { tone: "mid", name: "pump.adapter", extra: Ln(G.arcOf(F0, 29, 30, P), { tone: "faint" }) });
// oil sight glass
{
  const end = padOn(HOUSING, [18, 19.4, ZA], [0, 1, 0], 5.6, 3.6, { name: "pump.sight-boss", owner: "pump.sight", tone: "mid", ring: true });
  const Fs = G.frameOf(end, [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  disc(Fs, 0, 0.8, 3.7, { tone: "hi", name: "pump.sight-glass", owner: "pump.sight", extra: Ln(k.segment([end[0] - 2.4, end[1] + 0.9, end[2] - 0.6], [end[0] + 2.4, end[1] + 0.9, end[2] - 0.6], P), { tone: "mid", free: true }) + Ln(G.circleOf(Fs, 0.8, 2.6, P, 18), { tone: "faint" }) });
}
// breather
cyl(23, 0, 2, ZA + 20, 4, { tone: "mid", name: "pump.breather-stem", steps: 12 });
cyl(23, 0, 3.4, ZA + 24, 3.6, { tone: "hi", name: "pump.breather-cap", steps: 16, extra: Ln(k.knurl(23, 0, 3.4, ZA + 24, ZA + 27.6, 14, P), { tone: "lo" }) });
// grease nipple on the adapter ring
cyl(-6, 0, 1.2, ZA + 20, 2.4, { tone: "hi", name: "pump.grease", steps: 8 });

// casing
const CASING_PROFILE = [[32, 35.8], [33.6, 38.6], [58.6, 38.6], [60, 37.4], [60, 34.2]];
const CASING = turned(F0, CASING_PROFILE, {
  tone: "hi",
  name: "pump.casing",
  smooth: false,
  extra: Ln(G.arcOf(F0, 37, 38.6, P), { tone: "faint" }) + Ln(G.arcOf(F0, 55.5, 38.6, P), { tone: "faint" }),
});
// casing bolt heads on the front face
for (let i = 0; i < 12; i++) {
  const a = ((i + 0.5) / 12) * Math.PI * 2;
  const Fh = G.frameAlong(G.pointOf(F0, 60, 35.8, a), [1, 0, 0]);
  disc(Fh, 0, 1.6, 1.6, { tone: "hi", name: "pump.casing-bolt", owner: "pump.casing-bolt", extra: Ln(G.circleOf(Fh, 1.6, 0.7, P, 8), { tone: "lo" }) });
}
// suction cover: analytic curve into the nozzle neck
{
  const r0 = 34.2;
  const rn = 10;
  const x0 = 60;
  const x1 = 76;
  const radius = (s) => (s >= x1 ? rn : rn + (r0 - rn) * (1 - (s - x0) / (x1 - x0)) ** 2);
  const slope = (s) => (s >= x1 ? 0 : (-2 * (r0 - rn) * (1 - (s - x0) / (x1 - x0))) / (x1 - x0));
  const prof = [[x0, r0]];
  for (let i = 1; i <= 18; i++) {
    const s = x0 + ((x1 - x0) * i) / 18;
    prof.push([s, radius(s), 1]);
  }
  prof.push([78.8, rn]);
  turned(F0, prof, { tone: "hi", name: "pump.suction-cover", smooth: { slope, radius, rows: 6 }, radius, inner: G.arcOf(F0, 64, radius(64), P, { slope: slope(64) }) + G.arcOf(F0, 70, radius(70), P, { slope: slope(70) }) });
}
// suction nozzle flange (pump) and reducer
flangeDisc(FX(78.8, ZA), 0, 3.2, 16, { name: "pump.suction-flange", owner: "pump.suction", tone: "hi" });
{
  const Fr = FX(82, ZA);
  turned(Fr, [[0, 16], [3.2, 16], [3.2, 10], [27.2, 13]], { tone: "mid", name: "suction.reducer", owner: "suction.reducer", extra: Dots(G.dotsOf(Fr, 3.2, 13.4, 8, P, { all: true }), { size: 0.45, tone: "hi" }) });
}
// discharge nozzle on top
{
  const top = padOn(CASING, [46, 0, ZA + 38.6], [0, 0, 1], 8.8, 8.2, { name: "pump.discharge-neck", owner: "pump.discharge", tone: "hi" });
  const Fn = FZ(46, 0, top[2]);
  flangeDisc(Fn, 0, 3.2, 14, { name: "pump.discharge-flange", owner: "pump.discharge", tone: "hi" });
  const Fe = FZ(46, 0, top[2] + 3.2);
  turned(Fe, [[0, 14], [3.2, 14], [3.2, 8.8], [13.2, RD]], { tone: "mid", name: "discharge.expander", owner: "discharge.expander", extra: Dots(G.dotsOf(Fe, 3.2, 11.6, 8, P, { all: true }), { size: 0.45, tone: "hi" }) });
}
// casing drain plug (low, near side)
{
  const dir = G.unit3([0, 0.87, -0.5]);
  const point = G.add3([40, 0, ZA], G.mul3(dir, 36.2));
  const end = padOn(CASING, point, dir, 4.2, 4.6, { name: "pump.drain-boss", owner: "pump.drain", tone: "mid" });
  const Fd = G.frameAlong(end, dir);
  disc(Fd, 0, 2.6, 3.0, { tone: "hi", name: "pump.drain-plug", owner: "pump.drain", extra: Ln(G.circleOf(Fd, 2.6, 1.3, P, 12), { tone: "lo" }) });
}

// =============================================================================================
// PIPEWORK
// =============================================================================================
// suction side: pump nozzle -> reducer -> pipe -> gauge tap -> gate valve -> pipe off the skid
const SUC1 = pipe([[109.2, 0, ZA], [144, 0, ZA]], RS, { name: "suction.pipe", flanges: [false, true], dots: [null, null], rf: 20, touch: ["stand.support-s1*", "suction.gauge*"] });
flangeX(144, 3.2, ZA, 20, { dots: 3.2, boltR: 16.8, name: "suction.valve-flange-a", owner: "suction.valve", tone: "hi" });
gateValve("suction.valve", 163.2, ZA, RS, 16);
flangeX(179.2, 3.2, ZA, 20, { name: "suction.valve-flange-b", owner: "suction.valve", tone: "hi" });
pipe([[182.4, 0, ZA], [206, 0, ZA]], RS, { name: "suction.pipe-out", flanges: [true, true], dots: ["+", null], rf: 20, blind: true, touch: ["stand.support-s2*"] });
gauge("suction.gauge", [116, 0, ZA + RS], [0, 0, 1], 8.4, { stubLen: 8, angle: 62 });

// discharge side: nozzle -> expander -> riser -> check valve -> gate valve -> pipe off the skid
pipe([[46, 0, 125.2], [46, 0, ZD], [90, 0, ZD]], RD, { name: "discharge.pipe", flanges: [false, true], dots: [null, null], rf: 16, touch: ["discharge.gauge*"] });
flangeX(90, 3.2, ZD, 16, { dots: 3.2, boltR: 13.2, name: "discharge.check-flange-a", owner: "discharge.check", tone: "hi" });
checkValve("discharge.check", 107.2, ZD, RD, 14);
flangeX(121.2, 3.2, ZD, 16, { name: "discharge.check-flange-b", owner: "discharge.check", tone: "hi" });
pipe([[124.4, 0, ZD], [140, 0, ZD]], RD, { name: "discharge.pipe-mid", flanges: [true, true], dots: ["+", null], rf: 16 });
flangeX(140, 3.2, ZD, 16, { dots: 3.2, boltR: 13.2, name: "discharge.valve-flange-a", owner: "discharge.valve", tone: "hi" });
gateValve("discharge.valve", 159.2, ZD, RD, 16);
flangeX(175.2, 3.2, ZD, 16, { name: "discharge.valve-flange-b", owner: "discharge.valve", tone: "hi" });
pipe([[178.4, 0, ZD], [234, 0, ZD]], RD, { name: "discharge.pipe-out", flanges: [true, true], dots: ["+", null], rf: 16, blind: true, touch: ["stand.support-d*"] });
// discharge gauge on the riser, dial facing the viewer
{
  const gx = 46 - RD;
  const Fb = G.frameAlong([gx, 0, 129.4], [-1, 0, 0]);
  disc(Fb, 0, 2.6, 3.4, { tone: "mid", name: "discharge.gauge.boss", owner: "discharge.gauge" });
  disc(Fb, 2.6, 2.6 + 11.8, 1.9, { tone: "mid", name: "discharge.gauge.stub", owner: "discharge.gauge" });
  const centre = [gx - 14.4 - 7.56, 0, 129.4];
  const rG = 8.4;
  const Fg = G.frameOf(centre, [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const prof = [[-4, rG * 0.74], [-2, rG * 0.9], [3.2, rG * 0.9], [3.2, rG], [5, rG]];
  const step = (270 * DEG) / 27;
  const from = -45 * DEG;
  const minor = G.spokesOf(Fg, 5.05, rG * 0.66, rG * 0.78, 28, P, { from, to: from + step * 28 });
  const major = Array.from({ length: 10 }, (_, i) => G.spokesOf(Fg, 5.05, rG * 0.58, rG * 0.78, 1, P, { phase: from + i * 3 * step })).join("");
  const needle = G.spokesOf(Fg, 5.12, 0, rG * 0.62, 1, P, { phase: 20 * DEG });
  turned(Fg, prof, { tone: "hi", name: "discharge.gauge.case", owner: "discharge.gauge", bias: 0.2, extra: Ln(G.circleOf(Fg, 5.05, rG * 0.84, P, 40), { tone: "faint" }) + Ln(minor, { tone: "lo" }) + Ln(major, { tone: "mid" }) + Ln(needle, { tone: "hi", free: true }) + Dots([at(G.pointOf(Fg, 5.12, 0, 0))], { size: 0.7, tone: "hi" }) });
}

// pipe supports
function support(x, zc, rPipe, name) {
  const zb = zc - rPipe;
  box({ x: x - 10, y: -12, w: 20, d: 24, r: 2 }, 0, 3, { tone: "mid", name: `stand.${name}-base`, steps: 3, bevel: 0.4, extra: Dots(k.corners({ x: x - 10, y: -12, w: 20, d: 24 }, 3.2).map(([cx, cy]) => at([cx, cy, 3])), { size: 0.5, tone: "hi" }) + Ln(k.ring(x, 0, 6.2, 3, P, 20), { tone: "faint" }) });
  cyl(x, 0, 4.4, 3, zb - 6 - 3, { tone: "mid", name: `stand.${name}-column`, steps: 20, extra: Ln(k.sideArc(x, 0, 4.4, 12, P, 12), { tone: "faint" }) });
  box({ x: x - 5.5, y: -rPipe * 0.7, w: 11, d: rPipe * 1.4, r: 1.5 }, zb - 6, zb, { tone: "mid", name: `stand.${name}-cradle`, steps: 3, bevel: 0.5, extra: Dots([at([x - 3, -rPipe * 0.45, zb]), at([x + 3, -rPipe * 0.45, zb]), at([x - 3, rPipe * 0.45, zb]), at([x + 3, rPipe * 0.45, zb])], { size: 0.4, tone: "hi" }) });
}
support(128, ZA, RS, "support-s1");
support(195, ZA, RS, "support-s2");
support(216.5, ZD, RD, "support-d");

// =============================================================================================
// THE LIT PART: vibration sensor (accelerometer puck) on the drive-end bearing housing
// =============================================================================================
{
  const sx = 5;
  const zb = ZA + 21.5;
  cyl(sx, 0, 6, zb, 2.4, { tone: "hi", name: "sensor.stud", steps: 6 });
  const Fp = FZ(sx, 0, zb + 2.4);
  const puckProfile = [[0, 11.4], [9.4, 11.4], [11.4, 9.2], [12.4, 9.2]];
  turned(Fp, puckProfile, {
    tone: "hi",
    lit: true,
    name: "sensor.puck",
    bias: 0.3,
    extra: Ln(G.arcOf(Fp, 3, 11.4, P), { tone: "faint" }) + Ln(k.knurl(sx, 0, 11.4, zb + 2.4 + 3.8, zb + 2.4 + 9.4, 40, P), { tone: "lo" }) + Ln(G.circleOf(Fp, 12.4, 5.4, P, 20), { tone: "faint" }) + Dots(G.dotsOf(Fp, 12.4, 7.6, 4, P, { all: true, phase: 0.8 }), { size: 0.5, tone: "hi" }),
  });
  const top = zb + 2.4 + 12.4;
  cyl(sx, 0, 2.4, top, 4, { tone: "hi", name: "sensor.connector", steps: 12, bias: 0.3 });
  const GR = 24.5;
  const gTop = ZA + GR;
  const zc = top + 9;
  const BX = { x: -43, y: -6, w: 12, d: 12, r: 1 };
  const bTop = gTop + 10;
  const route = G.fillet([[sx, 0, top + 4], [sx, 0, zc], [-37, 0, zc], [-37, 0, bTop]], 6, 14, { P, tube: 1.0 });
  const total = G.pathLength(route);
  const clipX = -20;
  let along = 0;
  for (let t = 0; t < total; t += 0.1) if (G.pointAlong(route, t)[0] <= clipX) { along = t; break; }
  const clipHalf = 0.9;
  tubeItems("sensor.cable", route, 1.0, { tone: "mid", maxLength: 14, spacing: 1, owner: "sensor.cable", limp: true, rims: [2.4, 1.0], gaps: [[along - clipHalf, along + clipHalf]], touch: ["sensor.clip*"] });
  const Fc = G.frameAlong([clipX, 0, zc], [1, 0, 0]);
  disc(Fc, -clipHalf, clipHalf, 2.5, { tone: "hi", name: "sensor.clip-ring", owner: "sensor.clip", extra: Ln(G.circleOf(Fc, clipHalf, 1.5, P, 12), { tone: "faint" }) });
  cyl(clipX, 0, 1.3, gTop, zc - 2.5 - gTop, { tone: "mid", name: "sensor.clip-stud", owner: "sensor.clip", steps: 10 });
  box(BX, gTop, bTop, { tone: "mid", name: "sensor.box", bevel: 0.6, steps: 2, extra: Dots(k.corners(BX, 2.2).map(([x, y]) => at([x, y, bTop])), { size: 0.45, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(BX, 2.4), bTop, P, 2), { tone: "faint" }) });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

// Recolourable sections, by part name. Each depth-sorted item carries its own wrapper.
const SECTION_RULES = [
  [/^sensor\.box/, "controls"],
  [/^sensor\./, "sensor"],
  [/^motor\.(conduit|terminal-|gland)/, "controls"],
  [/^stand\.junction/, "controls"],
  [/^motor\./, "drive"],
  [/^guard\./, "coupling"],
  [/^pump\./, "process"],
  [/^stand\.support-s|^suction\./, "suction"],
  [/^stand\.support-d|^discharge\./, "discharge"],
  [/^stand\./, "base"],
];
const sectionOf = (name) => (SECTION_RULES.find(([re]) => re.test(name)) ?? [, "UNTAGGED"])[1];
const body = [section("base", back), ...R.items.map((item) => section(sectionOf(item.name), `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
// Optional: node build.mjs --states drive=constraint,sensor=proposed (section=state or section=#hex)
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "An end-suction centrifugal pump driven by a totally enclosed motor on a grouted steel baseplate with drip rim, anchor bolts and leveling screws. A slotted coupling guard sits between motor and pump; the suction line runs off to the right through an isolation gate valve and eccentric-style reducer, the discharge line rises from the casing through an expander, check valve and gate valve. A single accelerometer on the drive-end bearing housing is the only highlighted part.",
  body,
};

writeFigure({
  name: "pump-skid",
  title: "Pump skid",
  svgOpts,
  states,
  plate: {
    fig: "Fig 3",
    title: "Pump skid",
    hint: "Centrifugal pump, motor and pipework",
    readout: "DE bearing · 4.1 mm/s RMS · 2960 rpm",
    keys: [
      { mark: "lit", label: "Vibration sensor on the drive-end bearing: what the twin reads" },
      { mark: "raised", label: "Pump, motor, valves and pipework on the skid" },
    ],
    caption:
      "An end-suction pump and TEFC motor on a grouted baseplate. The twin watches the accelerometer on the drive-end bearing housing and flags bearing wear before it shows in the process. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
