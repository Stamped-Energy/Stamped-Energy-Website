// injection-moulding: horizontal hydraulic injection moulding machine, mould open.
// One lit part: the barrel-zone thermocouple on the front heater band.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 500;
const ZC = 124; // machine centre line
const AZ = 60;
const EL = 28;

const BED = { x: -300, y: -60, w: 584, d: 120, r: 5 };

const P = k.fitProjection(
  [
    ...k.boxCorners(BED, 0, 58),
    [-330, 0, 124],
    [354, 0, 34],
    [226, 0, 268],
    [-284, 98, 160],
    [13, -57, 230],
    [-210, 66, 190],
  ],
  W,
  H,
  { pad: 70, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const KS = G.scaleOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);
const poly = (pts, closed = false) => k.pathOf(pts.map(at), closed);
const rectY = (y, x0, x1, z0, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
const rectX = (x, y0, y1, z0, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
const seg = (a, b) => k.segment(a, b, P);

const R = A.recorder(P);
const rec = R.solid;
const F0 = G.frameOf([0, 0, ZC], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // s = x along the centre line
const FX = (x, z, y = 0) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FY = (x, z, y) => G.frameOf([x, y, z], [0, 1, 0], [0, 0, 1], [1, 0, 0]);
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
function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0, bevel = 0, steps } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, { ...(bevel ? { bevel } : {}), ...(steps ? { steps } : {}) }), { tone }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
}
function hdisc(F, s0, s1, r, { tone = "mid", name = "hdisc", owner, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const shape = rec(A.disc(F, s0, s1, r, { name: id, owner }));
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P), { tone, inner }) + extra, [shape], { bias, name: id });
  return shape;
}
function band(F, s0, s1, rIn, rOut, { tone = "mid", name = "band", owner, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const shape = rec(A.ring(F, s0, s1, rIn, rOut, { name: id, owner }));
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.ringBand(s0, s1, rIn, rOut, F, P), { tone, inner }) + extra, [shape], { bias, name: id });
  return shape;
}
function prismPart(F, polygon, s0, s1, { tone = "mid", name = "prism", owner, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const cx = polygon.reduce((s, p) => s + p[0], 0) / polygon.length;
  const cy = polygon.reduce((s, p) => s + p[1], 0) / polygon.length;
  const ref = G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.add3(G.mul3(F.u, cx), G.mul3(F.v, cy)));
  put(ref, S(G.prismOf(F, polygon, s0, s1, P), { tone, inner }) + extra, [rec(A.prism(F, polygon, s0, s1, { name: id, owner }))], { bias, name: id });
}
function xt(x0, x1, y, z, r, { tone = "mid", name = "xt", owner, extra = "", seams = [], bias = 0, lit = false, steps, smooth } = {}) {
  const F = FX(x0, z, y);
  const inner = seams.map((s) => G.arcOf(F, s - x0, r, P)).join("");
  return turned(F, [[0, r], [x1 - x0, r]], { tone, name, owner, extra, inner, bias, lit, steps, smooth });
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
const byDepth = (list) => [...list].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

// =============================================================================================
// BASE: levelled machine bed holding the hydraulic tank and pump motor, rails, access panels
// =============================================================================================
const back = [`<path class="iso-halo" d="${k.haloOf(BED, 0, 8, P)}"/>`, `<path class="iso-halo" d="${k.haloOf({ x: 296, y: -26, w: 66, d: 52, r: 6 }, 0, 4, P)}"/>`];
{
  const panels = [-288, -176, -64, 48, 160];
  let face = "";
  for (const x0 of panels) face += Ln(rectY(60, x0, x0 + 100, 16, 50), { tone: "faint" });
  let louvre = "";
  for (let i = 0; i < 6; i++) louvre += rectY(60, -50, 22, 21 + 4.8 * i, 23.4 + 4.8 * i);
  face += Ln(louvre, { tone: "lo" });
  face += Ln(rectX(284, -50, 50, 14, 52), { tone: "faint" });
  face += Dots([[-44, 20], [44, 20], [-44, 46], [44, 46]].map(([y, z]) => at([284, y, z])), { size: 0.5, tone: "mid" });
  face += Ln(k.planOutline(k.insetPlan(BED, 6), 58, P, 4), { tone: "faint" });
  face += Dots(k.corners(BED, 12).map(([x, y]) => at([x, y, 58])), { size: 0.55, tone: "mid" });
  box(BED, 8, 58, { tone: "mid", name: "stand.bed", bevel: 1.2, steps: 4, extra: face, inner: Ln(k.sideSeam(BED, 12, P, 4), { tone: "faint" }), bias: -50 });
}
for (const [x, y] of [[-276, -52], [-276, 52], [-10, -52], [-10, 52], [250, -52], [250, 52]]) {
  cyl(x, y, 9, 0, 2, { tone: "lo", name: "stand.foot-plate", steps: 20, bias: -49 });
  cyl(x, y, 6, 2, 6, { tone: "mid", name: "stand.foot", steps: 16, extra: Ln(k.sideArc(x, y, 6, 5, P, 10), { tone: "faint" }), bias: -49 });
}
// platen rails on the bed
for (const y of [-34, 26]) box({ x: -296, y, w: 286, d: 8, r: 1 }, 58, 64, { tone: "mid", name: "stand.rail", steps: 2, bevel: 0.4, extra: Dots([-284, -150, -22].map((x) => at([x, y + 4, 64])), { size: 0.4, tone: "hi" }) });
// access-panel handles, nameplate, oil sight glass
for (const x0 of [-288, -176, 48, 160]) box({ x: x0 + 80, y: 60, w: 12, d: 3, r: 1 }, 31, 35, { tone: "hi", name: "stand.handle", steps: 2, bevel: 0.3 });
box({ x: -42, y: 60, w: 24, d: 0.9, r: 0.4 }, 36, 46, {
  tone: "hi",
  name: "stand.nameplate",
  steps: 2,
  bevel: 0.3,
  extra: Ln([39.2, 41.4, 43.6].map((z, i) => seg([-39.4, 60.9, z], [-39.4 + [16, 12, 14][i], 60.9, z])).join(""), { tone: "lo", free: true }) + Dots([at([-40.6, 60.9, 37.6]), at([-19.4, 60.9, 44.4])], { size: 0.4, tone: "mid" }),
});
{
  const Fs = FY(190, 34, 60);
  disc(Fs, 0, 1.6, 6.4, { tone: "hi", name: "stand.sight-glass", extra: Ln(G.circleOf(Fs, 1.6, 4.4, P, 20), { tone: "faint" }) + Ln(seg([187, 61.6, 33], [193, 61.6, 33]), { tone: "mid", free: true }) });
}
// return filter and breather on the tank top
cyl(270, 46, 7.5, 58, 28, { tone: "mid", name: "stand.filter", steps: 24, extra: Ln(k.sideArc(270, 46, 7.5, 70, P, 14), { tone: "faint" }) });
cyl(270, 46, 9, 86, 6, { tone: "hi", name: "stand.filter-head", steps: 24, extra: Ln(k.ring(270, 46, 5, 92, P, 16), { tone: "faint" }) });
cyl(279, 20, 4.5, 58, 6, { tone: "mid", name: "stand.breather-stem", steps: 14 });
cyl(279, 20, 6.6, 64, 6, { tone: "hi", name: "stand.breather", steps: 18, extra: Ln(k.knurl(279, 20, 6.6, 64, 70, 16, P), { tone: "lo" }) });

// =============================================================================================
// DRIVE: hydraulic pump motor on the end of the bed
// =============================================================================================
{
  const MC = 34;
  const Fm = FX(0, MC, 0);
  turned(Fm, [[284, 30], [292, 30]], { tone: "mid", name: "drive.motor-flange", owner: "pmotor", extra: Dots(G.dotsOf(Fm, 292, 27.6, 8, P, { all: true }), { size: 0.5, tone: "hi" }), inner: G.arcOf(Fm, 288, 30, P) });
  turned(Fm, [[292, 26], [338, 26]], { tone: "mid", name: "drive.motor-frame", owner: "pmotor", extra: Faded(G.ribsOf(Fm, 292, 338, 26, 40, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  {
    const R1 = 19;
    const R2 = 27;
    const sw = 14;
    const dome = [];
    for (let i = 0; i <= 12; i++) {
      const th = (i / 12) * (Math.PI / 2);
      dome.push([338 + sw * Math.sin(th), R1 + (R2 - R1) * Math.cos(th), i && i < 12 ? 1 : 0]);
    }
    let slots = "";
    for (let i = 0; i < 20; i++) {
      const a = 0.1 + (i / 20) * Math.PI * 2;
      if (G.facingOf(Fm, a, P) < 0.25) continue;
      const h = (9 * DEG) / 2;
      const pts = [];
      for (let t = 0; t <= 4; t++) pts.push(at(G.pointOf(Fm, 341, 26.8, a - h + (t / 4) * 2 * h)));
      for (let t = 4; t >= 0; t--) pts.push(at(G.pointOf(Fm, 349, 26.8, a - h + (t / 4) * 2 * h)));
      slots += k.pathOf(pts, true);
    }
    turned(Fm, dome, { tone: "mid", name: "drive.motor-cowl", owner: "pmotor", smooth: true, extra: Ln(slots, { tone: "lo" }) });
  }
  const TB = { x: 304, y: -10, w: 22, d: 20, r: 2 };
  box(TB, 59.6, 76, { tone: "mid", name: "drive.motor-tbox", owner: "pmotor", bevel: 0.6, steps: 3, inner: Ln(k.sideSeam(TB, 68, P, 3), { tone: "faint" }) });
  const lid = k.insetPlan(TB, 1.2);
  box(lid, 76, 78.6, { tone: "mid", name: "drive.motor-tlid", owner: "pmotor", steps: 3, bevel: 0.5, extra: Dots(k.corners(lid, 3).map(([x, y]) => at([x, y, 78.6])), { size: 0.5, tone: "hi" }) });
  {
    const Fg = FY(315, 68, 10);
    disc(Fg, 0, 1.2, 4.2, { tone: "hi", name: "drive.motor-gland-nut", owner: "pmotor" });
    disc(Fg, 1.2, 6, 2.8, { tone: "mid", name: "drive.motor-gland", owner: "pmotor" });
  }
  box({ x: 306, y: 25.8, w: 18, d: 0.8, r: 0.4 }, 28, 40, { tone: "hi", name: "drive.motor-nameplate", owner: "pmotor", steps: 2, bevel: 0.3, extra: Ln([34.4, 36.4, 38.4].map((z, i) => seg([307.4, 26.6, z], [307.4 + [12, 9, 11][i], 26.6, z])).join(""), { tone: "lo", free: true }) });
  box({ x: 307, y: -18, w: 18, d: 36, r: 1.5 }, 0, 8.3, { tone: "mid", name: "stand.motor-foot", owner: "pmotor", steps: 3, bevel: 0.5, extra: Dots(k.corners({ x: 307, y: -18, w: 18, d: 36 }, 3).map(([x, y]) => at([x, y, 8.3])), { size: 0.45, tone: "hi" }) });
}

// =============================================================================================
// CLAMP: platens, four tie bars, toggle linkage, clamp cylinder, ejector
// =============================================================================================
const PZ0 = 64;
const PZ1 = 184;
const RP = { x: -296, y: -54, w: 24, d: 108, r: 3 };
const MP = { x: -190, y: -54, w: 26, d: 108, r: 3 };
const FP = { x: -36, y: -54, w: 26, d: 108, r: 3 };
for (const [plan, nm] of [[RP, "rear"], [MP, "moving"], [FP, "fixed"]]) {
  const x0 = plan.x;
  const x1 = plan.x + plan.w;
  box(plan, PZ0, PZ1, {
    tone: "mid",
    name: `clamp.platen-${nm}`,
    bevel: 1.2,
    steps: 4,
    owner: "platens",
    extra: Ln(rectY(54, x0 + 4, x1 - 4, 72, 176), { tone: "faint" }) + Dots([[x0 + 7, 78], [x1 - 7, 78], [x0 + 7, 170], [x1 - 7, 170]].map(([x, z]) => at([x, 54, z])), { size: 0.55, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(plan, 5), PZ1, P, 3), { tone: "faint" }),
    inner: Ln(k.sideSeam(plan, ZC, P, 4), { tone: "faint" }),
  });
  if (nm !== "moving") {
    const cx = x0 + plan.w / 2;
    cyl(cx, 0, 4.6, PZ1, 3, { tone: "hi", name: `clamp.eye-boss-${nm}`, owner: `eye-${nm}`, steps: 16 });
    const eye = Array.from({ length: 24 }, (_, i) => [cx, 6.4 * Math.sin((i / 24) * Math.PI * 2), PZ1 + 9.4 - 6.4 * Math.cos((i / 24) * Math.PI * 2)]);
    tubeItems(`clamp.eye-${nm}`, eye, 1.7, { closed: true, tone: "hi", maxLength: 400, spacing: 1.2, owner: `eye-${nm}`, touch: [`clamp.eye-boss-${nm}*`] });
  }
}
// clamp cylinder behind the rear platen
{
  const Fc = FX(-330, ZC, 0);
  turned(FX(0, ZC, 0), [[-300, 30], [-296, 30]], { tone: "mid", name: "clamp.cyl-flange", owner: "ccyl", extra: Dots(G.dotsOf(FX(0, ZC, 0), -296, 27.2, 10, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "hi" }) });
  turned(FX(0, ZC, 0), [[-322, 26], [-300, 26]], { tone: "hi", name: "clamp.cyl-body", owner: "ccyl", inner: G.arcOf(FX(0, ZC, 0), -310, 26, P) });
  const dome = [];
  for (let i = 0; i <= 10; i++) {
    const th = (i / 10) * (Math.PI / 2);
    dome.push([-322 - 6 * Math.sin(th), 26 - 12 * (1 - Math.cos(th)), i && i < 10 ? 1 : 0]);
  }
  dome.reverse();
  turned(FX(0, ZC, 0), dome, { tone: "mid", name: "clamp.cyl-cap", owner: "ccyl", smooth: true });
  void Fc;
  for (const x of [-314, -306]) {
    cyl(x, 0, 3.6, ZC + 26, 7, { tone: "mid", name: "clamp.cyl-port", owner: "ccyl", steps: 12, extra: Ln(k.sideArc(x, 0, 3.6, ZC + 30, P, 8), { tone: "faint" }) });
    cyl(x, 0, 2.2, ZC + 33, 3, { tone: "hi", name: "clamp.cyl-plug", owner: "ccyl", steps: 10 });
  }
}
// tie bars: four continuous bars drawn between the platens, with nuts on the outer faces
const BARS = [[42, 78], [42, 170], [-42, 78], [-42, 170]];
BARS.forEach(([y, z], i) => {
  const id = `bar${i}`;
  const seam = (F, ss, r) => ss.map((s) => G.arcOf(F, s, r, P)).join("");
  const thread = (x0, x1) => {
    const F = FX(x0, z, y);
    return seam(F, [2, 4, 6].map((d) => d * 1).filter((d) => d < x1 - x0), 7);
  };
  // rear stub and nut
  xt(-316, -310, y, z, 6.6, { tone: "hi", name: "clamp.bar-stub", owner: id, seams: [-313] });
  disc(FX(-298, z, y), 0, 2, 12, { tone: "mid", name: "clamp.bar-washer", owner: id });
  turned(FX(-310, z, y), [[0, 11], [12, 11]], { tone: "hi", name: "clamp.bar-nut", owner: id, steps: 6, extra: Ln(G.circleOf(FX(-310, z, y), 12, 7.8, P, 12), { tone: "faint" }) });
  // continuous bars between platens
  xt(-272, -196, y, z, 7, { tone: "hi", name: "clamp.bar", owner: id });
  xt(-158, -36, y, z, 7, { tone: "hi", name: "clamp.bar", owner: id });
  // bushings on the moving platen
  xt(-196, -190, y, z, 9.5, { tone: "mid", name: "clamp.bushing", owner: id, });
  xt(-164, -158, y, z, 9.5, { tone: "mid", name: "clamp.bushing", owner: id });
  // front stub and nut
  disc(FX(-10, z, y), 0, 2, 12, { tone: "mid", name: "clamp.bar-washer", owner: id, extra: "" });
  turned(FX(-8, z, y), [[0, 11], [12, 11]], { tone: "hi", name: "clamp.bar-nut", owner: id, steps: 6, extra: Dots(G.dotsOf(FX(-8, z, y), 12, 8.6, 6, P, { all: true, phase: 0.3 }), { size: 0.4, tone: "lo" }) + Ln(G.circleOf(FX(-8, z, y), 12, 5.6, P, 12), { tone: "faint" }) });
  xt(4, 10, y, z, 6.6, { tone: "hi", name: "clamp.bar-stub", owner: id, seams: [7] });
  void thread;
});
// toggle linkage (mould open: links folded)
{
  const o = "toggle";
  const pin = (x, z, y) => {
    const F = FY(x, z, y);
    disc(F, 0, 1.6, 3.8, { tone: "hi", name: "clamp.pin", owner: o, extra: Ln(G.circleOf(F, 1.6, 1.8, P, 10), { tone: "faint" }) });
  };
  const link = (name, a, b, y0, y1) => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const L = Math.hypot(dx, dz);
    const u = [dx / L, 0, dz / L];
    const v = G.cross3([0, 1, 0], u);
    const F = G.frameOf([a[0], y0, a[1]], [0, 1, 0], u, v);
    prismPart(F, G.stadium(5.5, 5.5, L, 20), 0, y1 - y0, { tone: "mid", name, owner: o, inner: "" });
  };
  const sets = [
    { R: [-266, ZC + 50], K: [-232, ZC + 20], M: [-198, ZC + 50], C: [-252, ZC + 9] },
    { R: [-266, ZC - 50], K: [-232, ZC - 20], M: [-198, ZC - 50], C: [-252, ZC - 9] },
  ];
  // lugs, clevis blocks on the platens
  for (const s of sets) {
    box({ x: -272, y: -14, w: 14, d: 28, r: 1 }, s.R[1] - 8, s.R[1] + 8, { tone: "mid", name: "clamp.lug-rear", owner: o, steps: 2, bevel: 0.4 });
    box({ x: -204, y: -17.5, w: 14, d: 35, r: 1 }, s.M[1] - 8, s.M[1] + 8, { tone: "mid", name: "clamp.lug-moving", owner: o, steps: 2, bevel: 0.4 });
  }
  for (const sg of [1, -1]) {
    const L = (a, b) => (sg > 0 ? [a, b] : [-b, -a]);
    for (const s of sets) {
      link("clamp.link-rear", s.R, s.K, ...L(14, 17.5));
      link("clamp.link-front", s.K, s.M, ...L(17.5, 21));
      link("clamp.link-cross", s.K, s.C, ...L(21, 24.5));
    }
  }
  for (const s of sets) {
    pin(s.R[0], s.R[1], 17.5);
    pin(s.M[0], s.M[1], 21);
    pin(s.K[0], s.K[1], 24.5);
    pin(s.C[0], s.C[1], 24.5);
  }
  // crosshead, rod from the clamp cylinder, ejector cylinder on the moving platen
  box({ x: -262, y: -21, w: 18, d: 42, r: 1.5 }, ZC - 12, ZC + 12, { tone: "hi", name: "clamp.crosshead", owner: o, steps: 3, bevel: 0.6, extra: Ln(k.planOutline(k.insetPlan({ x: -262, y: -21, w: 18, d: 42, r: 1.5 }, 2.4), ZC + 12, P, 2), { tone: "faint" }) });
  xt(-272, -262, 0, ZC, 6.5, { tone: "hi", name: "clamp.clamp-rod", owner: o });
  xt(-212, -190, 0, ZC, 10.5, { tone: "mid", name: "clamp.ejector-cyl", owner: "ejector", seams: [-206] });
  xt(-218, -212, 0, ZC, 6, { tone: "hi", name: "clamp.ejector-rod", owner: "ejector" });
}

// =============================================================================================
// MOULD (open) and the moulded part
// =============================================================================================
{
  const o = "mould";
  const MY = 32;
  // moving half
  box({ x: -164, y: -MY, w: 8, d: 2 * MY, r: 1.5 }, 84, 164, { tone: "mid", name: "mould.plate-moving", owner: o, steps: 3, bevel: 0.6 });
  box({ x: -156, y: -29, w: 28, d: 58, r: 1.2 }, 88, 160, {
    tone: "hi",
    name: "mould.half-moving",
    owner: o,
    steps: 3,
    bevel: 0.6,
    extra: Ln(rectX(-128, -26, 26, 91, 157), { tone: "faint" }),
    inner: Ln(k.sideSeam({ x: -156, y: -29, w: 28, d: 58, r: 1.2 }, 124, P, 3), { tone: "faint" }),
  });
  // fixed half
  box({ x: -44, y: -MY, w: 8, d: 2 * MY, r: 1.5 }, 84, 164, { tone: "mid", name: "mould.plate-fixed", owner: o, steps: 3, bevel: 0.6 });
  box({ x: -72, y: -29, w: 28, d: 58, r: 1.2 }, 88, 160, {
    tone: "hi",
    name: "mould.half-fixed",
    owner: o,
    steps: 3,
    bevel: 0.6,
    inner: Ln(k.sideSeam({ x: -72, y: -29, w: 28, d: 58, r: 1.2 }, 124, P, 3), { tone: "faint" }),
  });
  // guide pins on the fixed half, bushings on the moving half
  for (const y of [-23.5, 23.5]) {
    for (const dz of [-31, 31]) {
      const z = ZC + dz;
      disc(FX(-75, z, y), 0, 3, 5.2, { tone: "mid", name: "mould.pin-collar", owner: o });
      xt(-108, -75, y, z, 3.5, { tone: "hi", name: "mould.guide-pin", owner: o, seams: [-100] });
      const Fb = FX(-128, z, y);
      disc(Fb, 0, 2, 4.8, { tone: "mid", name: "mould.bush-flange", owner: o, extra: Ln(G.circleOf(Fb, 2, 2.8, P, 14), { tone: "lo" }) });
    }
  }
  // clamp straps on top of both plates
  for (const [x0, nm] of [[-164, "moving"], [-50, "fixed"]]) {
    for (const y of [-18, 8]) box({ x: x0, y, w: 14, d: 10, r: 1 }, 164, 168, { tone: "mid", name: `mould.strap-${nm}`, owner: o, steps: 2, bevel: 0.4, extra: Dots([at([x0 + 9, y + 5, 168])], { size: 0.6, tone: "hi" }) });
  }
  // water fittings on the near side
  for (const xc of [-142, -58]) {
    for (const z of [ZC - 18, ZC + 18]) {
      const Fw = FY(xc, z, 29);
      disc(Fw, 0, 5, 2.8, { tone: "mid", name: "mould.water-stub", owner: o });
      disc(Fw, 5, 8, 3.8, { tone: "hi", name: "mould.water-nipple", owner: o, extra: Ln(G.circleOf(Fw, 8, 1.7, P, 10), { tone: "faint" }) });
    }
  }
}
// the moulded housing, still on the moving half
{
  const o = "part";
  const Fp = FX(-128, ZC, 0);
  const outer = k.ringOf({ x: -19, y: -22, w: 38, d: 44, r: 4.5 }, 3);
  const lip = k.ringOf({ x: -20.5, y: -23.5, w: 41, d: 47, r: 5 }, 3);
  const slots = [-10, -4, 2].map((x) => poly([[-114 + x - 3, 19, ZC - 10], [-114 + x + 3, 19, ZC - 10], [-114 + x + 3, 19, ZC + 10], [-114 + x - 3, 19, ZC + 10]], true)).join("");
  prismPart(Fp, outer, 0, 24, { tone: "hi", name: "load.housing", owner: o, extra: Ln(slots, { tone: "lo" }) });
  const cavity = rectX(-100, -15.5, 15.5, ZC - 18.5, ZC + 18.5);
  const rib1 = seg([-100, 0, ZC - 18.5], [-100, 0, ZC + 18.5]);
  const rib2 = seg([-100, -15.5, ZC], [-100, 15.5, ZC]);
  prismPart(Fp, lip, 24, 28, {
    tone: "hi",
    name: "load.lip",
    owner: o,
    extra: Ln(cavity, { tone: "faint" }) + Ln(rib1 + rib2, { tone: "lo" }) + Ln([[-8, -11], [8, -11], [-8, 11], [8, 11]].map(([y, dz]) => k.pathOf(Array.from({ length: 14 }, (_, i) => at([-100, y + 2.2 * Math.cos((i / 14) * Math.PI * 2), ZC + dz + 2.2 * Math.sin((i / 14) * Math.PI * 2)])), true)).join(""), { tone: "faint" }),
  });
}

// =============================================================================================
// INJECTION UNIT: nozzle, barrel with heater bands, feed throat, hopper, screw drive
// =============================================================================================
{
  const o = "injection";
  // locating ring and nozzle
  turned(F0, [[-10, 15], [-3, 15]], { tone: "mid", name: "inj.locating-ring", owner: o, inner: G.arcOf(F0, -6.5, 15, P), extra: Ln(G.circleOf(F0, -3, 11, P, 20), { tone: "faint" }) });
  turned(F0, [[-3, 6], [0, 8.5], [14, 12.5], [16, 12.5]], { tone: "hi", name: "inj.nozzle", owner: o });
  hdisc(F0, 16, 36, 15.6, { tone: "mid", name: "inj.nozzle-band", owner: o, inner: Ln(G.arcOf(F0, 19, 15.6, P) + G.arcOf(F0, 33, 15.6, P), { tone: "faint" }) });
  turned(F0, [[36, 12.5], [40, 12.5]], { tone: "hi", name: "inj.nozzle-neck", owner: o });
  // barrel head flange, barrel, rear flange
  turned(F0, [[40, 25], [50, 25]], { tone: "mid", name: "inj.head-flange", owner: o, extra: Dots(G.dotsOf(F0, 50, 21.4, 10, P, { all: true, phase: 0.2 }), { size: 0.55, tone: "hi" }), inner: G.arcOf(F0, 45, 25, P) });
  for (const [s0, s1] of [[50, 58], [84, 90], [116, 122], [148, 154], [180, 196]]) turned(F0, [[s0, 17], [s1, 17]], { tone: "hi", name: "inj.barrel", owner: o, inner: s1 - s0 > 10 ? G.arcOf(F0, (s0 + s1) / 2, 17, P) : "" });
  turned(F0, [[196, 22], [206, 22]], { tone: "mid", name: "inj.rear-flange", owner: o, extra: Dots(G.dotsOf(F0, 206, 19.4, 10, P, { all: true, phase: 0.4 }), { size: 0.55, tone: "hi" }), inner: G.arcOf(F0, 201, 22, P) });
}
const BANDS = [[58, 84], [90, 116], [122, 148], [154, 180]];
const BAND_SHAPES = BANDS.map(([s0, s1], i) =>
  hdisc(F0, s0, s1, 20.5, {
    tone: "mid",
    name: `inj.heater-band`,
    owner: "injection",
    inner: Ln(G.arcOf(F0, s0 + 3, 20.5, P) + G.arcOf(F0, s1 - 3, 20.5, P), { tone: "faint" }),
    extra: "",
  }),
);
for (const [s0, s1] of BANDS.slice(1)) {
  const xc = (s0 + s1) / 2;
  box({ x: xc - 4, y: -3.5, w: 8, d: 7, r: 1 }, ZC + 20.5, ZC + 23.5, { tone: "hi", name: "inj.band-lug", owner: "bandlug", steps: 2, bevel: 0.3, extra: Dots([at([xc, 0, ZC + 23.5])], { size: 0.55, tone: "mid" }) });
}
// heater terminal boxes (controls) and cable tray with cables (utilities)
const TCD = G.unit3([0, 0.55, 0.835]);
const TCHS = 51; // head centre along the probe axis, from the boss end
const TRAYY = (20.5 + 6 + TCHS) * TCD[1];
box({ x: 66, y: TRAYY - 7, w: 170, d: 14, r: 0.6 }, 102, 104, { tone: "mid", name: "util.tray-floor", owner: "tray", steps: 2, bevel: 0.3 });
for (const y of [TRAYY - 7, TRAYY + 5]) box({ x: 66, y, w: 170, d: 2, r: 0.4 }, 104, 110, { tone: "mid", name: "util.tray-wall", owner: "tray", steps: 2, bevel: 0.3 });
for (const x of [67.2, 95, 128, 160, 192, 234.8]) box({ x: x - 1.2, y: TRAYY - 5, w: 2.4, d: 10, r: 0.3 }, 104, 109, { tone: "lo", name: "util.tray-tie", owner: "tray", steps: 2, bevel: 0 });
for (const x of [80, 150, 220]) cyl(x, TRAYY, 2.6, 58, 44, { tone: "mid", name: "util.tray-post", owner: "tray", steps: 12, extra: Ln(k.sideArc(x, TRAYY, 2.6, 80, P, 8), { tone: "faint" }) });
BANDS.forEach(([s0, s1], i) => {
  const xc = [78, 112, 144, 176][i];
  const Fp = G.frameAlong([xc, 20.5, ZC], [0, 1, 0]);
  const end = padOn(BAND_SHAPES[i], [xc, 20.5, ZC], [0, 1, 0], 5.2, 8, { name: "ctrl.heater-tbox", owner: "tbox", tone: "mid", ring: true });
  void Fp;
  const Fc = FY(xc, ZC, end[1]);
  disc(Fc, 0, 2.2, 6.4, { tone: "hi", name: "ctrl.heater-tcover", owner: "tbox", extra: Dots(G.dotsOf(Fc, 2.2, 4.6, 4, P, { all: true, phase: 0.8 }), { size: 0.42, tone: "mid" }) });
  const route = G.fillet([[xc, end[1] + 2.2, ZC], [xc, end[1] + 4.2, ZC], [xc, TRAYY - 0.2, ZC - 6], [xc, TRAYY, 104]], 3.4, 12, { P, tube: 0.9 });
  void route;
  const r2 = G.fillet([[xc, end[1] + 2.2, ZC], [xc, TRAYY, ZC], [xc, TRAYY, 104]], 5, 12, { P, tube: 0.9 });
  tubeItems(`util.heater-cable${i}`, r2, 0.9, { tone: "mid", maxLength: 12, spacing: 1, owner: `hcable${i}`, limp: true, rims: [0.9, 0.9], touch: ["ctrl.heater-tcover*", "util.tray*"] });
});

// feed throat, hopper, loader
{
  const o = "injection";
  const TH = { x: 206, y: -24, w: 38, d: 48, r: 2 };
  box(TH, 100, 148, { tone: "mid", name: "inj.throat", owner: o, bevel: 0.8, steps: 3, inner: Ln(k.sideSeam(TH, 124, P, 3), { tone: "faint" }), extra: Dots(k.corners(TH, 4).map(([x, y]) => at([x, y, 148])), { size: 0.55, tone: "hi" }) });
  for (const x of [216, 234]) {
    const Fw = FY(x, ZC - 6, 24);
    disc(Fw, 0, 5, 2.8, { tone: "mid", name: "inj.throat-water", owner: o });
    disc(Fw, 5, 8, 3.8, { tone: "hi", name: "inj.throat-nipple", owner: o, extra: Ln(G.circleOf(Fw, 8, 1.7, P, 10), { tone: "faint" }) });
  }
  box({ x: 212, y: -14, w: 26, d: 28, r: 2 }, 148, 153, { tone: "mid", name: "inj.hopper-adapter", owner: o, steps: 3, bevel: 0.6, extra: Dots(k.corners({ x: 212, y: -14, w: 26, d: 28 }, 3.2).map(([x, y]) => at([x, y, 153])), { size: 0.5, tone: "hi" }) });
  const HX = 225;
  // slide gate with handle
  box({ x: 215, y: -14, w: 20, d: 28, r: 1.5 }, 153, 160, { tone: "mid", name: "inj.slide-gate", owner: o, steps: 3, bevel: 0.5, inner: Ln(k.sideSeam({ x: 215, y: -14, w: 20, d: 28, r: 1.5 }, 156.5, P, 3), { tone: "faint" }) });
  {
    const Fh = FY(HX, 156.5, 14);
    disc(Fh, 0, 14, 1.6, { tone: "hi", name: "inj.gate-rod", owner: o });
    disc(Fh, 14, 19, 3.2, { tone: "hi", name: "inj.gate-knob", owner: o, extra: Ln(G.circleOf(Fh, 19, 1.5, P, 10), { tone: "faint" }) });
  }
  const Fh = FZ(HX, 0, 160);
  turned(Fh, [[0, 12], [4, 12], [30, 30]], { tone: "mid", name: "inj.hopper-cone", owner: o, steps: 40, inner: G.arcOf(Fh, 4, 12, P) });
  const hopperHost = turned(Fh, [[30, 30], [58, 30]], { tone: "hi", name: "inj.hopper-body", owner: o, steps: 48, inner: G.arcOf(Fh, 30, 30, P) + G.arcOf(Fh, 52, 30, P) });
  disc(Fh, 58, 62, 31.5, { tone: "mid", name: "inj.hopper-lid", owner: o, extra: Dots(G.dotsOf(Fh, 62, 28.6, 12, P, { all: true }), { size: 0.5, tone: "hi" }) });
  // inspection window on the hopper (near side)
  {
    const dir = G.unit3([0.0, 1, 0]);
    padOn(hopperHost, [HX, 30, 160 + 44], dir, 7, 3, { name: "inj.hopper-port", owner: o, tone: "mid", ring: true });
  }
  // vacuum loader on the lid
  const Fl = FZ(HX, 0, 222);
  turned(Fl, [[0, 13], [26, 13]], { tone: "mid", name: "inj.loader", owner: o, steps: 36, inner: G.arcOf(Fl, 6, 13, P) + G.arcOf(Fl, 20, 13, P) });
  disc(Fl, 26, 29, 14.5, { tone: "hi", name: "inj.loader-cap", owner: o, extra: Dots(G.dotsOf(Fl, 29, 12, 8, P, { all: true }), { size: 0.45, tone: "mid" }) });
  turned(FZ(HX, 0, 251), [[0, 8], [12, 8]], { tone: "mid", name: "inj.loader-motor", owner: o, steps: 24, extra: Faded(G.ribsOf(FZ(HX, 0, 251), 0, 12, 8, 20, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  {
    const Fi = FY(HX, 236, 13);
    disc(Fi, 0, 7, 3.2, { tone: "mid", name: "inj.loader-inlet", owner: o });
    disc(Fi, 7, 10, 4.2, { tone: "hi", name: "inj.loader-nipple", owner: o, extra: Ln(G.circleOf(Fi, 10, 2.0, P, 12), { tone: "faint" }) });
  }
}
// carriage, pedestals, injection housing, cylinder and hydraulic screw motor
{
  const o = "injection";
  box({ x: 38, y: -30, w: 234, d: 60, r: 3 }, 58, 64, { tone: "mid", name: "inj.carriage", owner: o, steps: 3, bevel: 0.6, extra: Dots([[48, -22], [48, 22], [150, -22], [150, 22], [262, -22], [262, 22]].map(([x, y]) => at([x, y, 64])), { size: 0.5, tone: "hi" }) });
  box({ x: 38, y: -27, w: 14, d: 54, r: 1.5 }, 64, 99, { tone: "mid", name: "inj.pedestal-front", owner: o, steps: 3, bevel: 0.6, extra: Dots([at([45, 27, 70]), at([45, 27, 92])], { size: 0.5, tone: "hi" }) });
  box({ x: 212, y: -22, w: 26, d: 44, r: 1.5 }, 64, 100, { tone: "mid", name: "inj.pedestal-throat", owner: o, steps: 3, bevel: 0.6 });
  box({ x: 246, y: -28, w: 24, d: 56, r: 1.5 }, 64, 92, { tone: "mid", name: "inj.pedestal-rear", owner: o, steps: 3, bevel: 0.6 });
  const HS = { x: 244, y: -34, w: 28, d: 68, r: 2 };
  box(HS, 92, 156, { tone: "hi", name: "inj.housing", owner: o, bevel: 0.8, steps: 3, inner: Ln(k.sideSeam(HS, 124, P, 3), { tone: "faint" }), extra: Dots([[256, 28, 100], [256, 28, 148]].map((p) => at([p[0] - 12 + 12, 34, p[2]])), { size: 0.55, tone: "hi" }) + Ln(rectY(34, 248, 268, 98, 150), { tone: "faint" }) });
  turned(F0, [[272, 33], [280, 33]], { tone: "mid", name: "inj.cyl-flange", owner: o, extra: Dots(G.dotsOf(F0, 280, 29.6, 10, P, { all: true, phase: 0.2 }), { size: 0.55, tone: "hi" }) });
  turned(F0, [[280, 27], [304, 27]], { tone: "hi", name: "inj.cyl-body", owner: o, inner: G.arcOf(F0, 292, 27, P) });
  turned(F0, [[304, 31], [310, 31]], { tone: "mid", name: "inj.cyl-endcap", owner: o, extra: Dots(G.dotsOf(F0, 310, 27.8, 10, P, { all: true, phase: 0.5 }), { size: 0.55, tone: "hi" }) });
  turned(F0, [[310, 20], [338, 20]], { tone: "mid", name: "inj.hyd-motor", owner: o, extra: Faded(G.ribsOf(F0, 310, 338, 20, 30, P, { fade: [0.1, 0.55] }), { tone: "lo" }), inner: G.arcOf(F0, 314, 20, P) });
  const dome = [];
  for (let i = 0; i <= 10; i++) {
    const th = (i / 10) * (Math.PI / 2);
    dome.push([338 + 9 * Math.sin(th), 12 + 8 * Math.cos(th), i && i < 10 ? 1 : 0]);
  }
  turned(F0, dome, { tone: "mid", name: "inj.hyd-cap", owner: o, smooth: true });
  box({ x: 316, y: -10, w: 14, d: 20, r: 1.5 }, 143.6, 154, { tone: "hi", name: "inj.port-block", owner: o, steps: 3, bevel: 0.5, extra: Dots([at([320, -5, 154]), at([326, 5, 154])], { size: 0.5, tone: "mid" }) });
  for (const y of [-5, 5]) cyl(323, y, 2.4, 154, 4, { tone: "mid", name: "inj.port", owner: o, steps: 12 });
}

// =============================================================================================
// STRUCTURE: safety guard cage with a sliding door open, mesh back panel
// =============================================================================================
{
  const o = "guard";
  const XL = -208;
  const XR = 10;
  for (const x of [XL, XR]) for (const y of [-60, 54]) box({ x, y, w: 6, d: 6, r: 0.8 }, 58, 190, { tone: "mid", name: "guard.post", owner: o, steps: 2, bevel: 0.4 });
  box({ x: XL, y: 54, w: 224, d: 6, r: 0.8 }, 190, 196, { tone: "mid", name: "guard.rail-near", owner: o, steps: 2, bevel: 0.4 });
  box({ x: XL, y: -60, w: 224, d: 6, r: 0.8 }, 190, 196, { tone: "mid", name: "guard.rail-far", owner: o, steps: 2, bevel: 0.4 });
  box({ x: XL, y: -54, w: 6, d: 108, r: 0.8 }, 190, 196, { tone: "mid", name: "guard.rail-left", owner: o, steps: 2, bevel: 0.4 });
  box({ x: XR, y: -54, w: 6, d: 108, r: 0.8 }, 190, 196, { tone: "mid", name: "guard.rail-right", owner: o, steps: 2, bevel: 0.4 });
  box({ x: XL + 6, y: 55, w: XR - XL - 6, d: 3, r: 0.6 }, 58, 74, { tone: "lo", name: "guard.kick-plate", owner: o, steps: 2, bevel: 0.3, extra: Ln(rectY(58, XL + 12, XR - 6, 61, 71), { tone: "faint" }) });
  box({ x: XL + 6, y: -58, w: XR - XL - 6, d: 3, r: 0.6 }, 58, 190, {
    tone: "lo",
    name: "guard.back-panel",
    owner: o,
    steps: 2,
    bevel: 0.3,
    extra: Ln(rectY(-55, XL + 14, -118, 76, 182) + rectY(-55, -96, -22, 76, 182) + rectY(-55, -12, XR - 8, 76, 182), { tone: "faint" }),
  });
  // sliding door, parked open on the left (transparent: frame only)
  const DX0 = -214;
  const DX1 = -138;
  const DY = 60;
  const DT = 5;
  const rail = (x, z0, z1, w, nm, extra = "") => box({ x, y: DY, w, d: DT, r: 0.2 }, z0, z1, { tone: "mid", name: nm, owner: o, steps: 2, bevel: 0.4, extra });
  const gx0 = DX0 + 7;
  const yf = DY + DT;
  rail(DX0, 76, 186, 7, "guard.door-stile");
  rail(DX1 - 7, 76, 186, 7, "guard.door-stile");
  rail(DX0 + 7, 179, 186, DX1 - DX0 - 14, "guard.door-rail");
  rail(DX0 + 7, 76, 83, DX1 - DX0 - 14, "guard.door-rail");
  rail(DX0 + 7, 126, 131, DX1 - DX0 - 14, "guard.door-rail");
  for (const x of [DX0 + 12, DX1 - 20]) rail(x, 186, 194, 6, "guard.door-hanger");
  // handle on the right stile
  for (const z of [116, 146]) box({ x: DX1 - 5, y: DY + DT, w: 3, d: 2, r: 0.5 }, z, z + 2, { tone: "mid", name: "guard.handle-standoff", owner: o, steps: 2, bevel: 0 });
  box({ x: DX1 - 5.5, y: DY + DT + 2, w: 4, d: 3.4, r: 1 }, 112, 150, { tone: "hi", name: "guard.handle", owner: o, steps: 3, bevel: 0.4 });
}

// =============================================================================================
// CONTROLS: interlock switch, stack light, HMI pedestal
// =============================================================================================
{
  const o = "ctrl";
  const SW = { x: 9, y: 60, w: 8, d: 5, r: 1 };
  box(SW, 118, 142, { tone: "hi", name: "ctrl.interlock", owner: "guard", steps: 2, bevel: 0.4, extra: Ln(rectY(65, 10.2, 15.8, 122, 138), { tone: "faint" }) + Dots([at([13, 65, 130]), at([13, 65, 134])], { size: 0.5, tone: "mid" }) });
  cyl(13, -57, 4, 196, 4, { tone: "mid", name: "ctrl.stack-base", owner: "stack", steps: 16 });
  cyl(13, -57, 6.5, 200, 8, { tone: "hi", name: "ctrl.stack-lens", owner: "stack", steps: 20, extra: Ln(k.sideArc(13, -57, 6.5, 204, P, 12), { tone: "faint" }) });
  cyl(13, -57, 6.5, 208, 8, { tone: "mid", name: "ctrl.stack-lens", owner: "stack", steps: 20, extra: Ln(k.sideArc(13, -57, 6.5, 212, P, 12), { tone: "faint" }) });
  cyl(13, -57, 6.5, 216, 8, { tone: "hi", name: "ctrl.stack-lens", owner: "stack", steps: 20, extra: Ln(k.sideArc(13, -57, 6.5, 220, P, 12), { tone: "faint" }) });
  cyl(13, -57, 5, 224, 4, { tone: "mid", name: "ctrl.stack-cap", owner: "stack", steps: 16 });
  // HMI pedestal
  const HXc = -262;
  const HYc = 88;
  box({ x: HXc - 14, y: HYc - 10, w: 28, d: 20, r: 2 }, 0, 3, { tone: "mid", name: "stand.hmi-base", owner: "hmi", steps: 3, bevel: 0.5, extra: Dots(k.corners({ x: HXc - 14, y: HYc - 10, w: 28, d: 20 }, 3).map(([x, y]) => at([x, y, 3])), { size: 0.5, tone: "hi" }) + Ln(k.ring(HXc, HYc, 6, 3, P, 18), { tone: "faint" }) });
  cyl(HXc, HYc, 4.4, 3, 109, { tone: "mid", name: "ctrl.hmi-column", owner: "hmi", steps: 20, extra: Ln(k.sideArc(HXc, HYc, 4.4, 40, P, 12), { tone: "faint" }) });
  const HB = { x: HXc - 22, y: HYc - 4, w: 44, d: 8, r: 1.6 };
  box(HB, 112, 158, {
    tone: "hi",
    name: "ctrl.hmi-head",
    owner: "hmi",
    bevel: 0.7,
    steps: 3,
    extra:
      Ln(rectY(HYc + 4, HXc - 18, HXc + 18, 124, 154), { tone: "lo" }) +
      Ln(rectY(HYc + 4, HXc - 15, HXc + 4, 127, 144) + rectY(HYc + 4, HXc + 7, HXc + 15, 127, 131) + rectY(HYc + 4, HXc + 7, HXc + 15, 133, 137) + rectY(HYc + 4, HXc + 7, HXc + 15, 139, 143), { tone: "faint" }) +
      Ln(seg([HXc - 18, HYc + 4, 148], [HXc + 18, HYc + 4, 148]), { tone: "faint" }) +
      Ln(poly([[HXc - 13, HYc + 4, 131], [HXc - 8, HYc + 4, 136], [HXc - 4, HYc + 4, 133], [HXc + 1, HYc + 4, 141]]), { tone: "mid", free: true }) +
      Dots([-14, -8, -2, 4, 10, 16].map((dx) => at([HXc + dx, HYc + 4, 118])), { size: 0.7, tone: "hi" }),
  });
  {
    const Fe = FX(HXc + 22, 136, HYc);
    disc(Fe, 0, 3, 6.4, { tone: "mid", name: "ctrl.estop-base", owner: "hmi" });
    disc(Fe, 3, 8, 5.6, { tone: "hi", name: "ctrl.estop-button", owner: "hmi", extra: Ln(G.circleOf(Fe, 8, 3.2, P, 14), { tone: "faint" }) });
  }
}

// =============================================================================================
// THE LIT PART: barrel-zone thermocouple on the front heater band
// =============================================================================================
{
  const d = TCD;
  const xT = 71;
  const p0 = G.add3([xT, 0, ZC], G.mul3(d, 20.5));
  const end = padOn(BAND_SHAPES[0], p0, d, 10.5, 6, { name: "sensor.tc-boss", owner: "tc", tone: "mid", ring: true });
  const Fa = G.frameAlong(end, d);
  turned(Fa, [[0, 9.6], [8, 9.6]], { tone: "hi", name: "sensor.tc-adapter", owner: "tc", steps: 6, bias: 0.2, extra: Dots(G.dotsOf(Fa, 8, 7, 6, P, { all: true, phase: 0.3 }), { size: 0.5, tone: "lo" }) });
  // bayonet pins
  for (const ang of [Math.PI * 0.2, Math.PI * 1.2]) {
    const pt = G.pointOf(Fa, 4, 9.6, ang);
    const Fp = G.frameAlong(pt, G.radialOf(Fa, ang));
    disc(Fp, 0, 3, 1.1, { tone: "hi", name: "sensor.tc-pin", owner: "tc", bias: 0.3 });
  }
  // the lit body: spring-loaded probe sleeve with collars and the terminal head, one turned part
  const profile = [[8, 6], [18, 6], [18, 7.8], [23, 7.8], [23, 6], [27, 6], [27, 7.8], [32, 7.8], [32, 6], [38, 6], [38, 14], [64, 14]];
  const Fl = G.frameAlong(G.add3(end, G.mul3(d, 64)), d);
  turned(Fa, profile, {
    tone: "hi",
    lit: true,
    name: "sensor.tc-body",
    owner: "tc",
    bias: 0.3,
    inner: G.arcOf(Fa, 38, 14, P) + G.arcOf(Fa, 44, 14, P) + G.arcOf(Fa, 58, 14, P),
    extra: Ln(G.circleOf(Fl, 0, 11, P, 24) + G.circleOf(Fl, 0, 4, P, 16), { tone: "faint" }) + Dots(G.dotsOf(Fl, 0, 8, 4, P, { all: true, phase: 0.8 }), { size: 0.7, tone: "mid" }),
  });
  // cable gland on the head, pointing +x
  const head = G.add3(end, G.mul3(d, TCHS));
  const gx = head[0] + 14;
  const Fg = FX(gx, head[2], head[1]);
  disc(Fg, 0, 2, 5.4, { tone: "hi", name: "sensor.tc-gland-nut", owner: "tc", steps: 6, bias: 0.3 });
  disc(Fg, 2, 9, 3.8, { tone: "mid", name: "sensor.tc-gland", owner: "tc", bias: 0.3 });
  disc(Fg, 9, 13, 4.6, { tone: "hi", name: "sensor.tc-gland-cap", owner: "tc", bias: 0.3, extra: Ln(G.circleOf(Fg, 13, 2.3, P, 12), { tone: "faint" }) });
  const cx = gx + 13;
  const r3 = G.fillet([[cx, head[1], head[2]], [cx + 5, head[1], head[2]], [cx + 5, head[1], 104]], 5, 14, { P, tube: 1.3 });
  tubeItems("sensor.tc-cable", r3, 1.3, { tone: "mid", maxLength: 12, spacing: 1, owner: "tccable", limp: true, rims: [4.6, 1.3], touch: ["sensor.tc-gland*", "util.tray*"] });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const SECTION_RULES = [
  [/^sensor\./, "sensor"],
  [/^ctrl\./, "controls"],
  [/^stand\.hmi/, "controls"],
  [/^util\./, "utilities"],
  [/^guard\./, "structure"],
  [/^drive\./, "drive"],
  [/^load\./, "load"],
  [/^mould\./, "mould"],
  [/^clamp\./, "clamp"],
  [/^inj\./, "injection"],
  [/^stand\./, "base"],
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
    "A horizontal hydraulic injection moulding machine with the mould open. On the left a clamp unit: a rear platen, a moving platen and a fixed platen joined by four tie bars, a folded toggle linkage with a clamp cylinder behind it, and a two-half mould with a moulded plastic housing still on the moving half, seen through a safety guard cage with its sliding door parked open. On the right the injection unit: a nozzle, a barrel with four banded heater zones, a feed throat with a hopper and vacuum loader, an injection cylinder and a hydraulic screw motor, all on a bed with a pump motor at the end and an HMI on a pedestal. A single thermocouple on the front barrel heater band is the only highlighted part.",
  body,
};

writeFigure({
  name: "injection-moulding",
  title: "Injection moulding machine",
  svgOpts,
  states,
  plate: {
    fig: "Fig 16",
    title: "Injection moulding machine",
    hint: "Clamp, mould and injection unit, mould open",
    readout: "Barrel zone 1 · 238 °C · cycle 24.6 s",
    keys: [
      { mark: "lit", label: "Barrel-zone thermocouple on the front heater band: what the twin reads" },
      { mark: "raised", label: "Clamp, mould, injection unit, guards and controls" },
    ],
    caption:
      "A horizontal hydraulic injection moulding machine with the mould open and the moulded housing still on the moving half. The twin watches the thermocouple in the front barrel heater zone and flags melt-temperature drift before it shows up as short shots or warped parts. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P, {});
