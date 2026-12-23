// vmc: vertical machining centre (cnc-2, Line A), front doors slid open, viewer-side enclosure cut away.
// One lit part: the thermal / vibration sensor on the spindle head.
// Sections: base, structure, spindle, atc, table, load, utilities, controls, sensor.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, stampedPage, withStates } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const AZ = Number(process.env.AZ ?? 36);
const EL = Number(process.env.EL ?? 27);

// ---- layout (x right, y toward the viewer, z up) ---------------------------------------------
const ENC = { x: -140, y: -104, w: 280, d: 208, r: 3 };
const BASE = { x: -112, y: -90, w: 224, d: 176, r: 4 };
const ZB = 44; // top of the machine base casting
const ZT = 70; // table top
const ZH = 248; // enclosure top

const P = k.fitProjection(
  [...k.boxCorners(ENC, 0, ZH), [210, -100, 0], [210, -28, 0], [178, 140, 124], [160, 146, 0], [-140, 104, 0], [110, -74, 278], [146, -160, 0], [30, -160, 218], [164, -146, 190], [-200, 104, 140], [200, 140, 96]],
  W,
  H,
  { pad: 40, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);

const isGround = (s) => /^(base\.foot-pad|util\.leg|util\.wheel|ctl\.cab-(body|ped-base))/.test(s.name);
const R = A.recorder(P, { ground: isGround });
const rec = R.solid;
const FX = (x, z, y = 0) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);

let SEC = null;
const sec = (name) => (SEC = name);
function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  if (!SEC) throw new Error(`no section set for ${name}`);
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part"), sec: SEC });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner, lit }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
const B = (x, y, z, w, d, h, o = {}) => box({ x, y, w, d, r: o.r ?? 0.6 }, z, z + h, o);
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
function tubeItems(name, route, r, { tone = "mid", maxLength = 30, spacing, closed = false, gaps = [], owner, ends = [true, true], rims, limp = false, caps = true, bias = 0, touch, breaks = [], free } = {}) {
  const id = name;
  R.route(id, route, r, { owner: owner ?? id, gaps, closed, ends, rims, limp, touch, ...(free ? { free } : {}) });
  tubePieces(route, r, P, { maxLength, ...(spacing ? { spacing } : {}), closed, gaps, caps, breaks }).forEach((part, index) =>
    put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { bias, name: `${id}:${index}` }),
  );
  return id;
}
const byDepth = (list) => [...list].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const corn = (plan, z, inset = 2) => Dots(k.corners(plan, inset).map(([x, y]) => at([x, y, z])), { size: 0.45, tone: "hi" });
const outline = (plan, z, inset = 2, tone = "faint") => Ln(k.planOutline(k.insetPlan(plan, inset), z, P, 3), { tone });

// ---- more recipes ------------------------------------------------------------------------------
const R2 = (x0, x1, y0, y1, z0, z1, o = {}) => box({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: o.r ?? 0.6 }, z0, z1, o);
const hex = (r) => Array.from({ length: 6 }, (_, i) => [r * Math.cos((i / 6) * Math.PI * 2), r * Math.sin((i / 6) * Math.PI * 2)]);
function hexPrism(F, s0, s1, r, { tone = "hi", name = "hex", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const paths = G.prismOf(F, hex(r), s0, s1, P);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(paths, { tone }) + extra, [rec(A.prism(F, hex(r), s0, s1, { name: id, owner }))], { bias, name: id });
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
const bolt = (x, y, z, r = 2.4, o = {}) => cyl(x, y, r, z, 2.2, { tone: "hi", steps: 6, name: o.name ?? "bolt", extra: Ln(k.ring(x, y, r * 0.45, z + 2.2, P, 8), { tone: "lo" }) });
const sideDots = (list, size = 0.45) => Dots(list.map((p) => at(p)), { size, tone: "hi" });

// =============================================================================================
// BASE: casting, chip trays, levelling feet
// =============================================================================================
sec("base");
const back = [`<g data-section="base"><path class="iso-halo" d="${k.haloOf(ENC, 0, 8, P)}"/></g>`];
R2(-112, 112, -90, 90, 8, ZB, { tone: "lo", name: "base.casting", bevel: 1.6, steps: 4, r: 4, extra: outline(BASE, ZB, 6) + corn(BASE, ZB, 6), inner: Ln(k.sideSeam(BASE, 26, P, 4), { tone: "faint" }) });
for (const [x0, x1] of [[-104, -56], [56, 104]]) R2(x0, x1, -82, 82, ZB, ZB + 0.5, { tone: "lo", name: "base.chip-tray", bevel: 0.1, steps: 2, r: 1 });
// levelling feet under the enclosure frame (the ones a viewer can see)
for (const [x, y] of [[-136, 100], [0, 100], [136, 100], [138, 0]]) {
  cyl(x, y, 9, 0, 2.5, { tone: "lo", name: "base.foot-pad", steps: 20 });
  cyl(x, y, 3.6, 2.5, 3, { tone: "mid", name: "base.foot-stud", steps: 12 });
  cyl(x, y, 6.4, 5.5, 2.5, { tone: "hi", name: "base.foot-nut", steps: 6, extra: Ln(k.ring(x, y, 2.4, 8, P, 10), { tone: "lo" }) });
}

// =============================================================================================
// STRUCTURE: enclosure frame, skirt panels, sliding doors, far walls, column, Z guides
// =============================================================================================
sec("structure");
// posts
for (const [x, y] of [[-140, 96], [-140, -104], [132, -104]]) R2(x, x + 8, y, y + 8, 8, 238, { tone: "mid", name: "enc.post", bevel: 0.8, steps: 2, r: 1.2 });
R2(132, 140, 96, 104, 8, 210, { tone: "mid", name: "enc.post-pendant", bevel: 0.8, steps: 2, r: 1.2 });
// top frame
R2(-132, -20, 94, 104, 238, 248, { tone: "mid", name: "enc.door-track", bevel: 0.8, extra: Ln(k.sideSeam({ x: -132, y: 94, w: 112, d: 10, r: 0.6 }, 243, P, 2), { tone: "faint" }) });
R2(-132, 132, -104, -96, 238, 248, { tone: "mid", name: "enc.rear-rail", bevel: 0.8 });
R2(-140, -132, -96, 96, 238, 248, { tone: "mid", name: "enc.far-rail", bevel: 0.8 });
// roof hood over the column
R2(-132, 132, -96, -50, 242, 248, { tone: "mid", name: "enc.roof", bevel: 0.8, extra: outline({ x: -132, y: -96, w: 264, d: 46, r: 0.6 }, 248, 3) + Ln(Array.from({ length: 9 }, (_, i) => k.segment([-120 + i * 8, -90, 248], [-120 + i * 8, -60, 248], P)).join(""), { tone: "faint", free: true }) });
// skirt panels (front, near side) and sill
for (const [x0, x1] of [[-132, -48], [-46, 46], [48, 132]]) {
  R2(x0, x1, 98, 104, 8, 40, { tone: "mid", name: "enc.skirt", bevel: 0.6, steps: 2, extra: outline({ x: x0, y: 98, w: x1 - x0, d: 6, r: 0.6 }, 40, 1.4) });
}
R2(-132, 132, 94, 104, 40, 46, { tone: "hi", name: "enc.sill", bevel: 0.5, extra: Ln(k.segment([-132, 94.6, 46], [132, 94.6, 46], P), { tone: "lo", free: true }) });
for (const [y0, y1] of [[-96, -66], [-26, 96]]) R2(136, 140, y0, y1, 8, 28, { tone: "mid", name: "enc.side-skirt", bevel: 0.4, steps: 2 });
// skirt details: service flap, nameplate, vent grilles
R2(-118, -82, 104, 105.2, 14, 34, { tone: "hi", name: "enc.service-flap", bevel: 0.3, steps: 2, r: 1, extra: Dots([at([-114, 105.2, 18]), at([-86, 105.2, 18]), at([-114, 105.2, 30]), at([-86, 105.2, 30])], { size: 0.45, tone: "lo" }) });
R2(-104, -96, 105.2, 106.4, 22, 26, { tone: "mid", name: "enc.flap-handle", bevel: 0.2, steps: 2, r: 0.5 });
R2(-14, 14, 104, 105, 22, 31, { tone: "hi", name: "enc.nameplate", bevel: 0.2, steps: 2, r: 0.5, extra: Ln([25, 27.5, 29.5].map((z, i) => k.segment([-11, 105.1, z], [-11 + [20, 14, 17][i], 105.1, z], P)).join(""), { tone: "lo", free: true }) + Dots([at([-12, 105.1, 23.5]), at([12, 105.1, 29.5])], { size: 0.4, tone: "mid" }) });
R2(70, 112, 104, 104.8, 14, 34, { tone: "lo", name: "enc.vent", bevel: 0.1, steps: 2, r: 0.8, extra: Ln(Array.from({ length: 6 }, (_, i) => k.segment([73, 104.9, 17 + i * 3], [109, 104.9, 17 + i * 3], P)).join(""), { tone: "mid", free: true }) });
R2(140, 140.8, 30, 70, 10, 26, { tone: "lo", name: "enc.side-vent", bevel: 0.1, steps: 2, r: 0.8, extra: Ln(Array.from({ length: 5 }, (_, i) => k.segment([140.9, 33, 13 + i * 3], [140.9, 67, 13 + i * 3], P)).join(""), { tone: "mid", free: true }) });
// far wall (x = -140) with a window frame and glazing, back wall with louvres
R2(-140, -136, -96, 96, 8, 238, { tone: "mid", name: "enc.far-wall", bevel: 0.4, steps: 2, extra: "" });
const WF = [-64, 64];
for (const y0 of WF) R2(-136, -133.6, y0 > 0 ? y0 - 6 : y0, y0 > 0 ? y0 : y0 + 6, 96, 206, { tone: "hi", name: "enc.window-stile", bevel: 0.2, steps: 2 });
for (const z0 of [96, 200]) R2(-136, -133.6, -58, 58, z0, z0 + 6, { tone: "hi", name: "enc.window-rail", bevel: 0.2, steps: 2 });
R2(-136, -135.2, -58, 58, 102, 200, { tone: "lo", name: "enc.glazing", bevel: 0.1, steps: 2, r: 0.2 });
R2(-132, 132, -104, -100, 8, 238, { tone: "mid", name: "enc.back-wall", bevel: 0.4, steps: 2, extra: Ln(Array.from({ length: 10 }, (_, i) => k.segment([-60, -100, 196 + i * 3.4], [60, -100, 196 + i * 3.4], P)).join(""), { tone: "faint", free: true }) });

// sliding doors, stacked open at the far end of the front rail
function door(xL, xR, y0, y1, name) {
  const z0 = 46, z1 = 238;
  R2(xL, xL + 7, y0, y1, z0, z1, { tone: "mid", name: `${name}.stile`, bevel: 0.4, steps: 2 });
  R2(xR - 7, xR, y0, y1, z0, z1, { tone: "mid", name: `${name}.stile`, bevel: 0.4, steps: 2 });
  R2(xL + 7, xR - 7, y0, y1, z0, z0 + 22, { tone: "mid", name: `${name}.kick`, bevel: 0.4, steps: 2 });
  R2(xL + 7, xR - 7, y0, y1, z1 - 8, z1, { tone: "mid", name: `${name}.top`, bevel: 0.4, steps: 2 });
  R2(xL + 7, xR - 7, y0 + 0.6, y1 - 0.6, 126, 130, { tone: "mid", name: `${name}.mullion`, bevel: 0.2, steps: 2 });
}
door(-130, -36, 101, 104, "door-a");
door(-130, -30, 97, 100, "door-b");
function handle(x, y, name) {
  for (const z of [104, 166]) R2(x, x + 3, y, y + 4, z, z + 3, { tone: "hi", name: `${name}.post`, bevel: 0.3, steps: 2, r: 0.4 });
  R2(x, x + 3, y + 4, y + 7, 102, 170, { tone: "hi", name: `${name}.bar`, bevel: 0.5, steps: 2, r: 1 });
}
handle(-45, 104, "door-a.handle");
handle(-33.5, 100, "door-b.handle");

// column: foot flange, casting, buttress, cap and the Z linear guides
R2(-58, 58, -98, -48, ZB, 58, { tone: "mid", name: "col.foot", bevel: 1, steps: 3, r: 2, extra: Dots([[-50, -52], [-20, -52], [20, -52], [50, -52]].map(([x, y]) => at([x, y, 58])), { size: 0.5, tone: "hi" }) });
R2(-48, 48, -96, -52, 58, 236, { tone: "mid", name: "col.body", bevel: 1.4, steps: 4, r: 3, extra: Ln(k.sideSeam({ x: -48, y: -96, w: 96, d: 44, r: 3 }, 150, P, 4), { tone: "faint" }), inner: "" });
R2(-52, 52, -96, -48, 236, 242, { tone: "hi", name: "col.cap", bevel: 0.7, steps: 3, r: 2, extra: corn({ x: -52, y: -96, w: 104, d: 48 }, 242, 4) });
R2(48, 58, -90, -56, 58, 78, { tone: "mid", name: "col.buttress-a", bevel: 0.8, steps: 2 });
R2(48, 58, -90, -60, 78, 120, { tone: "mid", name: "col.buttress-b", bevel: 0.8, steps: 2 });
for (const x of [-26, 26]) {
  R2(x - 4, x + 4, -52, -48, 70, 232, { tone: "hi", name: "col.rail", bevel: 0.3, steps: 2, r: 0.3, extra: sideDots(Array.from({ length: 9 }, (_, i) => [x, -48, 78 + i * 18]), 0.4) });
  R2(x - 7, x + 7, -52, -48, 64, 70, { tone: "lo", name: "col.rail-stop", bevel: 0.3, steps: 2 });
}

// =============================================================================================
// TABLE: Y ways, saddle, X ways, table, T-slots, way covers
// =============================================================================================
sec("table");
for (const x of [-43, 43]) R2(x - 4, x + 4, -46, 86, ZB, ZB + 5, { tone: "hi", name: "tbl.y-rail", bevel: 0.3, steps: 2, r: 0.3, extra: sideDots(Array.from({ length: 6 }, (_, i) => [x, -36 + i * 20, ZB + 5]), 0.4) });
// way covers: telescopic steel plates behind and in front of the saddle
for (const [i, y0] of [60, 68.5, 77].entries()) R2(-60 + i * 3, 60 - i * 3, y0, y0 + 8.5, ZB + 5, ZB + 13 - i * 1.5, { tone: "mid", name: "tbl.cover-front", bevel: 0.4, steps: 2, r: 1 });
R2(-62, 62, -46, 60, ZB + 5, 58, { tone: "mid", name: "tbl.saddle", bevel: 1, steps: 3, r: 2, extra: Dots(k.corners({ x: -62, y: -46, w: 124, d: 106 }, 4).map(([x, y]) => at([x, y, 58])), { size: 0.5, tone: "hi" }) });
for (const y of [-32, 44]) R2(-90, 90, y - 4, y + 4, 58, 62, { tone: "hi", name: "tbl.x-rail", bevel: 0.3, steps: 2, r: 0.3 });
R2(-96, 96, -40, 54, 62, ZT, { tone: "hi", name: "tbl.table", bevel: 0.8, steps: 3, r: 1.5, extra: outline({ x: -96, y: -40, w: 192, d: 94, r: 1.5 }, ZT, 2.5) });
for (const y of [-30, -17, -4, 9, 22, 35, 48]) for (const [x0, x1] of [[-92, -38], [38, 92]]) R2(x0, x1, y - 1.6, y + 1.6, ZT, ZT + 0.3, { tone: "lo", name: "tbl.slot", bevel: 0.1, steps: 2, r: 0.4 });
// hydraulic vise on the table
R2(-34, 34, -30, 52, ZT, 80, { tone: "mid", name: "vise.base", bevel: 0.8, steps: 3, r: 1.5, extra: outline({ x: -34, y: -30, w: 68, d: 82, r: 1.5 }, 80, 2) });
for (const sx of [-1, 1]) for (const y0 of [-22, 18]) {
  R2(sx > 0 ? 34 : -44, sx > 0 ? 44 : -34, y0, y0 + 10, ZT, 78, { tone: "mid", name: "vise.ear", bevel: 0.4, steps: 2, r: 1.2 });
  bolt(sx * 39, y0 + 5, 78, 2.6, { name: "vise.ear-bolt" });
}
R2(-34, 34, -30, -18, 80, 93, { tone: "hi", name: "vise.fixed-jaw", bevel: 0.7, steps: 3, extra: Dots([[-24, -18, 87], [-8, -18, 87], [8, -18, 87], [24, -18, 87]].map((p) => at(p)), { size: 0.4, tone: "lo" }) });
R2(-30, 30, -18, -17.4, 82, 91, { tone: "lo", name: "vise.fixed-plate", bevel: 0.1, steps: 2, r: 0.2 });
R2(-34, 34, 18, 30, 80, 93, { tone: "hi", name: "vise.moving-jaw", bevel: 0.7, steps: 3, extra: Dots([[-24, 30, 87], [-8, 30, 87], [8, 30, 87], [24, 30, 87]].map((p) => at(p)), { size: 0.4, tone: "lo" }) });
R2(-30, 30, 17.4, 18, 82, 91, { tone: "lo", name: "vise.moving-plate", bevel: 0.1, steps: 2, r: 0.2 });
{
  const F = FY(0, 30, 88);
  turned(F, [[0, 8], [22, 8]], { tone: "mid", name: "vise.cylinder", extra: Ln(G.arcOf(F, 11, 8, P), { tone: "faint" }) + Ln(G.arcOf(F, 17, 8, P), { tone: "faint" }) });
  disc(F, 22, 25, 9.6, { tone: "hi", name: "vise.cylinder-cap", extra: Dots(G.dotsOf(F, 25, 7.6, 6, P, { all: true }), { size: 0.45, tone: "lo" }) });
  for (const y of [36, 46]) cyl(0, y, 2.4, 96, 3.6, { tone: "hi", name: "vise.port", steps: 10, extra: Ln(k.ring(0, y, 1.0, 99.6, P, 8), { tone: "lo" }) });
}

// =============================================================================================
// LOAD: the forged hub clamped in the vise
// =============================================================================================
sec("load");
{
  const F = FZ(0, 0, 0);
  turned(F, [[80, 17], [88, 17], [88, 14], [98, 14], [98, 11.5], [106, 11.5]], {
    tone: "mid",
    name: "load.forged-hub",
    smooth: false,
    extra: Ln(G.arcOf(F, 85, 17, P), { tone: "faint" }) + Ln(G.circleOf(F, 106, 3.6, P, 14), { tone: "lo" }) + Dots(G.dotsOf(F, 106, 6.8, 4, P, { all: true, phase: 0.4 }), { size: 0.4, tone: "hi" }) + Dots(G.dotsOf(F, 88, 15.5, 6, P, { all: true }), { size: 0.4, tone: "hi" }),
  });
}

// =============================================================================================
// SPINDLE: head casting, motor, spindle housing, tool holder, cutter
// =============================================================================================
sec("spindle");
for (const x of [-26, 26]) for (const z of [182, 200]) R2(x - 7, x + 7, -48, -40, z, z + 12, { tone: "mid", name: "spn.carriage", bevel: 0.4, steps: 2, extra: sideDots([[x - 3, -40, z + 6], [x + 3, -40, z + 6]], 0.4) });
R2(-34, 34, -40, 18, 178, 214, { tone: "hi", name: "spn.head", bevel: 1.4, steps: 4, r: 3, extra: outline({ x: -34, y: -40, w: 68, d: 58, r: 3 }, 214, 4) + corn({ x: -34, y: -40, w: 68, d: 58 }, 214, 6), inner: Ln(k.sideSeam({ x: -34, y: -40, w: 68, d: 58, r: 3 }, 196, P, 4), { tone: "faint" }) });
const F0 = FZ(0, 0, 0);
turned(F0, [[214, 16], [234, 16]], { tone: "mid", name: "spn.motor", extra: Faded(G.ribsOf(F0, 214, 234, 16, 40, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
turned(F0, [[234, 17], [238, 17], [239.6, 15.4], [240, 12]], { tone: "hi", name: "spn.motor-cowl", smooth: false, extra: Dots(G.dotsOf(F0, 238, 14, 6, P, { all: true, phase: 0.3 }), { size: 0.4, tone: "lo" }) });
turned(F0, [[152, 15], [160, 15]], { tone: "hi", name: "spn.nose", smooth: false, extra: Ln(G.arcOf(F0, 156, 15, P), { tone: "faint" }) });
turned(F0, [[160, 24], [164, 24]], { tone: "mid", name: "spn.flange", smooth: false, extra: Dots(G.dotsOf(F0, 164, 21.2, 10, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "hi" }) });
const HOUSING = turned(F0, [[164, 18], [178, 18]], { tone: "hi", name: "spn.housing", smooth: false, extra: Ln(G.arcOf(F0, 171, 18, P), { tone: "faint" }) });
turned(F0, [[126, 5.2], [130, 5.2], [130, 6.6], [131.5, 8.6], [142, 8.6], [142, 12], [152, 12]], {
  tone: "mid",
  name: "spn.tool-holder",
  smooth: false,
  extra: Ln(k.knurl(0, 0, 8.6, 131.5, 142, 14, P), { tone: "lo" }) + Ln(G.arcOf(F0, 147, 12, P), { tone: "faint" }) + Ln(G.arcOf(F0, 144.4, 12, P), { tone: "faint" }),
});
{
  const helix = [];
  for (let s = 110.5; s < 125.5; s += 0.5) {
    const a = s * 0.42;
    helix.push([s, a]);
  }
  let d = "";
  let run = [];
  for (const [s, a] of helix) {
    if (G.facingOf(F0, a, P) > 0.05) run.push(at(G.pointOf(F0, s, 5, a)));
    else { if (run.length > 1) d += k.pathOf(run); run = []; }
  }
  if (run.length > 1) d += k.pathOf(run);
  turned(F0, [[108, 0.5], [109, 4.6], [110, 5], [126, 5]], { tone: "hi", name: "spn.cutter", smooth: false, extra: Ln(d, { tone: "lo" }) });
}

// =============================================================================================
// ATC: side-mounted arm-type carousel, bracket, tool pockets with holders, change arm
// =============================================================================================
sec("atc");
const CX = 92, CZ = 172;
R2(48, 98, -90, -14, 162, 182, { tone: "mid", name: "atc.bracket", bevel: 1, steps: 3, extra: Dots(k.corners({ x: 48, y: -90, w: 50, d: 76 }, 5).map(([x, y]) => at([x, y, 182])), { size: 0.5, tone: "hi" }) + outline({ x: 48, y: -90, w: 50, d: 76, r: 0.6 }, 182, 4) });
{
  const Fg = FY(CX, -14, CZ);
  turned(Fg, [[0, 34], [8, 34]], { tone: "mid", name: "atc.guard", extra: Ln(G.arcOf(Fg, 4, 34, P), { tone: "faint" }) });
  R2(84, 100, -6, -4, 164, 180, { tone: "mid", name: "atc.hub-plate", bevel: 0.3, steps: 2 });
  const F = FY(CX, -4, CZ);
  turned(F, [[0, 24], [10, 24]], { tone: "hi", name: "atc.disc", extra: Dots(G.dotsOf(F, 10, 19, 16, P, { all: true, phase: 0.2 }), { size: 0.45, tone: "lo" }) + Ln(G.circleOf(F, 10, 13, P, 30), { tone: "faint" }) });
  disc(F, 10, 15, 9, { tone: "hi", name: "atc.hub" });
  const filled = [0, 1, 2, 4, 5, 7];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    const radial = [Math.cos(a), 0, Math.sin(a)];
    const p0 = G.add3([CX, 1, CZ], G.mul3(radial, 24));
    const Fp = G.frameAlong(p0, radial);
    const on = filled.includes(i);
    const prof = on ? [[0, 4.8], [3, 4.8], [3, 6.6], [7, 6.6], [7, 5.2], [8.5, 5.2]] : [[0, 4.8], [4, 4.8], [4, 3], [5, 3]];
    turned(Fp, prof, { tone: on ? "mid" : "lo", name: on ? "atc.pocket-tool" : "atc.pocket-empty", smooth: false });
  }
}
// change arm hanging from its drive housing, parked beside the spindle
R2(84, 100, 11, 26, 141, 166, { tone: "hi", name: "atc.arm-housing", bevel: 0.8, steps: 3, extra: outline({ x: 84, y: 11, w: 16, d: 15, r: 0.6 }, 166, 2) + Dots([at([88, 26, 150]), at([96, 26, 150]), at([88, 26, 158]), at([96, 26, 158])], { size: 0.45, tone: "lo" }) });
R2(30, 84, 13, 23, 143, 149, { tone: "mid", name: "atc.arm", bevel: 0.6, steps: 2, r: 1.5 });
for (const y0 of [11, 21]) R2(26, 30, y0, y0 + 4, 141, 151, { tone: "hi", name: "atc.arm-jaw", bevel: 0.4, steps: 2, r: 0.8 });
// =============================================================================================
// UTILITIES: coolant ring and hoses, coolant tank and pump, chip auger and bin, air service unit
// =============================================================================================
sec("utilities");
// coolant nozzle ring around the spindle nose
{
  const RZ = 148;
  const RR = 20;
  const ring = Array.from({ length: 32 }, (_, i) => [RR * Math.cos((i / 32) * Math.PI * 2), RR * Math.sin((i / 32) * Math.PI * 2), RZ]);
  const total = G.pathLength([...ring, ring[0]]);
  const hangers = [75, 195, 315].map((a) => (a / 360) * total);
  tubeItems("util.ring", ring, 2, { tone: "hi", closed: true, owner: "util.ring", maxLength: 400, spacing: 1.4, touch: ["util.ring-hanger*", "util.nozzle*", "util.ring-inlet*"], breaks: Array.from({ length: 12 }, (_, i) => (i / 12) * total) });
  for (const a of [75, 195, 315]) cyl(RR * Math.cos(a * DEG), RR * Math.sin(a * DEG), 1.5, RZ + 2, 160.2 - RZ - 2, { tone: "mid", name: "util.ring-hanger", steps: 10 });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const d = G.unit3([-0.55 * Math.cos(a), -0.55 * Math.sin(a), -0.83]);
    const p = [RR * Math.cos(a), RR * Math.sin(a), RZ - 1.7];
    turned(G.frameAlong(p, d), [[0, 1.6], [3, 1.6], [3, 0.9], [8, 0.9]], { tone: "hi", name: "util.nozzle", smooth: false });
  }
  cyl(RR * Math.cos(-45 * DEG), RR * Math.sin(-45 * DEG), 3.4, 140, 6, { tone: "mid", name: "util.ring-inlet", steps: 10 });
}
// coolant manifold on the column buttress, hose to the pump, hose up to the ring
R2(58, 68, -88, -78, 98, 110, { tone: "hi", name: "util.manifold", bevel: 0.6, steps: 3, extra: Dots([at([68, -86, 102]), at([68, -80, 102]), at([68, -86, 106]), at([68, -80, 106])], { size: 0.45, tone: "lo" }) });
{
  const hoseA = G.fillet([[170, -83, 103], [170, -83, 120], [63, -83, 120], [63, -83, 110]], 9, 14, { P, tube: 2.4 });
  tubeItems("util.hose-pump", hoseA, 2.4, { tone: "mid", maxLength: 26, spacing: 1.2, owner: "util.hose-pump", rims: [3.8, 3.8] });
  const Fe = G.frameAlong([63, -83, 110], [0, 0, 1]);
  void Fe;
  const hoseB = G.fillet([[63, -78, 104], [63, -60, 104], [63, -60, 126], [14.14, -14.14, 126], [14.14, -14.14, 140]], 9, 14, { P, tube: 2.4 });
  tubeItems("util.hose-ring", hoseB, 2.4, { tone: "mid", maxLength: 26, spacing: 1.2, owner: "util.hose-ring", rims: [3.8, 3.2] });
}
// coolant tank, pump and motor
for (const [x, y] of [[152, -98], [200, -98], [152, -76], [200, -76]]) R2(x, x + 8, y, y + 8, 0, 8, { tone: "lo", name: "util.leg", bevel: 0.3, steps: 2 });
R2(152, 208, -98, -68, 8, 60, { tone: "mid", name: "util.tank", bevel: 0.8, steps: 3, r: 1.5, extra: outline({ x: 152, y: -98, w: 56, d: 30, r: 1.5 }, 60, 2.5) + sideDots([[154, -68, 14], [206, -68, 14], [154, -68, 54], [206, -68, 54], [180, -68, 14], [180, -68, 54]], 0.45), inner: Ln(k.sideSeam({ x: 152, y: -98, w: 56, d: 30, r: 1.5 }, 34, P, 3), { tone: "faint" }) });
R2(150, 210, -100, -66, 60, 64, { tone: "hi", name: "util.tank-lid", bevel: 0.6, steps: 3, r: 1.5, extra: corn({ x: 150, y: -100, w: 60, d: 34 }, 64, 3) });
R2(154, 164, -94, -72, 64, 66.4, { tone: "lo", name: "util.tank-hatch", bevel: 0.3, steps: 2, extra: sideDots([[156, -92, 66.4], [162, -92, 66.4], [156, -74, 66.4], [162, -74, 66.4]], 0.4) });
R2(193, 197, -68, -66.8, 18, 52, { tone: "lo", name: "util.sight-gauge", bevel: 0.1, steps: 2, r: 0.4, extra: Ln(Array.from({ length: 7 }, (_, i) => k.segment([197.6, -66.8, 22 + i * 5], [199.6, -66.8, 22 + i * 5], P)).join(""), { tone: "mid", free: true }) });
R2(164, 198, -97, -69, 64, 68, { tone: "mid", name: "util.pump-plate", bevel: 0.5, steps: 2, extra: Dots(k.corners({ x: 164, y: -97, w: 34, d: 28 }, 3).map(([x, y]) => at([x, y, 68])), { size: 0.5, tone: "hi" }) });
cyl(186, -83, 7, 68, 8, { tone: "mid", name: "util.pump-stool", steps: 18 });
{
  const F = FZ(186, -83, 0);
  turned(F, [[76, 9.5], [100, 9.5]], { tone: "mid", name: "util.pump-motor", extra: Faded(G.ribsOf(F, 76, 100, 9.5, 28, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  turned(F, [[100, 10.2], [104, 10.2], [105.6, 8.8], [106, 6]], { tone: "hi", name: "util.pump-cowl", smooth: false });
}
R2(195, 203, -89, -77, 84, 94, { tone: "mid", name: "util.pump-tbox", bevel: 0.5, steps: 2, extra: corn({ x: 195, y: -89, w: 8, d: 12 }, 94, 2) });
cyl(170, -83, 3, 68, 32, { tone: "mid", name: "util.pump-outlet", steps: 14 });
cyl(170, -83, 4.6, 100, 3, { tone: "hi", name: "util.pump-flange", steps: 16, extra: Ln(k.ring(170, -83, 2.4, 103, P, 10), { tone: "lo" }) });
{
  const F = FX(208, 14, -83);
  disc(F, 0, 8, 2.6, { tone: "mid", name: "util.drain" });
  disc(F, 8, 11, 3.6, { tone: "hi", name: "util.drain-cap", extra: Ln(G.circleOf(F, 11, 1.6, P, 12), { tone: "lo" }) });
}
// chip auger out of the base, elevator riser, spout and bin
{
  const F = FX(112, 30, -46);
  disc(F, 0, 3, 11.5, { tone: "hi", name: "util.auger-flange", extra: Dots(G.dotsOf(F, 3, 9.4, 8, P, { all: true }), { size: 0.45, tone: "lo" }) });
  turned(F, [[3, 9], [32, 9]], { tone: "mid", name: "util.auger-tube", extra: Ln(G.arcOf(F, 17, 9, P), { tone: "faint" }) + Ln(G.arcOf(F, 25, 9, P), { tone: "faint" }) });
}
R2(144, 160, -58, -34, 14, 70, { tone: "mid", name: "util.riser", bevel: 0.8, steps: 3, extra: outline({ x: 144, y: -58, w: 16, d: 24, r: 0.6 }, 70, 2) });
R2(142, 162, -60, -32, 70, 74, { tone: "hi", name: "util.riser-cap", bevel: 0.6, steps: 3, extra: corn({ x: 142, y: -60, w: 20, d: 28 }, 74, 3) });
R2(146, 158, -34, -30, 26, 60, { tone: "hi", name: "util.gear-cover", bevel: 0.4, steps: 2, extra: sideDots([[148, -30, 30], [156, -30, 30], [148, -30, 56], [156, -30, 56]], 0.45) });
{
  const F = FY(152, -30, 50);
  turned(F, [[0, 7], [14, 7]], { tone: "mid", name: "util.gear-motor", extra: Faded(G.ribsOf(F, 0, 14, 7, 24, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  disc(F, 14, 16, 5.4, { tone: "hi", name: "util.gear-motor-cap" });
}
R2(160, 176, -54, -38, 56, 66, { tone: "mid", name: "util.spout", bevel: 0.6, steps: 3, extra: outline({ x: 160, y: -54, w: 16, d: 16, r: 0.6 }, 66, 2) });
R2(168, 174, -50, -42, 51.3, 56, { tone: "hi", name: "util.chute", bevel: 0.3, steps: 2 });
R2(164, 204, -64, -28, 6, 48, { tone: "mid", name: "util.bin", bevel: 0.8, steps: 3, r: 1.5, extra: Dots([[170, -28, 12], [198, -28, 12], [170, -28, 42], [198, -28, 42]].map((p) => at(p)), { size: 0.45, tone: "hi" }), inner: Ln(k.sideSeam({ x: 164, y: -64, w: 40, d: 36, r: 1.5 }, 27, P, 3), { tone: "faint" }) });
R2(162.6, 205.4, -65.4, -26.6, 48, 51, { tone: "hi", name: "util.bin-lip", bevel: 0.5, steps: 3, r: 1.5 });
R2(167, 201, -62, -30, 51, 51.3, { tone: "lo", name: "util.bin-chips", bevel: 0.1, steps: 2, r: 1 });
for (const [x, y, r] of [[186, -52, 4.4], [194, -46, 5], [196, -55, 3.2], [188, -38, 3.8], [197, -36, 3.2]]) {
  const id = R.nameFor("util.chip-heap");
  put([x, y, 51.3 + r], S(G.sphereOf([x, y, 51.3 + r], r, P, { steps: G.stepsFor(r, 20) }), { tone: "mid" }), [rec(A.ball([x, y, 51.3 + r], r, { name: id }))], { name: id });
}
for (const x of [170, 198]) for (const y of [-60, -32]) disc(FY(x, y - 1.5, 3), 0, 3, 3, { tone: "lo", name: "util.wheel" });
for (const x of [176, 192]) R2(x, x + 3, -28, -24, 36, 39, { tone: "hi", name: "util.bin-handle-post", bevel: 0.3, steps: 2, r: 0.4 });
R2(174, 196, -24, -21, 36, 39, { tone: "hi", name: "util.bin-handle", bevel: 0.5, steps: 2, r: 1 });
// air service unit (filter, regulator, lubricator) bolted to the front-left post on a bracket
R2(-151, -140, 96, 104, 172, 180, { tone: "mid", name: "util.frl-bracket", bevel: 0.4, steps: 2, extra: sideDots([[-148, 104, 176], [-143, 104, 176]], 0.45) });
for (const [i, xc] of [-158, -174, -190].entries()) {
  R2(xc - 7, xc + 7, 93, 107, 168, 184, { tone: "hi", name: "util.frl-head", bevel: 0.6, steps: 3, extra: sideDots([[xc - 4, 107, 180], [xc + 4, 107, 180]], 0.45) });
  if (i !== 1) {
    cyl(xc, 100, 7, 164, 4, { tone: "mid", name: "util.frl-collar", steps: 18 });
    cyl(xc, 100, 6.2, 142, 22, { tone: i === 0 ? "lo" : "mid", name: i === 0 ? "util.frl-filter-bowl" : "util.frl-lube-bowl", steps: 18, extra: Ln(k.sideArc(xc, 100, 6.2, 154, P, 12), { tone: "faint" }) });
  } else {
    cyl(xc, 100, 5, 156, 12, { tone: "mid", name: "util.frl-bonnet", steps: 16 });
    cyl(xc, 100, 4.4, 184, 7, { tone: "hi", name: "util.frl-knob", steps: 14, extra: Ln(k.knurl(xc, 100, 4.4, 184, 191, 12, P), { tone: "lo" }) });
    const Fg = FY(xc, 107, 176);
    turned(Fg, [[0, 4.8], [3.6, 4.8]], { tone: "hi", name: "util.frl-gauge", extra: Ln(G.circleOf(Fg, 3.6, 3.5, P, 20), { tone: "faint" }) + Ln(G.spokesOf(Fg, 3.7, 0, 2.9, 1, P, { phase: 0.9 }), { tone: "hi", free: true }) });
  }
}
for (const xc of [-158, -190]) cyl(xc, 100, 2.2, 184, 3, { tone: "hi", name: "util.frl-plug", steps: 10 });
for (const x of [-167, -183]) R2(x, x + 2, 96, 104, 172, 180, { tone: "lo", name: "util.frl-link", bevel: 0.2, steps: 2, r: 0.4 });
disc(G.frameOf([-197, 100, 176], [-1, 0, 0], [0, 1, 0], [0, 0, 1]), 0, 4, 3.4, { tone: "mid", name: "util.frl-outlet" });

// =============================================================================================
// CONTROLS: electrical cabinet with heat exchanger, pendant on its arm, stack light
// =============================================================================================
sec("controls");
R2(30, 146, -160, -104, 0, 214, { tone: "mid", name: "ctl.cab-body", bevel: 1, steps: 3, r: 2, inner: Ln(k.sideSeam({ x: 30, y: -160, w: 116, d: 56, r: 2 }, 214 - 6, P, 3), { tone: "faint" }) });
R2(146, 148, -155, -108, 14, 206, { tone: "hi", name: "ctl.cab-door", bevel: 0.4, steps: 2, r: 1, extra: Ln(Array.from({ length: 8 }, (_, i) => k.segment([148.1, -151, 24 + i * 3.4], [148.1, -112, 24 + i * 3.4], P)).join(""), { tone: "faint", free: true }) });
{
  const Fl = FX(148, 110, -114);
  disc(Fl, 0, 2, 3.6, { tone: "mid", name: "ctl.cab-lock", extra: Ln(k.segment([148 + 2, -114 - 2.4, 110], [148 + 2, -114 + 2.4, 110], P), { tone: "lo", free: true }) });
  for (const z of [30, 100, 170]) R2(146, 148, -108, -104.5, z, z + 14, { tone: "lo", name: "ctl.cab-hinge", bevel: 0.2, steps: 2 });
}
R2(148, 164, -146, -116, 118, 190, { tone: "hi", name: "ctl.heat-exchanger", bevel: 0.8, steps: 3, extra: Ln(Array.from({ length: 6 }, (_, i) => k.segment([164.1, -142, 178 - i * 3], [164.1, -120, 178 - i * 3], P)).join(""), { tone: "lo", free: true }) + outline({ x: 148, y: -146, w: 16, d: 30, r: 0.6 }, 190, 2) });
{
  const Fh = FX(164, 144, -131);
  disc(Fh, 0, 1.2, 10, { tone: "mid", name: "ctl.hx-grille", extra: Ln(G.circleOf(Fh, 1.2, 7, P, 24) + G.circleOf(Fh, 1.2, 4, P, 18) + G.circleOf(Fh, 1.2, 1.4, P, 10), { tone: "lo" }) + Ln(G.spokesOf(Fh, 1.2, 1.4, 10, 6, P, { phase: 0.4 }), { tone: "lo" }) });
}
R2(32, 144, -158, -106, 214, 218, { tone: "hi", name: "ctl.cab-top", bevel: 0.6, steps: 3, r: 1.5, extra: corn({ x: 32, y: -158, w: 112, d: 52 }, 218, 4) });
for (const x of [50, 126]) cyl(x, -132, 3, 218, 3.2, { tone: "hi", name: "ctl.cab-eye", steps: 14 });
// pendant on a swing arm off the front-right post
const PX = 172;
R2(140, 142, 94, 106, 154, 174, { tone: "hi", name: "ctl.arm-plate", bevel: 0.3, steps: 2, extra: sideDots([[142, 97, 158], [142, 103, 158], [142, 97, 170], [142, 103, 170]], 0.4) });
tubeItems("ctl.arm", G.fillet([[142, 100, 164], [PX, 100, 164], [PX, 124, 164], [PX, 124, 152]], 8, 14, { P, tube: 3 }), 3, { tone: "mid", maxLength: 30, spacing: 1.4, owner: "ctl.arm", rims: [4.4, 4.4] });
cyl(PX, 124, 6, 146, 6, { tone: "hi", name: "ctl.pendant-collar", steps: 16 });
R2(PX - 24, PX + 24, 114, 134, 96, 146, { tone: "mid", name: "ctl.pendant", bevel: 1, steps: 3, r: 2, extra: outline({ x: PX - 24, y: 114, w: 48, d: 20, r: 2 }, 146, 3) + corn({ x: PX - 24, y: 114, w: 48, d: 20 }, 146, 5) });
R2(PX - 21, PX + 21, 134, 134.7, 114, 142, { tone: "hi", name: "ctl.screen-bezel", bevel: 0.2, steps: 2, r: 1 });
R2(PX - 18, PX + 18, 134.7, 135.5, 117, 139, { tone: "lo", name: "ctl.screen", bevel: 0.1, steps: 2, r: 0.8, extra: Ln([133, 129, 125].map((z, i) => k.segment([PX - 15, 135.6, z], [PX - 15 + [22, 28, 18][i], 135.6, z], P)).join(""), { tone: "mid", free: true }) });
for (const z of [106, 99]) for (let i = 0; i < 6; i++) R2(PX - 20 + i * 5.2, PX - 16.2 + i * 5.2, 134, 135.2, z, z + 3.6, { tone: "hi", name: "ctl.key", bevel: 0.2, steps: 2, r: 0.5 });
{
  const Fe = FY(PX + 16, 134, 102);
  disc(Fe, 0, 1.2, 5.6, { tone: "mid", name: "ctl.estop-ring" });
  disc(Fe, 1.2, 4.6, 4.4, { tone: "hi", name: "ctl.estop", extra: Ln(G.circleOf(Fe, 4.6, 2.2, P, 14), { tone: "lo" }) });
}
// stack light on the roof
cyl(110, -74, 6, 248, 2.5, { tone: "lo", name: "ctl.stack-base", steps: 16 });
for (const [i, tone] of ["lo", "mid", "hi"].entries()) cyl(110, -74, 5.2, 250.5 + i * 10, 10, { tone, name: "ctl.stack-lens", steps: 18, extra: Ln(k.sideArc(110, -74, 5.2, 255.5 + i * 10, P, 10), { tone: "faint" }) });
cyl(110, -74, 4, 280.5, 2.5, { tone: "hi", name: "ctl.stack-cap", steps: 14 });

// =============================================================================================
// SENSOR: thermal / vibration sensor on the spindle housing, cable to a junction box
// =============================================================================================
sec("sensor");
{
  const d = G.unit3([-0.45, 0.893, 0]);
  const p0 = G.add3([0, 0, 171], G.mul3(d, 18));
  const e1 = padOn(HOUSING, p0, d, 7, 3.2, { name: "sensor.pad", owner: "sensor", tone: "hi", ring: false, bias: -1 });
  hexPrism(G.frameAlong(e1, d), 0, 5, 6.4, { tone: "hi", name: "sensor.hex-adapter", owner: "sensor" });
  const e2 = G.add3(e1, G.mul3(d, 5));
  const Fb = G.frameAlong(e2, d);
  turned(Fb, [[0, 5.8], [20, 5.8], [20, 6.6], [34, 6.6], [34, 5.2], [38, 5.2]], {
    tone: "hi",
    lit: true,
    name: "sensor.body",
    owner: "sensor",
    smooth: false,
    bias: 0.3,
    extra: Ln(G.arcOf(Fb, 8, 5.8, P), { tone: "faint" }) + Ln(G.arcOf(Fb, 15, 5.8, P), { tone: "faint" }) + Ln(G.arcOf(Fb, 27, 6.6, P), { tone: "faint" }) + Ln(G.circleOf(Fb, 38, 3, P, 14), { tone: "faint" }) + Dots(G.dotsOf(Fb, 34, 5.6, 4, P, { all: true, phase: 0.5 }), { size: 0.5, tone: "hi" }),
  });
  const e3 = G.add3(e2, G.mul3(d, 38));
  disc(G.frameAlong(e3, d), 0, 4, 2.8, { tone: "hi", name: "sensor.gland", owner: "sensor" });
  const e4 = G.add3(e3, G.mul3(d, 4));
  const out = G.add3(e4, G.mul3(d, 9));
  const jx = -23;
  const route = G.fillet([e4, out, [out[0], out[1], 196], [jx, out[1], 196], [jx, 29.5, 196]], 8, 14, { P, tube: 1.1 });
  tubeItems("sensor.cable", route, 1.1, { tone: "mid", maxLength: 16, spacing: 1, owner: "sensor.cable", rims: [2.8, 3] });
  R2(-32, -14, 18, 26, 187, 205, { tone: "hi", name: "sensor.jbox", bevel: 0.7, steps: 3, extra: outline({ x: -32, y: 18, w: 18, d: 8, r: 0.6 }, 205, 1.6) + sideDots([[-30, 26, 189], [-16, 26, 189], [-30, 26, 203], [-16, 26, 203]], 0.45) });
  const Fj = FY(jx, 26, 196);
  disc(Fj, 0, 3.5, 3, { tone: "mid", name: "sensor.jbox-gland", extra: Ln(G.circleOf(Fj, 3.5, 1.5, P, 12), { tone: "faint" }) });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = [...back, ...R.items.map((item) => `<g class="it" data-section="${item.sec}" data-name="${item.name}">${item.svg}</g>`)];
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "A vertical machining centre with its front doors slid open and the viewer-side enclosure cut away. A forged hub is clamped in a hydraulic vise on the T-slot table, under a spindle head on a cast column with a tool in the spindle and a coolant nozzle ring. A side-mounted carousel with a change arm holds the tool pockets. Outside stand the coolant tank and pump, the chip elevator and bin, the electrical cabinet with a heat exchanger, a pendant on a swing arm, a stack light and an air service unit. A single cylindrical sensor on the spindle housing, with its cable to a junction box, is the only highlighted part.",
  body,
};
const plate = {
  fig: "Fig 9",
  title: "Vertical machining centre",
  hint: "Doors open, viewer side cut away",
  readout: "spindle 8000 rpm · load 38 % · tool T07",
  keys: [
    { mark: "lit", label: "Thermal and vibration sensor on the spindle housing: what the twin reads" },
    { mark: "raised", label: "Column, spindle head, tool changer, table and vise, with the services around them" },
  ],
  caption:
    "A vertical machining centre cutting a forged hub. The twin reads the sensor on the spindle housing for temperature and vibration, and ties them to spindle load and the tool in the cut, so tool wear and spindle faults show up before the part goes out of tolerance. Reading is illustrative.",
};

const argStates = process.argv.find((a) => a.startsWith("--states="));
if (argStates) {
  // --states=all:constraint | --states=drive:constraint,load:#7C3AED  (writes into shots/ only)
  const spec = argStates.slice(9);
  const names = [...new Set(R.items.map((i) => i.sec))];
  const states = spec.startsWith("all:") ? Object.fromEntries(names.map((n) => [n, spec.slice(4)])) : Object.fromEntries(spec.split(",").map((p) => p.split(":")));
  const tag = process.argv.find((a) => a.startsWith("--tag="))?.slice(6) ?? "states";
  const dir = join(dirname(fileURLToPath(import.meta.url)), "shots");
  mkdirSync(dir, { recursive: true });
  for (const theme of ["dark", "light"]) {
    const svg = withStates(k.figureSvg(svgOpts), states);
    const html = stampedPage({ title: "vmc states", theme, body: k.plateHtml({ ...plate, body: `<div class="iso-stage" tabindex="0">${svg}</div>` }), width: 760 });
    writeFileSync(join(dir, `${tag}${theme === "light" ? "-light" : ""}.html`), html);
  }
  console.log("wrote shots/" + tag);
} else {
  writeFigure({ name: "vmc", title: "Vertical machining centre", svgOpts, plate });
}

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
