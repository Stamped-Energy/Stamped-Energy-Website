// cnc-lathe: slant-bed CNC turning centre, front door open, forged flange blank in a hydraulic chuck.
// One lit part: the spindle vibration / load sensor on the headstock housing.
// Every drawn item sits inside a data-section group so one part can be recoloured (see stamped.mjs).
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const ZA = 96; // spindle centre line height
const AZ = Number(process.argv.find((a) => a.startsWith("--az="))?.split("=")[1] ?? 66);
const EL = 36;
const S2 = Math.SQRT2;

const P = k.fitProjection(
  [
    ...k.boxCorners({ x: -158, y: -100, w: 314, d: 196 }, 0, 200),
    [-240, 100, 0],
    [-240, 30, 60],
    [278, 8, 0],
    [278, 62, 60],
    [226, -124, 180],
    [126, 134, 130],
  ],
  W,
  H,
  { pad: 56, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);

const R = A.recorder(P);
const rec = R.solid;
let SEC = "base";
const sec = (name) => {
  SEC = name;
};
const FXA = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // axis along +x
const FYA = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]); // axis along +y
const FZA = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]); // axis along +z
const FSP = FXA(0, 0, ZA); // spindle axis
const FYZ = FXA(0, 0, 0); // prisms in the y-z plane, extruded along x
const FXY = FZA(0, 0, 0); // prisms in the x-y plane, extruded along z
const FXZ = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]); // prisms in the x-z plane, extruded along y

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part"), section: SEC });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 2, bevel = 0.5, extra = "", inner = "", bias = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner, lit }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
const bx = (x0, x1, y0, y1, z0, z1, opts = {}) => box({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: opts.r ?? 0.5 }, z0, z1, opts);
function cyl(cx, cy, r, z0, h, { tone = "mid", name = "cyl", owner, steps = 20, bevel = 0, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([cx, cy, z0 + h / 2], S(k.cylinder(cx, cy, r, z0, h, P, steps, bevel), { tone }) + extra, [rec(A.cylinder(cx, cy, r, z0, h, { name: id, owner }))], { bias, name: id });
}
function turned(F, profile, { tone = "mid", name = "turned", owner, extra = "", inner = "", smooth, radius, bias = 0, lit = false, steps } = {}) {
  const id = R.nameFor(name);
  const paths = G.solidOf(profile, F, P, { ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) });
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const shape = rec(A.solid(F, profile, { name: id, owner, ...(radius ? { radius } : {}) }));
  put(G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone, lit, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [shape], { bias, name: id });
  return shape;
}
function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P), { tone }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
}
// round body along +x between x0 and x1 at (y, z)
const cylX = (x0, x1, y, z, r, opts = {}) => disc(FXA(x0, y, z), 0, x1 - x0, r, opts);
// round body along +y between y0 and y1 at (x, z)
const cylY = (y0, y1, x, z, r, opts = {}) => disc(FYA(x, y0, z), 0, y1 - y0, r, opts);
function prism(F, poly, s0, s1, { tone = "mid", name = "prism", owner, extra = "", inner = "", bias = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  const cu = poly.reduce((a, p) => a + p[0], 0) / poly.length;
  const cv = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  const centre = G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.add3(G.mul3(F.u, cu), G.mul3(F.v, cv)));
  put(centre, S(G.prismOf(F, poly, s0, s1, P), { tone, lit, inner }) + extra, [rec(A.prism(F, poly, s0, s1, { name: id, owner }))], { bias, name: id });
}
const rotRect = (cu, cv, len, wid, ang) => {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [
    [-len / 2, -wid / 2],
    [len / 2, -wid / 2],
    [len / 2, wid / 2],
    [-len / 2, wid / 2],
  ].map(([a, b]) => [cu + a * c - b * s, cv + a * s + b * c]);
};
const hexPoly = (r) => Array.from({ length: 6 }, (_, i) => [r * Math.cos((i / 6) * Math.PI * 2), r * Math.sin((i / 6) * Math.PI * 2)]);
function tubeItems(name, route, r, { tone = "mid", maxLength = 30, spacing, closed = false, gaps = [], owner, ends = [true, true], rims, limp = false, caps = true, bias = 0, touch, breaks = [] } = {}) {
  const id = name;
  R.route(id, route, r, { owner: owner ?? id, gaps, closed, ends, rims, limp, touch });
  tubePieces(route, r, P, { maxLength, ...(spacing ? { spacing } : {}), closed, gaps, caps, breaks }).forEach((part, index) =>
    put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { bias, name: `${id}:${index}` }),
  );
  return id;
}

// ---- 2D face helpers ------------------------------------------------------------------------
const rectY = (y, x0, x1, z0, z1) => k.pathOf([at([x0, y, z0]), at([x1, y, z0]), at([x1, y, z1]), at([x0, y, z1])], true);
const rectX = (x, y0, y1, z0, z1) => k.pathOf([at([x, y0, z0]), at([x, y1, z0]), at([x, y1, z1]), at([x, y0, z1])], true);
const segs = (list) => list.map(([a, b]) => k.pathOf([at(a), at(b)])).join("");
const slotsY = (y, x0, x1, z0, step, count, h = 1.6) => Array.from({ length: count }, (_, i) => rectY(y, x0, x1, z0 + i * step, z0 + i * step + h)).join("");
const byDepth = (list) => [...list].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

// ---- slant bed geometry ---------------------------------------------------------------------
// The ways lie on a plane through (y -8, z 40) rising toward the back at 45 degrees. s runs up the slant, t is height above it.
const sl = (s, t) => [-34 + (-s + t) / S2, 40 + (s + t) / S2];
const slPoly = (s0, s1, t0, t1) => [sl(s0, t0), sl(s1, t0), sl(s1, t1), sl(s0, t1)];
const slProfile = (list) => list.map(([s, t]) => sl(s, t));
const TUR = sl(75, 66); // turret axis (y, z)
const [TY, TZ] = TUR;

// =============================================================================================
// BASE: frame, levelling jacks
// =============================================================================================
sec("base");
const BASEP = { x: -158, y: -100, w: 314, d: 196, r: 4 };
const halo = [section("base", `<path class="iso-halo" d="${k.haloOf(BASEP, 0, 16, P)}"/>`)];
box(BASEP, 6, 16, {
  tone: "lo",
  name: "stand.base",
  bevel: 1.2,
  steps: 4,
  extra: Ln(k.planOutline(k.insetPlan(BASEP, 5), 16, P), { tone: "faint" }) + Dots(k.corners(BASEP, 8).map(([x, y]) => at([x, y, 16])), { size: 0.55, tone: "mid" }),
  inner: Ln(k.sideSeam(BASEP, 11, P, 4), { tone: "faint" }),
});
for (const x of [-130, 0, 130]) {
  bx(x - 13, x + 13, 96, 108, 8, 13, { tone: "mid", name: "stand.ear", bevel: 0.4, extra: Dots([at([x, 102, 13])], { size: 0.5, tone: "hi" }) });
  cyl(x, 102, 7, 0, 1.6, { tone: "lo", name: "stand.foot-pad", steps: 16 });
  cyl(x, 102, 2.2, 1.6, 6.4, { tone: "mid", name: "stand.jack", steps: 12 });
  cyl(x, 102, 4, 8, 0.1, { tone: "mid", name: "stand.jack-seat", steps: 12 });
}
for (const x of [-146, 80]) {
  bx(x - 13, x + 13, -118, -100, 8, 13, { tone: "mid", name: "stand.ear", bevel: 0.4 });
  cyl(x, -108, 7, 0, 1.6, { tone: "lo", name: "stand.foot-pad", steps: 16 });
  cyl(x, -108, 2.2, 1.6, 6.4, { tone: "mid", name: "stand.jack", steps: 12 });
}

// =============================================================================================
// STRUCTURE: slant bed, guides, way covers
// =============================================================================================
sec("structure");
bx(-150, -86, -92, 84, 16, 44, { tone: "lo", name: "bed.pad", owner: "bed", bevel: 0.8, r: 2, extra: Ln(rectY(84, -142, -94, 22, 38), { tone: "faint" }) });
bx(-86, 146, 58, 84, 16, 62, {
  tone: "mid",
  name: "bed.front",
  owner: "bed",
  bevel: 0.8,
  r: 1,
  extra: Ln(k.planOutline({ x: -80, y: 62, w: 220, d: 18, r: 1 }, 62, P, 2), { tone: "faint" }) + Dots([-70, -20, 30, 80, 130].map((x) => at([x, 71, 62])), { size: 0.5, tone: "hi" }),
});
bx(-86, 146, -34, 58, 16, 28, { tone: "lo", name: "bed.trough", owner: "bed", bevel: 0.6, r: 1 });
prism(FYZ, [[-34, 16], [-34, 40], sl(79, 0), [-92, 96], [-92, 16]], -86, 146, { tone: "mid", name: "bed.slant", owner: "bed", extra: "" });
for (const [s0, s1] of [
  [8, 16],
  [56, 64],
]) {
  prism(FYZ, slPoly(s0, s1, 0, 6), -84, 146, { tone: "hi", name: "bed.guide", owner: "bed" });
}
// telescopic way covers over the screw bay, stepping down toward the saddle
const covers = [
  [-84, -62, 11],
  [-62, -46, 9.6],
  [-46, -34, 8.2],
  [-34, -24, 7],
  [-24, 22, 6],
];
for (const [x0, x1, h] of covers) prism(FYZ, slPoly(20, 52, 0, h), x0, x1, { tone: "mid", name: "bed.cover", owner: "bed" });
for (const [x0, x1, h] of [
  [86, 90, 7],
  [124, 146, 10],
]) prism(FYZ, slPoly(20, 52, 0, h), x0, x1, { tone: "mid", name: "bed.cover", owner: "bed" });

// =============================================================================================
// STRUCTURE: enclosure (sheet metal, front cut away)
// =============================================================================================
const WALL = 198;
const CUT = 148;
const enc = (x0, x1, y0, y1, z0, z1, opts = {}) => bx(x0, x1, y0, y1, z0, z1, { tone: "mid", owner: "encl", bevel: 0.3, r: 0.4, ...opts });
// left end wall
enc(-154, -150, -98, -30, 16, WALL, { name: "encl.wall-l1", extra: Ln(rectX(-150, -92, -36, 24, 190), { tone: "faint" }) });
enc(-154, -150, -30, 92, 16, CUT, { name: "encl.wall-l2", extra: Ln(rectX(-150, -24, 84, 24, 140), { tone: "faint" }) });
// back wall with rivet rows
enc(-150, 150, -98, -94, 16, WALL, { name: "encl.wall-b", extra: Ln(rectY(-94, -142, 142, 24, 190), { tone: "faint" }) + Dots([-140, -60, 20, 100, 140].flatMap((x) => [30, 60, 90, 120, 150, 184].map((z) => at([x, -94, z]))), { size: 0.4, tone: "lo" }) });
// right end wall, opening for the chip conveyor
enc(150, 154, 52, 92, 16, CUT, { name: "encl.wall-r1", extra: Ln(rectX(154, 56, 88, 24, 140), { tone: "faint" }) });
enc(150, 154, -98, -30, 16, WALL, { name: "encl.wall-r2", extra: Ln(rectX(154, -92, -36, 24, 190), { tone: "faint" }) });
enc(150, 154, -30, 12, 16, CUT, { name: "encl.wall-r4", extra: Ln(rectX(154, -24, 6, 24, 140), { tone: "faint" }) });
enc(150, 154, 12, 52, 62, CUT, { name: "encl.wall-r3", extra: Ln(rectX(154, 16, 48, 68, 140), { tone: "faint" }) });
// roof over the back half only: the front half is cut away
enc(-154, 154, -98, -30, 192, WALL, { name: "encl.roof", bevel: 0.5, steps: 2, extra: Ln(k.planOutline({ x: -146, y: -90, w: 292, d: 52, r: 1 }, WALL, P, 2), { tone: "faint" }) + Dots(k.corners({ x: -154, y: -98, w: 308, d: 68 }, 5).map(([x, y]) => at([x, y, WALL])), { size: 0.5, tone: "hi" }) });
// front skirt with service doors, louvres, handles
enc(-150, 150, 88, 92, 16, 62, {
  name: "encl.skirt",
  extra:
    Ln(rectY(92, -142, -60, 22, 56) + rectY(92, -54, 40, 22, 56) + rectY(92, 46, 142, 22, 56), { tone: "faint" }) +
    Ln(slotsY(92, -134, -112, 26, 4.6, 6, 1.6) + slotsY(92, 100, 134, 26, 4.6, 6, 1.6), { tone: "lo" }) +
    Dots([-141, -61, -53, 41, 47, 141].flatMap((x) => [23, 55].map((z) => at([x, 92, z]))), { size: 0.45, tone: "mid" }),
});
for (const x of [-56, 44]) {
  bx(x - 1.2, x + 1.2, 92, 94, 36, 46, { tone: "hi", name: "encl.handle", owner: "encl", bevel: 0.3, r: 0.4 });
}
// front frame: left post, door track, fixed right panel, sliding door
enc(-154, -146, 88, 96, 62, WALL, { name: "encl.post-l", extra: Dots([at([-150, 96, 70]), at([-150, 96, 110]), at([-150, 96, 150]), at([-150, 96, 190])], { size: 0.45, tone: "hi" }) });
enc(-146, 154, 92, 96, 62, 65, { name: "encl.sill", tone: "hi", bevel: 0.3, extra: Ln(k.segment([-146, 96, 63.5], [154, 96, 63.5], P), { tone: "faint" }) });
enc(34, 150, 88, 92, 62, 148, { name: "encl.panel-fixed", extra: Ln(rectY(92, 38, 146, 66, 144), { tone: "faint" }) });
enc(30, 154, 92, 98, 142, 148, { name: "encl.rail", tone: "hi", extra: Dots([40, 70, 100, 130].map((x) => at([x, 98, 145])), { size: 0.5, tone: "mid" }) });
// sliding door, slid open to the right
{
  const x0 = 34;
  const x1 = 146;
  enc(x0, x0 + 12, 92, 96, 65, 142, { name: "door.stile", tone: "mid" });
  enc(x1 - 12, x1, 92, 96, 65, 142, { name: "door.stile", tone: "mid" });
  enc(x0 + 12, x1 - 12, 92, 96, 65, 84, { name: "door.rail", tone: "mid", extra: Ln(rectY(96, x0 + 18, x1 - 18, 69, 80), { tone: "faint" }) + Ln(slotsY(96, x0 + 24, x1 - 24, 71, 4, 2, 1.4), { tone: "lo" }) });
  enc(x0 + 12, x1 - 12, 92, 96, 120, 142, { name: "door.rail", tone: "mid", extra: Ln(rectY(96, x0 + 18, x1 - 18, 124, 138), { tone: "faint" }) });
  // window: frame lip and pane
  bx(x0 + 12, x1 - 12, 92.4, 95.6, 84, 120, { tone: "faint", name: "door.pane", owner: "encl", bevel: 0.1, r: 0.2, extra: Ln(segs([[[50, 95.6, 90], [62, 95.6, 112]], [[68, 95.6, 90], [80, 95.6, 112]]]), { tone: "lo", free: true }) });
  for (const [a, b, c, d2] of [[x0 + 12, x1 - 12, 84, 86], [x0 + 12, x1 - 12, 118, 120], [x0 + 12, x0 + 14, 86, 118], [x1 - 14, x1 - 12, 86, 118]]) bx(a, b, 96, 97.5, c, d2, { tone: "hi", name: "door.lip", owner: "encl", bevel: 0.15, r: 0.2 });
  // handle bar on the leading stile
  for (const z of [92, 112]) cylY(96, 100, x0 + 6, z, 1.3, { tone: "hi", name: "door.handle-post", owner: "encl", steps: 10 });
  cyl(x0 + 6, 100, 1.7, 90, 24, { tone: "hi", name: "door.handle", owner: "encl", steps: 12 });
}

// roof exhaust duct (mist collector outlet)
sec("utilities");
cyl(-84, -56, 15, 198, 6, { tone: "mid", name: "duct.collar", owner: "duct", steps: 28, extra: Dots(G.dotsOf(FZA(-84, -56, 204), 0, 12.4, 8, P, { all: true }), { size: 0.45, tone: "hi" }) });
cyl(-84, -56, 11.5, 204, 22, { tone: "mid", name: "duct.stack", owner: "duct", steps: 24, extra: Ln(k.sideArc(-84, -56, 11.5, 214, P, 14), { tone: "faint" }) });
cyl(-84, -56, 14, 226, 3, { tone: "hi", name: "duct.cap", owner: "duct", steps: 24 });

// =============================================================================================
// SPINDLE: headstock, nose, hydraulic chuck
// =============================================================================================
sec("spindle");
bx(-148, -92, -54, 54, 44, 150, {
  tone: "hi",
  name: "head.body",
  owner: "head",
  bevel: 1,
  r: 3,
  steps: 3,
  extra:
    Ln(rectX(-92, -44, 44, 52, 140), { tone: "faint" }) +
    Ln(rectY(54, -140, -100, 56, 138), { tone: "faint" }) +
    Dots([-46, 46].flatMap((y) => [54, 138].map((z) => at([-92, y, z]))), { size: 0.5, tone: "hi" }) +
    Dots([-134, -106].flatMap((x) => [60, 132].map((z) => at([x, 54, z]))), { size: 0.5, tone: "hi" }),
  inner: Ln(k.sideSeam({ x: -148, y: -54, w: 56, d: 108, r: 3 }, 96, P, 3), { tone: "faint" }),
});
// top cover plate and oil sight glass
bx(-140, -100, 8, 36, 150, 152, { tone: "mid", name: "head.cover", owner: "head", bevel: 0.3, r: 1, extra: Dots(k.corners({ x: -140, y: 8, w: 40, d: 28 }, 3).map(([x, y]) => at([x, y, 152])), { size: 0.5, tone: "hi" }) + Ln(k.planOutline(k.insetPlan({ x: -140, y: 8, w: 40, d: 28, r: 1 }, 6), 152, P, 2), { tone: "faint" }) });
{
  const F = FYA(-120, 54, 70);
  disc(F, 0, 1.4, 6.5, { tone: "mid", name: "head.sight-ring", owner: "head" });
  disc(F, 1.4, 2.2, 4.6, { tone: "hi", name: "head.sight-glass", owner: "head", extra: Ln(G.circleOf(F, 2.2, 3, P, 14), { tone: "faint" }) });
}
// nameplate on the front face of the headstock
bx(-136, -112, 54, 55, 112, 124, { tone: "hi", name: "head.nameplate", owner: "head", bevel: 0.2, r: 0.3, extra: Ln(segs([[[-133, 55, 120], [-118, 55, 120]], [[-133, 55, 117.5], [-115, 55, 117.5]], [[-133, 55, 115], [-120, 55, 115]]]), { tone: "lo", free: true }) });
// headstock flange, spindle nose, small chuck with three stepped jaws
turned(FSP, [[-92, 44], [-86, 44]], { tone: "mid", name: "head.nose-ring", owner: "head", extra: Dots(G.dotsOf(FSP, -86, 39, 12, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "hi" }), inner: G.arcOf(FSP, -89, 44, P) });
turned(FSP, [[-86, 30], [-78, 30]], { tone: "hi", name: "head.nose", owner: "head", extra: Ln(G.arcOf(FSP, -82, 30, P), { tone: "faint" }) });
turned(FSP, [[-78, 34], [-76, 36], [-58, 36]], {
  tone: "hi",
  name: "chuck.body",
  owner: "chuck",
  smooth: false,
  extra: Ln(G.arcOf(FSP, -70, 36, P) + G.arcOf(FSP, -64, 36, P), { tone: "faint" }) + Dots(G.dotsOf(FSP, -58, 31, 12, P, { all: true, phase: 0.26 }), { size: 0.55, tone: "mid" }) + Ln(G.circleOf(FSP, -58, 27.6, P, 40), { tone: "faint" }),
});
disc(FSP, -58, -56, 13, { tone: "lo", name: "chuck.plug", owner: "chuck", extra: Ln(G.circleOf(FSP, -56, 2, P, 12) + G.circleOf(FSP, -56, 4.6, P, 16) + G.circleOf(FSP, -56, 7.2, P, 20) + G.circleOf(FSP, -56, 9.6, P, 24) + G.spokesOf(FSP, -56, 2, 9.6, 16, P, { phase: 0.1 }), { tone: "mid" }) });
for (const a of [90, 210, 330]) {
  const ang = a * DEG;
  const dir = [Math.cos(ang), Math.sin(ang)];
  const at2 = (r, o, x) => at([x, dir[0] * r - dir[1] * o, ZA + dir[1] * r + dir[0] * o]);
  prism(FYZ, rotRect(dir[0] * 33.5, ZA + dir[1] * 33.5, 15, 15, ang), -58, -51, { tone: "hi", name: "chuck.jaw-base", owner: "chuck", extra: Dots([at2(37, -4, -51), at2(37, 4, -51)], { size: 0.5, tone: "mid" }) });
  prism(FYZ, rotRect(dir[0] * 27, ZA + dir[1] * 27, 10, 9, ang), -51, -45, { tone: "hi", name: "chuck.jaw-step", owner: "chuck" });
}

// =============================================================================================
// DRIVE: main spindle motor on the headstock
// =============================================================================================
sec("drive");
bx(-146, -100, -44, -8, 150, 152, { tone: "lo", name: "motor.plate", owner: "motor", bevel: 0.3, r: 1, extra: Dots(k.corners({ x: -146, y: -44, w: 46, d: 36 }, 3).map(([x, y]) => at([x, y, 152])), { size: 0.5, tone: "mid" }) });
{
  const MY = -26;
  const MZ = 171;
  const FM = FXA(0, MY, MZ);
  turned(FM, [[-136, 19], [-104, 19]], { tone: "mid", name: "motor.frame", owner: "motor", extra: Faded(G.ribsOf(FM, -136, -104, 19, 44, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  const dome = [];
  const R1 = 13;
  const R2 = 19.5;
  const sw = 6;
  for (let i = 0; i <= 12; i++) {
    const th = (i / 12) * (Math.PI / 2);
    dome.push([-142 - sw * Math.cos(th), R1 + (R2 - R1) * Math.sin(th), i && i < 12 ? 1 : 0]);
  }
  turned(FM, [...dome, [-136, R2]], { tone: "mid", name: "motor.cowl", owner: "motor", smooth: true, extra: Ln(slotsOnFrame(FM, -145, -139, R2, 18, 9, 0.1, 0.25), { tone: "lo" }) });
  turned(FM, [[-104, 20.5], [-100, 20.5]], { tone: "mid", name: "motor.shield", owner: "motor", extra: Dots(G.dotsOf(FM, -100, 18, 8, P, { all: true }), { size: 0.5, tone: "hi" }) });
  // terminal box on the viewer side, with gland
  bx(-126, -108, -7, 6, 161, 178, { tone: "mid", name: "motor.tbox", owner: "motor", bevel: 0.5, r: 1.5, extra: Ln(rectY(6, -123, -111, 164, 175), { tone: "faint" }) + Dots([at([-124, 6, 164]), at([-110, 6, 164]), at([-124, 6, 175]), at([-110, 6, 175])], { size: 0.45, tone: "hi" }) });
  cylY(6, 10, -117, 168, 3.2, { tone: "hi", name: "motor.gland", owner: "motor", steps: 12, extra: Ln(G.circleOf(FYA(-117, 10, 168), 0, 1.6, P, 12), { tone: "faint" }) });
}
function slotsOnFrame(F, s0, s1, r, count, span, phase = 0, least = 0.3) {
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

// =============================================================================================
// LOAD: forged flange blank gripped by the jaws
// =============================================================================================
sec("load");
const TIPR = 34; // flange radius plus clearance
{
  const piece = (name, prof, extra, centre) => {
    const paths = G.lathe(prof, FSP, P, { smooth: false });
    const id = R.nameFor(name);
    const shape = rec(A.body(FSP, prof, { name: id, owner: "work" }));
    put([centre, 0, ZA], S(paths, { tone: "hi" }) + extra, [shape], { name: id });
  };
  piece("work.hub", [[-56, 10], [-56, 22], [-45, 22], [-45, 10]], Ln(G.arcOf(FSP, -50, 22, P), { tone: "faint" }), -50.5);
}

// =============================================================================================
// TURRET: saddle, cross slide, 12-station disc, tools
// =============================================================================================
sec("turret");
prism(FYZ, slPoly(2, 70, 6, 18), 26, 84, { tone: "mid", name: "turret.saddle", owner: "turret" });
for (const x of [24, 84]) prism(FYZ, slPoly(2, 70, 6, 18), x === 24 ? 24 : 84, x === 24 ? 26 : 86, { tone: "hi", name: "turret.wiper", owner: "turret" });
for (const [x0, x1] of [[26, 32], [76, 82]]) prism(FYZ, slPoly(24, 96, 18, 22), x0, x1, { tone: "hi", name: "turret.xguide", owner: "turret" });
prism(FYZ, slPoly(30, 100, 22, 28), 32, 76, { tone: "mid", name: "turret.xslide", owner: "turret" });
prism(FYZ, slPoly(52, 98, 28, 47), 24, 50, { tone: "mid", name: "turret.mount", owner: "turret", extra: Dots([[28, 58], [46, 58], [28, 92], [46, 92]].map(([x, ss]) => at([x, ...sl(ss, 47)])), { size: 0.5, tone: "hi" }) });
let CHIPS = "";
const curl = (x0, y0, z0, turns, rad, phase) => {
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const ph = phase + (i / 28) * turns * Math.PI * 2;
    pts.push(at([x0 + rad * Math.cos(ph) * 0.6 - i * 0.08, y0 + rad * Math.sin(ph) * 0.5 - i * 0.12, z0 - i * 0.55 + rad * Math.sin(ph) * 0.4]));
  }
  return k.pathOf(pts);
};
const PHI0 = Math.atan2(ZA - TZ, 0 - TY);
const dirK = (kk) => [Math.cos(PHI0 + kk * 30 * DEG), Math.sin(PHI0 + kk * 30 * DEG)];
const AP = 24;
{
  const FT = FXA(0, TY, TZ);
  turned(FT, [[22, 19], [44, 19]], { tone: "hi", name: "turret.housing", owner: "turret", extra: Ln(G.arcOf(FT, 28, 19, P) + G.arcOf(FT, 38, 19, P), { tone: "faint" }) });
  turned(FT, [[44, 15], [64, 15]], { tone: "mid", name: "turret.servo", owner: "turret", extra: Faded(G.ribsOf(FT, 44, 64, 15, 26, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  turned(FT, [[64, 10], [70, 10]], { tone: "hi", name: "turret.encoder", owner: "turret", extra: Ln(G.circleOf(FT, 70, 6, P, 18), { tone: "faint" }) + Dots(G.dotsOf(FT, 70, 8, 4, P, { all: true, phase: 0.4 }), { size: 0.4, tone: "lo" }) });
  // 12-sided disc with flat station faces
  const RV = AP / Math.cos(15 * DEG);
  const poly = Array.from({ length: 12 }, (_, i) => {
    const a = PHI0 + (15 + 30 * i) * DEG;
    return [TY + RV * Math.cos(a), TZ + RV * Math.sin(a)];
  });
  prism(FYZ, poly, 8, 22, { tone: "hi", name: "turret.disc", owner: "turret", extra: Dots(Array.from({ length: 12 }, (_, i) => { const d = dirK(i); return at([22, TY + 21.8 * d[0], TZ + 21.8 * d[1]]); }), { size: 0.55, tone: "mid" }) });
  const holder = (kk) => {
    const d = dirK(kk);
    const ang = PHI0 + kk * 30 * DEG;
    prism(FYZ, rotRect(TY + d[0] * 30.5, TZ + d[1] * 30.5, 13, 14, ang), 8, 22, { tone: "mid", name: "tool.holder", owner: "turret", extra: Dots([at([22, TY + d[0] * 30.5 - d[1] * 3.5, TZ + d[1] * 30.5 + d[0] * 3.5]), at([22, TY + d[0] * 30.5 + d[1] * 3.5, TZ + d[1] * 30.5 - d[0] * 3.5])], { size: 0.5, tone: "hi" }) });
    return { d, ang };
  };
  const pt = (d, r) => [TY + d[0] * r, TZ + d[1] * r];
  // 0: square-shank OD tool with insert, tip almost touching the flange
  {
    const { d, ang } = holder(0);
    prism(FYZ, rotRect(...pt(d, 19), 14, 14, ang), -6, 8, { tone: "mid", name: "od.block", owner: "turret", extra: Dots([at([-6, ...pt(d, 22).map((v, i) => v + (i ? 3.5 * d[0] : -3.5 * d[1]))]), at([-6, ...pt(d, 22).map((v, i) => v + (i ? -3.5 * d[0] : 3.5 * d[1]))])], { size: 0.5, tone: "hi" }) });
    const [cy, cz] = pt(d, 18.5);
    prism(FYZ, rotRect(cy, cz, 9, 9, ang), -44, -6, { tone: "hi", name: "od.shank", owner: "turret" });
    const [iy, iz] = pt(d, 24.25);
    const [ty, tz] = pt(d, 25.5);
    prism(FYZ, rotRect(iy, iz, 2.5, 6, ang), -44, -38, { tone: "mid", name: "od.insert", owner: "turret" });
    CHIPS = Ln(curl(-42, ty - 1, tz - 3, 2.5, 2.2, 0) + curl(-46, ty - 2, tz - 4, 2, 1.8, 1.6) + curl(-39, ty - 1, tz - 5, 1.6, 1.6, 3.1), { tone: "mid", free: true });
  }
  // 1: boring-bar holder
  {
    const { d } = holder(1);
    const [by, bz] = pt(d, 31);
    cylX(-30, 12, by, bz, 4.5, { tone: "hi", name: "bar.shank", owner: "turret", steps: 16, extra: Ln(G.arcOf(FXA(0, by, bz), -22, 4.5, P), { tone: "faint" }) });
  }
  // 2: twist drill
  {
    const { d } = holder(2);
    const [dy, dz] = pt(d, 31);
    const FD = FXA(0, dy, dz);
    turned(FD, [[-52, 5.5], [12, 5.5]], { tone: "hi", name: "drill.body", owner: "turret", extra: Ln(G.ribsOf(FD, -52, 12, 5.5, 7, P, { twist: 1.1, phase: 0.2, least: 0.05 }), { tone: "lo" }) });
  }
  // 5: grooving tool at the back
  {
    const { d, ang } = holder(5);
    const [gy, gz] = pt(d, 32.5);
    prism(FYZ, rotRect(gy, gz, 8, 8, ang), -38, 12, { tone: "hi", name: "groove.shank", owner: "turret" });
    const [ay, az] = pt(d, 27.5);
    prism(FYZ, rotRect(ay, az, 2.5, 3, ang), -40, -34, { tone: "mid", name: "groove.insert", owner: "turret" });
  }
  // blanking caps on the other stations
  for (const kk of [3, 4, 6, 7, 8, 9, 10, 11]) {
    const d = dirK(kk);
    const Fc = G.frameAlong([15, TY + AP * d[0], TZ + AP * d[1]], [0, d[0], d[1]]);
    disc(Fc, 0, 3, 5.5, { tone: "mid", name: "turret.cap", owner: "turret", steps: 14, extra: Ln(G.circleOf(Fc, 3, 2.6, P, 12), { tone: "faint" }) });
  }
}
sec("load");
{
  const prof = [[-45, 10], [-45, 32], [-37, 32], [-37, 10]];
  const id = R.nameFor("work.flange");
  put([-41, 0, ZA], S(G.lathe(prof, FSP, P, { smooth: false }), { tone: "hi" }) + Dots(G.dotsOf(FSP, -37, 26, 6, P, { all: true, phase: 0.3 }), { size: 0.95, tone: "lo" }) + Ln(G.circleOf(FSP, -37, 10.6, P, 24) + G.circleOf(FSP, -37, 29.4, P, 40), { tone: "faint" }) + CHIPS, [rec(A.body(FSP, prof, { name: id, owner: "work" }))], { name: id });
}
// coolant nozzle on a loc-line, fed from the roof plate, aimed at the cut
sec("utilities");
bx(-72, -60, -36, -24, 190, 192, { tone: "hi", name: "cool.plate", owner: "cool", bevel: 0.2, r: 0.8, extra: Dots([at([-70, -34, 190]), at([-62, -26, 190])], { size: 0.4, tone: "lo" }) });
{
  const route = G.fillet([[-66, -30, 190], [-66, -30, 170], [-58, -22, 152], [-52, -18, 142]], 5, 10, { P, tube: 1.6 });
  tubeItems("cool.hose", route, 1.6, { tone: "mid", maxLength: 8, spacing: 1, owner: "cool.hose", ends: [true, true], rims: [2.6, 1.6], breaks: [10, 20, 30].filter((b) => b < G.pathLength(route)) });
  const FN = G.frameAlong([-52, -18, 142], G.tangentAlong(route, G.pathLength(route)));
  disc(FN, 0, 5, 2.2, { tone: "hi", name: "cool.nozzle", owner: "cool", steps: 10 });
}
// =============================================================================================
// STRUCTURE: tailstock on the ways
// =============================================================================================
sec("structure");
prism(FYZ, slPoly(4, 52, 6, 14), 90, 122, { tone: "mid", name: "tail.base", owner: "tail" });
prism(FYZ, [sl(10, 14), sl(52, 14), [-27, 72], [27, 72], [27, 118], [-30, 118]].map((p, i, a) => p), 94, 120, { tone: "hi", name: "tail.body", owner: "tail", extra: "" });
turned(FXA(0, 0, ZA), [[68, 10], [94, 10]], { tone: "hi", name: "tail.quill", owner: "tail", extra: Ln(G.arcOf(FXA(0, 0, ZA), 72, 10, P), { tone: "faint" }) });
turned(FXA(0, 0, ZA), [[58, 1.6], [68, 8], [68, 10]], { tone: "mid", name: "tail.centre", owner: "tail" });
{
  const F = FXA(120, 0, ZA);
  disc(F, 0, 3, 5, { tone: "mid", name: "tail.hub", owner: "tail", extra: Ln(G.circleOf(F, 3, 2.4, P, 12), { tone: "faint" }) });
  disc(F, 3, 5, 13, { tone: "mid", name: "tail.wheel", owner: "tail", extra: Dots(G.dotsOf(F, 5, 9, 6, P, { all: true }), { size: 0.5, tone: "hi" }) });
}

// =============================================================================================
// CHIP CONVEYOR: trough under the work zone, incline out of the right end, chip bin
// =============================================================================================
sec("chip-conveyor");
bx(-84, 166, 22, 50, 28, 39.2, {
  tone: "mid",
  name: "chip.trough",
  owner: "chip",
  bevel: 0.4,
  r: 0.6,
  extra: Ln(Array.from({ length: 38 }, (_, i) => k.segment([-80 + i * 6.5, 22, 39.2], [-80 + i * 6.5, 50, 39.2], P)).join(""), { tone: "lo" }),
  inner: Ln(k.sideSeam({ x: -84, y: 22, w: 250, d: 28, r: 0.6 }, 33.5, P, 2), { tone: "faint" }),
});
{
  const nrm = [-0.669, 0.743];
  const dirv = [0.743, 0.669];
  const bottom = (t) => [170 + dirv[0] * t, 28 + dirv[1] * t];
  const cleats = Array.from({ length: 12 }, (_, i) => {
    const [bx0, bz0] = bottom(6 + i * 5);
    return k.segment([bx0, 50, bz0], [bx0 + nrm[0] * 11, 50, bz0 + nrm[1] * 11], P);
  }).join("");
  prism(FXZ, [[166, 28], [170, 28], [230, 82], [222.64, 90.17], [166, 39.2]], 22, 50, { tone: "mid", name: "chip.incline", owner: "chip", extra: Ln(cleats, { tone: "lo" }) });
  const F = FYA(226.3, 20, 86.1);
  disc(F, 0, 32, 11, { tone: "hi", name: "chip.sprocket", owner: "chip", extra: Ln(G.circleOf(FYA(226.3, 52, 86.1), 0, 7, P, 20), { tone: "faint" }) });
  const F2 = FYA(226.3, 52, 86.1);
  disc(F2, 0, 4, 13, { tone: "mid", name: "chip.cap", owner: "chip", extra: Dots(G.dotsOf(F2, 4, 10.4, 8, P, { all: true }), { size: 0.45, tone: "hi" }) });
  const FM2 = FYA(226.3, 56, 86.1);
  turned(FM2, [[0, 9], [24, 9]], { tone: "mid", name: "chip.motor", owner: "chip", extra: Faded(G.ribsOf(FM2, 0, 24, 9, 24, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  turned(FM2, [[24, 6], [30, 6]], { tone: "hi", name: "chip.motor-cap", owner: "chip", extra: Ln(G.circleOf(FM2, 30, 3.2, P, 14), { tone: "faint" }) });
  for (const y of [26, 46]) {
    cyl(190, y, 3.5, 2, 44, { tone: "mid", name: "stand.chip-leg", owner: "chip", steps: 14, extra: Ln(k.sideArc(190, y, 3.5, 24, P, 10), { tone: "faint" }) });
    bx(183, 197, y - 7, y + 7, 0, 2, { tone: "lo", name: "stand.chip-foot", owner: "chip", bevel: 0.3, r: 1 });
  }
}
// bin on casters
{
  const bin = (x0, x1, y0, y1, z0, z1, extra = "") => bx(x0, x1, y0, y1, z0, z1, { tone: "mid", name: "bin.wall", owner: "bin", bevel: 0.3, r: 0.4, extra });
  bx(210, 270, 4, 60, 10, 13, { tone: "lo", name: "bin.floor", owner: "bin", bevel: 0.4, r: 1 });
  bin(210, 270, 57, 60, 13, 58, Ln(rectY(60, 216, 264, 20, 40) + slotsY(60, 228, 258, 46, 4, 2, 1.6), { tone: "faint" }));
  bin(210, 270, 4, 7, 13, 58);
  bin(210, 213, 7, 57, 13, 58);
  bin(267, 270, 7, 57, 13, 58, Ln(rectX(270, 12, 52, 20, 52), { tone: "faint" }));
  for (const [x0, x1, y0, y1] of [[208, 272, 2, 7], [208, 272, 57, 62], [208, 213, 7, 57], [267, 272, 7, 57]]) bx(x0, x1, y0, y1, 56, 60, { tone: "hi", name: "bin.rim", owner: "bin", bevel: 0.3, r: 0.4 });
  for (const [x, y] of [[218, 10], [262, 10], [218, 54], [262, 54]]) {
    cyl(x, y, 1.6, 2, 8, { tone: "mid", name: "bin.caster-fork", owner: "bin", steps: 10 });
    cylX(x - 3, x + 3, y, 5, 5, { tone: "lo", name: "stand.caster", owner: "bin", steps: 14 });
  }
  const FP = FZA(243, 32, 13);
  turned(FP, [[0, 23], [8, 21], [20, 16], [32, 10], [42, 5], [49, 0.8]], { tone: "mid", name: "chip.pile", owner: "bin", smooth: false, extra: Dots([[-8, 4, 26], [6, -10, 22], [12, 6, 18], [-14, -6, 14], [0, 12, 30], [-4, -2, 44], [8, 12, 12], [-10, 14, 8], [10, -4, 34], [-6, 8, 38]].map(([x, y, z]) => at([243 + x, 32 + y, 13 + z])), { size: 0.7, tone: "lo" }) });
}

// =============================================================================================
// UTILITIES: coolant tank and pump, hydraulic power unit
// =============================================================================================
sec("utilities");
// coolant tank, right back (behind the chip bin)
{
  const cy = -35; // tank centre line in y
  const tank = (x0, x1, y0, y1, z0, z1, name, extra = "") => bx(x0, x1, cy + y0, cy + y1, z0, z1, { tone: "mid", name, owner: "cool-tank", bevel: 0.6, r: 1.5, extra });
  tank(172, 236, -21, 21, 6, 48, "cooltank.body", Ln(rectY(cy + 21, 178, 230, 12, 42), { tone: "faint" }) + Dots([178, 230].flatMap((x) => [12, 42].map((z) => at([x, cy + 21, z]))), { size: 0.45, tone: "hi" }));
  tank(170, 238, -23, 23, 48, 51, "cooltank.lid", Ln(k.planOutline({ x: 176, y: cy - 17, w: 56, d: 34, r: 1 }, 51, P, 2), { tone: "faint" }) + Dots(k.corners({ x: 170, y: cy - 23, w: 68, d: 46 }, 3).map(([x, y]) => at([x, y, 51])), { size: 0.5, tone: "hi" }));
  bx(212, 230, cy - 15, cy + 5, 51, 54, { tone: "hi", name: "cooltank.hatch", owner: "cool-tank", bevel: 0.3, r: 1, extra: Dots(k.corners({ x: 212, y: cy - 15, w: 18, d: 20 }, 2.4).map(([x, y]) => at([x, y, 54])), { size: 0.45, tone: "mid" }) });
  bx(232, 236, cy - 7, cy + 7, 14, 44, { tone: "faint", name: "cooltank.gauge", owner: "cool-tank", bevel: 0.2, r: 0.5 });
  for (const [x, y] of [[180, -15], [230, -15], [180, 15], [230, 15]]) cyl(x, cy + y, 4.5, 0, 6, { tone: "mid", name: "stand.cool-foot", owner: "cool-tank", steps: 12 });
  const FPm = FZA(192, cy, 51);
  disc(FPm, 0, 4, 15, { tone: "mid", name: "coolpump.flange", owner: "cool-tank", extra: Dots(G.dotsOf(FPm, 4, 12.4, 8, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "hi" }) });
  turned(FPm, [[4, 11], [30, 11]], { tone: "hi", name: "coolpump.motor", owner: "cool-tank", extra: Faded(G.ribsOf(FPm, 4, 30, 11, 30, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  turned(FPm, [[30, 9], [36, 9]], { tone: "mid", name: "coolpump.cowl", owner: "cool-tank", extra: Ln(slotsOnFrame(FPm, 31, 35, 9, 14, 12, 0.1, 0.1), { tone: "lo" }) });
  bx(203, 215, cy - 6, cy + 6, 62, 74, { tone: "mid", name: "coolpump.tbox", owner: "cool-tank", bevel: 0.5, r: 1.2 });
  cylX(176, 182, cy, 62, 5.5, { tone: "hi", name: "coolpump.outlet", owner: "cool-tank", steps: 14, extra: Ln(G.circleOf(FXA(176, cy, 62), 0, 3.2, P, 12), { tone: "faint" }) });
  bx(154, 158, cy - 8, cy + 8, 52, 72, { tone: "hi", name: "cool.wall-plate", owner: "cool-tank", bevel: 0.3, r: 1, extra: Dots([[-4, 56], [4, 56], [-4, 68], [4, 68]].map(([o, z]) => at([158, cy + o, z])), { size: 0.45, tone: "mid" }) });
  tubeItems("cool.pipe", [[158, cy, 62], [176, cy, 62]], 3.2, { tone: "mid", maxLength: 30, owner: "cool.pipe", rims: [3.2, 3.2] });
}
// hydraulic power unit, left front
{
  const t = (x0, x1, y0, y1, z0, z1, name, extra = "") => bx(x0, x1, y0, y1, z0, z1, { tone: "mid", name, owner: "hyd", bevel: 0.6, r: 1.5, extra });
  t(-236, -176, 38, 92, 6, 46, "hyd.tank", Ln(rectY(92, -230, -182, 12, 40), { tone: "faint" }) + Dots([-230, -182].flatMap((x) => [12, 40].map((z) => at([x, 92, z]))), { size: 0.45, tone: "hi" }));
  t(-238, -174, 36, 94, 46, 49, "hyd.lid", Dots(k.corners({ x: -238, y: 36, w: 64, d: 58 }, 3).map(([x, y]) => at([x, y, 49])), { size: 0.5, tone: "hi" }));
  for (const [x, y] of [[-230, 44], [-182, 44], [-230, 86], [-182, 86]]) cyl(x, y, 4.5, 0, 6, { tone: "mid", name: "stand.hyd-foot", owner: "hyd", steps: 12 });
  bx(-232, -228, 92, 93, 14, 40, { tone: "faint", name: "hyd.sight", owner: "hyd", bevel: 0.1, r: 0.3 });
  bx(-232, -204, 54, 86, 49, 52, { tone: "lo", name: "hyd.motor-plate", owner: "hyd", bevel: 0.3, r: 1 });
  const FHm = FXA(0, 70, 64);
  turned(FHm, [[-230, 12], [-204, 12]], { tone: "hi", name: "hyd.motor", owner: "hyd", extra: Faded(G.ribsOf(FHm, -230, -204, 12, 36, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  turned(FHm, [[-204, 10], [-196, 10]], { tone: "mid", name: "hyd.bell", owner: "hyd", extra: Ln(slotsOnFrame(FHm, -202, -198, 10, 8, 18, 0.1, 0.2), { tone: "lo" }) });
  bx(-196, -178, 60, 80, 52, 74, { tone: "hi", name: "hyd.pump", owner: "hyd", bevel: 0.8, r: 2, extra: Ln(rectY(80, -192, -182, 56, 70), { tone: "faint" }) });
  cyl(-188, 50, 6.5, 49, 10, { tone: "mid", name: "hyd.filter", owner: "hyd", steps: 16, extra: Ln(k.sideArc(-188, 50, 6.5, 55, P, 12), { tone: "faint" }) });
  cyl(-188, 50, 4.5, 59, 3, { tone: "hi", name: "hyd.filter-cap", owner: "hyd", steps: 12 });
  cyl(-212, 48, 4, 49, 5, { tone: "hi", name: "hyd.breather", owner: "hyd", steps: 12, extra: Ln(k.knurl(-212, 48, 4, 50, 54, 12, P), { tone: "lo" }) });
  // pressure gauge on the pump
  {
    const Fg = FYA(-187, 80, 66);
    disc(Fg, 0, 2.6, 3, { tone: "mid", name: "hyd.gauge-boss", owner: "hyd" });
    const rG = 7;
    const Fc = G.frameOf([-187, 82.6, 66], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    turned(Fc, [[0, rG * 0.9], [3, rG * 0.9], [3, rG], [4.4, rG]], { tone: "hi", name: "hyd.gauge", owner: "hyd", extra: Ln(G.circleOf(Fc, 4.4, rG * 0.76, P, 28), { tone: "faint" }) + Ln(G.spokesOf(Fc, 4.4, rG * 0.52, rG * 0.7, 1, P, { phase: 0.9 }), { tone: "hi", free: true }) + Dots([at(G.pointOf(Fc, 4.5, 0, 0))], { size: 0.6, tone: "hi" }) });
  }
  // bulkhead plate on the left wall and two hoses
  bx(-158, -154, 56, 86, 96, 114, { tone: "hi", name: "hyd.wall-plate", owner: "hyd", bevel: 0.3, r: 1, extra: Dots([[58, 98], [84, 98], [58, 112], [84, 112]].map(([y, z]) => at([-158, y, z])), { size: 0.45, tone: "mid" }) });
  for (const [y, name] of [[66, "hyd.hose-p"], [76, "hyd.hose-r"]]) {
    cyl(y === 66 ? -184 : -184, y === 66 ? 66 : 74, 3, 74, 3, { tone: "hi", name: "hyd.port", owner: "hyd", steps: 10 });
    void name;
  }
  tubeItems("hyd.hose-p", G.fillet([[-184, 66, 77], [-184, 66, 104], [-158, 66, 104]], 9, 12, { P, tube: 2.2 }), 2.2, { tone: "mid", maxLength: 12, spacing: 1.2, owner: "hyd.hose-p", rims: [3, 2.2] });
  tubeItems("hyd.hose-r", G.fillet([[-184, 74, 77], [-184, 74, 101], [-158, 74, 101]], 9, 12, { P, tube: 2.2 }), 2.2, { tone: "mid", maxLength: 12, spacing: 1.2, owner: "hyd.hose-r", rims: [3, 2.2] });
}

// =============================================================================================
// CONTROLS: swivel pendant, stack light, electrical cabinet, junction box
// =============================================================================================
sec("controls");
{
  const PX = 104;
  const PY = 114;
  cyl(PX, PY, 8, 0, 3, { tone: "lo", name: "stand.pend-base", owner: "pend", steps: 18, extra: Dots(G.dotsOf(FZA(PX, PY, 3), 0, 6, 6, P, { all: true }), { size: 0.4, tone: "mid" }) });
  cyl(PX, PY, 4.5, 3, 118, { tone: "mid", name: "pend.column", owner: "pend", steps: 16, extra: Ln(k.sideArc(PX, PY, 4.5, 60, P, 10), { tone: "faint" }) });
  cyl(PX, PY, 6, 121, 3, { tone: "hi", name: "pend.swivel", owner: "pend", steps: 16, extra: Ln(k.knurl(PX, PY, 6, 121.5, 123.5, 14, P), { tone: "lo" }) });
  bx(84, 98, PY - 4, PY + 4, 121, 128, { tone: "mid", name: "pend.arm", owner: "pend", bevel: 0.4, r: 1.5 });
  bx(34, 90, 110, 118, 78, 128, {
    tone: "hi",
    name: "pend.panel",
    owner: "pend",
    bevel: 0.6,
    r: 1.5,
    extra:
      Ln(rectY(118, 38, 86, 82, 124), { tone: "faint" }) +
      Ln(rectY(118, 41, 83, 100, 121), { tone: "lo" }) +
      Dots([0, 1, 2].flatMap((r) => Array.from({ length: 8 }, (_, c) => at([41 + c * 5.4, 118, 94 - r * 4.2]))), { size: 0.55, tone: "mid" }) +
      Ln(segs([[[45, 118, 108], [78, 118, 108]], [[45, 118, 112], [70, 118, 112]]]), { tone: "faint", free: true }),
  });
  const Fe = FYA(78, 118, 87);
  disc(Fe, 0, 3, 6.4, { tone: "mid", name: "pend.estop-ring", owner: "pend", steps: 18 });
  disc(Fe, 3, 7, 4.6, { tone: "hi", name: "pend.estop", owner: "pend", steps: 16, extra: Ln(G.circleOf(Fe, 7, 2.6, P, 12), { tone: "faint" }) });
  for (const x of [48, 58]) cylY(118, 123, x, 86, 3.2, { tone: "hi", name: "pend.knob", owner: "pend", steps: 12, extra: Ln(G.circleOf(FYA(x, 123, 86), 0, 1.6, P, 10), { tone: "faint" }) });
  cylY(118, 121, 68, 86, 2.4, { tone: "mid", name: "pend.button", owner: "pend", steps: 10 });
}
// stack light on the roof
{
  const X = 120;
  const Y = -62;
  cyl(X, Y, 6, WALL, 2, { tone: "lo", name: "stack.base", owner: "stack", steps: 16 });
  cyl(X, Y, 2.2, WALL + 2, 12, { tone: "mid", name: "stack.pole", owner: "stack", steps: 10 });
  [[14, 9, "hi"], [23, 9, "mid"], [32, 9, "hi"]].forEach(([dz, h, tone], i) => cyl(X, Y, 6.8, WALL + dz, h, { tone, name: `stack.lamp`, owner: "stack", steps: 20, extra: Ln(k.sideArc(X, Y, 6.8, WALL + dz + h / 2, P, 14), { tone: "faint" }) }));
  cyl(X, Y, 4.2, WALL + 41, 3, { tone: "mid", name: "stack.cap", owner: "stack", steps: 14 });
}
// electrical cabinet at the back right
{
  const c = (x0, x1, y0, y1, z0, z1, name, extra = "") => bx(x0, x1, y0, y1, z0, z1, { tone: "mid", name, owner: "elec", bevel: 0.6, r: 1.5, extra });
  c(166, 214, -124, -72, 6, 176, "elec.cabinet",
    Ln(rectY(-72, 170, 192, 14, 168) + rectY(-72, 194, 210, 14, 168), { tone: "faint" }) +
    Ln(rectX(214, -120, -76, 14, 168), { tone: "faint" }) +
    Ln(slotsY(-72, 174, 188, 20, 4, 5, 1.6) + slotsY(-72, 174, 188, 140, 4, 5, 1.6), { tone: "lo" }) +
    Dots([172, 208].flatMap((x) => [12, 170].map((z) => at([x, -72, z]))), { size: 0.5, tone: "hi" }));
  bx(165, 215, -125, -71, 176, 180, { tone: "hi", name: "elec.hood", owner: "elec", bevel: 0.4, r: 1.5 });
  bx(192.4, 194, -72, -70, 70, 100, { tone: "hi", name: "elec.handle", owner: "elec", bevel: 0.2, r: 0.4 });
  bx(176, 190, -72, -71, 120, 130, { tone: "hi", name: "elec.nameplate", owner: "elec", bevel: 0.1, r: 0.2, extra: Ln(segs([[[178, -71, 128], [188, -71, 128]], [[178, -71, 125], [186, -71, 125]], [[178, -71, 122], [187, -71, 122]]]), { tone: "lo", free: true }) });
  for (const [x, y] of [[172, -118], [208, -118], [172, -78], [208, -78]]) cyl(x, y, 4.5, 0, 6, { tone: "mid", name: "stand.elec-foot", owner: "elec", steps: 12 });
  bx(154, 166, -104, -92, 146, 152, { tone: "mid", name: "elec.tray", owner: "elec", bevel: 0.3, r: 0.8, extra: Dots([at([158, -98, 152]), at([163, -98, 152])], { size: 0.45, tone: "hi" }) });
}

// =============================================================================================
// SENSOR (lit): spindle vibration / load sensor on the headstock, cable to a junction box
// =============================================================================================
sec("sensor");
{
  const SX = -114;
  const SY = 22;
  prism(FXY, hexPoly(11).map(([a, b]) => [SX + a, SY + b]), 152, 155.5, { tone: "hi", name: "sensor.adapter", owner: "sensor", extra: Ln(k.ring(SX, SY, 7.4, 155.5, P, 18), { tone: "faint" }) });
  const Fs = FZA(SX, SY, 155.5);
  turned(Fs, [[0, 9.6], [14, 9.6], [14, 7.4], [22, 7.4]], {
    tone: "hi",
    lit: true,
    name: "sensor.body",
    owner: "sensor",
    bias: 0.3,
    extra: Ln(k.knurl(SX, SY, 9.6, 155.5, 169.5, 36, P), { tone: "lo" }) + Ln(G.arcOf(Fs, 14, 9.6, P), { tone: "faint" }) + Ln(G.circleOf(Fs, 22, 4.6, P, 16), { tone: "faint" }) + Dots(G.dotsOf(Fs, 22, 6.2, 4, P, { all: true, phase: 0.7 }), { size: 0.5, tone: "hi" }),
  });
  cyl(SX, SY, 2.6, 177.5, 4, { tone: "hi", name: "sensor.connector", owner: "sensor", steps: 12, bias: 0.3 });
  // junction box with gland
  sec("controls");
  bx(-140, -128, 40, 52, 150, 164, { tone: "mid", name: "junction.box", owner: "junction", bevel: 0.5, r: 1.2, extra: Dots(k.corners({ x: -140, y: 40, w: 12, d: 12 }, 2).map(([x, y]) => at([x, y, 164])), { size: 0.45, tone: "hi" }) + Ln(k.planOutline(k.insetPlan({ x: -140, y: 40, w: 12, d: 12, r: 1 }, 2.4), 164, P, 2), { tone: "faint" }) });
  cyl(-134, 46, 3.6, 164, 3, { tone: "hi", name: "junction.gland", owner: "junction", steps: 12 });
  sec("sensor");
  const route = G.fillet([[SX, SY, 181.5], [SX, SY, 190], [-134, SY, 190], [-134, 46, 190], [-134, 46, 167]], 7, 14, { P, tube: 1.1 });
  tubeItems("sensor.cable", route, 1.1, { tone: "mid", maxLength: 14, spacing: 1, owner: "sensor.cable", limp: true, rims: [2.6, 3.2] });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = [...halo, ...R.items.map((item) => `<g class="it" data-name="${item.name}" data-section="${item.section}">${item.svg}</g>`)];
const parts = R.solids.length + R.tubes.length;
const svgOpts = { width: W, height: H, label: "A slant-bed CNC turning centre with its front door slid open and the enclosure cut away at the front. A forged flange blank is gripped in the hydraulic chuck on the headstock, with a 12-station turret on the slant-bed cross slide, a tailstock, chip conveyor and bin, coolant tank, hydraulic unit, swivel control panel, stack light and electrical cabinet. A vibration sensor on the headstock is the only highlighted part.", body };
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const states = {};
if (arg("states") === "all") for (const name of [...new Set(R.items.map((i) => i.section))]) states[name] = "constraint";
else if (arg("only")) states[arg("only")] = "constraint";
writeFigure({
  name: "cnc-lathe",
  title: "CNC turning centre",
  svgOpts,
  states,
  plate: { fig: "Fig 8", title: "CNC turning centre", hint: "Slant-bed lathe, front door open", readout: "spindle 1800 rpm · load 46 % · cycle 2 m 40 s", keys: [{ mark: "lit", label: "Vibration and load sensor on the headstock: what the twin reads" }, { mark: "raised", label: "Spindle, turret, bed, utilities and chip handling" }], caption: "A slant-bed turning centre cutting a forged flange blank. The twin reads the accelerometer on the headstock and tracks spindle load against the cycle, so tool wear and chatter show before the part goes out of tolerance. Reading is illustrative." },
});
console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
