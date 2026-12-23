// Bogie-hearth (car-bottom) heat-treatment furnace. Static isometric figure for Stamped.
// World units: ~1 px of the real thing scaled 1:20 (furnace ~6 m long -> 300 units).
// x runs along the furnace (+x = door end, where the bogie rolls out), y across (+y = burner side), z up.

import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const WIDTH = 760;
const HEIGHT = 520;

// ---------------------------------------------------------------- layout
const PAD = { x: -214, y: -116, w: 500, d: 212, r: 5 };
const CAS = { x: -150, y: -64, w: 300, d: 128, r: 1.5 };
const CZ0 = 8; // casing underside (on the skid beams)
const CZ1 = 120; // roof plate underside
const FX = 150; // door end face
const SY = 64; // burner side face
const OY = 40; // opening half width
const OZ1 = 96; // opening head
const HEARTH = 46; // car refractory top
const CAR_OUT = 262; // car end, ~1/3 rolled out
const MAIN = { y: 88, z: 104, r: 6.5 };
const TRAY_Y0 = 44;
const BURNER_X = [-124, -76, -24, 24, 76, 124];
const ZONE_X = [-100, 0, 100];
const DOOR = { x0: 154, x1: 160, y: 68, z0: 90, z1: 180 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PAD, -4, 0),
    ...k.boxCorners(CAS, 0, 124),
    ...k.boxCorners({ x: -214, y: 74, w: 40, d: 62 }, 0, 70),
    [CAR_OUT + 6, -40, 0],
    [CAR_OUT + 6, 40, 0],
    [150, 68, 209],
    [150, -68, 209],
    [-112, -26, 196],
    [196, -112, 0],
    [226, -82, 96],
    [-214, 138, 0],
    [290, 0, 0],
  ],
  WIDTH,
  HEIGHT,
  { pad: 40, azimuth: 38 },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const depth = (p) => k.depthOf(p, P);

let parts = 0;
const S = (paths, style) => {
  parts++;
  return k.solidSvg(paths, style);
};
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const poly = (pts3, closed = false) => k.pathOf(pts3.map(at), closed);
const lineS = (a, b) => k.segment(a, b, P);

// ---------------------------------------------------------------- tiny helpers
function slab(x0, x1, y0, y1, z0, z1, { tone = "mid", crease = "faint", r = 0.5, steps = 2, bevel = 0.35, lit = false, inner = "" } = {}) {
  return S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, z1 - z0, P, steps, bevel), { tone, crease, lit, inner });
}
function post(x, y, r, z0, z1, { tone = "mid", crease = "faint", steps = 20, lit = false, inner = "", bevel = 0 } = {}) {
  return S(k.cylinder(x, y, r, z0, z1 - z0, P, steps, bevel), { tone, crease, lit, inner });
}
/** a turned part along any axis: profile = [[s, r], ...] */
function turned(o, a, profile, { tone = "mid", crease = "faint", lit = false, inner = "", smooth } = {}) {
  const F = G.frameAlong(o, a);
  const opts = smooth === undefined ? {} : { smooth };
  return { F, svg: S(G.solidOf(profile, F, P, opts), { tone, crease, lit, inner }) };
}
function rod(o, a, len, r, o2 = {}) {
  const seams = (o2.seams || []).map((s) => L(G.arcOf(G.frameAlong(o, a), s, r, P), { tone: "faint" })).join("");
  return turned(o, a, [[0, r], [len, r]], { ...o2, inner: seams });
}
function discAt(o, a, s0, s1, r, { tone = "mid", lit = false, bolts = 0, boltR = 0.78, size = 0.42, ring = 0 } = {}) {
  const F = G.frameAlong(o, a);
  let out = S(G.disc(s0, s1, r, F, P), { tone, lit });
  const f = G.dot3(F.a, V);
  const face = f > 0.1 ? s1 : f < -0.1 ? s0 : null;
  if (face !== null) {
    if (ring) out += L(G.circleOf(F, face, ring, P), { tone: "faint" });
    if (bolts) out += D(G.dotsOf(F, face, r * boltR, bolts, P, { all: true }), { size, tone: "mid" });
  }
  return out;
}
const along = (o, a, s) => [o[0] + a[0] * s, o[1] + a[1] * s, o[2] + a[2] * s];

// ---------------------------------------------------------------- painter's list
const phases = [[], [], [], []];
// SEC is the recolourable section for the next items (null: the svg already carries its own sections).
let SEC = "base";
const put = (phase, centre, svg, bias = 0) => phases[phase].push({ key: depth(centre) + bias, svg, sec: SEC });
const fixed = (phase, svg) => phases[phase].push({ key: phases[phase].length, svg, sec: SEC });

// ================================================================ phase 0: floor, track, skid
function floor() {
  let out = `<path class="iso-halo" d="${k.haloOf(PAD, -4, 4, P)}"/>`;
  out += S(k.slabOf(PAD, -4, 4, P, 5, 0.6), { tone: "lo", crease: "faint" });
  out += L(k.planOutline(k.insetPlan(PAD, 5), 0, P, 5), { tone: "faint" });
  // slab joints
  for (const x of [-120, 30, 180]) out += L(k.lineOnTop([x, PAD.y + 5], [x, PAD.y + PAD.d - 5], 0, P), { tone: "faint" });
  out += L(k.lineOnTop([PAD.x + 5, 92], [PAD.x + PAD.w - 5, 92], 0, P), { tone: "faint" });
  return out;
}
SEC = "base";
fixed(0, floor());

function track(x0, x1) {
  let out = "";
  // sleepers
  for (let x = x0; x <= x1 - 6; x += 14) out += slab(x, x + 7, -42, 42, 0, 2.6, { tone: "lo", bevel: 0.25, r: 0.4 });
  for (const y of [-30, 30]) {
    out += slab(x0, x1, y - 3, y + 3, 2.6, 3.6, { tone: "lo", bevel: 0.2, r: 0.3 }); // rail foot
    out += slab(x0, x1, y - 1, y + 1, 3.6, 6.2, { tone: "mid", bevel: 0.2, r: 0.2, crease: "faint" }); // web
    out += slab(x0, x1, y - 2.3, y + 2.3, 6.2, 8, { tone: "mid", bevel: 0.35, r: 0.5 }); // head
    const bolts = [];
    for (let x = x0 + 8; x < x1 - 4; x += 14) bolts.push(at([x + 3.5, y + 3, 3.6]));
    out += D(bolts, { size: 0.36, tone: "lo" });
  }
  return out;
}
const RAIL_TOP = 8;

function skid() {
  let out = "";
  for (const [ya, yb] of [[-68, -48], [48, 68]]) {
    out += slab(-154, FX, ya, yb, 0, CZ0, { tone: "lo", bevel: 0.4, r: 0.6 });
    // web stiffener lines on the long beam face
    if (ya > 0) for (let x = -140; x <= 140; x += 28) out += L(k.rise([x, yb, 0], 0, CZ0, P), { tone: "faint" });
  }
  // cross sleepers under the trackway between the beams (seen through the open mouth)
  for (let x = -140; x <= 140; x += 40) out += slab(x - 5, x + 5, -48, 48, 0, 3.2, { tone: "lo", bevel: 0.2, r: 0.3 });
  return out;
}
fixed(0, skid());
fixed(0, track(FX, 292));
// end stop with buffers
fixed(
  0,
  slab(286, 292, -38, 38, 0, 12, { tone: "mid", bevel: 0.5 }) +
    [-20, 20].map((y) => rod([285, y, 8], [-1, 0, 0], 5, 2.6, { tone: "lo" }).svg).join("") +
    D([at([289, -33, 12]), at([289, 33, 12]), at([289, -33, 6]), at([289, 33, 6])], { size: 0.45 }),
);

// ================================================================ phase 1: casing, roof, mouth, inner car
SEC = "structure";
function casing() {
  let out = "";
  const seams = [38, 80].map((z) => L(k.sideSeam(CAS, z, P, 3), { tone: "faint" })).join("");
  out += S(k.slabOf(CAS, CZ0, CZ1 - CZ0, P, 3, 0.8), { tone: "mid", crease: "faint", inner: seams });
  // roof plate
  const roofPlan = { x: -153, y: -66, w: 306, d: 132, r: 2 };
  out += S(k.slabOf(roofPlan, CZ1, 4, P, 3, 0.9), { tone: "mid", crease: "faint" });
  out += L(k.planOutline(k.insetPlan(roofPlan, 4), CZ1 + 4, P, 3), { tone: "faint" });
  // roof bolt-down dots round the plate edge
  const dots = [];
  for (let x = -144; x <= 144; x += 12) dots.push(at([x, 61.5, CZ1 + 4]));
  for (let y = -54; y <= 54; y += 12) dots.push(at([147.5, y, CZ1 + 4]));
  out += D(dots, { size: 0.4, tone: "lo" });
  return out;
}
fixed(1, casing());

// the mouth (cavity), far wall with brick coursing
const OPEN = [[-OY, CZ0], [OY, CZ0], [OY, OZ1], [-OY, OZ1]].map(([y, z]) => [FX, y, z]);
const OPEN_PATH = poly(OPEN, true);
function mouth() {
  let out = `<clipPath id="bf-mouth"><path d="${OPEN_PATH}"/></clipPath>`;
  out += `<path d="${OPEN_PATH}" style="fill:var(--anatomy-shade-0)"/>`;
  out += `<g clip-path="url(#bf-mouth)">`;
  const wall = [[FX, -OY, CZ0], [40, -OY, CZ0], [40, -OY, OZ1], [FX, -OY, OZ1]];
  out += `<path d="${poly(wall, true)}" style="fill:var(--anatomy-shade-1)"/>`;
  // brick courses and staggered joints on the far wall
  let courses = "";
  for (let z = CZ0 + 6; z < OZ1; z += 6) courses += lineS([FX, -OY, z], [40, -OY, z]);
  let joints = "";
  let row = 0;
  for (let z = CZ0; z < OZ1; z += 6, row++) for (let x = FX - (row % 2 ? 14 : 7); x > 40; x -= 14) joints += lineS([x, -OY, z], [x, -OY, Math.min(z + 6, OZ1)]);
  out += L(courses, { tone: "lo" }) + L(joints, { tone: "lo" });
  out += `</g>`;
  return out;
}
fixed(1, mouth());

// car pieces (shared by the part inside the mouth and the part rolled out)
const AXLES_IN = [96];
const AXLES_OUT = [182, 232];
function wheel(x, y) {
  const o = [x, y, 16];
  let out = discAt([x, y - 4.4, 16], [0, 1, 0], 0, 1.4, 10.6, { tone: "lo" }); // flange (inner side)
  out += discAt([x, y - 3, 16], [0, 1, 0], 0, 6, 9, { tone: "mid", bolts: 0, ring: 7.4 });
  out += discAt([x, y + 3, 16], [0, 1, 0], 0, 0.8, 3.2, { tone: "lo", bolts: 6, boltR: 0.62, size: 0.36 });
  return out;
}
function carUnder(xs) {
  let out = "";
  for (const x of xs) {
    out += wheel(x, -30);
    out += rod([x, -33, 16], [0, 1, 0], 66, 2.2, { tone: "lo" }).svg; // axle
    out += wheel(x, 30);
    out += slab(x - 5, x + 5, 35, 40.5, 12, 22, { tone: "mid", bevel: 0.3, r: 0.8 }); // axle box
    out += D([at([x, 40.5, 17])], { size: 0.5, tone: "hi" });
    out += slab(x - 3, x + 3, 38.5, 40.5, 22, 26, { tone: "lo", bevel: 0.2, r: 0.3 }); // hanger to frame
  }
  return out;
}
function carBody(x0, x1, { endPlate = false } = {}) {
  let out = "";
  const w = x1 - x0;
  // steel frame
  const frameSeam = L(k.sideSeam({ x: x0, y: -40, w, d: 80, r: 0.6 }, 30, P, 2), { tone: "faint" });
  out += slab(x0, x1, -40, 40, 26, 34, { tone: "mid", bevel: 0.5, r: 0.6, inner: frameSeam });
  // refractory deck with brick joints
  let joints = "";
  for (let x = Math.ceil(x0 / 12) * 12; x < x1; x += 12) if (x > x0 + 0.5) joints += k.lineOnTop([x, -36], [x, 36], 46, P);
  const expansion = k.lineOnTop([x0, -9], [x1, -9], 46, P) + k.lineOnTop([x0, 9], [x1, 9], 46, P);
  out += slab(x0, x1, -36, 36, 34, 46, { tone: "mid", bevel: 0.8, r: 0.5 });
  out += L(joints, { tone: "faint" }) + L(expansion, { tone: "lo" });
  // side skirts that hang toward the sand seal
  for (const y of [-41.4, 40]) out += slab(x0, x1, y, y + 1.4, 22.5, 34, { tone: "lo", bevel: 0.2, r: 0.2, crease: "faint" });
  if (endPlate) {
    out += slab(x1, x1 + 3, -40, 40, 26, 46, { tone: "mid", bevel: 0.5, r: 0.6 });
    for (const y of [-26, 26]) out += rod([x1 + 3, y, 31], [1, 0, 0], 5, 2.4, { tone: "lo" }).svg; // buffers
    // lifting eyes
    for (const y of [-30, 30]) {
      out += slab(x1, x1 + 3, y - 4, y + 4, 46, 52, { tone: "mid", bevel: 0.3, r: 0.8 });
      out += L(k.sideRing([x1 + 3, y, 49], 1.7, "x", P, 14), { tone: "lo" });
    }
    out += D([at([x1 + 3, -36, 40]), at([x1 + 3, 36, 40]), at([x1 + 3, -36, 29]), at([x1 + 3, 36, 29])], { size: 0.45 });
    // a reinforcing weld strip on the end plate
    out += L(k.segment([x1 + 3, -40, 36], [x1 + 3, 40, 36], P), { tone: "faint" });
  }
  return out;
}
// sand seal trough stubs along the car sides
function trough(x0, x1) {
  let out = "";
  for (const [ya, yb] of [[-44, -36], [36, 44]]) {
    out += slab(x0, x1, ya, yb, 14, 24, { tone: "lo", bevel: 0.35, r: 0.4 });
    const g = [];
    for (let x = x0 + 3; x < x1 - 1; x += 4.2) for (const y of [ya + 2.5, yb - 2.5]) g.push(at([x, y, 24]));
    out += D(g, { size: 0.32, tone: "mid" });
  }
  return out;
}

// inside the mouth: wheels, car deck, far trough, clipped to the opening
function innerCar() {
  let out = `<g clip-path="url(#bf-mouth)">`;
  out += section("base", track(60, FX));
  out += section("bogie", trough(60, FX) + carUnder(AXLES_IN) + carBody(60, FX));
  out += `</g>`;
  return out;
}
SEC = null;
fixed(1, innerCar());
SEC = "structure";

// door frame round the mouth
function frame() {
  let out = "";
  out += slab(FX, FX + 4, -49, -OY, CZ0, 104, { tone: "mid", bevel: 0.5 });
  out += slab(FX, FX + 4, OY, 49, CZ0, 104, { tone: "mid", bevel: 0.5 });
  out += slab(FX, FX + 4, -49, 49, OZ1, 104, { tone: "mid", bevel: 0.5 });
  // rope gasket on the frame face
  const g = [[-OY + 2.5, CZ0 + 2], [-OY + 2.5, OZ1 - 2.5], [OY - 2.5, OZ1 - 2.5], [OY - 2.5, CZ0 + 2]].map(([y, z]) => [FX + 4, y, z]);
  out += L(poly(g), { tone: "lo", dotted: true });
  const bolts = [];
  for (let z = 14; z < 100; z += 10) bolts.push(at([FX + 4, -44.8, z]), at([FX + 4, 44.8, z]));
  for (let y = -40; y <= 40; y += 10) bolts.push(at([FX + 4, y, 100]));
  out += D(bolts, { size: 0.45 });
  return out;
}
fixed(1, frame());

// ================================================================ phase 2: everything standing in front, depth-sorted
// ---- roof furniture
SEC = "structure";
function roofJoint(x) {
  let out = slab(x - 3, x + 3, -62, 62, CZ1 + 4, CZ1 + 6.2, { tone: "lo", bevel: 0.3, r: 0.4 });
  out += L(k.lineOnTop([x, -62], [x, 62], CZ1 + 6.2, P), { tone: "faint" });
  const d = [];
  for (let y = -56; y <= 56; y += 14) d.push(at([x - 2, y, CZ1 + 6.2]), at([x + 2, y, CZ1 + 6.2]));
  out += D(d, { size: 0.36, tone: "mid" });
  return out;
}
put(2, [-50, 0, 124], roofJoint(-50), -300);
put(2, [50, 0, 124], roofJoint(50), -300);
// lifting lugs on the roof
for (const [x, y] of [[-135, 54], [135, 54], [-135, -54], [135, -54]]) {
  const b = slab(x - 1.2, x + 1.2, y - 5, y + 5, CZ1 + 4, CZ1 + 15, { tone: "mid", bevel: 0.3, r: 1.1, steps: 3 }) + L(k.sideRing([x + 1.2, y, CZ1 + 10], 2.5, "x", P, 16), { tone: "lo" });
  put(2, [x, y, 130], b, -250);
}
SEC = "utilities";
// cable tray along the roof (carries the thermocouple leads)
{
  const TZ = 165;
  let tray = "";
  for (const x of [-110, -50, 50, 110]) tray += post(x, 48, 1.4, CZ1 + 4, TZ, { tone: "lo", steps: 12, crease: "none" }) + slab(x - 4, x + 4, 44, 52, TZ - 1, TZ, { tone: "lo", bevel: 0.2, r: 0.3 });
  put(2, [0, 48, TZ - 1], tray, -230);
  let rungs = "";
  for (let x = -112; x <= 112; x += 8) rungs += k.lineOnTop([x, 44.4], [x, 51.6], TZ + 3, P);
  const t = slab(-118, 118, 44, 52, TZ, TZ + 3, { tone: "mid", bevel: 0.3, r: 0.4 });
  put(2, [0, 48, TZ + 3], t + L(rungs, { tone: "faint" }), -200);
}
SEC = "sensor";
// thermocouples: one per zone; zone 2 is the control thermocouple the twin reads (lit)
function thermocouple(x, y, lit) {
  const tone = lit ? "hi" : "mid";
  const H0 = 160; // head base
  let out = post(x, y, 5.4, CZ1 + 4, CZ1 + 7.8, { tone: "mid", steps: 24, bevel: 0.3 });
  const bolts = [];
  for (let i = 0; i < 6; i++) bolts.push(at([x + 4.1 * Math.cos((i / 6) * 6.2832), y + 4.1 * Math.sin((i / 6) * 6.2832), CZ1 + 7.8]));
  out += D(bolts, { size: 0.36 });
  out += post(x, y, 3.1, CZ1 + 7.8, CZ1 + 12, { tone: "mid", steps: 16 }); // gland nut
  out += post(x, y, 1.8, CZ1 + 12, H0 - 4, { tone, lit, steps: 14, crease: "none", inner: [136, 148].map((z) => L(k.sideArc(x, y, 1.8, z, P, 10), { tone: "faint" })).join("") });
  out += post(x, y, 3, H0 - 4, H0, { tone, lit, steps: 16 }); // nipple
  out += post(x, y, 5.4, H0, H0 + 13, { tone, lit, steps: 26, bevel: 0.5, inner: L(k.sideArc(x, y, 5.4, H0 + 6.5, P, 14), { tone: "faint" }) });
  out += L(k.knurl(x, y, 5.4, H0, H0 + 13, 26, P, 0.4), { tone: "lo" });
  out += post(x, y, 4.3, H0 + 13, H0 + 16.6, { tone, lit, steps: 22, bevel: 0.4 }); // screw cap
  out += L(k.ring(x, y, 2.5, H0 + 16.6, P, 14), { tone: "lo" });
  out += D([at([x, y, H0 + 16.6])], { size: 0.5, tone: "hi" });
  // cable gland and lead to the tray (lands on the tray's inner face)
  const gz = H0 + 6.5;
  out += turned([x, y + 5.2, gz], [0, 1, 0], [[0, 2.7], [3, 2.7], [3, 1.5], [TRAY_Y0 - (y + 5.2), 1.5]], { tone: "mid" }).svg;
  return out;
}
const TC = ZONE_X.map((x, i) => ({ x, y: 30, lit: i === 1 }));
for (const t of TC) { SEC = t.lit ? "sensor" : "instruments"; put(2, [t.x, t.y, 150], thermocouple(t.x, t.y, t.lit), -150); }

SEC = "structure";
// explosion relief hatch and furnace pressure tap on the roof
function relief() {
  const x = 62;
  const y = -34;
  let out = slab(x - 14, x + 14, y - 14, y + 14, CZ1 + 4, CZ1 + 7, { tone: "lo", bevel: 0.4, r: 1.2 }); // frame
  out += slab(x - 11, x + 11, y - 11, y + 11, CZ1 + 7, CZ1 + 9.4, { tone: "mid", bevel: 0.5, r: 1, inner: L(k.planOutline({ x: x - 8, y: y - 8, w: 16, d: 16, r: 0.6 }, CZ1 + 9.4, P, 2), { tone: "faint" }) }); // panel
  out += D([[-12.4, -12.4], [12.4, -12.4], [12.4, 12.4], [-12.4, 12.4], [0, -12.4], [0, 12.4]].map(([a, b]) => at([x + a, y + b, CZ1 + 7])), { size: 0.4 });
  out += slab(x - 12, x + 12, y - 14.6, y - 12.2, CZ1 + 7, CZ1 + 10.6, { tone: "mid", bevel: 0.25, r: 0.6 }); // hinge bar
  out += slab(x - 1.4, x + 1.4, y + 9, y + 16, CZ1 + 9.4, CZ1 + 11.6, { tone: "hi", bevel: 0.2, r: 0.8 }); // handle
  return out;
}
put(2, [62, -34, 128], relief(), -220);
function pressureTap() {
  const x = 30;
  const y = -44;
  let out = post(x, y, 3.2, CZ1 + 4, CZ1 + 6, { tone: "lo", steps: 16 });
  out += post(x, y, 1.4, CZ1 + 6, CZ1 + 26, { tone: "mid", steps: 12, crease: "none", inner: L(k.sideArc(x, y, 1.4, CZ1 + 16, P, 8), { tone: "faint" }) });
  out += post(x, y, 2.4, CZ1 + 26, CZ1 + 29, { tone: "mid", steps: 14 });
  out += D([at([x, y, CZ1 + 29])], { size: 0.45, tone: "hi" });
  return out;
}
SEC = "utilities";
put(2, [30, -44, 140], pressureTap(), -220);

// ---- flue stack with damper
function stack() {
  const x = -112;
  const y = -26;
  let out = slab(x - 17, x + 17, y - 17, y + 17, CZ1 + 4, CZ1 + 14, { tone: "mid", bevel: 0.5, r: 1.2 }); // flue collar on the roof
  out += L(k.sideSeam({ x: x - 17, y: y - 17, w: 34, d: 34, r: 1.2 }, CZ1 + 9, P, 3), { tone: "faint" });
  out += D([[-13, -13], [13, -13], [13, 13], [-13, 13]].map(([a, b]) => at([x + a, y + b, CZ1 + 14])), { size: 0.42 });
  out += post(x, y, 11, CZ1 + 14, CZ1 + 16.2, { tone: "lo", steps: 28 }); // base flange
  out += post(x, y, 9, CZ1 + 16.2, 150, { tone: "mid", steps: 26, inner: L(k.sideArc(x, y, 9, 138, P, 16), { tone: "faint" }) });
  // damper housing with its shaft, lever and counterweight
  out += slab(x - 12, x + 12, y - 12, y + 12, 150, 168, { tone: "mid", bevel: 0.5, r: 1.2 });
  out += L(k.planOutline({ x: x - 9, y: y - 9, w: 18, d: 18, r: 1 }, 168, P, 3), { tone: "faint" });
  out += post(x, y, 9, 168, 190, { tone: "mid", steps: 26, inner: L(k.sideArc(x, y, 9, 176, P, 16), { tone: "faint" }) + L(k.sideArc(x, y, 9, 184, P, 16), { tone: "faint" }) });
  out += post(x, y, 10.6, 188, 190.4, { tone: "lo", steps: 28 });
  // rain cap on three stand-offs
  for (const a of [0.6, 2.7, 4.8]) out += post(x + 7 * Math.cos(a), y + 7 * Math.sin(a), 0.9, 190.4, 196, { tone: "lo", steps: 8, crease: "none" });
  const cap = turned([x, y, 196], [0, 0, 1], [[0, 12], [1, 11.5, 1], [7, 1.4, 1]], { tone: "mid", smooth: false });
  out += cap.svg;
  // damper shaft, lever and counterweight on the +y side
  out += rod([x, y + 12, 159], [0, 1, 0], 7, 1.5, { tone: "lo" }).svg;
  out += slab(x - 2, x + 17, y + 18, y + 20, 158, 160.4, { tone: "mid", bevel: 0.25, r: 0.8 }); // lever
  out += rod([x + 17, y + 17, 159.2], [0, 1, 0], 4.6, 3.4, { tone: "mid" }).svg; // counterweight
  out += D([at([x, y + 20, 159.2])], { size: 0.55, tone: "hi" });
  return out;
}
put(2, [-112, -26, 150], stack(), -180);

SEC = "structure";
// ---- stiffener channels on the burner side
const STIFF_X = [-142, -100, -60, 0, 60, 100, 142];
for (const sx of STIFF_X) {
  let ch = slab(sx - 3, sx + 3, SY, SY + 3.5, CZ0, CZ1, { tone: "mid", bevel: 0.3, r: 0.3, crease: "faint" });
  ch += L(k.rise([sx, SY + 3.5], CZ0, CZ1, P), { tone: "faint" });
  const r = [];
  for (let z = 18; z < CZ1 - 4; z += 14) r.push(at([sx - 1.6, SY + 3.5, z]), at([sx + 1.6, SY + 3.5, z]));
  ch += D(r, { size: 0.32, tone: "lo" });
  put(2, [sx, SY + 2, 60], ch, -120);
}
// inspection port and nameplate on the burner face
{
  const x = -42;
  let out = slab(x - 7, x + 7, SY, SY + 1.4, 76, 94, { tone: "lo", bevel: 0.25, r: 1.5, steps: 3 });
  out += L(k.sideRing([x, SY + 1.4, 85], 4.2, "y", P, 20), { tone: "mid" });
  out += L(k.sideRing([x, SY + 1.4, 85], 2.6, "y", P, 16), { tone: "faint" });
  out += D([at([x - 5, SY + 1.4, 78.5]), at([x + 5, SY + 1.4, 78.5]), at([x - 5, SY + 1.4, 91.5]), at([x + 5, SY + 1.4, 91.5])], { size: 0.4 });
  put(2, [x, SY + 1, 85], out, -100);
}

// access hatches on the burner side
function hatch(x, z) {
  let out = slab(x - 7, x + 7, SY, SY + 1.6, z - 9, z + 9, { tone: "lo", bevel: 0.3, r: 1, steps: 3 });
  out += slab(x - 5, x + 5, SY + 1.6, SY + 2.6, z - 7, z + 7, { tone: "mid", bevel: 0.3, r: 0.8, steps: 3 });
  out += D([[-5.8, -7.8], [5.8, -7.8], [-5.8, 7.8], [5.8, 7.8]].map(([a, b]) => at([x + a, SY + 1.6, z + b])), { size: 0.38 });
  out += slab(x - 3, x + 3, SY + 2.6, SY + 4.2, z - 0.8, z + 0.8, { tone: "hi", bevel: 0.2, r: 0.6 }); // handle
  return out;
}
put(2, [44, SY + 2, 30], hatch(44, 30), -100);
put(2, [-72, SY + 2, 30], hatch(-72, 30), -100);

SEC = "burners";
// ---- burners (side fired), with burner block, flange, body, air riser, gas stub
function burner(bx) {
  const y0 = SY + 2.5;
  const bz = 62;
  let out = slab(bx - 11, bx + 11, SY, y0, bz - 11, bz + 11, { tone: "mid", bevel: 0.3, r: 1.5, steps: 3 });
  out += D([[-8.5, -8.5], [8.5, -8.5], [-8.5, 8.5], [8.5, 8.5]].map(([a, b]) => at([bx + a, y0, bz + b])), { size: 0.42 });
  const Fy = [0, 1, 0];
  const blk = turned([bx, y0, bz], Fy, [[0, 9], [8, 9]], { tone: "lo", inner: L(G.arcOf(G.frameAlong([bx, y0, bz], Fy), 4, 9, P), { tone: "faint" }) });
  out += blk.svg;
  out += discAt([bx, y0, bz], Fy, 8, 10.6, 11.4, { tone: "mid", bolts: 8, boltR: 0.8, ring: 8.4 });
  out += turned([bx, y0 + 10.6, bz], Fy, [[0, 6.6], [17, 6.6]], { tone: "mid", inner: L(G.arcOf(G.frameAlong([bx, y0 + 10.6, bz], Fy), 8.5, 6.6, P), { tone: "faint" }) }).svg;
  const yc = y0 + 27.6;
  out += discAt([bx, yc, bz], Fy, 0, 3, 7.8, { tone: "mid", bolts: 6, boltR: 0.78, ring: 3.2 });
  out += rod([bx + 3.6, yc + 3, bz + 2.2], Fy, 5, 1.1, { tone: "hi" }).svg;
  out += D([at([bx + 3.6, yc + 8, bz + 2.2])], { size: 0.5, tone: "hi" });
  const ry = MAIN.y;
  const rz0 = bz + 6.6;
  const tz = MAIN.z - 8.4;
  out += post(bx, ry, 5.2, rz0, rz0 + 2.2, { tone: "lo", steps: 20 });
  const bolts = [];
  for (let i = 0; i < 6; i++) bolts.push(at([bx + 4 * Math.cos((i / 6) * 6.2832), ry + 4 * Math.sin((i / 6) * 6.2832), rz0 + 2.2]));
  out += D(bolts, { size: 0.34 });
  out += post(bx, ry, 3.3, rz0 + 2.2, tz - 2.2, { tone: "mid", steps: 16, crease: "none", inner: L(k.sideArc(bx, ry, 3.3, 84, P, 12), { tone: "faint" }) });
  out += post(bx, ry, 5.4, tz - 2.2, tz, { tone: "lo", steps: 20 });
  const go = [bx + 6.1, y0 + 19, bz];
  const A = [1, 0, 0];
  out += turned(go, A, [[0, 2.4], [7, 2.4]], { tone: "mid" }).svg;
  out += discAt(go, A, 5, 7.4, 4.5, { tone: "lo", bolts: 6, boltR: 0.72, size: 0.36 });
  out += turned(go, A, [[7.4, 4.2], [12, 4.2]], { tone: "mid", inner: L(G.arcOf(G.frameAlong(go, A), 9.7, 4.2, P), { tone: "faint" }) }).svg;
  out += post(go[0] + 9.7, go[1], 0.9, bz + 4, bz + 8.6, { tone: "lo", steps: 8, crease: "none" });
  out += slab(go[0] + 9.7 - 0.8, go[0] + 9.7 + 0.8, go[1] - 5, go[1] + 5, bz + 8.6, bz + 10, { tone: "hi", bevel: 0.2, r: 0.5 });
  out += discAt(go, A, 12, 14.4, 4.5, { tone: "lo", bolts: 6, boltR: 0.72, size: 0.36 });
  return out;
}
for (const bx of BURNER_X) put(2, [bx, SY + 22, 62], burner(bx), 0);

SEC = "utilities";
// ---- combustion air main on cradles, with the blower at the far end
const FLANGES = [-100, -38, 38, 100];
const CLAMPS = [-55, 0, 55];
const TEES = BURNER_X;
const BREAKS = [...FLANGES, ...CLAMPS, ...TEES.flatMap((x) => [x - 4.5, x + 4.5])].sort((p, q) => p - q);
const SEG = [-166.7, ...BREAKS, 142];
function airMain() {
  const gapped = (x) => TEES.some((t) => Math.abs(Math.abs(x - t) - 4.5) < 0.01);
  for (let i = 0; i < SEG.length - 1; i++) {
    const a = SEG[i] + (i && !gapped(SEG[i]) ? 1.2 : 0);
    const b = SEG[i + 1] - (i < SEG.length - 2 && !gapped(SEG[i + 1]) ? 1.2 : 0);
    if (b - a < 1) continue;
    const o = [a, MAIN.y, MAIN.z];
    const seams = [];
    for (let q = 13; q < b - a - 6; q += 26) seams.push(L(G.arcOf(G.frameAlong(o, [1, 0, 0]), q, MAIN.r, P), { tone: "faint" }));
    put(2, [b, MAIN.y, MAIN.z], turned(o, [1, 0, 0], [[0, MAIN.r], [b - a, MAIN.r]], { tone: "mid", inner: seams.join("") }).svg, 30);
  }
  for (const x of FLANGES) put(2, [x, MAIN.y, MAIN.z], discAt([x - 1.2, MAIN.y, MAIN.z], [1, 0, 0], 0, 2.4, 9.6, { tone: "lo", bolts: 8, boltR: 0.8 }), 30.01);
  for (const x of CLAMPS) put(2, [x, MAIN.y, MAIN.z], discAt([x - 1.2, MAIN.y, MAIN.z], [1, 0, 0], 0, 2.4, 8.2, { tone: "lo" }), 30.01);
  for (const x of TEES) {
    const F = G.frameAlong([x - 4.5, MAIN.y, MAIN.z], [1, 0, 0]);
    put(2, [x, MAIN.y, MAIN.z], S(G.disc(0, 9, 8.4, F, P), { tone: "mid", inner: L(G.arcOf(F, 1.8, 8.4, P), { tone: "faint" }) + L(G.arcOf(F, 7.2, 8.4, P), { tone: "faint" }) }), 30.01);
  }
  put(2, [142, MAIN.y, MAIN.z], discAt([141.8, MAIN.y, MAIN.z], [1, 0, 0], 0, 2.6, 9.8, { tone: "lo", bolts: 8, boltR: 0.8, ring: 5 }), 30.01);
  for (const x of CLAMPS) {
    let c = slab(x - 1.1, x + 1.1, SY + 3.5, MAIN.y - 2, 78, 94, { tone: "lo", bevel: 0.2, r: 0.3 });
    c += slab(x - 7, x + 7, SY + 3.5, MAIN.y + 4, 94, 96.8, { tone: "mid", bevel: 0.3, r: 0.5 });
    c += slab(x - 7, x + 7, SY, SY + 3.5, 76, 98, { tone: "mid", bevel: 0.3, r: 0.5 });
    c += D([at([x - 5, SY + 3.5, 80]), at([x + 5, SY + 3.5, 80]), at([x - 5, SY + 3.5, 94]), at([x + 5, SY + 3.5, 94])], { size: 0.38 });
    put(2, [x, MAIN.y - 4, 90], c, 0);
  }
}
airMain();

function blower() {
  const bx = -172;
  const by = MAIN.y;
  let out = slab(bx - 22, bx + 22, 76, 132, 0, 3.4, { tone: "lo", bevel: 0.3, r: 1.4, steps: 3 });
  out += D([[-18, 80], [18, 80], [-18, 128], [18, 128]].map(([a, b]) => at([bx + a, b, 3.4])), { size: 0.45 });
  out += slab(bx - 9, bx + 9, 82, 100, 3.4, 13, { tone: "mid", bevel: 0.3, r: 0.6 }); // volute cradle
  out += slab(bx - 8, bx + 8, 108, 122, 3.4, 21, { tone: "mid", bevel: 0.3, r: 0.6 }); // motor foot
  const Fy = [0, 1, 0];
  const FF = G.frameAlong([bx, by - 10, 30], Fy);
  // volute housing (a squat drum on a horizontal axis)
  out += S(G.disc(0, 20, 18, FF, P), { tone: "mid", inner: L(G.arcOf(FF, 5, 18, P), { tone: "faint" }) + L(G.arcOf(FF, 15, 18, P), { tone: "faint" }) });
  out += L(G.circleOf(FF, 20, 13.5, P), { tone: "lo" });
  out += D(G.dotsOf(FF, 20, 15.8, 12, P, { all: true }), { size: 0.42 });
  out += S(G.disc(20, 22.4, 5, FF, P), { tone: "lo" }); // bearing hub
  out += L(G.circleOf(FF, 22.4, 2.6, P), { tone: "faint" });
  // coupling and motor
  out += turned([bx, by + 10, 30], Fy, [[0, 3.4], [6, 3.4]], { tone: "lo" }).svg;
  const motor = turned([bx, by + 16, 30], Fy, [[0, 9.6], [28, 9.6]], {
    tone: "mid",
    inner: [4, 24].map((s) => L(G.arcOf(G.frameAlong([bx, by + 16, 30], Fy), s, 9.6, P), { tone: "faint" })).join(""),
  });
  out += motor.svg;
  const fins = G.ribsOf(motor.F, 4, 24, 9.6, 22, P, { seams: false, fade: [0.05, 0.4] });
  out += k.fadedSvg(fins, { tone: "lo" });
  out += discAt([bx, by + 44, 30], Fy, 0, 3, 8.4, { tone: "lo", bolts: 6, boltR: 0.72, ring: 4 });
  out += slab(bx - 5, bx + 5, by + 24, by + 34, 39.6, 45, { tone: "mid", bevel: 0.3, r: 0.8 }); // terminal box
  out += D([at([bx - 3, by + 29, 45]), at([bx + 3, by + 29, 45])], { size: 0.4 });
  // outlet riser up to the elbow ball under the main
  out += turned([bx, by, 47], [0, 0, 1], [[0, 5.5], [50.6, 5.5]], { tone: "mid", inner: L(k.sideArc(bx, by, 5.5, 62, P, 12), { tone: "faint" }) }).svg;
  out += post(bx, by, 7.4, 52, 54.4, { tone: "lo", steps: 22 });
  out += D(Array.from({ length: 6 }, (_, i) => at([bx + 6.2 * Math.cos((i / 6) * 6.2832), by + 6.2 * Math.sin((i / 6) * 6.2832), 54.4])), { size: 0.36 });
  out += post(bx, by, 7.4, 88, 90.4, { tone: "lo", steps: 22 });
  out += D(Array.from({ length: 6 }, (_, i) => at([bx + 6.2 * Math.cos((i / 6) * 6.2832), by + 6.2 * Math.sin((i / 6) * 6.2832), 90.4])), { size: 0.36 });
  out += S(G.sphereOf([bx, by, MAIN.z], 8.4, P), { tone: "mid" });
  return out;
}
put(2, [-172, 100, 40], blower(), 0);

SEC = "controls";
// ---- control and burner panel cabinet
function cabinet() {
  const x0 = 184;
  const x1 = 224;
  const y0 = -104;
  const y1 = -82;
  let out = slab(x0 - 1.5, x1 + 1.5, y0 - 1.5, y1 + 1.5, 0, 5, { tone: "lo", bevel: 0.4, r: 0.8 });
  out += slab(x0, x1, y0, y1, 5, 92, { tone: "mid", bevel: 0.6, r: 1, steps: 3, inner: L(k.sideSeam({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 1 }, 14, P, 3), { tone: "faint" }) });
  out += slab(x0 - 1.4, x1 + 1.4, y0 - 1.4, y1 + 1.4, 92, 95, { tone: "mid", bevel: 0.5, r: 1 });
  // door on the long face: inset outline, hinges, handle
  const FACE = y1;
  const dpts = [[x0 + 3, 11], [x1 - 3, 11], [x1 - 3, 88], [x0 + 3, 88]].map(([x, z]) => [x, FACE, z]);
  out += L(poly(dpts, true), { tone: "lo" });
  for (const z of [22, 50, 78]) out += slab(x0 + 1.4, x0 + 3, FACE, FACE + 1.4, z - 3, z + 3, { tone: "lo", bevel: 0.2, r: 0.4 });
  out += slab(x1 - 7.4, x1 - 5.8, FACE, FACE + 2.4, 40, 62, { tone: "hi", bevel: 0.25, r: 0.6 }); // handle
  out += slab(x1 - 7.4, x1 - 4.4, FACE, FACE + 1.2, 41, 43, { tone: "hi", bevel: 0.15, r: 0.4 });
  out += slab(x1 - 7.4, x1 - 4.4, FACE, FACE + 1.2, 59, 61, { tone: "hi", bevel: 0.15, r: 0.4 });
  // window with rule-line display, lamps, selector
  out += L(poly([[x0 + 7, 66], [x1 - 14, 66], [x1 - 14, 82], [x0 + 7, 82]].map(([x, z]) => [x, FACE, z]), true), { tone: "mid" });
  out += L(poly([[x0 + 8.4, 68], [x1 - 15.4, 68], [x1 - 15.4, 80.6], [x0 + 8.4, 80.6]].map(([x, z]) => [x, FACE, z]), true), { tone: "faint" });
  for (const [i, z] of [[0, 77], [1, 74], [2, 71]]) out += L(lineS([x0 + 10, FACE, z], [x0 + 10 + [16, 11, 14][i], FACE, z]), { tone: "lo", free: true });
  for (const [i, z] of [[0, 79], [1, 74.5], [2, 70]]) {
    out += L(k.sideRing([x1 - 9.5, FACE, z], 1.5, "y", P, 12), { tone: "mid" });
    out += D([at([x1 - 9.5, FACE, z])], { size: 0.5, tone: i === 0 ? "hi" : "mid" });
  }
  out += L(k.sideRing([x0 + 12, FACE, 52], 3.2, "y", P, 18), { tone: "mid" });
  out += L(k.sideRing([x0 + 20, FACE, 52], 3.2, "y", P, 18), { tone: "mid" });
  out += L(lineS([x0 + 12, FACE, 52], [x0 + 14.4, FACE, 54.4]), { tone: "hi", free: true });
  out += L(lineS([x0 + 20, FACE, 52], [x0 + 20, FACE, 55]), { tone: "hi", free: true });
  out += D([at([x0 + 12, FACE, 52]), at([x0 + 20, FACE, 52])], { size: 0.45, tone: "hi" });
  // nameplate with rule lines
  out += slab(x0 + 8, x0 + 28, FACE, FACE + 0.8, 24, 36, { tone: "lo", bevel: 0.1, r: 0.6, steps: 2 });
  for (const [i, z] of [[0, 33], [1, 30], [2, 27]]) out += L(lineS([x0 + 10, FACE + 0.8, z], [x0 + 10 + [15, 11, 13][i], FACE + 0.8, z]), { tone: "mid", free: true });
  out += D([at([x0 + 9, FACE + 0.8, 25]), at([x0 + 27, FACE + 0.8, 35])], { size: 0.38 });
  // vents (closed slots) on the +x end face
  const EX = x1;
  for (const z of [64, 69, 74, 79, 84]) out += L(poly([[y0 + 4, z], [y1 - 4, z], [y1 - 4, z + 2], [y0 + 4, z + 2]].map(([y, zz]) => [EX, y, zz]), true), { tone: "lo" });
  // cable entry gland plates on the top
  out += post(x0 + 10, y0 + 6, 2.6, 95, 98, { tone: "lo", steps: 14 });
  out += post(x0 + 18, y0 + 6, 2.6, 95, 98, { tone: "lo", steps: 14 });
  out += D([at([x0 + 10, y0 + 6, 98]), at([x0 + 18, y0 + 6, 98])], { size: 0.5, tone: "hi" });
  return out;
}
put(2, [204, -93, 50], cabinet(), 0);
SEC = "utilities";
// conduit run from the cabinet glands up and over to a junction box on the roof, on supports
function conduit() {
  const CZ = 132;
  const gx = 196;
  const gy = -98;
  const jx = 126;
  const vert = turned([gx, gy, 98], [0, 0, 1], [[0, 1.8], [CZ - 98 - 2.6, 1.8]], { tone: "mid" }).svg + S(G.sphereOf([gx, gy, CZ], 2.6, P), { tone: "mid" });
  let out = "";
  out += turned([gx - 2.4, gy, CZ], [-1, 0, 0], [[0, 1.8], [gx - jx - 4.8, 1.8]], { tone: "mid", inner: [12, 30, 48].map((q) => L(G.arcOf(G.frameAlong([gx - 2.4, gy, CZ], [-1, 0, 0]), q, 1.8, P), { tone: "faint" })).join("") }).svg;
  out += S(G.sphereOf([jx, gy, CZ], 2.6, P), { tone: "mid" });
  out += turned([jx, gy + 2.4, CZ], [0, 1, 0], [[0, 1.8], [-52 - (gy + 2.4) + 0, 1.8]], { tone: "mid" }).svg;
  // supports
  for (const [px, py] of [[168, gy], [jx + 0, -80]]) {
    out += post(px, py, 1.3, 0, CZ - 4, { tone: "lo", steps: 10, crease: "none" });
    out += slab(px - 4, px + 4, py - 4, py + 4, 0, 1.6, { tone: "lo", bevel: 0.2, r: 0.4 });
    out += slab(px - 2.6, px + 2.6, py - 2.6, py + 2.6, CZ - 4, CZ - 2.4, { tone: "lo", bevel: 0.2, r: 0.4 });
  }
  // junction box on the roof where the run ends
  let jb = "";
  jb += slab(jx - 9, jx + 9, -52, -36, CZ1 + 4, CZ1 + 18, { tone: "mid", bevel: 0.4, r: 0.8, inner: L(k.sideSeam({ x: jx - 9, y: -52, w: 18, d: 16, r: 0.8 }, CZ1 + 16, P, 2), { tone: "faint" }) });
  jb += D([at([jx - 6, -36, CZ1 + 7]), at([jx + 6, -36, CZ1 + 7]), at([jx - 6, -36, CZ1 + 15]), at([jx + 6, -36, CZ1 + 15])], { size: 0.38 });
  return [vert, section("utilities", out) + section("controls", jb)];
}
const [conduitUp, conduitRun] = conduit();
put(2, [204, -98, 110], conduitUp, 2);
SEC = null; // conduitRun carries its own sections
put(2, [160, -90, 40], conduitRun, 0);

SEC = "door";
// ---- door, columns, chains and counterweights
function door() {
  let out = "";
  const D0 = DOOR;
  // knife-edge sealing bar along the foot
  out += slab(D0.x0 - 1.5, D0.x1 + 1, -D0.y + 1, D0.y - 1, D0.z0 - 2, D0.z0, { tone: "lo", bevel: 0.25, r: 0.4 });
  // door leaf
  out += slab(D0.x0, D0.x1, -D0.y, D0.y, D0.z0, D0.z1, { tone: "mid", bevel: 0.8, r: 1, inner: L(k.rise([D0.x1, -D0.y], D0.z0, D0.z1, P), { tone: "faint" }) });
  // stiffening ribs (vertical first, then horizontal)
  for (const y of [-24, 0, 24]) out += slab(D0.x1, D0.x1 + 2.4, y - 1.6, y + 1.6, D0.z0 + 4, D0.z1 - 4, { tone: "mid", bevel: 0.25, r: 0.3 });
  for (const z of [D0.z0 + 8, D0.z0 + 30, D0.z0 + 52, D0.z1 - 8]) out += slab(D0.x1, D0.x1 + 3.2, -D0.y + 4, D0.y - 4, z - 2, z + 2, { tone: "mid", bevel: 0.25, r: 0.3 });
  const bolts = [];
  for (const z of [D0.z0 + 4, D0.z1 - 4]) for (let y = -D0.y + 5; y <= D0.y - 4; y += 12) bolts.push(at([D0.x1, y, z]));
  for (const y of [-D0.y + 3, D0.y - 3]) for (let z = D0.z0 + 10; z < D0.z1 - 6; z += 12) bolts.push(at([D0.x1, y, z]));
  out += D(bolts, { size: 0.4 });
  // lifting lugs with pin holes
  for (const y of [-58, 58]) {
    out += slab(157 - 1.4, 157 + 1.4, y - 4.5, y + 4.5, D0.z1, D0.z1 + 8, { tone: "mid", bevel: 0.3, r: 1.2, steps: 3 });
    out += L(k.sideRing([157 + 1.4, y, D0.z1 + 4.6], 1.8, "x", P, 14), { tone: "lo" });
  }
  // guide shoes on the door edges
  for (const y of [-D0.y, D0.y - 1.6]) for (const z of [D0.z0 + 8, D0.z1 - 14]) out += slab(D0.x0 - 1, D0.x1 + 1, y, y + 1.6, z, z + 8, { tone: "lo", bevel: 0.2, r: 0.3 });
  return out;
}
put(2, [157, 0, 125], door(), 0);

SEC = "structure";
function column(side) {
  const y0 = side > 0 ? 72 : -82;
  const y1 = y0 + 10;
  let out = slab(147, 171, y0 - 3, y1 + 3, 0, 2, { tone: "lo", bevel: 0.25, r: 0.5 });
  out += D([at([149.5, y0 - 1.2, 2]), at([168.5, y0 - 1.2, 2]), at([149.5, y1 + 1.2, 2]), at([168.5, y1 + 1.2, 2])], { size: 0.45 });
  out += slab(150, 166, y0, y1, 2, 188, { tone: "mid", bevel: 0.5, r: 0.5, inner: L(k.rise([166, side > 0 ? y1 : y0], 2, 188, P), { tone: "faint" }) });
  out += slab(150, 166, y0, y1, 60, 64, { tone: "lo", bevel: 0.2, r: 0.3 });
  out += slab(150, 166, y0, y1, 108, 112, { tone: "lo", bevel: 0.2, r: 0.3 });
  // guide rail lips on the inner face, the door slides between them
  const inY = side > 0 ? y0 : y1;
  const d = side > 0 ? -2 : 2;
  for (const [xa, xb] of [[152, 154], [160, 162]]) out += slab(xa, xb, Math.min(inY, inY + d), Math.max(inY, inY + d), 8, 186, { tone: "lo", bevel: 0.15, r: 0.2 });
  const faceY = side > 0 ? y1 : y0;
  const rivets = [];
  for (let z = 10; z < 186; z += 12) rivets.push(at([164, faceY, z]), at([152, faceY, z]));
  out += D(rivets, { size: 0.32, tone: "lo" });
  return out;
}
put(2, [158, 77, 190], column(1), 0);
put(2, [158, -77, 40], column(-1), 0);

function mast() {
  let out = "";
  // top beam
  out += slab(159, 171, -88, 88, 188, 196, { tone: "mid", bevel: 0.5, r: 0.6, inner: L(k.sideSeam({ x: 159, y: -88, w: 12, d: 176, r: 0.6 }, 192, P, 2), { tone: "faint" }) });
  const bd = [];
  for (let y = -82; y <= 82; y += 12) bd.push(at([171, y, 192]));
  out += D(bd, { size: 0.34, tone: "lo" });
  return out;
}
put(2, [165, 0, 192], mast(), 5);

SEC = "door";
// sheaves, chains and counterweights, one per side
function lift(y) {
  const cx = 165;
  const cz = 205;
  const R = 8;
  let out = "";
  // pedestal cheeks
  out += slab(160, 170, y - 3.6, y - 2.4, 196, 214, { tone: "mid", bevel: 0.25, r: 1.4, steps: 3 });
  out += slab(160, 170, y + 2.4, y + 3.6, 196, 214, { tone: "mid", bevel: 0.25, r: 1.4, steps: 3 });
  out += L(k.sideRing([165, y - 3.6, cz], 2.8, "y", P, 14), { tone: "lo" });
  // sheave
  const F = G.frameAlong([cx, y - 2, cz], [0, 1, 0]);
  out += S(G.disc(0, 4, R, F, P), { tone: "mid", inner: L(G.circleOf(F, 4, 5.6, P), { tone: "faint" }) + L(G.circleOf(F, 4, 1.6, P), { tone: "lo" }) });
  out += D(G.dotsOf(F, 4, 3.6, 5, P, { all: true }), { size: 0.36 });
  out += rod([cx, y - 5.2, cz], [0, 1, 0], 10.4, 1.3, { tone: "lo" }).svg; // axle
  return out;
}
function chainRun(y) {
  const style = "stroke-width:1.3;stroke-dasharray:1.3 1";
  const arc = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI - (i / 24) * Math.PI;
    arc.push([165 + 8 * Math.cos(a), y, 205 + 8 * Math.sin(a)]);
  }
  const left = poly([[157, y, DOOR.z1 + 8], [157, y, 205]]);
  const right = poly([[173, y, 205], [173, y, 132]]);
  const a = k.pathOf(arc.map(at));
  const dash = (d) => `<path class="iso-line" data-tone="mid" d="${d}" style="${style}"/>`;
  return dash(left) + dash(a) + dash(right);
}
function counterweight(y) {
  let out = slab(168, 178, y - 5, y + 5, 100, 130, { tone: "mid", bevel: 0.5, r: 0.6, inner: L(k.sideSeam({ x: 168, y: y - 5, w: 10, d: 10, r: 0.6 }, 115, P, 2), { tone: "faint" }) });
  out += post(173, y, 1.5, 130, 132, { tone: "lo", steps: 10 });
  out += slab(167, 179, y - 6, y + 6, 129, 131, { tone: "lo", bevel: 0.2, r: 0.4 });
  return out;
}
function cwGuide(y) {
  let out = slab(163, 183, y - 11, y + 11, 0, 1.8, { tone: "lo", bevel: 0.25, r: 0.5 });
  out += D([at([165, y - 9, 1.8]), at([181, y - 9, 1.8]), at([165, y + 9, 1.8]), at([181, y + 9, 1.8])], { size: 0.4 });
  for (const yy of [y - 8, y + 7]) out += slab(165, 181, yy, yy + 1, 1.8, 146, { tone: "mid", bevel: 0.2, r: 0.2 });
  for (const [xa, xb] of [[165, 168], [178, 181]]) out += slab(xa, xb, y - 8, y + 8, 144, 146, { tone: "lo", bevel: 0.2, r: 0.3 });
  const r = [];
  for (let z = 14; z < 144; z += 14) r.push(at([181, y + 8, z]), at([181, y - 7, z]));
  out += D(r, { size: 0.3, tone: "lo" });
  return out;
}
for (const y of [-58, 58]) {
  put(2, [173, y, 80], cwGuide(y), 2);
  put(2, [165, y, 205], lift(y), 8);
  put(2, [165, y, 150], chainRun(y), 9);
  put(2, [173, y, 115], counterweight(y), 3);
}

// ---- bogie car, rolled ~1/3 out, with its load
SEC = "bogie";
function carOut() {
  let out = trough(FX, 168);
  out += carUnder(AXLES_OUT);
  out += carBody(FX, CAR_OUT, { endPlate: true });
  // car drive: bracket, gearbox, motor, sprockets and chain (side mounted)
  out += slab(214, 234, 40, 41.2, 26, 44, { tone: "lo", bevel: 0.2, r: 0.4 });
  out += slab(216, 232, 41.2, 54, 28, 42, { tone: "mid", bevel: 0.5, r: 1, inner: L(k.sideSeam({ x: 216, y: 41.2, w: 16, d: 12.8, r: 1 }, 35, P, 2), { tone: "faint" }) });
  out += D([at([218.5, 54, 30]), at([229.5, 54, 30]), at([218.5, 54, 40]), at([229.5, 54, 40])], { size: 0.38 });
  const mo = turned([224, 54, 35], [0, 1, 0], [[0, 6.8], [24, 6.8]], { tone: "mid", inner: [3, 21].map((s) => L(G.arcOf(G.frameAlong([224, 54, 35], [0, 1, 0]), s, 6.8, P), { tone: "faint" })).join("") });
  out += mo.svg;
  out += k.fadedSvg(G.ribsOf(mo.F, 3, 21, 6.8, 20, P, { fade: [0.05, 0.4] }), { tone: "lo" });
  out += discAt([224, 78, 35], [0, 1, 0], 0, 2.4, 5.6, { tone: "lo", bolts: 6, boltR: 0.7, ring: 3, size: 0.34 });
  out += slab(219, 229, 58, 66, 41.6, 47, { tone: "mid", bevel: 0.3, r: 0.8 }); // terminal box
  out += D([at([222, 62, 47]), at([226, 62, 47])], { size: 0.38 });
  // chain drive from the gearbox down to the axle
  out += rod([224, 34.2, 30], [0, 1, 0], 7, 1.6, { tone: "lo" }).svg;
  out += discAt([224, 34.2, 30], [0, 1, 0], 0, 1.4, 4, { tone: "mid", bolts: 0 });
  out += discAt([232, 34.2, 16], [0, 1, 0], 0, 1.4, 5.4, { tone: "mid", bolts: 0 });
  const cu = (x1, z1, r1, x2, z2, r2) => {
    // outer tangent chain runs between two sprockets (centres in the x-z plane at y = 35.6)
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const nx = -dz / len;
    const nz = dx / len;
    return [1, -1].map((s) => lineS([x1 + nx * r1 * s, 35.6, z1 + nz * r1 * s], [x2 + nx * r2 * s, 35.6, z2 + nz * r2 * s]));
  };
  for (const seg of cu(224, 30, 4, 232, 16, 5.4)) out += `<path class="iso-line" data-tone="mid" d="${seg}" style="stroke-width:1.2;stroke-dasharray:1.4 .9"/>`;
  // the load: forged rings and a shaft on refractory piers
  return out;
}
let ringId = 0;
// a forged ring lying flat: chamfered ring, with the bore wall drawn as a crescent
function forgedRing(cx, cy, z0, h, rIn, rOut) {
  const F = G.frameAlong([cx, cy, z0], [0, 0, 1]);
  const c = 1.3;
  const prof = [[0, rIn + c], [0, rOut - c], [c, rOut], [h - c, rOut], [h, rOut - c], [h, rIn + c], [h - c, rIn], [c, rIn]];
  let out = S(G.lathe(prof, F, P, { hole: [h, rIn + c], rims: "all" }), { tone: "mid", crease: "faint", inner: L(G.arcOf(F, h * 0.5, rOut, P), { tone: "faint" }) });
  const id = "bf-bore-" + ringId++;
  const top = G.circleOf(F, h, rIn + c, P, 48);
  const bot = G.circleOf(F, c, rIn, P, 48);
  parts++;
  out += `<clipPath id="${id}"><path d="${top}"/></clipPath><g clip-path="url(#${id})"><path d="${top}" style="fill:var(--anatomy-shade-1)"/><path d="${bot}" style="fill:var(--anatomy-top)"/></g>`;
  out += L(top, { tone: "lo" }) + L(G.circleOf(F, h, rOut - c - 2, P, 48), { tone: "faint" });
  return out;
}
function load() {
  const pier = (x, y, a, b) => slab(x - a / 2, x + a / 2, y - b / 2, y + b / 2, HEARTH, HEARTH + 8, { tone: "lo", bevel: 0.4, r: 0.6, inner: L(k.sideSeam({ x: x - a / 2, y: y - b / 2, w: a, d: b, r: 0.6 }, HEARTH + 4, P, 2), { tone: "faint" }) });
  const list = [];
  // ring A: big forged ring on four piers
  const ax = 178;
  const ay = -8;
  list.push({ c: [ax, ay, 50], svg: [[-12, -12], [12, -12], [12, 12], [-12, 12]].map(([a, b]) => pier(ax + a, ay + b, 8, 8)).join("") });
  list.push({ c: [ax, ay, 62], svg: forgedRing(ax, ay, HEARTH + 8, 16, 11, 22) });
  // ring B: smaller, taller ring on three piers
  const bx = 246;
  const by = -6;
  list.push({ c: [bx, by, 50], svg: [0.3, 2.4, 4.5].map((t) => pier(bx + 9.5 * Math.cos(t), by + 9.5 * Math.sin(t), 6.4, 6.4)).join("") });
  list.push({ c: [bx, by, 63], svg: forgedRing(bx, by, HEARTH + 8, 18, 7, 15) });
  // stepped shaft on two saddle piers, in front
  const sy = 24;
  list.push({ c: [200, sy, 52], svg: pier(172, sy, 10, 13) + pier(228, sy, 10, 13) });
  const SF = G.frameAlong([164, sy, HEARTH + 8 + 6.5], [1, 0, 0]);
  const sh = turned([164, sy, HEARTH + 8 + 6.5], [1, 0, 0], [[0, 4.8], [10, 4.8], [10, 6.5], [66, 6.5], [66, 4.8], [76, 4.8]], {
    tone: "mid",
    inner: [10, 66].map((q) => L(G.arcOf(SF, q, 6.5, P), { tone: "faint" })).join(""),
  });
  list.push({ c: [200, sy, 62], svg: sh.svg });
  list.sort((p, q) => depth(p.c) - depth(q.c));
  return list.map((p) => p.svg).join("");
}
put(2, [196, 0, 36], carOut() + "", -40);
SEC = "load";
put(2, [196, 0, 36], load(), -39);

// ================================================================ assemble
const tagged = (i) => (i.sec ? section(i.sec, i.svg) : i.svg);
const body = [...phases[0], ...phases[1]].map(tagged).concat(phases[2].sort((a, b) => a.key - b.key).map(tagged));
// Optional: node build.mjs --states drive=constraint,sensor=proposed (section=state or section=#hex)
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));

writeFigure({
  name: "bogie-furnace",
  title: "Bogie-hearth furnace",
  svgOpts: {
    width: WIDTH,
    height: HEIGHT,
    label:
      "A bogie-hearth (car-bottom) heat-treatment furnace. A refractory-lined steel casing with stiffener channels, an expansion-jointed roof, a vertical-lift door raised on chains and counterweights, and six side-fired burners fed from a combustion air main. The bogie car is rolled about a third of the way out on rails, carrying two forged rings and a shaft on refractory piers. Three roof thermocouples, one per zone, read the temperature; the zone 2 control thermocouple is highlighted.",
    body,
  },
  states,
  plate: {
    fig: "Fig 1",
    title: "Bogie-hearth furnace",
    hint: "Bogie hearth furnace, door raised",
    readout: "zone 2 · 920 °C · soak 3 h 40 min",
    keys: [
      { mark: "lit", label: "Zone 2 control thermocouple: the reading the twin works from" },
      { mark: "raised", label: "Three zones, six side-fired burners, one bogie" },
    ],
    caption:
      "A car-bottom furnace for forgings. The bogie rolls out for loading; once it is back and the door is down, six burners hold three zones, and each zone's thermocouple tells the controller what the load is really doing. Illustrative reading.",
  },
});
console.log("solids:", parts, "items:", phases[2].length);
