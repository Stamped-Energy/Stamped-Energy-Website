// conveyor: powered roller conveyor section (Line A, conv-1) carrying totes of finished parts to dispatch.
// One lit part: the photo-eye emitter that counts parts near the discharge end.
// Every drawn item sits in a data-section group so a section can be recoloured.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, withStates, stampedPage } from "../../stamped.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const AZ = 56;
const EL = 30;

// ---- layout constants (1 unit is about 11 mm) -------------------------------------------------
const X0 = -180; // frame ends
const X1 = 180;
const YW = 35; // web inner face (frames at +-35 .. +-37.5)
const YO = 37.5; // web outer face
const YF = 30; // flange tip
const ZF = 58; // frame underside
const ZT = 68; // frame top
const ZA = 64.5; // roller axis
const RR = 4; // roller radius
const ZR = ZA + RR; // roller top 68.5
const PITCH = 12;
const ROLLERS = Array.from({ length: 30 }, (_, i) => -174 + PITCH * i);
const LEGS = [-165, -55, 55, 165];
const ZE = 86; // photo-eye axis height
const EYE_X = 96;

const P = k.fitProjection(
  [
    ...k.boxCorners({ x: -180, y: -46, w: 360, d: 92, r: 2 }, 0, 96),
    [-158, 60, 30],
    [-102, 68, 74],
    [EYE_X, 70, 96],
    [EYE_X, -41, 96],
    [165, 54, 50],
    [-62, 52, 28],
  ],
  W,
  H,
  { pad: 78, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);

const R = A.recorder(P);
const rec = R.solid;
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [0, 0, 1], [1, 0, 0]); // axis +y (u=z, v=x), right handed
const FX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);

// current section: every put() stamps it on the item
let SEC = "base";
function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part"), section: SEC });
}

// ---- primitives (same recipes as pump-skid) --------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
function cyl(cx, cy, r, z0, h, { tone = "mid", name = "cyl", owner, steps = 24, bevel = 0, extra = "", crease, bias = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  put([cx, cy, z0 + h / 2], S(k.cylinder(cx, cy, r, z0, h, P, steps, bevel), { tone, lit, ...(crease ? { crease } : {}) }) + extra, [rec(A.cylinder(cx, cy, r, z0, h, { name: id, owner }))], { bias, name: id });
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
function ringPart(F, s0, s1, rIn, rOut, { tone = "mid", name = "ring", owner, extra = "" } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.ringBand(s0, s1, rIn, rOut, F, P), { tone }) + extra, [rec(A.ring(F, s0, s1, rIn, rOut, { name: id, owner }))], { name: id });
}
// any convex polygon in the frame's (u, v) plane, extruded along the axis
function prismPart(F, poly, s0, s1, { tone = "mid", name = "prism", owner, extra = "", inner = "" } = {}) {
  const id = R.nameFor(name);
  const cu = poly.reduce((a, p) => a + p[0], 0) / poly.length;
  const cv = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  const c = G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.add3(G.mul3(F.u, cu), G.mul3(F.v, cv)));
  put(c, S(G.prismOf(F, poly, s0, s1, P), { tone, inner }) + extra, [rec(A.prism(F, poly, s0, s1, { name: id, owner }))], { name: id });
}
function tubeItems(name, route, r, { tone = "mid", maxLength = 14, spacing = 1, owner, rims, limp = false, touch, gaps = [], closed = false } = {}) {
  R.route(name, route, r, { owner: owner ?? name, gaps, closed, ends: [true, true], rims, limp, touch });
  tubePieces(route, r, P, { maxLength, spacing, closed, gaps, caps: true }).forEach((part, index) => put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { name: `${name}:${index}` }));
}
const byDepth = (list) => [...list].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const dotsOnBox = (plan, z, inset, size = 0.45, tone = "hi") => Dots(k.corners(plan, inset).map(([x, y]) => at([x, y, z])), { size, tone });
const faceDots = (pts, size = 0.45, tone = "hi") => Dots(pts.map((p) => at(p)), { size, tone });

// =============================================================================================
// BASE: halo, feet, legs, bracing
// =============================================================================================
SEC = "base";
const back = [`<g data-section="base"><path class="iso-halo" d="${k.haloOf({ x: -182, y: -46, w: 364, d: 92, r: 6 }, 0, 4, P)}"/></g>`];
for (const lx of LEGS)
  for (const sy of [1, -1]) {
    const yc = sy * 37;
    const tag = `${lx}${sy > 0 ? "n" : "f"}`;
    cyl(lx, yc, 7, 0, 2, { tone: "lo", name: "stand.pad", owner: `foot${tag}`, steps: 20, extra: Ln(k.ring(lx, yc, 5, 2, P, 18), { tone: "faint" }) + Dots([at([lx - 5.4, yc, 2]), at([lx + 5.4, yc, 2])].slice(0, 2), { size: 0.4, tone: "mid" }) });
    cyl(lx, yc, 1.8, 2, 2.6, { tone: "hi", name: "stand.stud", owner: `foot${tag}`, steps: 12 });
    cyl(lx, yc, 1.8, 7.6, 2.4, { tone: "hi", name: "stand.stud-top", owner: `foot${tag}`, steps: 12 });
    cyl(lx, yc, 3.3, 4.6, 3, { tone: "mid", name: "stand.jam-nut", owner: `foot${tag}`, steps: 6, extra: Ln(k.ring(lx, yc, 1.4, 7.6, P, 10), { tone: "lo" }) });
    const near = sy > 0;
    const plan = { x: lx - 3, y: near ? 34 : -40, w: 6, d: 6, r: 0.6 };
    box(plan, 10, 56, { tone: "mid", name: "leg", owner: `leg${tag}`, steps: 2, bevel: 0.4, inner: Ln(k.sideSeam(plan, 24, P, 2), { tone: "faint" }) });
    const cap = { x: lx - 5, y: near ? 32 : -42, w: 10, d: 10, r: 1 };
    box(cap, 56, 58, { tone: "mid", name: "leg.cap", owner: `leg${tag}`, steps: 2, bevel: 0.3, extra: dotsOnBox(cap, 58, 1.8) });
  }
// x ties on both sides (between leg faces), y ties between near and far legs
for (const [a, b] of [[-165, -55], [-55, 55], [55, 165]])
  for (const sy of [1, -1]) box({ x: a + 3, y: sy > 0 ? 35.5 : -38.5, w: b - a - 6, d: 3, r: 0.5 }, 20, 24, { tone: "mid", name: "leg.tie-x", steps: 2, bevel: 0.3, extra: faceDots([[a + 6, sy > 0 ? 38.5 : -35.5, 22], [b - 6, sy > 0 ? 38.5 : -35.5, 22]]) });
for (const lx of LEGS) box({ x: lx - 1.6, y: -34, w: 3.2, d: 68, r: 0.5 }, 20, 24, { tone: "mid", name: "leg.tie-y", steps: 2, bevel: 0.3 });
// flat-bar diagonals in the end bays, near and far (clear of the leg faces: they end on them)
for (const [a, b] of [[-165, -55], [55, 165]]) {
  const poly = [[a + 3, 26], [b - 3, 50], [b - 3, 53.4], [a + 3, 29.4]];
  prismPart(G.frameOf([0, 35.6, 0], [0, -1, 0], [1, 0, 0], [0, 0, 1]), poly, 0, 1.6, { tone: "mid", name: "leg.brace", owner: `brace${a}n` });
  prismPart(G.frameOf([0, -34, 0], [0, -1, 0], [1, 0, 0], [0, 0, 1]), poly, 0, 1.6, { tone: "mid", name: "leg.brace", owner: `brace${a}f` });
}

// =============================================================================================
// STRUCTURE: side frames (channel), cross members, splice plates, guide rails, end stop, end plates
// =============================================================================================
SEC = "structure";
const webPlanN = { x: X0, y: YW, w: X1 - X0, d: 2.5, r: 0.3 };
const webPlanF = { x: X0, y: -YO, w: X1 - X0, d: 2.5, r: 0.3 };
const gap = (x) => [[-22, 8], [EYE_X - 7, EYE_X + 7], [-158, -82]].some(([lo, hi]) => x > lo - 2 && x < hi + 2);
{
  const hexes = [];
  const hexDots = [];
  for (const x of ROLLERS) {
    if (gap(x) || Math.abs(x + 102) < 1) continue;
    hexes.push(k.sideRing([x, YO, ZA], 1.9, "y", P, 6));
    hexDots.push([x, YO, ZA]);
  }
  const bolts = [];
  for (let x = -174; x <= 174; x += PITCH) {
    if (gap(x + 6) || Math.abs(x + 6 + 102) < 8) continue;
    bolts.push([x + 6, YO, 66.4], [x + 6, YO, 59.6]);
  }
  box(webPlanN, ZF, ZT, { tone: "mid", name: "frame.web-near", owner: "frameN", steps: 2, bevel: 0.3, extra: Ln(hexes.join(""), { tone: "lo" }) + Dots(hexDots.map(at), { size: 0.5, tone: "hi" }) + Dots(bolts.map(at), { size: 0.38, tone: "hi" }) });
  box(webPlanF, ZF, ZT, { tone: "mid", name: "frame.web-far", owner: "frameF", steps: 2, bevel: 0.3 });
}
for (const [sy, own] of [[1, "frameN"], [-1, "frameF"]]) {
  const y0 = sy > 0 ? YF : -YW;
  box({ x: X0, y: y0, w: X1 - X0, d: 5, r: 0.3 }, ZF, ZF + 2, { tone: "mid", name: "frame.flange-lo", owner: own, steps: 2, bevel: 0.3 });
  box({ x: X0, y: y0, w: X1 - X0, d: 5, r: 0.3 }, ZT - 2, ZT, { tone: "mid", name: "frame.flange-hi", owner: own, steps: 2, bevel: 0.3 });
}
// splice plates on the outer face of the near frame and the far frame
{
  const plate = { x: -22, y: YO, w: 30, d: 1.2, r: 0.4 };
  box(plate, 59.2, 66.8, { tone: "mid", name: "frame.splice", owner: "spliceN", steps: 2, bevel: 0.3, extra: faceDots([-19, -12, -5, 2, 5].map((x) => [x, YO + 1.2, 60.8]).concat([-19, -12, -5, 2, 5].map((x) => [x, YO + 1.2, 65.2]))) });
  box({ x: -22, y: -YO - 1.2, w: 30, d: 1.2, r: 0.4 }, 59.2, 66.8, { tone: "hi", name: "frame.splice-far", owner: "spliceF", steps: 2, bevel: 0.3 });
}
// end plates and mid cross members
box({ x: X0, y: -YF, w: 2, d: 2 * YF, r: 0.4 }, ZF, ZT, { tone: "mid", name: "frame.end-plate-a", steps: 2, bevel: 0.3 });
box({ x: X1 - 2, y: -YF, w: 2, d: 2 * YF, r: 0.4 }, ZF, ZT, { tone: "mid", name: "frame.end-plate-b", steps: 2, bevel: 0.3 });
for (const cx of [-110, 0, 110]) box({ x: cx - 3, y: -34, w: 6, d: 68, r: 0.5 }, 54, ZF, { tone: "mid", name: "frame.cross", steps: 2, bevel: 0.3 });
// guide rails on posts
{
  const posts = [-168, -120, -72, -24, 24, 72, 120, 160];
  for (const sy of [1, -1])
    for (const px of posts) {
      const y0 = sy > 0 ? 32 : -35;
      box({ x: px - 1.5, y: y0, w: 3, d: 3, r: 0.4 }, ZT, 82, { tone: "mid", name: "rail.post", owner: `rail${sy}`, steps: 2, bevel: 0.3, extra: Dots([at([px, sy > 0 ? y0 + 3 : y0, 70])], { size: 0.36, tone: "hi" }) });
    }
  for (const sy of [1, -1]) {
    const y0 = sy > 0 ? 30.4 : -32;
    for (const [z0, z1] of [[72, 76]]) box({ x: -172, y: y0, w: 338, d: 1.6, r: 0.3 }, z0, z1, { tone: "mid", name: "rail.bar", owner: `rail${sy}`, steps: 2, bevel: 0.3 });
  }
}
// end stop at the dispatch end: two uprights, a crossbar and rubber bumpers
{
  for (const sy of [1, -1]) {
    const y0 = sy > 0 ? 30 : -36;
    box({ x: 170, y: y0, w: 6, d: 6, r: 0.6 }, ZT, 90, { tone: "mid", name: "stop.post", owner: "stop", steps: 2, bevel: 0.4, extra: dotsOnBox({ x: 170, y: y0, w: 6, d: 6 }, 90, 1.5, 0.4) });
  }
  box({ x: 171, y: -30, w: 4, d: 60, r: 0.6 }, 70, 78, { tone: "mid", name: "stop.bar", owner: "stop", steps: 2, bevel: 0.4, extra: faceDots([[175, -24, 76], [175, -24, 72], [175, 24, 76], [175, 24, 72]]) });
  for (const sy of [-1, 1]) box({ x: 167.5, y: sy > 0 ? 4 : -26, w: 3.5, d: 22, r: 1.2 }, 72, 86, { tone: "lo", name: "stop.bumper", owner: "stop", steps: 3, bevel: 0.4, extra: Ln(k.planOutline(k.insetPlan({ x: 167.5, y: sy > 0 ? 4 : -26, w: 3.5, d: 22 }, 0.8), 86, P, 3), { tone: "faint" }) });
}
// photo-eye brackets: near plate (the emitter passes through it) and far arm with the reflector drop
{
  const plateN = { x: EYE_X - 6, y: YO, w: 12, d: 2.5, r: 0.5 };
  box(plateN, 59, 95, { tone: "mid", name: "eye.bracket", owner: "eye", steps: 2, bevel: 0.4, extra: faceDots([[EYE_X - 3.6, YO + 2.5, 62], [EYE_X + 3.6, YO + 2.5, 62], [EYE_X - 3.6, YO + 2.5, 92], [EYE_X + 3.6, YO + 2.5, 92]]) });
  box({ x: EYE_X - 6, y: -YO - 2.5, w: 12, d: 2.5, r: 0.5 }, 59, 95, { tone: "mid", name: "eye.bracket-far", owner: "eyeF", steps: 2, bevel: 0.4 });
  box({ x: EYE_X - 5, y: -YO, w: 10, d: YO - 30, r: 0.5 }, 92, 95, { tone: "mid", name: "eye.arm-far", owner: "eyeF", steps: 2, bevel: 0.3 });
  box({ x: EYE_X - 5, y: -32, w: 10, d: 2, r: 0.5 }, 82.5, 92, { tone: "mid", name: "eye.drop-far", owner: "eyeF", steps: 2, bevel: 0.3 });
}

// =============================================================================================
// PROCESS: the rollers (each a turned part with hex axle ends seated in the frame webs)
// =============================================================================================
SEC = "process";
ROLLERS.forEach((x, i) => {
  const F = G.frameOf([x, 0, ZA], [0, 1, 0], [0, 0, 1], [1, 0, 0]);
  const groove = G.arcOf(F, -24, RR, P) + G.arcOf(F, 24, RR, P);
  turned(F, [[-29, 3.4], [-28, RR], [28, RR], [29, 3.4]], { tone: "hi", name: "roller", owner: `roller${i}`, extra: Ln(groove, { tone: "faint" }), steps: 22 });
  // hex axle stubs seated in the webs (a stub is drawn apart from the body so the frame flanges order cleanly)
  for (const [s0, s1] of [[-YW, -29], [29, YW]]) disc(F, s0, s1, 1.2, { tone: "mid", name: "roller.axle", owner: `roller${i}` });
});

// =============================================================================================
// LOAD: five tote bins with forged and machined parts
// =============================================================================================
SEC = "load";
const FLOOR = 72;
function tote(cx, id) {
  const o = `tote${id}`;
  for (const y0 of [-18, 14]) box({ x: cx - 22, y: y0, w: 44, d: 4, r: 0.8 }, ZR, 70, { tone: "lo", name: "tote.runner", owner: o, steps: 2, bevel: 0.3 });
  box({ x: cx - 25, y: -23, w: 50, d: 46, r: 3 }, 70, FLOOR, { tone: "mid", name: "tote.floor", owner: o, steps: 4, bevel: 0.5 });
  box({ x: cx - 25, y: -23, w: 50, d: 2, r: 0.6 }, FLOOR, 87, { tone: "mid", name: "tote.wall-far", owner: o, steps: 2, bevel: 0.3 });
  box({ x: cx - 25, y: 21, w: 50, d: 2, r: 0.6 }, FLOOR, 87, {
    tone: "mid",
    name: "tote.wall-near",
    owner: o,
    steps: 2,
    bevel: 0.3,
    extra: Ln([cx - 12, cx, cx + 12].map((x) => k.segment([x, 23, FLOOR], [x, 23, 87], P)).join(""), { tone: "faint" }),
  });
  box({ x: cx - 25, y: -21, w: 2, d: 42, r: 0.6 }, FLOOR, 87, { tone: "mid", name: "tote.wall-end-a", owner: o, steps: 2, bevel: 0.3 });
  box({ x: cx + 23, y: -21, w: 2, d: 42, r: 0.6 }, FLOOR, 87, {
    tone: "mid",
    name: "tote.wall-end-b",
    owner: o,
    steps: 2,
    bevel: 0.3,
    extra: Ln(k.sideRing([cx + 25, 0, 79], 3.6, "x", P, 18), { tone: "lo" }) + Ln(k.sideRing([cx + 25, 0, 79], 2.2, "x", P, 14), { tone: "faint" }),
  });
  // rim (a lip around the top)
  box({ x: cx - 25.8, y: 20.4, w: 51.6, d: 3.4, r: 0.8 }, 87, 88.5, { tone: "mid", name: "tote.rim-near", owner: o, steps: 2, bevel: 0.3 });
  box({ x: cx - 25.8, y: -23.8, w: 51.6, d: 3.4, r: 0.8 }, 87, 88.5, { tone: "mid", name: "tote.rim-far", owner: o, steps: 2, bevel: 0.3 });
  box({ x: cx - 25.8, y: -20.4, w: 3.4, d: 40.8, r: 0.4 }, 87, 88.5, { tone: "mid", name: "tote.rim-a", owner: o, steps: 2, bevel: 0.3 });
  box({ x: cx + 22.4, y: -20.4, w: 3.4, d: 40.8, r: 0.4 }, 87, 88.5, { tone: "mid", name: "tote.rim-b", owner: o, steps: 2, bevel: 0.3 });
  return o;
}
// stack of forged gear blanks
function stack(x, y, n, o, r = 8.5, h = 4) {
  for (let i = 0; i < n; i++) {
    const z0 = FLOOR + i * h;
    cyl(x, y, r, z0, h, { tone: i % 2 ? "mid" : "hi", name: "part.blank", owner: o, steps: 26, extra: Ln(k.ring(x, y, r * 0.38, z0 + h, P, 16) + k.ring(x, y, r * 0.64, z0 + h, P, 20), { tone: "faint" }) + Ln(k.sideArc(x, y, r, z0 + h * 0.5, P, 14), { tone: "faint" }) });
  }
}
function shaft(x, z, o, len = 34, tone = "hi") {
  const F = FY(x, 0, z);
  turned(F, [[-len / 2, 2.2], [-len / 2 + 4, 2.2], [-len / 2 + 4, 3.2], [8, 3.2], [8, 2.6], [len / 2, 2.6]], { tone, name: "part.shaft", owner: o, steps: 16, extra: Ln(G.arcOf(F, -len / 2 + 4, 3.2, P), { tone: "faint" }) });
}
function pyramid(cx, rows, o) {
  const d = 6.46;
  const dz = Math.sqrt(d * d - (d / 2) ** 2);
  rows.forEach((n, row) => {
    for (let j = 0; j < n; j++) shaft(cx + (j - (n - 1) / 2) * d, FLOOR + 3.2 + row * dz, o, 34, (row + j) % 2 ? "mid" : "hi");
  });
}
function ringStack(x, y, n, o, rIn = 4.6, rOut = 10, h = 4.4) {
  for (let i = 0; i < n; i++) ringPart(FZ(x, y, FLOOR + i * h), 0, h, rIn, rOut, { tone: i % 2 ? "mid" : "hi", name: "part.ring", owner: o, extra: Ln(G.arcOf(FZ(x, y, FLOOR + i * h), h * 0.5, rOut, P) + G.circleOf(FZ(x, y, FLOOR + i * h), h, rIn, P, 24), { tone: "lo" }) });
}
function hub(x, y, o) {
  const F = FZ(x, y, FLOOR);
  turned(F, [[0, 7.4], [3, 7.4], [3, 4.8], [10.5, 4.8]], { tone: "hi", name: "part.hub", owner: o, steps: 24, extra: Ln(G.circleOf(F, 10.5, 2.6, P, 14) + G.circleOf(F, 3, 6.2, P, 16), { tone: "faint" }) + Dots(G.dotsOf(F, 3, 6.0, 6, P, { all: true }), { size: 0.4, tone: "mid" }) });
}
function conrod(cx, y, z, o, len = 30) {
  box({ x: cx - len / 2, y: y - 4.5, w: len, d: 9, r: 4 }, z, z + 4.2, { tone: "hi", name: "part.rod", owner: o, steps: 5, bevel: 0.4, extra: Ln(k.ring(cx - len / 2 + 4.5, y, 2.2, z + 4.2, P, 12) + k.ring(cx + len / 2 - 4.5, y, 2.2, z + 4.2, P, 12), { tone: "faint" }) });
}
const T = [-140, -76, -12, 52, 142];
const o1 = tote(T[0], 1);
stack(T[0] - 12, 10, 5, o1);
stack(T[0] + 12, 10, 3, o1);
stack(T[0], -11, 4, o1);
const o2 = tote(T[1], 2);
pyramid(T[1] - 12, [3, 2, 1], o2);
pyramid(T[1] + 12, [3, 2], o2);
const o3 = tote(T[2], 3);
ringStack(T[2] - 12, 10, 3, o3);
ringStack(T[2] + 12, 10, 3, o3);
ringStack(T[2], -10, 4, o3);
const o4 = tote(T[3], 4);
for (const hx of [-15, 0, 15]) for (const hy of [-10.5, 10.5]) hub(T[3] + hx, hy, o4);
const o5 = tote(T[4], 5);
stack(T[4] - 10, -9, 2, o5, 11, 5);
conrod(T[4] + 2, 12, FLOOR, o5, 32);
conrod(T[4] + 2, 12, FLOOR + 4.2, o5, 26);
stack(T[4] + 13, -10, 4, o5, 7.5, 4.5);

// =============================================================================================
// DRIVE: geared motor on a bracket, chain guard, drive roller extension
// =============================================================================================
SEC = "drive";
{
  const o = "drive";
  // bracket on the outer face of the near frame, shelf and gussets
  box({ x: -156, y: YO, w: 72, d: 2.5, r: 0.8 }, 26, 60, { tone: "mid", name: "drive.bracket", owner: "bracket", steps: 2, bevel: 0.4, extra: faceDots([-150, -90].flatMap((x) => [[x, YO + 2.5, 30], [x, YO + 2.5, 56]])) });
  box({ x: -150, y: 40, w: 58, d: 18, r: 1 }, 36, 38.2, { tone: "mid", name: "drive.shelf", owner: "bracket", steps: 3, bevel: 0.3 });
  for (const gx of [-146, -94]) prismPart(G.frameOf([gx, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]), [[40, 36], [58, 36], [40, 26]], 0, 2, { tone: "mid", name: "drive.gusset", owner: "bracket" });
  // gearbox (right angle)
  const gb = { x: -112, y: 40, w: 20, d: 18, r: 2.5 };
  box(gb, 38.2, 55.2, { tone: "hi", name: "drive.gearbox", owner: o, steps: 4, bevel: 0.7, inner: Ln(k.sideSeam(gb, 47, P, 4), { tone: "faint" }), extra: dotsOnBox(gb, 55.2, 3, 0.5) });
  cyl(-102, 52, 1.6, 55.2, 2.6, { tone: "mid", name: "drive.breather", owner: o, steps: 10 });
  cyl(-102, 52, 2.6, 57.8, 1.6, { tone: "hi", name: "drive.breather-cap", owner: o, steps: 10 });
  // motor on the -x side: adapter flange, finned frame, fan cowl
  const Fa = FX(-114, 49, 46.7);
  disc(Fa, 0, 2, 8.9, { tone: "mid", name: "drive.adapter", owner: o, extra: Dots(G.dotsOf(Fa, 2, 8.4, 6, P, { all: true }), { size: 0.4, tone: "hi" }) });
  const Fm = G.frameOf([-114, 49, 46.7], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
  turned(Fm, [[0, 8.5], [32, 8.5]], { tone: "mid", name: "drive.motor", owner: o, steps: 30, extra: Faded(G.ribsOf(Fm, 0, 32, 8.5, 26, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  turned(Fm, [[32, 8.9], [37, 8.9], [38, 8.2], [39, 6.8]], { tone: "mid", name: "drive.cowl", owner: o, steps: 30, extra: Ln(G.arcOf(Fm, 34.5, 8.9, P) + G.arcOf(Fm, 36.5, 8.9, P), { tone: "faint" }) });
  // terminal box on top of the motor and gland
  const tb = { x: -140, y: 43, w: 14, d: 12, r: 1.4 };
  box(tb, 55.2, 63, { tone: "mid", name: "drive.tbox", owner: o, steps: 3, bevel: 0.5, inner: Ln(k.sideSeam(tb, 59, P, 3), { tone: "faint" }), extra: dotsOnBox(tb, 63, 2, 0.5) });
  cyl(-133, 49, 2.6, 63, 3, { tone: "hi", name: "drive.gland", owner: o, steps: 12, extra: Ln(k.ring(-133, 49, 1.5, 66, P, 10), { tone: "faint" }) });
  // drive roller axle extension (roller at x = -102), collar on the web, and the chain guard over both sprockets
  const Fe = FY(-102, 0, ZA);
  disc(Fe, 42, 58, 1.2, { tone: "hi", name: "drive.axle", owner: "axle" });
  disc(Fe, YO, 42, 3, { tone: "mid", name: "drive.collar", owner: "axle", extra: Ln(G.circleOf(Fe, 42, 1.8, P, 12), { tone: "faint" }) });
  const Fg = FY(-102, 0, 46.7);
  const poly = G.stadium(10, 9.5, 17.8);
  const ptsAt = (s, sc) => poly.map(([uu, vv]) => at(G.add3(G.add3(Fg.o, G.mul3(Fg.a, s)), G.add3(G.mul3(Fg.u, uu * sc), G.mul3(Fg.v, vv * sc)))));
  const outline = (s, sc) => k.pathOf(ptsAt(s, sc), true);
  const bolts = ptsAt(66, 0.82).filter((_, i) => i % 6 === 0);
  prismPart(Fg, poly, 58, 66, { tone: "mid", name: "drive.guard", owner: "guard", inner: Ln(k.pathOf(ptsAt(62, 1.0), true), { tone: "faint" }), extra: Ln(outline(66, 0.88), { tone: "faint" }) + Dots(bolts, { size: 0.5, tone: "hi" }) });
}

// =============================================================================================
// CONTROLS: control box on a leg, e-stop station
// =============================================================================================
SEC = "controls";
{
  const o = "ctl";
  const bx = { x: -66, y: 40, w: 22, d: 10, r: 1.5 };
  box(bx, 28, 52, { tone: "mid", name: "ctl.box", owner: o, steps: 3, bevel: 0.6, extra: dotsOnBox(bx, 52, 2.4, 0.5) });
  box({ x: -64.5, y: 50, w: 19, d: 1.2, r: 1 }, 29.5, 50.5, { tone: "hi", name: "ctl.door", owner: o, steps: 3, bevel: 0.4, extra: Ln(k.planOutline(k.insetPlan({ x: -64.5, y: 50, w: 19, d: 1.2 }, 0.1), 50.5, P, 3), { tone: "faint" }) + faceDots([[-63, 51.2, 31], [-47, 51.2, 31], [-63, 51.2, 49], [-47, 51.2, 49]], 0.5) });
  for (const z of [31.5, 46.5]) cyl(-65.5, 51, 1, z, 4, { tone: "mid", name: "ctl.hinge", owner: o, steps: 10 });
  // lamps, a push button, a selector and the door handle
  const lamp = (x, z, r, h, tone = "hi") => disc(FY(x, 0, z), 51.2, 51.2 + h, r, { tone, name: "ctl.lamp", owner: o, extra: Ln(G.circleOf(FY(x, 0, z), 51.2 + h, r * 0.55, P, 12), { tone: "faint" }) });
  lamp(-61, 45.5, 1.7, 1.4);
  lamp(-56.5, 45.5, 1.7, 1.4, "mid");
  lamp(-52, 45.5, 1.7, 1.4);
  disc(FY(-59, 0, 38.5), 51.2, 52.6, 2.3, { tone: "mid", name: "ctl.selector", owner: o, extra: Ln(G.spokesOf(FY(-59, 0, 38.5), 52.62, 0.2, 1.9, 1, P, { phase: 0.9 }), { tone: "lo", free: true }) });
  disc(FY(-50, 0, 38.5), 51.2, 52.4, 2.0, { tone: "hi", name: "ctl.button", owner: o });
  box({ x: -55.7, y: 51.2, w: 2.4, d: 1.6, r: 0.5 }, 33, 40, { tone: "hi", name: "ctl.handle", owner: o, steps: 2, bevel: 0.3 });
  for (const gx of [-62, -48]) cyl(gx, 45, 2.4, 52, 3, { tone: "hi", name: "ctl.gland", owner: o, steps: 12, extra: Ln(k.ring(gx, 45, 1.4, 55, P, 10), { tone: "faint" }) });
}
{
  // emergency-stop button station on the discharge-end leg
  const o = "estop";
  const sb = { x: 159, y: 40, w: 12, d: 8, r: 1.4 };
  box(sb, 38, 52, { tone: "mid", name: "estop.box", owner: o, steps: 3, bevel: 0.5, extra: dotsOnBox(sb, 52, 2, 0.45) });
  const F = FY(165, 0, 45);
  disc(F, 48, 49.4, 6, { tone: "mid", name: "estop.bezel", owner: o, extra: Dots(G.dotsOf(F, 49.4, 5.1, 4, P, { all: true, phase: 0.8 }), { size: 0.4, tone: "hi" }) });
  turned(F, [[49.4, 3.4], [51.4, 3.4], [51.4, 5.0], [52.6, 5.5, 1], [54, 5.0, 1], [55, 3.6, 1], [55.4, 2.2]], { tone: "hi", name: "estop.mushroom", owner: o, steps: 26, smooth: true, extra: Ln(G.arcOf(F, 51.4, 5.0, P), { tone: "faint" }) });
}

// =============================================================================================
// SENSOR (lit): photo-eye emitter on the near bracket and its retro-reflector on the far side
// =============================================================================================
SEC = "sensor";
{
  const o = "eye";
  const FE = FY(EYE_X, 0, ZE);
  const hex = (r) => Array.from({ length: 6 }, (_, i) => [r * Math.cos((i / 6) * Math.PI * 2 + 0.52), r * Math.sin((i / 6) * Math.PI * 2 + 0.52)]);
  // front of the stack, behind the bracket plate: lens cap and front nut
  turned(FE, [[33, 3.8], [35, 3.8]], { tone: "hi", name: "sensor.lens", owner: o, steps: 20, extra: Ln(G.circleOf(FE, 33, 2.2, P, 14), { tone: "faint" }) });
  prismPart(FE, hex(6.4), 35, 37.5, { tone: "hi", name: "sensor.nut-front", owner: o });
  prismPart(FE, hex(6.4), 40, 42.5, { tone: "hi", name: "sensor.nut-rear", owner: o, extra: Ln(k.pathOf(hex(6.4).map(([uu, vv]) => at(G.add3(G.add3(FE.o, G.mul3(FE.a, 42.5)), G.add3(G.mul3(FE.u, uu * 0.82), G.mul3(FE.v, vv * 0.82))))), true), { tone: "faint" }) });
  const thread = [44, 45.6, 47.2, 48.8, 50.4, 52].map((s) => G.arcOf(FE, s, 4.7, P)).join("");
  turned(FE, [[42.5, 4.7], [54, 4.7], [54, 6.8], [64, 6.8], [64, 5.0]], {
    tone: "hi",
    lit: true,
    name: "sensor.emitter",
    owner: o,
    steps: 30,
    bias: 0.3,
    extra: Ln(thread, { tone: "lo" }) + Ln(G.arcOf(FE, 57, 6.8, P) + G.arcOf(FE, 61, 6.8, P), { tone: "faint" }) + Ln(G.circleOf(FE, 64, 3.1, P, 16), { tone: "faint" }),
  });
  cyl(EYE_X, 59, 1.7, ZE + 6.8, 1.2, { tone: "mid", name: "sensor.led", owner: o, steps: 12 });
  turned(FE, [[64, 3.4], [66.4, 3.4], [66.4, 2.6], [70, 2.4]], { tone: "mid", name: "sensor.gland", owner: o, steps: 16, extra: Ln(G.arcOf(FE, 65.2, 3.4, P), { tone: "faint" }) });
  // retro-reflector on the far drop plate, facing the emitter
  const FR = FY(EYE_X, 0, ZE);
  disc(FR, -30, -29, 6.2, { tone: "hi", name: "sensor.reflector", owner: "eyeF", extra: Ln(G.circleOf(FR, -29, 4.5, P, 20), { tone: "faint" }) + Dots(G.dotsOf(FR, -29, 2.4, 6, P, { all: true, phase: 0.3 }), { size: 0.4, tone: "mid" }) });
}

// =============================================================================================
// UTILITIES: conduit from the motor and the photo-eye cable, with clips on the near frame
// =============================================================================================
SEC = "utilities";
for (const cx of [80, 20, -25]) {
  box({ x: cx - 1.5, y: YO, w: 3, d: 1.2, r: 0.4 }, 55, 65, { tone: "mid", name: "util.clip-plate", owner: "clip", steps: 2, bevel: 0.2, extra: faceDots([[cx, YO + 1.2, 63], [cx, YO + 1.2, 57]], 0.4) });
  box({ x: cx - 1, y: YO + 1.2, w: 2, d: 5.3, r: 0.4 }, 58, 60, { tone: "mid", name: "util.clip-arm", owner: "clip", steps: 2, bevel: 0.2 });
}
tubeItems("util.eye-cable", G.fillet([[EYE_X, 70, ZE], [EYE_X, 78, ZE], [EYE_X, 78, 59], [EYE_X, 45, 59], [-48, 45, 59], [-48, 45, 55]], 6, 14, { P, tube: 1.0 }), 1.0, { tone: "mid", owner: "util.eye-cable", limp: true, rims: [2.4, 2.4], touch: ["util.clip*"] });
tubeItems("util.motor-conduit", G.fillet([[-133, 49, 66], [-133, 49, 74], [-62, 49, 74], [-62, 45, 62], [-62, 45, 55]], 7, 14, { P, tube: 2.0 }), 2.0, { tone: "hi", owner: "util.motor-conduit", limp: true, rims: [2.6, 2.4] });

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = [...back, ...R.items.map((item) => `<g class="it" data-section="${item.section}" data-name="${item.name}">${item.svg}</g>`)];
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "A powered roller conveyor section about four metres long on adjustable legs with cross bracing. Welded steel channel side frames carry closely spaced rollers with hex axle ends and guide rails on posts. A geared motor on a bracket drives the first rollers through a guarded chain. Five plastic totes of forged and machined parts ride the rollers towards an end stop with rubber bumpers. A control box and an emergency-stop station are mounted on the legs. A photo-eye emitter on a bracket near the discharge end, the only highlighted part, counts the totes against a reflector on the far side.",
  body,
};
const plate = {
  fig: "Fig 11",
  title: "Roller conveyor",
  hint: "Inspection to dispatch, totes of finished parts",
  readout: "0.35 m/s · 18 parts/min · zone 2 full",
  keys: [
    { mark: "lit", label: "Photo-eye on the discharge end: the count the twin reads" },
    { mark: "raised", label: "Frames, rollers, totes, drive and controls" },
  ],
  caption: "A powered roller conveyor carrying totes of finished parts from inspection to dispatch. The twin reads the photo-eye near the discharge end and tracks part flow, zone fill and stoppages. Reading is illustrative.",
};

const stateArg = process.argv.find((a) => a.startsWith("--states="));
if (stateArg) {
  // test sheet only (written under shots/, not the figure files)
  const spec = stateArg.slice(9);
  const names = [...new Set([...R.items.map((i) => i.section)])];
  const states = spec === "all" ? Object.fromEntries(names.map((n) => [n, "constraint"])) : Object.fromEntries(spec.split(",").map((n) => [n, "constraint"]));
  mkdirSync(join(HERE, "shots"), { recursive: true });
  for (const theme of ["light", "dark"]) {
    const svg = withStates(k.figureSvg(svgOpts), states);
    const html = stampedPage({ title: "conveyor states", theme, body: k.plateHtml({ ...plate, body: `<div class="iso-stage">${svg}</div>` }), width: 760 });
    writeFileSync(join(HERE, "shots", `states-${spec.replace(/,/g, "+")}-${theme}.html`), html);
  }
  console.log("wrote states sheet for", spec);
} else {
  writeFigure({ name: "conveyor", title: "Roller conveyor", svgOpts, plate });
}
console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
