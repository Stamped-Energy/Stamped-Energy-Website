// induction-heater: billet induction heater on Line A, upstream of the forge press.
// Step feeder and pinch-roll pusher feed billets through three coil boxes in series; an exit roller table with a tri-sort gate follows.
// A medium-frequency power cabinet and a closed-loop cooling skid stand behind the line.
// One lit part: the two-colour exit pyrometer on a bracket aimed at the coil exit.
//
// Every item name starts with its section ("base.", "structure.", "feeder.", "process.", "load.", "drive.",
// "utilities.", "controls.", "sensor."), and the writer wraps each item in <g data-section="...">.
// Flags: --audit (geometry audit), --states=all (every section "constraint"), --states=<section> (one section).
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, SECTIONS } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const AZ = 48;
const EL = 35;

// ---- layout (x along the line, +y toward the viewer, z up) ------------------------------------------
const ZB = 47; // billet centre line
const RB = 9.5; // billet radius
const BORE = 17; // coil bore radius
const BOXZ0 = 14;
const BOXZ1 = 80;
const COILS = [-56, 40, 136]; // coil box start x
const CL = 72; // coil box length
const CW = 34; // coil box half width
const TZ = 136; // cable tray floor height

const PLINTH_A = { x: -196, y: -98, w: 100, d: 182, r: 4 };
const PLINTH_B = { x: -96, y: -100, w: 506, d: 150, r: 4 };
const PLINTH_C = { x: 8, y: -190, w: 336, d: 90, r: 4 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH_A, 0, 6),
    ...k.boxCorners(PLINTH_B, 0, 6),
    ...k.boxCorners(PLINTH_C, 0, 6),
    [20, -184, 160],
    [124, -184, 160],
    [-196, -98, 100],
    [250, 0, 125],
  ],
  W,
  H,
  { pad: 44, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);
const seg = (a, b) => k.segment(a, b, P);

const groundOf = (shape) => Boolean(shape.ground) || (shape.name ?? "").startsWith("base.");
const R = A.recorder(P, { ground: groundOf });
const rec = R.solid;
const FX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // axis +x
const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]); // axis +y
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]); // axis +z

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part") });
}

// ---- primitives -------------------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
const rect = (x0, y0, x1, y1, r = 0.6) => ({ x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), d: Math.abs(y1 - y0), r });
function prism(ring, z0, z1, { tone = "mid", name = "prism", owner, bevel = 0.4, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
  const cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  put([cx, cy, (z0 + z1) / 2], S(k.extrude(ring, z0, z1 - z0, P, { convex: true, bevel }), { tone, inner }) + extra, [rec(A.extruded(ring, z0, z1 - z0, { name: id, owner }))], { bias, name: id });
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
function ringBand(F, s0, s1, rIn, rOut, { tone = "mid", name = "ring", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.ringBand(s0, s1, rIn, rOut, F, P), { tone }) + extra, [rec(A.ring(F, s0, s1, rIn, rOut, { name: id, owner }))], { bias, name: id });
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
const outline = (plan, z, inset = 2, steps = 3) => Ln(k.planOutline(k.insetPlan(plan, inset), z, P, steps), { tone: "faint" });
const topBolts = (plan, z, inset = 2.4, size = 0.45) => Dots(k.corners(plan, inset).map(([x, y]) => at([x, y, z])), { size, tone: "hi" });
const faceDots = (pts, size = 0.45) => Dots(pts.map((p) => at(p)), { size, tone: "hi" });
// a rotated rectangle as a plan ring: from (x,y) along angle a for length len, width w, starting back behind the pivot
function rotRect(x, y, a, back, len, w) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const pts = [[-back, -w / 2], [len, -w / 2], [len, w / 2], [-back, w / 2]];
  return pts.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
}

// =============================================================================================
// BASE: floor plinths with grout lines and anchor nuts
// =============================================================================================
const back = [PLINTH_A, PLINTH_B, PLINTH_C].map((p) => `<g data-section="base"><path class="iso-halo" d="${k.haloOf(p, -6, 12, P)}"/></g>`);
function plinth(plan, name) {
  box(plan, 0, 6, { tone: "lo", name: `base.${name}`, bevel: 1, steps: 4, extra: outline(plan, 6, 4, 4) });
}
plinth(PLINTH_A, "plinth-feeder");
plinth(PLINTH_B, "plinth-line");
plinth(PLINTH_C, "plinth-back");
function anchor(x, y) {
  cyl(x, y, 3, 6, 3, { tone: "mid", name: "base.anchor", steps: 14, extra: Ln(k.ring(x, y, 1.1, 9, P, 10), { tone: "lo" }) });
}
for (const [x, y] of byDepth([[-186, -88], [-106, -88], [-186, 74], [-106, 74], [-86, 40], [400, 40], [-86, -90], [400, -90], [14, -182], [14, -108], [342, -108], [186, -108]])) anchor(x, y);

// =============================================================================================
// STRUCTURE: line bed, support rollers, exit table, chutes, gate
// =============================================================================================
const BED = rect(-60, -40, 214, 40, 2);
box(BED, 6, 14, {
  tone: "mid",
  name: "structure.bed",
  bevel: 0.8,
  steps: 3,
  extra: outline(BED, 14, 3) + Dots(byDepth([[-54, 34], [60, 34], [154, 34], [208, 34], [-54, -34], [208, -34]]).map(([x, y]) => at([x, y, 14])), { size: 0.5, tone: "hi" }),
  inner: Ln(k.sideSeam(BED, 10, P, 3), { tone: "faint" }),
});

// support roller on a pedestal: carries the billet between boxes
function supportRoller(x, z0, tag, { y0 = -9, len = 18, name = "structure" } = {}) {
  const top = ZB - RB - 9; // roller centre = billet bottom - r
  void top;
  const rr = 4.5;
  const zc = ZB - RB - rr;
  box(rect(x - 6, -12, x + 6, 12, 1.2), z0, zc - rr, { tone: "mid", name: `${name}.pedestal`, steps: 2, bevel: 0.4 });
  disc(FY(x, y0, zc), 0, len, rr, { tone: "hi", name: `${name}.roller-${tag}`, extra: Ln(G.circleOf(FY(x, y0, zc), len, rr * 0.55, P, 12), { tone: "faint" }) });
}
supportRoller(-66, 6, "entry");
supportRoller(28, 14, "gap1");
supportRoller(124, 14, "gap2");

// exit roller table
const RAIL_B = rect(214, -28, 330, -22, 0.8);
const RAIL_F = rect(214, 22, 330, 28, 0.8);
const ROLL_X = [222, 242, 262, 282, 302, 322];
for (const [rail, face] of [[RAIL_B, null], [RAIL_F, 28]]) {
  box(rail, 6, 36, {
    tone: "mid",
    name: "structure.table-rail",
    bevel: 0.6,
    steps: 2,
    extra: face
      ? Ln(ROLL_X.map((x) => k.sideRing([x, face, ZB - RB - 4.5], 3.2, "y", P, 12)).join(""), { tone: "faint" }) + Dots(ROLL_X.map((x) => at([x, face, ZB - RB - 4.5])), { size: 0.55, tone: "hi" }) + Ln(seg([216, face, 12], [328, face, 12]), { tone: "faint" })
      : "",
  });
}
for (const x of [232, 292]) box(rect(x - 4, -22, x + 4, 22, 0.6), 12, 22, { tone: "mid", name: "structure.table-tie", steps: 2, bevel: 0.3 });
for (const x of ROLL_X) {
  const F = FY(x, -22, ZB - RB - 4.5);
  disc(F, 0, 44, 4.5, { tone: "hi", name: "structure.table-roller", extra: Ln(G.circleOf(F, 44, 2.4, P, 10), { tone: "faint" }) });
}

// chutes and tri-sort gate
const CH_X0 = 338;
const CH_X1 = 388;
box(rect(CH_X0, -40.5, CH_X1, 40.5, 1), 18, 22, { tone: "mid", name: "structure.chute-floor", steps: 3, bevel: 0.5, extra: outline(rect(CH_X0, -40.5, CH_X1, 40.5, 1), 22, 2.4) });
for (const x of [342, 378]) box(rect(x - 4, -38, x + 4, 38, 0.6), 6, 18, { tone: "mid", name: "structure.chute-leg", steps: 2, bevel: 0.3 });
for (const y of [-39, -13, 13, 39]) box(rect(CH_X0, y - 1.5, CH_X1 - 2, y + 1.5, 0.3), 22, 38, { tone: "mid", name: "structure.chute-wall", steps: 2, bevel: 0.3 });
box(rect(CH_X1 - 2, -40.5, CH_X1, 40.5, 0.3), 22, 30, { tone: "mid", name: "structure.chute-stop", steps: 2, bevel: 0.3 });
{
  const px = 334;
  const py = -2;
  cyl(px, py, 2.6, 6, 38, { tone: "hi", name: "structure.gate-post", owner: "structure.gate", steps: 12 });
  prism(rotRect(px, py, 24 * DEG, -2.8, 24, 3), 30, 44, { tone: "mid", name: "structure.gate-flap", owner: "structure.gate", bevel: 0.4 });
  cyl(px, py, 5, 44, 10, { tone: "mid", name: "structure.gate-actuator", owner: "structure.gate", steps: 20, extra: Ln(k.sideArc(px, py, 5, 49, P, 12), { tone: "faint" }) + Ln(k.ring(px, py, 3, 54, P, 14), { tone: "lo" }) });
}

// =============================================================================================
// LOAD: billets
// =============================================================================================
function billet(x0, x1, y, z, name = "load.billet", { seamEnd = true } = {}) {
  const F = FX(x0, y, z);
  const len = x1 - x0;
  const face = G.dot3([1, 0, 0], V) > 0 ? len : 0;
  disc(F, 0, len, RB, { tone: "hi", name, bevel: 0.5, extra: Ln(G.circleOf(F, face, RB * 0.72, P, 18), { tone: "faint" }) + (seamEnd ? "" : "") });
}
// rack billets (trough, then three steps) and the one in the pinch rolls
const RACK_X0 = -180;
const RACK_X1 = -122;
billet(RACK_X0, RACK_X1, 0, ZB, "load.rack-trough");
// pinch billet and entry
billet(-118, -60, 0, ZB, "load.pinch");
// coil gaps
billet(19, 37, 0, ZB, "load.gap1");
billet(115, 124, 0, ZB, "load.gap2a");
billet(124, 133, 0, ZB, "load.gap2b");
// billet leaving the last coil, and one on the exit table
billet(211, 247, 0, ZB, "load.exit");
billet(262, 320, 0, ZB, "load.table");

// =============================================================================================
// FEEDER: magazine steps, pinch-roll station
// =============================================================================================
const STEPS = [
  { yc: -26, top: 51 },
  { yc: -52, top: 65 },
  { yc: -78, top: 79 },
];
STEPS.forEach((s, i) => {
  const plan = rect(-188, s.yc - 13, -112, s.yc + 13, 1);
  box(plan, s.top - 5, s.top, { tone: "mid", name: "feeder.step", bevel: 0.6, steps: 3, extra: outline(plan, s.top, 2.2) + Dots([[-184, s.yc + 9], [-116, s.yc + 9], [-184, s.yc - 9], [-116, s.yc - 9]].map(([x, y]) => at([x, y, s.top])), { size: 0.5, tone: "hi" }) });
  box(rect(-176, s.yc - 9, -124, s.yc + 9, 0.6), 6, s.top - 5, { tone: "mid", name: "feeder.step-web", steps: 2, bevel: 0.3 });
  box(rect(-186, s.yc + 9.5, -114, s.yc + 12.5, 0.4), s.top, s.top + 4, { tone: "mid", name: "feeder.step-lip", steps: 2, bevel: 0.3 });
  billet(RACK_X0, RACK_X1, s.yc, s.top + RB, `load.rack-${i + 1}`);
});
// trough rollers on pedestals
for (const x of [-170, -132]) {
  const zc = ZB - RB - 5;
  box(rect(x - 6, -9, x + 6, 9, 1), 6, zc - 5, { tone: "mid", name: "feeder.trough-block", steps: 2, bevel: 0.4 });
  disc(FY(x, -8, zc), 0, 16, 5, { tone: "hi", name: "feeder.trough-roller", extra: Ln(G.circleOf(FY(x, -8, zc), 16, 2.6, P, 12), { tone: "faint" }) });
}

// pinch-roll station, centre x = -90
const PX = -90;
const ZLOW = ZB - RB - 14;
const ZUP = ZB + RB + 14;
{
  const plate = rect(-108, -22, -72, -17, 0.6);
  box(plate, 6, 98, { tone: "mid", name: "feeder.pinch-plate", bevel: 0.6, steps: 2, extra: Dots([[-104, 94], [-76, 94], [-104, 10], [-76, 10], [-104, 52], [-76, 52]].map(([x, z]) => at([x, -17, z])), { size: 0.55, tone: "hi" }) });
  for (const [x0, x1] of [[-108, -102], [-78, -72]]) box(rect(x0, 18, x1, 24, 0.6), 6, 98, { tone: "mid", name: "feeder.pinch-post", bevel: 0.6, steps: 2, extra: Dots([[(x0 + x1) / 2, 24, 90], [(x0 + x1) / 2, 24, 14]].map(([x, y, z]) => at([x, y, z])), { size: 0.5, tone: "hi" }) });
  const beam = rect(-108, -22, -72, 24, 0.8);
  box(beam, 98, 106, { tone: "mid", name: "feeder.pinch-beam", bevel: 0.6, steps: 3, extra: outline(beam, 106, 2.4) + topBolts(beam, 106, 3.2) });
  // lower roll with axle stubs, front bearing block
  const FL = FY(PX, -14, ZLOW);
  turned(FL, [[0, 12.5], [1.6, 14], [24.4, 14], [26, 12.5]], { tone: "hi", name: "feeder.roll-lower", extra: Ln(G.arcOf(FL, 13, 14, P), { tone: "faint" }) + Ln(G.arcOf(FL, 6, 14, P), { tone: "lo" }) + Ln(G.arcOf(FL, 20, 14, P), { tone: "lo" }) });
  disc(FY(PX, -17, ZLOW), 0, 3, 3.5, { tone: "mid", name: "feeder.axle-back-lower" });
  disc(FY(PX, 12, ZLOW), 0, 6, 3.5, { tone: "mid", name: "feeder.axle-front-lower" });
  box(rect(PX - 9, 18, PX + 9, 24, 0.6), 6, 14, { tone: "mid", name: "feeder.bearing-foot", bevel: 0.4, steps: 2 });
  const Fb = FY(PX, 18, ZLOW);
  disc(Fb, 0, 6, 9.5, { tone: "mid", name: "feeder.bearing-boss", extra: Dots(G.dotsOf(Fb, 6, 7.4, 6, P, { all: true }), { size: 0.45, tone: "hi" }) + Ln(G.circleOf(Fb, 6, 4.4, P, 14), { tone: "faint" }) });
  // upper roll on its carriage and air cylinder
  box(rect(PX - 10, -17, PX + 10, -14, 0.5), 58, 92, { tone: "mid", name: "feeder.carriage", bevel: 0.4, steps: 2, extra: Dots([[PX - 7, 62], [PX + 7, 62], [PX - 7, 88], [PX + 7, 88]].map(([x, z]) => at([x, -14, z])), { size: 0.45, tone: "hi" }) });
  const FU = FY(PX, -14, ZUP);
  turned(FU, [[0, 12.5], [1.6, 14], [24.4, 14], [26, 12.5]], { tone: "hi", name: "feeder.roll-upper", extra: Ln(G.arcOf(FU, 13, 14, P), { tone: "faint" }) + Ln(G.arcOf(FU, 6, 14, P), { tone: "lo" }) + Ln(G.arcOf(FU, 20, 14, P), { tone: "lo" }) });
  disc(FY(PX, 12, ZUP), 0, 3, 5.4, { tone: "mid", name: "feeder.roll-cap", extra: Ln(G.circleOf(FY(PX, 12, ZUP), 3, 2.6, P, 10), { tone: "lo" }) });
  cyl(PX, -14.9, 1.9, 92, 6, { tone: "hi", name: "feeder.cyl-rod", steps: 10 });
  cyl(PX, -14.9, 6, 106, 22, { tone: "mid", name: "feeder.cyl-body", steps: 22, extra: Ln(k.sideArc(PX, -14.9, 6, 112, P, 12), { tone: "faint" }) + Ln(k.sideArc(PX, -14.9, 6, 122, P, 12), { tone: "faint" }) });
  cyl(PX, -14.9, 7, 128, 3.4, { tone: "hi", name: "feeder.cyl-cap", steps: 22, extra: Ln(k.ring(PX, -14.9, 3.2, 131.4, P, 12), { tone: "lo" }) });
  cyl(PX + 3.4, -14.9, 1.5, 131.4, 3.6, { tone: "hi", name: "feeder.cyl-port", steps: 10 });
}

// =============================================================================================
// DRIVE: pusher gearmotor on the lower pinch roll
// =============================================================================================
{
  const Fg = FY(PX, 24, ZLOW);
  turned(Fg, [[0, 13], [2, 13], [2, 11], [14, 11]], { tone: "mid", name: "drive.gearbox",  });
  const Fm = FY(PX, 38, ZLOW);
  turned(Fm, [[0, 12], [4, 12], [4, 15], [32, 15]], { tone: "mid", name: "drive.motor-frame", extra: Faded(G.ribsOf(Fm, 4, 32, 15, 36, P, { fade: [0.1, 0.55] }), { tone: "lo" }) + Ln(G.arcOf(Fm, 4, 15, P), { tone: "faint" }) });
  const dome = [];
  for (let i = 0; i <= 10; i++) {
    const th = (i / 10) * (Math.PI / 2);
    dome.push([32 + 6 * Math.sin(th), 15 * Math.cos(th) * 0.92 + (i === 10 ? 0 : 0), i && i < 10 ? 1 : 0]);
  }
  turned(Fm, [[32, 15.4], [32.8, 15.4], ...dome.slice(1)], { tone: "mid", name: "drive.motor-cowl", smooth: true, extra: Ln(G.arcOf(Fm, 35, 13.6, P), { tone: "faint" }) });
  for (const y of [44, 62]) box(rect(PX - 8, y, PX + 8, y + 10, 0.8), 6, ZLOW - 15, { tone: "mid", name: "drive.motor-foot", steps: 2, bevel: 0.3 });
  const tb = rect(PX - 6, 52, PX + 6, 64, 1.2);
  box(tb, ZLOW + 15, ZLOW + 22, { tone: "mid", name: "drive.terminal-box", bevel: 0.5, steps: 3, extra: topBolts(tb, ZLOW + 22, 2.2) + outline(tb, ZLOW + 22, 4) });
}

// =============================================================================================
// PROCESS: coil boxes with busbars and water nipples
// =============================================================================================
function collarRing(x, outward, name) {
  const F = FX(x, 0, ZB);
  const s0 = outward > 0 ? 0 : -3;
  const s1 = outward > 0 ? 3 : 0;
  ringBand(F, s0, s1, BORE - 1, BORE + 5, { tone: "mid", name, extra: Ln(G.circleOf(F, outward > 0 ? 3 : -3, BORE + 1, P, 28), { tone: "faint" }) + (outward > 0 ? Ln(G.circleOf(F, 3, BORE + 3.4, P, 28), { tone: "faint" }) : "") });
}
function busbars(x0, i, { lug = null } = {}) {
  for (const [role, ix] of [["a", x0 + 12], ["b", x0 + 60]]) {
    const nm = (s) => `process.c${i}-${s}-${role}`;
    cyl(ix, -22, 3.4, BOXZ1, 6, { tone: "mid", name: nm("post"), steps: 16, extra: Ln(k.sideArc(ix, -22, 3.4, 83, P, 10), { tone: "faint" }) });
    const bar = rect(ix - 4, -30, ix + 4, -8, 0.8);
    box(bar, 86, 90, { tone: "hi", name: nm("bar"), steps: 3, bevel: 0.4, extra: Dots([at([ix, -12, 90]), at([ix, -22, 90])], { size: 0.5, tone: "mid" }) });
    turned(FZ(ix - 2.5, -26, 90), [[0, 2.2], [4, 2.2], [4, 3.2], [6, 3.2], [6, 2.2], [8, 2.2]], { tone: "mid", name: nm("nipple"), owner: `process.nipple${i}${role}` });
    if (lug === role) box(rect(ix, -14, ix + 5, -9, 0.6), 90, 93, { tone: "mid", name: nm("lug"), steps: 2, bevel: 0.3, extra: Dots([at([ix + 2.5, -11.5, 93])], { size: 0.5, tone: "hi" }) });
  }
}
function closedBox(x0, i) {
  const x1 = x0 + CL;
  const full = rect(x0, -CW, x1, CW, 1.2);
  const nm = (s) => `process.c${i}-${s}`;
  box(full, BOXZ0, BOXZ1, { tone: "mid", name: nm("body"), bevel: 1, steps: 3, extra: outline(full, BOXZ1, 3) + Ln(k.sideSeam(full, 24, P, 3), { tone: "faint" }) });
  const yf = CW + 2.4;
  const mid = x0 + CL / 2;
  const door = rect(x0 + 6, CW, x1 - 6, yf, 0.5);
  const louvres = [26, 29, 32, 35].map((z) => seg([x0 + 14, yf, z], [x1 - 14, yf, z])).join("");
  box(door, 20, 74, {
    tone: "mid",
    name: nm("door"),
    bevel: 0.4,
    steps: 2,
    extra: faceDots([[x0 + 9, yf, 23], [x1 - 9, yf, 23], [x0 + 9, yf, 71], [x1 - 9, yf, 71], [mid, yf, 23], [mid, yf, 71]], 0.5) + Ln(louvres, { tone: "lo", free: true }) + Ln(seg([x0 + 9, yf, 40], [x1 - 9, yf, 40]) + seg([x0 + 9, yf, 40], [x0 + 9, yf, 67]) + seg([x1 - 9, yf, 40], [x1 - 9, yf, 67]) + seg([x0 + 9, yf, 67], [x1 - 9, yf, 67]), { tone: "faint", free: true }),
  });
  disc(FY(mid, yf, 52), 0, 3, 3, { tone: "hi", name: nm("latch"), extra: Ln(G.circleOf(FY(mid, yf, 52), 3, 1.5, P, 10), { tone: "lo" }) });
  box(rect(mid - 8, yf + 3, mid + 8, yf + 5, 0.5), 51, 53.6, { tone: "hi", name: nm("lever"), steps: 2, bevel: 0.3 });
  box(rect(x1 - 30, yf, x1 - 14, yf + 0.9, 0.3), 60, 69, { tone: "hi", name: nm("plate"), steps: 2, bevel: 0.2, extra: Ln([62.5, 64.8, 67].map((z, n) => seg([x1 - 28.6, yf + 0.9, z], [x1 - 28.6 + [12, 9, 11][n], yf + 0.9, z])).join(""), { tone: "lo", free: true }) });
  collarRing(x0, -1, nm("collar-in"));
  collarRing(x1, 1, nm("collar-out"));
}
function openBox(x0, i) {
  const x1 = x0 + CL;
  const nm = (s) => `process.c${i}-${s}`;
  const full = rect(x0, -CW, x1, CW, 1.2);
  box(rect(x0, -CW, x1, -CW + 3, 0.6), BOXZ0 + 4, BOXZ1 - 4, { tone: "mid", name: nm("back"), steps: 2, bevel: 0.6 });
  box(full, BOXZ0, BOXZ0 + 4, { tone: "mid", name: nm("floor"), steps: 3, bevel: 0.5 });
  box(full, BOXZ1 - 4, BOXZ1, { tone: "mid", name: nm("lid"), bevel: 0.8, steps: 3, extra: outline(full, BOXZ1, 3) + Ln(k.sideSeam(full, BOXZ1 - 2, P, 3), { tone: "faint" }) });
  box(rect(x0, -CW + 3, x0 + 4, CW, 0.5), BOXZ0 + 4, BOXZ1 - 4, { tone: "mid", name: nm("end-in"), steps: 2, bevel: 0.5 });
  box(rect(x1 - 4, -CW + 3, x1, CW, 0.5), BOXZ0 + 4, BOXZ1 - 4, { tone: "mid", name: nm("end-out"), steps: 2, bevel: 0.5, extra: Dots([[x1 - 2, 28, 24], [x1 - 2, 28, 70], [x1 - 2, -20, 24], [x1 - 2, -20, 70]].map(([x, y, z]) => at([x, y, z])), { size: 0.5, tone: "hi" }) });
  // door frame: lip along the open front edge, hinge knuckles
  collarRing(x0, -1, nm("collar-in"));
  collarRing(x1, 1, nm("collar-out"));
  // coil leads (copper lugs on the back wall) and the helical coil
  const xa = x0 + 10;
  const xb = x1 - 10;
  const RC = 24;
  for (const [tag, x] of [["a", xa], ["b", xb]]) box(rect(x - 3.5, -CW + 3, x + 3.5, -CW + 7.5, 0.6), ZB - 4, ZB + 4, { tone: "hi", name: nm(`lead-${tag}`), steps: 2, bevel: 0.3, extra: faceDots([[x, -CW + 7.5, ZB]], 0.5) });
  const turns = 5;
  const pts = [[xa, -CW + 7.5, ZB]];
  const per = 14;
  for (let n = 0; n <= turns * per; n++) {
    const t = n / (turns * per);
    const a = t * turns * Math.PI * 2;
    pts.push([xa + (xb - xa) * t, -RC * Math.cos(a), ZB + RC * Math.sin(a)]);
  }
  pts.push([xb, -CW + 7.5, ZB]);
  tubeItems(`process.c${i}-coil`, pts, 2.7, { tone: "hi", maxLength: 36, spacing: 1, owner: `process.c${i}-coil`, touch: [`process.c${i}-lead*`], breaks: [] });
  // refractory spacer blocks holding the coil from the floor
  for (const x of [xa + 14, (xa + xb) / 2 + 2, xb - 14]) void x;
}
function coilAssemblies() {
  COILS.forEach((x0, n) => {
    const i = n + 1;
    if (i === 2) openBox(x0, i);
    else closedBox(x0, i);
    busbars(x0, i, { lug: i === 1 ? "a" : i === 3 ? "b" : null });
  });
  // jumper straps in series: coil 1 b -> coil 2 a, coil 2 b -> coil 3 a
  const jumpers = [[COILS[0] + 60, COILS[1] + 12, "1"], [COILS[1] + 60, COILS[2] + 12, "2"]];
  for (const [xa, xb, tag] of jumpers) box(rect(xa - 3, -17, xb + 3, -9, 0.6), 90, 93, { tone: "hi", name: `process.jumper-${tag}`, steps: 2, bevel: 0.4, extra: faceDots([[xa, -13, 93], [xb, -13, 93]].map(([x, y, z]) => [x, y, z]), 0.55) });
}
// billets inside the open coil box (drawn after the box so the depth sort has them)
coilAssemblies();
billet(COILS[1] + 4, 73, 0, ZB, "load.in-coil-a");
billet(73, COILS[1] + CL - 4, 0, ZB, "load.in-coil-b");

// =============================================================================================
// CONTROLS: medium-frequency power cabinet
// =============================================================================================
{
  const CX0 = 20;
  const CX1 = 124;
  const CY0 = -184;
  const CY1 = -124;
  box(rect(CX0, CY0, CX1, CY1, 1.5), 6, 14, { tone: "lo", name: "controls.cab-base", steps: 3, bevel: 0.6, extra: outline(rect(CX0, CY0, CX1, CY1, 1.5), 14, 2) });
  const body = rect(CX0 + 1, CY0 + 1, CX1 - 1, CY1 - 1, 1.5);
  box(body, 14, 148, { tone: "mid", name: "controls.cab-body", bevel: 0.8, steps: 3, extra: outline(body, 148, 3) + Dots(k.corners(body, 3).map(([x, y]) => at([x, y, 148])), { size: 0.5, tone: "hi" }) });
  const yf = CY1 - 1 + 2.4;
  const doors = [
    { x0: 24, x1: 49, tag: "d1" },
    { x0: 51, x1: 76, tag: "d2" },
    { x0: 79, x1: 120, tag: "d3" },
  ];
  for (const d of doors) {
    const plan = rect(d.x0, CY1 - 1, d.x1, yf, 0.5);
    const vent = d.tag === "d3" ? [24, 28, 32, 36, 40, 44, 48, 52, 56, 60].map((z) => seg([d.x0 + 6, yf, z], [d.x1 - 6, yf, z])).join("") : "";
    box(plan, 18, 132, {
      tone: "mid",
      name: `controls.cab-${d.tag}`,
      bevel: 0.5,
      steps: 2,
      extra: faceDots([[d.x0 + 3, yf, 22], [d.x1 - 3, yf, 22], [d.x0 + 3, yf, 128], [d.x1 - 3, yf, 128]], 0.5) + Ln(vent, { tone: "lo", free: true }) + Ln(seg([d.x0 + 3, yf, 124], [d.x1 - 3, yf, 124]) + seg([d.x0 + 3, yf, 26], [d.x1 - 3, yf, 26]), { tone: "faint", free: true }),
    });
  }
  // handles, HMI, lamps, nameplate
  for (const hx of [47, 53, 81]) box(rect(hx - 0.8, yf, hx + 0.8, yf + 2.2, 0.3), 70, 92, { tone: "hi", name: "controls.cab-handle", steps: 2, bevel: 0.2 });
  box(rect(28, yf, 45, yf + 1.4, 0.4), 100, 124, { tone: "hi", name: "controls.cab-hmi", steps: 2, bevel: 0.3, extra: Ln(seg([28.8, yf + 1.4, 101], [44.2, yf + 1.4, 101]) + seg([28.8, yf + 1.4, 123], [44.2, yf + 1.4, 123]) + seg([28.8, yf + 1.4, 101], [28.8, yf + 1.4, 123]) + seg([44.2, yf + 1.4, 101], [44.2, yf + 1.4, 123]), { tone: "faint" }) + Ln([106, 109, 112, 115, 118].map((z, n) => seg([30, yf + 1.4, z], [30 + [11, 8, 12, 6, 10][n], yf + 1.4, z])).join(""), { tone: "lo", free: true }) });
  for (const n of [0, 1, 2]) disc(FY(33 + n * 4.5, yf, 94), 0, 0.8, 1.3, { tone: "hi", name: "controls.cab-lamp" });
  box(rect(56, yf, 72, yf + 0.9, 0.3), 118, 128, { tone: "hi", name: "controls.cab-plate", steps: 2, bevel: 0.2, extra: Ln([120.5, 123, 125.5].map((z, n) => seg([57.4, yf + 0.9, z], [57.4 + [12, 9, 11][n], yf + 0.9, z])).join(""), { tone: "lo", free: true }) });
  // roof fan hood with two fans
  box(rect(30, CY0 + 8, 114, CY1 - 8, 2), 148, 156, { tone: "mid", name: "controls.cab-hood", bevel: 0.8, steps: 3, extra: outline(rect(30, CY0 + 8, 114, CY1 - 8, 2), 156, 2.6) });
  for (const fx of [52, 92]) {
    const F = FZ(fx, (CY0 + CY1) / 2, 156);
    disc(F, 0, 2.4, 13, { tone: "mid", name: "controls.cab-fan", extra: Ln(G.circleOf(F, 2.4, 9, P, 24) + G.circleOf(F, 2.4, 5, P, 20), { tone: "lo" }) + Ln(G.spokesOf(F, 2.4, 0.4, 13, 8, P), { tone: "lo" }) + Dots([at(G.pointOf(F, 2.4, 0, 0))], { size: 1.1, tone: "hi" }) });
  }
}

// =============================================================================================
// UTILITIES: cable tray, headers, cooling skid, hoses
// =============================================================================================
// cable tray: y-run from the cabinet front, x-run over the coil boxes
{
  const TXR = rect(-48, -56, 204, -36, 0.4);
  box(TXR, TZ, TZ + 2.4, { tone: "mid", name: "utilities.tray-x", steps: 2, bevel: 0.3, extra: Ln([-30, 0, 30, 100, 130, 160, 190].map((x) => seg([x, -56, TZ + 2.4], [x, -36, TZ + 2.4])).join(""), { tone: "faint" }) });
  box(rect(-48, -56, 58, -54.4, 0.2), TZ + 2.4, TZ + 6, { tone: "mid", name: "utilities.tray-x-lip", steps: 2, bevel: 0.2 });
  box(rect(82, -56, 204, -54.4, 0.2), TZ + 2.4, TZ + 6, { tone: "mid", name: "utilities.tray-x-lip", steps: 2, bevel: 0.2 });
  const TYR = rect(62, -125, 82, -56, 0.4);
  box(TYR, TZ, TZ + 2.4, { tone: "mid", name: "utilities.tray-y", steps: 2, bevel: 0.3, extra: Ln([-118, -106, -94, -82, -70, -62].map((y) => seg([62, y, TZ + 2.4], [82, y, TZ + 2.4])).join(""), { tone: "faint" }) });
  for (const x of [62, 80.4]) box(rect(x, -125, x + 1.6, x < 70 ? -62 : -56, 0.2), TZ + 2.4, TZ + 6, { tone: "mid", name: "utilities.tray-y-lip", steps: 2, bevel: 0.2 });
  for (const [x, y] of [[-22, -46], [122, -46], [170, -46], [72, -92], [72, -46]]) box(rect(x - 3, y - 3, x + 3, y + 3, 0.6), 6, TZ, { tone: "mid", name: "utilities.tray-post", steps: 2, bevel: 0.3 });
}
// cables lying in the tray, then down to the coil lugs
{
  const zc = TZ + 2.4 + 2.3 + 0.6;
  const c1 = G.fillet([[69, -125, zc], [69, -49, zc], [-41.5, -49, zc], [-41.5, -11.5, zc], [-41.5, -11.5, 93]], 12, 14, { P, tube: 2.3 });
  tubeItems("utilities.cable-1", c1, 2.3, { tone: "hi", maxLength: 40, spacing: 1.2, owner: "utilities.cable-1", limp: true, touch: ["controls.cab-body*", "process.c1-lug*", "utilities.tray-x", "utilities.tray-y"] });
  const c2 = G.fillet([[76, -125, zc], [76, -42, zc], [198.5, -42, zc], [198.5, -11.5, zc], [198.5, -11.5, 93]], 10, 14, { P, tube: 2.3 });
  tubeItems("utilities.cable-2", c2, 2.3, { tone: "hi", maxLength: 40, spacing: 1.2, owner: "utilities.cable-2", limp: true, touch: ["controls.cab-body*", "process.c3-lug*", "utilities.tray-x", "utilities.tray-y"] });
}

// headers (supply y = -60, return y = -72, both z = 76) with posts, bosses and branches
const HZ = 76;
const HR = 3.6;
{
  for (const x of [-30, 80, 170]) for (const y of [-60, -72]) box(rect(x - 3, y - 3, x + 3, y + 3, 0.6), 6, HZ - HR, { tone: "mid", name: "utilities.header-post", steps: 2, bevel: 0.3 });
}
const SUPPLY_TAPS = COILS.map((x0) => x0 + 12 - 2.5);
const RETURN_TAPS = COILS.map((x0) => x0 + 60 - 2.5);
for (const x of SUPPLY_TAPS) cyl(x, -60, 4.2, HZ + HR, 5, { tone: "mid", name: "utilities.boss-s", steps: 14, extra: Ln(k.ring(x, -60, 2.4, HZ + HR + 5, P, 10), { tone: "lo" }) });
for (const x of RETURN_TAPS) cyl(x, -72, 4.2, HZ + HR, 5, { tone: "mid", name: "utilities.boss-r", steps: 14, extra: Ln(k.ring(x, -72, 2.4, HZ + HR + 5, P, 10), { tone: "lo" }) });
function branch(name, x, yh, nipple) {
  const top = HZ + HR + 5;
  const route = G.fillet([[x, yh, top], [x, yh, 110], [x, -26, 110], [x, -26, 98]], 8, 12, { P, tube: 2.3 });
  tubeItems(name, route, 2.3, { tone: "mid", maxLength: 40, spacing: 1.2, owner: name, touch: [`utilities.boss*`, `process.c${nipple}*`] });
}
SUPPLY_TAPS.forEach((x, n) => branch(`utilities.branch-s${n + 1}`, x, -60, `${n + 1}-nipple-a`));
RETURN_TAPS.forEach((x, n) => branch(`utilities.branch-r${n + 1}`, x, -72, `${n + 1}-nipple-b`));

// ---- cooling skid ----
const SK = { x0: 190, x1: 340, y0: -184, y1: -126 };
box(rect(SK.x0, SK.y0, SK.x1, SK.y1, 2), 6, 12, { tone: "mid", name: "utilities.skid-frame", bevel: 0.6, steps: 3, extra: outline(rect(SK.x0, SK.y0, SK.x1, SK.y1, 2), 12, 3) + Dots(byDepth([[194, -180], [334, -180], [194, -130], [334, -130], [264, -130], [264, -180]]).map(([x, y]) => at([x, y, 12])), { size: 0.5, tone: "hi" }) });
// tank with lid
const TK = rect(194, -180, 238, -130, 1.5);
box(TK, 12, 56, { tone: "mid", name: "utilities.tank", bevel: 0.8, steps: 3, extra: Ln(k.sideSeam(TK, 20, P, 3), { tone: "faint" }) + faceDots([[198, -130, 16], [234, -130, 16], [198, -130, 52], [234, -130, 52]], 0.5) });
box(rect(192, -182, 240, -128, 1.5), 56, 59, { tone: "mid", name: "utilities.tank-lid", bevel: 0.6, steps: 3, extra: topBolts(rect(192, -182, 240, -128, 1.5), 59, 3) + outline(rect(192, -182, 240, -128, 1.5), 59, 2.6) });
cyl(206, -138, 4.2, 59, 5, { tone: "mid", name: "utilities.tank-inlet", owner: "utilities.tank-inlet", steps: 14 });
cyl(206, -138, 6.5, 64, 2, { tone: "hi", name: "utilities.tank-inlet-flange", owner: "utilities.tank-inlet", steps: 18 });
cyl(222, -166, 3.2, 59, 4, { tone: "mid", name: "utilities.tank-neck", steps: 14 });
cyl(222, -166, 4.6, 63, 3.6, { tone: "hi", name: "utilities.tank-cap", steps: 16, extra: Ln(k.knurl(222, -166, 4.6, 63, 66.6, 12, P), { tone: "lo" }) });
box(rect(200, -130, 204, -127.4, 0.4), 22, 48, { tone: "hi", name: "utilities.level-gauge", steps: 2, bevel: 0.3, extra: Ln(seg([202, -127.4, 25], [202, -127.4, 45]), { tone: "mid", free: true }) });
// suction spool: tank flange, spool, pump inlet flange
disc(FX(238, -155, 28), 0, 3, 7, { tone: "hi", name: "utilities.suction-flange-a", owner: "utilities.suction" });
turned(FX(241, -155, 28), [[0, 5], [5, 5]], { tone: "mid", name: "utilities.suction-spool", owner: "utilities.suction" });
disc(FX(246, -155, 28), 0, 3, 7, { tone: "hi", name: "utilities.suction-flange-b", owner: "utilities.suction" });
// pump (volute) and motor
{
  const Fp = FX(249, -155, 28);
  turned(Fp, [[0, 11], [3, 13], [14, 13], [16, 12]], { tone: "hi", name: "utilities.pump-casing", extra: Ln(G.arcOf(Fp, 8, 13, P), { tone: "faint" }) });
  box(rect(252, -163, 262, -147, 0.8), 12, 15, { tone: "mid", name: "utilities.pump-foot", steps: 2, bevel: 0.3 });
  cyl(257, -155, 4.2, 41, 6, { tone: "mid", name: "utilities.pump-discharge", owner: "utilities.pump-d", steps: 14 });
  cyl(257, -155, 6.5, 47, 2.4, { tone: "hi", name: "utilities.pump-discharge-flange", owner: "utilities.pump-d", steps: 18 });
  const Fm = FX(265, -155, 28);
  turned(Fm, [[0, 12], [2, 12], [2, 14], [32, 14]], { tone: "mid", name: "utilities.motor-frame", extra: Faded(G.ribsOf(Fm, 2, 32, 14, 32, P, { fade: [0.1, 0.55] }), { tone: "lo" }) + Ln(G.arcOf(Fm, 2, 14, P), { tone: "faint" }) });
  const dome = [];
  for (let i = 0; i <= 8; i++) {
    const th = (i / 8) * (Math.PI / 2);
    dome.push([32 + 6 * Math.sin(th), 14 * Math.cos(th), i && i < 8 ? 1 : 0]);
  }
  turned(Fm, [[32, 14.4], [32.6, 14.4], ...dome.slice(1)], { tone: "mid", name: "utilities.motor-cowl", smooth: true, extra: Ln(G.arcOf(Fm, 35, 12.6, P), { tone: "faint" }) });
  for (const x of [270, 288]) box(rect(x, -165, x + 8, -145, 0.6), 12, 14, { tone: "mid", name: "utilities.motor-foot", steps: 2, bevel: 0.3 });
  const tb = rect(276, -161, 288, -149, 1);
  box(tb, 42, 48, { tone: "mid", name: "utilities.motor-tbox", bevel: 0.5, steps: 3, extra: topBolts(tb, 48, 2) });
}
// plate heat exchanger: frame plates, pack, carrying bars, ports
{
  box(rect(314, -184, 330, -139, 0.6), 12, 16, { tone: "mid", name: "utilities.hx-guide-bar", steps: 2, bevel: 0.3 });
  box(rect(314, -184, 330, -139, 0.6), 88, 92, { tone: "mid", name: "utilities.hx-carry-bar", steps: 2, bevel: 0.3 });
  box(rect(308, -146, 336, -141, 0.8), 16, 88, { tone: "mid", name: "utilities.hx-plate-front", bevel: 0.6, steps: 2, extra: faceDots([[311, -141, 20], [333, -141, 20], [311, -141, 84], [333, -141, 84]], 0.55) });
  box(rect(308, -182, 336, -177, 0.8), 16, 88, { tone: "mid", name: "utilities.hx-plate-rear", bevel: 0.6, steps: 2 });
  const pack = rect(312, -177, 332, -146, 0.4);
  box(pack, 20, 84, { tone: "hi", name: "utilities.hx-pack", steps: 2, bevel: 0.2, extra: Ln(Array.from({ length: 15 }, (_, n) => seg([332, -175 + n * 2, 20], [332, -175 + n * 2, 84])).join(""), { tone: "faint" }) });
  for (const [x, z, tag] of [[316, 30, "p1"], [330, 30, "p2"], [316, 76, "p3"], [330, 76, "p4"]]) {
    const F = FY(x, -141, z);
    disc(F, 0, 5, 3.4, { tone: "mid", name: `utilities.hx-port-${tag}`, owner: `utilities.hx-${tag}` });
    disc(F, 3.4, 5.4, 5.4, { tone: "hi", name: `utilities.hx-flange-${tag}`, owner: `utilities.hx-${tag}` });
  }
}
// skid pipework: pump discharge -> HX p1; HX p3 -> supply header; return header -> tank inlet; secondary stubs
{
  const t = (name, pts, r, o = {}) => tubeItems(name, G.fillet(pts, o.bend ?? 7, 12, { P, tube: r }), r, { tone: "mid", maxLength: 36, spacing: 1.2, owner: name, ...o });
  t("utilities.h-discharge", [[257, -155, 49.4], [257, -155, 66], [257, -130, 66], [316, -130, 66], [316, -130, 30], [316, -135.6, 30]], 3, { touch: ["utilities.pump-d*", "utilities.hx-p1*"] });
  t("utilities.h-supply", [[316, -135.6, 76], [316, -108, 76], [222, -108, 76], [222, -60, 76], [-52, -60, 76]], HR, { touch: ["utilities.hx-p3*", "utilities.header-post*", "utilities.boss-s*", "utilities.blind-s*"], bend: 9, ends: [true, true] });
  t("utilities.h-return", [[-52, -72, 76], [206, -72, 76], [206, -138, 76], [206, -138, 66]], HR, { touch: ["utilities.tank-inlet*", "utilities.header-post*", "utilities.boss-r*", "utilities.blind-r*"], bend: 9 });
  t("utilities.h-sec-in", [[330, -135.6, 30], [330, -118, 30]], 2.8, { touch: ["utilities.hx-p2*", "utilities.sec-flange*"] });
  t("utilities.h-sec-out", [[330, -135.6, 76], [330, -118, 76]], 2.8, { touch: ["utilities.hx-p4*", "utilities.sec-flange*"] });
  disc(FX(-55, -60, 76), 0, 3, 6.5, { tone: "hi", name: "utilities.blind-s", owner: "utilities.blind" });
  disc(FX(-55, -72, 76), 0, 3, 6.5, { tone: "hi", name: "utilities.blind-r", owner: "utilities.blind" });
  for (const z of [30, 76]) disc(FY(330, -118, z), 0, 2.6, 5.4, { tone: "hi", name: "utilities.sec-flange" });
}

// =============================================================================================
// SENSOR: two-colour pyrometer over the coil exit, on its bracket, with cable to a junction box
// =============================================================================================
{
  const SXP = 226;
  const OWN = "structure.sensor-post";
  // bracket: base plate, post, arm, junction box on the post
  box(rect(SXP - 8, 30, SXP + 8, 48, 1), 6, 9, { tone: "mid", name: "structure.sensor-base", owner: OWN, bevel: 0.4, steps: 3, extra: Dots(k.corners(rect(SXP - 8, 30, SXP + 8, 48), 2).map(([x, y]) => at([x, y, 9])), { size: 0.5, tone: "hi" }) });
  box(rect(SXP - 4, 36, SXP + 4, 44, 0.6), 9, 97, { tone: "mid", name: "structure.sensor-post", owner: OWN, bevel: 0.5, steps: 2, extra: faceDots([[SXP, 44, 20], [SXP, 44, 82]], 0.5) });
  box(rect(SXP - 4, 12.4, SXP + 4, 44, 0.6), 89, 97, { tone: "mid", name: "structure.sensor-arm", owner: OWN, bevel: 0.5, steps: 2, extra: faceDots([[SXP, 20, 97], [SXP, 38, 97]], 0.55) });
  box(rect(SXP - 7, 44, SXP + 7, 54, 1), 52, 70, { tone: "mid", name: "controls.junction-box", bevel: 0.6, steps: 3, extra: faceDots([[SXP - 5, 54, 56], [SXP + 5, 54, 56], [SXP - 5, 54, 66], [SXP + 5, 54, 66]], 0.5) + Ln(seg([SXP - 4, 54, 61], [SXP + 4, 54, 61]), { tone: "faint", free: true }) });
  cyl(SXP, 49, 2.8, 70, 4, { tone: "hi", name: "controls.junction-gland", steps: 10 });
  // pyrometer: sight hood, hex process adapter, lit body with mounting collar, electronics head, cable gland
  const FHd = FZ(SXP, 0, 62);
  turned(FHd, [[0, 6], [10, 6]], { tone: "mid", name: "sensor.hood", extra: Ln(G.circleOf(FHd, 0, 3.6, P, 12), { tone: "lo" }) + Ln(G.arcOf(FHd, 6, 6, P), { tone: "faint" }) });
  cyl(SXP, 0, 11, 72, 7, { tone: "hi", name: "sensor.adapter", steps: 6, bevel: 0.5, extra: Ln(k.ring(SXP, 0, 5.8, 79, P, 12), { tone: "faint" }) });
  const FB = FZ(SXP, 0, 79);
  turned(FB, [[0, 9], [8, 9], [8, 12.4], [19, 12.4], [19, 9], [31, 9]], { tone: "hi", lit: true, name: "sensor.body", owner: OWN, extra: Ln(G.arcOf(FB, 3.5, 9, P), { tone: "faint" }) + Ln(G.arcOf(FB, 24, 9, P), { tone: "faint" }) + Ln(k.knurl(SXP, 0, 9, 79 + 20, 79 + 30, 22, P), { tone: "lo", free: true }) });
  const FH = FZ(SXP, 0, 110);
  turned(FH, [[0, 11], [12, 11], [14, 9], [15, 9]], { tone: "hi", name: "sensor.head", extra: Ln(G.arcOf(FH, 5, 11, P), { tone: "faint" }) + Ln(G.circleOf(FH, 15, 5.4, P, 16), { tone: "faint" }) + Dots(G.dotsOf(FH, 15, 7.2, 4, P, { all: true, phase: 0.8 }), { size: 0.55, tone: "hi" }) });
  const FG = FY(SXP, 11, 117);
  disc(FG, 0, 1.6, 5.4, { tone: "hi", name: "sensor.gland-nut" });
  disc(FG, 1.6, 7.5, 3.6, { tone: "mid", name: "sensor.gland" });
  disc(FG, 7.5, 10.5, 4.4, { tone: "hi", name: "sensor.gland-cap", extra: Ln(G.circleOf(FG, 10.5, 2.2, P, 12), { tone: "faint" }) });
  const cab = G.fillet([[SXP, 21.5, 117], [SXP, 49, 117], [SXP, 49, 74]], 9, 14, { P, tube: 1.3 });
  tubeItems("sensor.cable", cab, 1.3, { tone: "mid", maxLength: 24, spacing: 1, owner: "sensor.cable", limp: true, touch: ["sensor.gland*", "controls.junction-gland*"], rims: [2.4, 1.3] });
}

// =============================================================================================
// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const sectionNames = [...Object.keys(SECTIONS), "feeder"];
const sectionOf = (item) => {
  const s = item.name.split(".")[0];
  if (!sectionNames.includes(s)) throw new Error(`item without a section: ${item.name}`);
  return s;
};
const body = [...back, ...R.items.map((item) => `<g class="it" data-section="${sectionOf(item)}" data-name="${item.name}">${item.svg}</g>`)];
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "A billet induction heater for hot forging. Billets roll down a stepped magazine into a trough, a pair of pinch rolls on a gearmotor pushes them in a line through three coil boxes in series, the middle one with its door off to show the copper coil and the billet inside. Water-cooled copper busbars and hoses run along the back of the coils from a cooling skid with tank, pump and plate heat exchanger; a power cabinet and cable tray feed the coils. Heated billets leave on a roller table with a tri-sort gate and three chutes. One two-colour pyrometer on a bracket over the coil exit is the only highlighted part.",
  body,
};

const stateArg = process.argv.find((a) => a.startsWith("--states="));
const states = {};
if (stateArg) {
  const v = stateArg.split("=")[1];
  for (const s of sectionNames) if (v === "all" || v === s) states[s] = "constraint";
}

writeFigure({
  name: "induction-heater",
  title: "Induction heater",
  svgOpts,
  states,
  plate: {
    fig: "Fig 6",
    title: "Induction heater",
    hint: "Billet heater, coil line and exit table",
    readout: "exit 1180 °C · 42 billets/h · 610 kW",
    keys: [
      { mark: "lit", label: "Two-colour pyrometer at the coil exit: what the twin reads" },
      { mark: "raised", label: "Feeder, three coil boxes, cooling skid, power cabinet and exit table" },
    ],
    caption:
      "A billet induction heater on Line A: a stepped magazine and pinch rolls push billets through three coil boxes, a cooling skid and power cabinet stand behind, and an exit table sorts hot, cool and over-heated billets. The twin reads the exit pyrometer and flags drift in the heating before the forge sees it. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
