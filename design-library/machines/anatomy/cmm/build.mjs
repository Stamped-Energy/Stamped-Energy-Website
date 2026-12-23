// cmm: bridge-type coordinate measuring machine in an inspection room (Line A, asset cmm-1).
// One lit part: the touch-trigger probe on its motorised head (head body, probe, stylus, ruby ball).
// Every drawn item sits in a data-section group so one part can be recoloured (see stamped.mjs).
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const AZ = 58;
const EL = 29;

// ---- layout (units match the other figures; z up, x along the beam, y along the table) --------
const FLOOR = { x: -232, y: -134, w: 426, d: 268, r: 5 };
const GX0 = -100, GX1 = 100, GY0 = -90, GY1 = 90; // granite plan
const GZ0 = 56, GZ1 = 92; // granite thickness
const YB = -22; // bridge position along y
const XC = 24; // carriage / ram x
const YR = 7; // ram y (in front of the beam)
const PX = 10, PY = 7; // part (flange) centre
const BZ = 122; // stylus ball centre height

const P = k.fitProjection(
  [...k.boxCorners(FLOOR, -6, 0), [XC, YR, 268], [-218, -34, 118], [164, -100, 124], [-142, -84, 104]],
  W,
  H,
  { pad: 64, azimuth: AZ, elevation: EL },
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
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const FX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);

// the section the next parts belong to (see SECTIONS in stamped.mjs)
let SEC = "base";
function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part"), section: SEC });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { lit = false, tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner, lit }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
function cyl(cx, cy, r, z0, h, { lit = false, tone = "mid", name = "cyl", owner, steps = 24, bevel = 0, extra = "", crease, bias = 0 } = {}) {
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
function disc(F, s0, s1, r, { lit = false, tone = "mid", name = "disc", owner, extra = "", bias = 0, bevel = 0 } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, bevel ? { bevel } : {}), { tone, lit }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
}
function ball(c, r, { lit = false, tone = "mid", name = "ball", owner } = {}) {
  const id = R.nameFor(name);
  put(c, S(G.sphereOf(c, r, P, { steps: G.stepsFor(r, 24) }), { tone, lit }), [rec(A.ball(c, r, { name: id, owner }))], { name: id });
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
const rectY = (x0, x1, z0, z1, y) => k.pathOf([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]].map(at), true);
const rectX = (y0, y1, z0, z1, x) => k.pathOf([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]].map(at), true);
const segs = (list) => list.map(([a, b]) => k.segment(a, b, P)).join("");
const cornerDots = (plan, z, inset = 2.2, size = 0.45, tone = "hi") => Dots(k.corners(plan, inset).map(([x, y]) => at([x, y, z])), { size, tone });

// =============================================================================================
// BASE: floor, welded steel stand, anti-vibration mounts
// =============================================================================================
SEC = "base";
const back = [section("base", `<path class="iso-halo" d="${k.haloOf(FLOOR, -6, 6, P)}"/>`)];
{
  const joints = [];
  for (let x = -180; x <= 140; x += 52) joints.push([[x, FLOOR.y + 6, 0], [x, FLOOR.y + FLOOR.d - 6, 0]]);
  for (let y = -90; y <= 90; y += 52) joints.push([[FLOOR.x + 6, y, 0], [FLOOR.x + FLOOR.w - 6, y, 0]]);
  box(FLOOR, -6, 0, { tone: "lo", name: "stand.floor", bevel: 1.2, steps: 4, extra: Ln(segs(joints), { tone: "faint" }) + Ln(k.planOutline(k.insetPlan(FLOOR, 5), 0, P), { tone: "faint" }) + cornerDots(FLOOR, 0, 8, 0.55, "mid"), bias: -80 });
}
const LX = [-78, 78];
const LY = [-70, 70];
for (const x of LX)
  for (const y of LY) {
    const pl = { x: x - 10, y: y - 10, w: 20, d: 20, r: 1.5 };
    box(pl, 0, 2, { tone: "mid", name: "stand.mount-plate", steps: 3, bevel: 0.4, extra: cornerDots(pl, 2, 2.6, 0.4, "hi") });
    cyl(x, y, 6.5, 2, 5, { tone: "lo", name: "stand.mount-rubber", steps: 20, extra: Ln(k.sideArc(x, y, 6.5, 4.5, P, 12), { tone: "faint" }) });
    box({ x: x - 8, y: y - 8, w: 16, d: 16, r: 1.2 }, 7, 9, { tone: "mid", name: "stand.mount-top", steps: 3, bevel: 0.4, extra: Ln(k.ring(x, y, 3.2, 9, P, 14), { tone: "faint" }) });
    const lp = { x: x - 5, y: y - 5, w: 10, d: 10, r: 0.8 };
    box(lp, 9, 54, { tone: "mid", name: "stand.leg", steps: 2, bevel: 0.6, inner: Ln(k.sideSeam(lp, 36, P, 2) + k.sideSeam(lp, 15, P, 2), { tone: "faint" }) });
  }
// welded rails: top frame and lower stretchers
for (const [z0, z1] of [[44, 54], [18, 25]]) {
  for (const y of LY) {
    const pl = { x: -73, y: y - 5, w: 146, d: 10, r: 0.8 };
    box(pl, z0, z1, { tone: "mid", name: "stand.rail-x", steps: 2, bevel: 0.5, inner: Ln(k.sideSeam(pl, (z0 + z1) / 2, P, 2), { tone: "faint" }) });
  }
  for (const x of LX) {
    const pl = { x: x - 5, y: -65, w: 10, d: 130, r: 0.8 };
    box(pl, z0, z1, { tone: "mid", name: "stand.rail-y", steps: 2, bevel: 0.5, inner: Ln(k.sideSeam(pl, (z0 + z1) / 2, P, 2), { tone: "faint" }) });
  }
}
box({ x: -5, y: -65, w: 10, d: 130, r: 0.8 }, 44, 54, { tone: "mid", name: "stand.rail-mid", steps: 2, bevel: 0.5 });
// rubber pads under the granite
for (const [x, y] of [[-50, -70], [50, -70], [-50, 70], [50, 70]]) cyl(x, y, 5, 54, 2, { tone: "lo", name: "stand.pad", steps: 16 });

// =============================================================================================
// TABLE: granite, guideway, stylus rack
// =============================================================================================
SEC = "table";
{
  const GR = { x: GX0, y: GY0, w: GX1 - GX0, d: GY1 - GY0, r: 2 };
  const inserts = [];
  for (let ix = -4; ix <= 4; ix++) for (let iy = -4; iy <= 4; iy++) inserts.push(at([ix * 20, iy * 18, GZ1]));
  box(GR, GZ0, GZ1, {
    tone: "hi",
    name: "stand.granite",
    bevel: 1.8,
    steps: 4,
    extra: Ln(k.planOutline(k.insetPlan(GR, 4), GZ1, P, 4), { tone: "faint" }) + Dots(inserts, { size: 0.5, tone: "mid" }),
    inner: Ln(k.sideSeam(GR, 62, P, 4) + k.sideSeam(GR, 86, P, 4) + [-70, -35, 0, 35, 70].map((x) => k.sideRing([x, GY1, 74], 2.4, 'y', P, 12)).join('') + [-60, -20, 20, 60].map((y) => k.sideRing([GX1, y, 74], 2.4, 'x', P, 12)).join(''), { tone: "faint" }),
  });
}
// left guideway: ground steel bar on the granite edge, with end stops
{
  const rail = { x: -97, y: -82, w: 8, d: 164, r: 0.6 };
  box(rail, GZ1, 95.5, { tone: "hi", name: "stand.guideway", steps: 2, bevel: 0.3, extra: Ln(segs([[[-93, -82, 95.5], [-93, 82, 95.5]]]), { tone: "faint" }) });
  for (const y of [-90, 82]) box({ x: -98, y, w: 10, d: 8, r: 0.8 }, GZ1, 99, { tone: "mid", name: "stand.guide-stop", steps: 2, bevel: 0.4, extra: Dots([at([-93, y + 4, 99])], { size: 0.5, tone: "hi" }) });
}
// stylus change rack
{
  const RK = { x: -86, y: 58, w: 46, d: 20, r: 1.5 };
  box(RK, GZ1, 97, { tone: "mid", name: "rack.base", steps: 3, bevel: 0.5, extra: cornerDots(RK, 97, 2.6) });
  box({ x: -86, y: 58, w: 46, d: 3, r: 0.5 }, 97, 112, { tone: "mid", name: "rack.back", steps: 2, bevel: 0.4, extra: Ln(rectY(-83, -43, 100, 109, 61.1), { tone: "faint" }) });
  [-78, -67, -56, -45].forEach((x, i) => {
    cyl(x, 70, 4.6, 97, 5, { tone: "hi", name: "rack.bay", steps: 16, extra: Ln(k.ring(x, 70, 2.4, 102, P, 12), { tone: "lo" }) });
    if (i < 3) {
      cyl(x, 70, 1.4, 102, 4, { tone: "mid", name: "rack.module", steps: 10 });
      cyl(x, 70, 0.9, 106, 13 + i * 2, { tone: "hi", name: "rack.stylus", steps: 8 });
      ball([x, 70, 106 + 13 + i * 2 + 1.5], 1.8, { tone: "hi", name: "rack.tip" });
    }
  });
}

// =============================================================================================
// BRIDGE: legs on air bearings, beam with scale, carriage, Z ram
// =============================================================================================
SEC = "bridge";
const FOOT_L = { x: -100, y: YB - 16, w: 14, d: 32, r: 1.5 };
const FOOT_R = { x: 86, y: YB - 16, w: 14, d: 32, r: 1.5 };
const BEAM = { x: -100, y: YB - 12, w: 200, d: 24, r: 1.5 };
{
  for (const dy of [-10, 10]) {
    cyl(-93, YB + dy, 3.4, 95.5, 1.5, { tone: "lo", name: "bridge.pad-l", steps: 14, extra: Ln(k.ring(-93, YB + dy, 1.5, 97, P, 10), { tone: "faint" }) });
    cyl(93, YB + dy, 4.6, GZ1, 1.5, { tone: "lo", name: "bridge.pad-r", steps: 16, extra: Ln(k.ring(93, YB + dy, 2.2, 93.5, P, 10), { tone: "faint" }) });
  }
  box(FOOT_L, 97, 109, { tone: "mid", name: "bridge.foot-l", steps: 3, bevel: 0.8, extra: cornerDots(FOOT_L, 109, 2.6), inner: Ln(k.sideSeam(FOOT_L, 103, P, 3), { tone: "faint" }) });
  box(FOOT_R, 93.5, 105, { tone: "mid", name: "bridge.foot-r", steps: 3, bevel: 0.8, extra: cornerDots(FOOT_R, 105, 2.6), inner: Ln(k.sideSeam(FOOT_R, 99, P, 3), { tone: "faint" }) });
  const CL = { x: -100, y: YB - 10, w: 12, d: 20, r: 1 };
  const CR = { x: 88, y: YB - 12, w: 12, d: 24, r: 1 };
  box(CL, 109, 205, { tone: "mid", name: "bridge.leg-l", steps: 3, bevel: 0.8, inner: Ln(k.sideSeam(CL, 150, P, 3), { tone: "faint" }) });
  box(CR, 105, 205, { tone: "mid", name: "bridge.leg-r", steps: 3, bevel: 0.8, inner: Ln(k.sideSeam(CR, 150, P, 3), { tone: "faint" }) });
  // cover plates on the front faces, with screws and rule lines
  for (const [x, w, y0, z0, z1] of [[-97, 6, YB + 10, 128, 186], [91, 6, YB + 12, 124, 186]]) {
    const zm = (z0 + z1) / 2;
    box({ x, y: y0, w, d: 1.2, r: 0.4 }, z0, z1, {
      tone: "hi",
      name: "bridge.cover",
      steps: 2,
      bevel: 0.3,
      extra: Dots([at([x + w / 2, y0 + 1.2, z0 + 4]), at([x + w / 2, y0 + 1.2, z1 - 4])], { size: 0.45, tone: "mid" }) + Ln(segs([[[x + 1, y0 + 1.2, zm + 4], [x + w - 1, y0 + 1.2, zm + 4]], [[x + 1, y0 + 1.2, zm], [x + w - 1.6, y0 + 1.2, zm]]]), { tone: "lo", free: true }),
    });
  }
  // caps under the beam
  for (const x of [-100, 86]) {
    const cap = { x, y: YB - 13, w: 14, d: 26, r: 1.2 };
    box(cap, 205, 209, { tone: "mid", name: "bridge.cap", steps: 3, bevel: 0.5, extra: cornerDots(cap, 209, 2.4) });
  }
  // Y drive motor on the right leg
  {
    const F = FX(100, YB, 150);
    disc(F, 0, 14, 6.2, { tone: "mid", name: "bridge.y-motor", extra: Ln(G.circleOf(F, 14, 4, P, 16), { tone: "faint" }) + Ln(G.arcOf(F, 9, 6.2, P), { tone: "faint" }) });
    disc(F, 14, 17, 3.4, { tone: "hi", name: "bridge.y-encoder", extra: Ln(G.circleOf(F, 17, 1.8, P, 10), { tone: "lo" }) });
  }
}
// beam, scale strip, guide lines
{
  box(BEAM, 209, 239, {
    tone: "mid",
    name: "bridge.beam",
    bevel: 1.5,
    steps: 4,
    extra: Ln(k.planOutline(k.insetPlan(BEAM, 4.5), 239, P, 3), { tone: "faint" }) + cornerDots({ x: -100, y: YB - 12, w: 200, d: 24 }, 239, 3.4, 0.5, "mid"),
    inner: Ln(k.sideSeam(BEAM, 214, P, 3) + k.sideSeam(BEAM, 234, P, 3), { tone: "faint" }),
  });
  for (const [x0, x1] of [[-90, XC - 17], [XC + 17, 90]]) {
    const ticks = k.sideTicks(x0, x1, 4, 5, YB + 13.2, 228, [2, 4], P, 'x');
    box({ x: x0, y: YB + 12, w: x1 - x0, d: 1.2, r: 0.3 }, 222, 228, { tone: 'hi', name: 'bridge.scale', steps: 2, bevel: 0.2, extra: Ln(ticks.minor, { tone: 'lo', free: true }) + Ln(ticks.major, { tone: 'mid', free: true }) });
  }
}
// carriage and ram housing
{
  box({ x: XC - 16, y: YB + 12, w: 32, d: 4, r: 0.8 }, 205, 243, { tone: "mid", name: "carriage.front", steps: 3, bevel: 0.5, owner: "carriage", extra: Dots([at([XC - 11, YB + 16, 211]), at([XC + 11, YB + 16, 211]), at([XC - 11, YB + 16, 237]), at([XC + 11, YB + 16, 237])], { size: 0.5, tone: "hi" }) });
  box({ x: XC - 16, y: YB - 16, w: 32, d: 4, r: 0.8 }, 205, 243, { tone: "mid", name: "carriage.rear", steps: 3, bevel: 0.5 });
  box({ x: XC - 16, y: YB - 12, w: 32, d: 24, r: 0.8 }, 239, 243, { tone: "hi", name: "carriage.top", steps: 3, bevel: 0.5, extra: cornerDots({ x: XC - 16, y: YB - 12, w: 32, d: 24 }, 243, 2.6) });
  const HS = { x: XC - 13, y: YB + 16, w: 26, d: 26, r: 1.5 };
  box(HS, 209, 245, { tone: "mid", name: "carriage.housing", bevel: 1.0, steps: 3, extra: Dots([at([XC, YB + 42, 214]), at([XC, YB + 42, 240])], { size: 0.5, tone: "hi" }) + Ln(rectY(XC - 9, XC + 9, 214, 240, YB + 42), { tone: "faint" }), inner: Ln(k.sideSeam(HS, 227, P, 3), { tone: "faint" }) });
  box({ x: XC - 14, y: YB + 15, w: 28, d: 28, r: 1.5 }, 245, 248, { tone: "hi", name: "carriage.cap", bevel: 0.5, steps: 3, extra: cornerDots({ x: XC - 14, y: YB + 15, w: 28, d: 28 }, 248, 2.6) });
  // Z ram: square quill below and above the housing, with its scale strip
  const RL = { x: XC - 6, y: YR - 6, w: 12, d: 12, r: 0.8 };
  box(RL, 197, 209, { tone: "hi", name: "carriage.ram-low", bevel: 0.5, steps: 3, inner: Ln(k.sideSeam(RL, 203, P, 2), { tone: "faint" }), extra: Dots([at([XC - 3, YR + 6, 200]), at([XC + 3, YR + 6, 200])], { size: 0.4, tone: "mid" }) });
  box(RL, 248, 262, { tone: "hi", name: "carriage.ram-high", bevel: 0.5, steps: 3, inner: Ln(k.sideSeam(RL, 255, P, 2), { tone: "faint" }) });
  box({ x: XC - 7, y: YR - 7, w: 14, d: 14, r: 1 }, 262, 266, { tone: "mid", name: "carriage.ram-cap", bevel: 0.4, steps: 3, extra: cornerDots({ x: XC - 7, y: YR - 7, w: 14, d: 14 }, 266, 2.2, 0.4) });
  for (const [z0, z1] of [[250, 260], [199, 207]]) {
    const zr = [];
    for (let z = z0; z <= z1; z += 2) zr.push([[XC - 1.5, YR + 7, z], [XC + 1.5, YR + 7, z]]);
    box({ x: XC - 2, y: YR + 6, w: 4, d: 1, r: 0.2 }, z0 - 1, z1 + 1, { tone: "mid", name: "carriage.ram-scale", steps: 2, bevel: 0.15, extra: Ln(segs(zr), { tone: "lo", free: true }) });
  }
  // X drive motor on the carriage top
  cyl(XC - 6, YB, 5.4, 243, 11, { tone: "mid", name: "carriage.motor", steps: 18, extra: Ln(k.ring(XC - 6, YB, 3.4, 254, P, 14), { tone: "faint" }) + Ln(k.sideArc(XC - 6, YB, 5.4, 249, P, 12), { tone: "faint" }) });
}

// =============================================================================================
// SENSOR (lit): motorised head, touch-trigger probe, stylus, ruby ball
// =============================================================================================
SEC = "sensor";
{
  const o = "probe";
  disc(FZ(XC, YR, 195), 0, 2, 10, { tone: "hi", lit: true, owner: o, name: "sensor.mount", extra: Dots(G.dotsOf(FZ(XC, YR, 195), 0, 8, 6, P, { all: true, phase: 0.4 }), { size: 0.45, tone: "hi" }) });
  const FA = FZ(XC, YR, 179);
  turned(FA, [[0, 10.5], [1.6, 12.5], [14.4, 12.5], [16, 10.5]], {
    tone: "hi",
    lit: true,
    owner: o,
    name: "sensor.a-housing",
    extra: Ln(G.arcOf(FA, 3.6, 12.5, P) + G.arcOf(FA, 12.4, 12.5, P), { tone: "faint" }) + Ln(k.knurl(XC, YR, 12.5, 182.6, 191.4, 40, P, 0), { tone: "lo" }),
  });
  box({ x: XC - 7, y: YR - 7, w: 14, d: 14, r: 1 }, 176.8, 179, { lit: true, tone: "hi", name: "sensor.neck", owner: o, steps: 2, bevel: 0.5, extra: Dots([at([XC, YR + 7, 178])], { size: 0.5, tone: "hi" }) });
  const BC = 167.4;
  const FB = FX(XC - 16, YR, BC);
  turned(FB, [[0, 7.2], [1.4, 9.4], [30.6, 9.4], [32, 7.2]], {
    tone: "hi",
    lit: true,
    owner: o,
    name: "sensor.b-housing",
    extra: Ln(G.arcOf(FB, 16, 9.4, P) + G.arcOf(FB, 4, 9.4, P) + G.arcOf(FB, 28, 9.4, P), { tone: "faint" }) + Ln(G.circleOf(FB, 32, 5.4, P, 20), { tone: "lo" }) + Dots(G.dotsOf(FB, 32, 7.2, 6, P, { all: true, phase: 0.3 }), { size: 0.45, tone: "hi" }),
  });
  cyl(XC, YR, 4.5, 154, 4, { lit: true, tone: "hi", name: "sensor.adapter", owner: o, steps: 12, extra: Ln(k.ring(XC, YR, 2.8, 158, P, 8), { tone: "lo" }) });
  const FP = FZ(XC, YR, 139);
  turned(FP, [[0, 4.8], [1.6, 6], [13.4, 6], [15, 4.8]], { tone: "hi", lit: true, owner: o, name: "sensor.probe", extra: Ln(G.arcOf(FP, 2.6, 6, P) + G.arcOf(FP, 12.2, 6, P), { tone: "faint" }) + Ln(k.knurl(XC, YR, 6, 141.6, 151.2, 16, P, 0), { tone: "lo" }) });
  cyl(XC, YR, 1.3, BZ + 4, 13, { lit: true, tone: "hi", name: "sensor.stylus", owner: o, steps: 8 });
  ball([XC, YR, BZ], 4, { lit: true, tone: "hi", name: "sensor.ball", owner: o });
  const Fc = FX(XC + 12, YR, 187);
  disc(Fc, 0, 4.5, 2.7, { tone: "hi", name: "sensor.connector", owner: o, extra: Ln(G.circleOf(Fc, 4.5, 1.4, P, 10), { tone: "faint" }) });
  const route = G.fillet([[XC + 16.5, YR, 187], [XC + 21, YR, 187], [XC + 21, YR, 214]], 4, 14, { P, tube: 1.2 });
  tubeItems("sensor.cable", route, 1.2, { tone: "mid", maxLength: 14, spacing: 1, owner: "sensor.cable", limp: true, rims: [2.7, 1.2] });
}

// =============================================================================================
// LOAD: modular fixture plate, clamps, locating pins, forged and machined flange
// =============================================================================================
SEC = "load";
{
  const PL = { x: -36, y: -40, w: 92, d: 92, r: 2 };
  const grid = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) grid.push([PX + i * 16, PY + j * 16]);
  box(PL, GZ1, 100, {
    tone: "mid",
    name: "fixture.plate",
    bevel: 0.8,
    steps: 3,
    extra: Ln(k.planOutline(k.insetPlan(PL, 3), 100, P, 3), { tone: "faint" }) + Ln(grid.map(([x, y]) => k.ring(x, y, 2.6, 100, P, 10)).join(""), { tone: "lo" }) + Dots(grid.map(([x, y]) => at([x, y, 100])), { size: 0.45, tone: "hi" }),
    inner: Ln(k.sideSeam(PL, 96, P, 3), { tone: "faint" }),
  });
  // plate to granite screws
  for (const [x, y] of [[-30, -34], [50, -34], [-30, 46], [50, 46]]) {
    cyl(x, y, 3.2, 100, 0.8, { tone: "lo", name: "fixture.washer", steps: 12 });
    cyl(x, y, 2.2, 100.8, 2.4, { tone: "hi", name: "fixture.screw", steps: 10, extra: Ln(k.ring(x, y, 0.9, 103.2, P, 8), { tone: "lo" }) });
  }
  // the part: flange with hub and through bore
  const F = FZ(PX, PY, 100);
  const meridian = [[0, 11], [0, 26], [9, 26], [9, 17], [18, 17], [18, 11]];
  const bolts = Array.from({ length: 6 }, (_, i) => [PX + 20.2 * Math.cos(((i + 0.5) / 6) * Math.PI * 2), PY + 20.2 * Math.sin(((i + 0.5) / 6) * Math.PI * 2)]);
  const id = R.nameFor("part.flange");
  const paths = G.lathe(meridian, F, P, { steps: 56 });
  put(
    [PX, PY, 109],
    S(paths, { tone: "hi", inner: "" }) +
      Ln(bolts.map(([x, y]) => k.ring(x, y, 2.6, 109, P, 12)).join("") + k.ring(PX, PY, 14.5, 118, P, 28), { tone: "lo" }) +
      Ln(k.ring(PX, PY, 23.6, 109, P, 40) + k.ring(PX, PY, 12.4, 118, P, 28) + G.arcOf(F, 4.5, 26, P), { tone: "faint" }) +
      Dots(bolts.map(([x, y]) => at([x, y, 109])), { size: 0.5, tone: "mid" }),
    [rec(A.body(F, meridian, { name: id }))],
    { name: id },
  );
  // locating pins touching the flange rim at the back
  for (const px of [PX - 9, PX + 9]) {
    const py = PY - Math.sqrt(28.5 * 28.5 - 81);
    cyl(px, py, 2.5, 100, 10, { tone: "hi", name: "fixture.pin", steps: 12, extra: Ln(k.ring(px, py, 1.1, 110, P, 8), { tone: "lo" }) });
  }
  // strap clamps: step block, strap, stud and nut
  const clamp = (plan, strap, stud) => {
    box(plan, 100, 109, { tone: "mid", name: "fixture.step", steps: 2, bevel: 0.4, extra: cornerDots(plan, 109, 1.6, 0.35) });
    box(strap, 109, 112.5, { tone: "hi", name: "fixture.strap", steps: 2, bevel: 0.4, extra: Ln(k.planOutline(k.insetPlan(strap, 1.2), 112.5, P, 2), { tone: "faint" }) });
    cyl(stud[0], stud[1], 2.7, 112.5, 3.5, { tone: "mid", name: "fixture.nut", steps: 6, extra: Ln(k.ring(stud[0], stud[1], 1.1, 116, P, 8), { tone: "lo" }) });
    cyl(stud[0], stud[1], 1.3, 116, 4, { tone: "hi", name: "fixture.stud", steps: 8 });
  };
  clamp({ x: -32, y: PY - 4, w: 8, d: 8, r: 0.8 }, { x: -28, y: PY - 4, w: 16, d: 8, r: 0.8 }, [-21, PY]);
  clamp({ x: PX - 4, y: 40, w: 8, d: 8, r: 0.8 }, { x: PX - 4, y: 29, w: 8, d: 17, r: 0.8 }, [PX, 38]);
}

// =============================================================================================
// UTILITIES: air supply (filter-regulator and hose), drag chains, cabinet cable
// =============================================================================================
SEC = "utilities";
{
  // filter-regulator bolted to the cabinet side; supply comes down behind the cabinet, hose to the right leg
  const BL = { x: 171, y: -90, w: 12, d: 30, r: 1.5 };
  box(BL, 30, 40, { tone: 'hi', name: 'frl.block', steps: 3, bevel: 0.7, extra: cornerDots(BL, 40, 2.6, 0.4), inner: Ln(k.sideSeam(BL, 35, P, 3), { tone: 'faint' }) });
  cyl(177, -80, 5.4, 16, 14, { tone: 'hi', name: 'frl.bowl', steps: 20, extra: Ln(k.sideArc(177, -80, 5.4, 20, P, 12) + k.sideArc(177, -80, 5.4, 26, P, 12), { tone: 'lo' }) });
  cyl(177, -80, 1.6, 12, 4, { tone: 'mid', name: 'frl.drain', steps: 10 });
  cyl(177, -70, 5.2, 40, 9, { tone: 'mid', name: 'frl.bonnet', steps: 18, extra: Ln(k.sideArc(177, -70, 5.2, 44, P, 12), { tone: 'faint' }) });
  cyl(177, -70, 3.8, 49, 6, { tone: 'hi', name: 'frl.knob', steps: 16, extra: Ln(k.knurl(177, -70, 3.8, 49, 55, 16, P, 0), { tone: 'lo' }) });
  {
    const Fg = FX(183, -76, 35);
    disc(Fg, 0, 3, 5.4, { tone: 'hi', name: 'frl.gauge', extra: Ln(G.circleOf(Fg, 3, 4.2, P, 24), { tone: 'faint' }) + Ln(G.spokesOf(Fg, 3, 3.2, 4.2, 8, P, { from: -1.2, to: 1.9 }), { tone: 'lo' }) + Ln(G.spokesOf(Fg, 3.05, 0, 3.4, 1, P, { phase: 0.5 }), { tone: 'hi', free: true }) + Dots([at(G.pointOf(Fg, 3.1, 0, 0))], { size: 0.5, tone: 'hi' }) });
  }
  disc(FY(177, -95, 35), 0, 5, 2.4, { tone: 'hi', name: 'frl.inlet', owner: 'frl.drop' });
  cyl(177, -95, 2.2, 0, 36.6, { tone: 'mid', name: 'frl.drop', owner: 'frl.drop', steps: 12 });
  disc(FY(177, -60, 35), 0, 2, 2.6, { tone: 'hi', name: 'frl.outlet' });
  box({ x: 100, y: -14, w: 6, d: 6, r: 0.8 }, 98, 106, { tone: 'mid', name: 'frl.manifold', steps: 2, bevel: 0.4, extra: Dots([at([103, -8, 102])], { size: 0.45, tone: 'hi' }) });
  const hose = G.fillet([[177, -58, 35], [177, -30, 35], [118, -30, 35], [118, -30, 101], [118, -11, 101], [106, -11, 101]], 4, 14, { P, tube: 1.5 });
  tubeItems('air.hose', hose, 1.5, { tone: 'hi', maxLength: 14, spacing: 1, owner: 'air.hose', limp: true, rims: [2.6, 1.5] });
  // Y drag chain on a ledge at the right-hand granite edge
  box({ x: 100, y: -98, w: 14, d: 70, r: 0.8 }, 72, 76, { tone: "mid", name: "chain.ledge", steps: 2, bevel: 0.4, extra: cornerDots({ x: 100, y: -98, w: 14, d: 70 }, 76, 2.2, 0.4) });
  box({ x: 104, y: -98, w: 8, d: 8, r: 0.6 }, 76, 86, { tone: "hi", name: "chain.fixed-end", steps: 2, bevel: 0.4, extra: Dots([at([108, -98, 81]), at([112, -94, 81])], { size: 0.45, tone: "mid" }) });
  box({ x: 104, y: -90, w: 8, d: 62, r: 0.6 }, 76, 86, { tone: "mid", name: "chain.y", steps: 2, bevel: 0.4, extra: Ln(segs(Array.from({ length: 15 }, (_, i) => [[112, -88 + i * 4, 76], [112, -88 + i * 4, 86]])) + segs(Array.from({ length: 15 }, (_, i) => [[104, -88 + i * 4, 86], [112, -88 + i * 4, 86]])), { tone: "lo" }), inner: Ln(segs([[[112, -90, 81], [112, -28, 81]]]), { tone: "faint" }) });
  box({ x: 100, y: YB - 6, w: 12, d: 12, r: 0.8 }, 76, 106, { tone: "hi", name: "chain.moving-end", steps: 3, bevel: 0.5, extra: Dots([at([106, YB + 6, 82]), at([106, YB + 6, 100])], { size: 0.45, tone: "mid" }) });
  // X drag chain along the beam top
  box({ x: XC + 16, y: YB - 6, w: 46, d: 12, r: 0.6 }, 239, 249, { tone: "mid", name: "chain.x", steps: 2, bevel: 0.4, extra: Ln(segs(Array.from({ length: 11 }, (_, i) => [[XC + 19 + i * 4, YB - 6, 249], [XC + 19 + i * 4, YB + 6, 249]])), { tone: "lo" }), inner: Ln(segs(Array.from({ length: 11 }, (_, i) => [[XC + 19 + i * 4, YB + 6, 239], [XC + 19 + i * 4, YB + 6, 249]])), { tone: "lo" }) });
  box({ x: 86, y: YB - 8, w: 10, d: 16, r: 0.8 }, 239, 252, { tone: "hi", name: "chain.x-end", steps: 3, bevel: 0.5, extra: cornerDots({ x: 86, y: YB - 8, w: 10, d: 16 }, 252, 2.4, 0.4) });
  // cable from the cabinet into the Y chain
  disc(FX(112, -96, 81), 0, 3, 2.6, { tone: "hi", name: "cable.gland-chain", owner: "cable.gland" });
  disc(FX(129, -96, 46), 0, 4, 2.6, { tone: "hi", name: "cable.gland-cab", owner: "cable.gland" });
  const cab = G.fillet([[115, -96, 81], [124, -96, 81], [124, -96, 46], [129, -96, 46]], 2.6, 12, { P, tube: 1.5 });
  tubeItems("cable.cab", cab, 1.5, { tone: "mid", maxLength: 14, spacing: 1, owner: "cable.cab", limp: true, rims: [2.6, 2.6] });
}

// =============================================================================================
// CONTROLS: cabinet, joystick box, junction box, operator desk
// =============================================================================================
SEC = "controls";
{
  // controller cabinet
  const CB = { x: 132, y: -100, w: 40, d: 50, r: 1.5 };
  box(CB, 0, 6, { tone: "lo", name: "cab.plinth", steps: 3, bevel: 0.5, extra: Ln(k.planOutline(k.insetPlan(CB, 2.4), 6, P, 3), { tone: "faint" }) });
  const BD = { x: 133, y: -99, w: 38, d: 48, r: 1.2 };
  box(BD, 6, 108, {
    tone: "mid",
    name: "cab.body",
    steps: 3,
    bevel: 0.8,
    extra: Ln(rectY(136, 168, 12, 102, -51) + rectX(-96, -54, 12, 102, 171) + rectX(-92, -60, 84, 98, 171) + segs([87, 90, 93, 96].map((z) => [[171, -92, z], [171, -60, z]])), { tone: "faint" }) + Dots([at([136, -51, 14]), at([168, -51, 14]), at([136, -51, 100]), at([168, -51, 100])], { size: 0.45, tone: "hi" }),
    inner: Ln(k.sideSeam(BD, 9, P, 3), { tone: "faint" }),
  });
  box({ x: 163, y: -51, w: 2.6, d: 2, r: 0.5 }, 52, 72, { tone: "hi", name: "cab.handle", steps: 2, bevel: 0.3, extra: Ln(segs([[[164.3, -49, 56], [164.3, -49, 68]]]), { tone: "faint", free: true }) });
  for (const z of [30, 86]) box({ x: 134, y: -51, w: 2.4, d: 1.4, r: 0.4 }, z - 4, z + 4, { tone: "hi", name: "cab.hinge", steps: 2, bevel: 0.2 });
  {
    const Fe = FY(150, -51, 88);
    disc(Fe, 0, 2, 6, { tone: "hi", name: "cab.estop-base", extra: Ln(G.circleOf(Fe, 2, 4.6, P, 20), { tone: "faint" }) });
    disc(Fe, 2, 5, 3.8, { tone: "mid", name: "cab.estop", extra: Ln(G.circleOf(Fe, 5, 2.2, P, 14), { tone: "lo" }) });
    const Fm = FY(150, -51, 60);
    for (const [dx, tone] of [[-8, "hi"], [0, "mid"], [8, "hi"]]) disc(FY(150 + dx, -51, 66), 0, 1.6, 2.2, { tone, name: "cab.button" });
    box({ x: 142, y: -51, w: 16, d: 0.9, r: 0.3 }, 48, 56, { tone: "hi", name: "cab.nameplate", steps: 2, bevel: 0.2, extra: Ln(segs([[[143.6, -50.1, 53.6], [153.4, -50.1, 53.6]], [[143.6, -50.1, 51.6], [156, -50.1, 51.6]], [[143.6, -50.1, 49.8], [150, -50.1, 49.8]]]), { tone: "lo", free: true }) });
    void Fm;
  }
  // signal tower on the roof
  cyl(152, -75, 3, 108, 4, { tone: "hi", name: "cab.tower-base", steps: 14 });
  cyl(152, -75, 2.6, 112, 5.5, { tone: "mid", name: "cab.tower-a", steps: 14, extra: Ln(k.ring(152, -75, 1.4, 117.5, P, 10), { tone: "lo" }) });
  cyl(152, -75, 2.6, 117.5, 5.5, { tone: "hi", name: "cab.tower-b", steps: 14 });
  cyl(152, -75, 2.2, 123, 3.4, { tone: "mid", name: "cab.tower-c", steps: 14 });
  // junction box on the carriage housing
  const JB = { x: XC + 13, y: YR - 6, w: 12, d: 12, r: 1 };
  box(JB, 214, 226, { tone: "mid", name: "jbox.body", steps: 3, bevel: 0.6, extra: cornerDots(JB, 226, 2.2) + Ln(k.planOutline(k.insetPlan(JB, 2.8), 226, P, 2), { tone: "faint" }), inner: Ln(k.sideSeam(JB, 220, P, 3), { tone: "faint" }) });
  // joystick box on the granite, with its cable to the cabinet
  const JS = { x: 76, y: 66, w: 22, d: 16, r: 2 };
  box(JS, GZ1, 98, { tone: "mid", name: "joy.box", steps: 3, bevel: 0.8, extra: cornerDots(JS, 98, 2.4), inner: Ln(k.sideSeam(JS, 95, P, 3), { tone: "faint" }) });
  cyl(87, 74, 2.1, 98, 14, { tone: "hi", name: "joy.stick", steps: 12, owner: "joy" });
  ball([87, 74, 116.5], 4.4, { tone: "hi", name: "joy.knob", owner: "joy" });
  for (const [x, y] of [[80, 70], [94, 70], [80, 78], [94, 78]]) cyl(x, y, 1.9, 98, 1.4, { tone: "hi", name: "joy.button", steps: 10 });
  disc(FX(98, 74, 95), 0, 3, 2.4, { tone: "hi", name: "joy.gland", owner: "joy.gland" });
  disc(FY(150, -51, 14), 0, 3, 2.4, { tone: "hi", name: "joy.gland-cab", owner: "joy.gland" });
  const jc = G.fillet([[101, 74, 95], [110, 74, 95], [110, 74, 2], [110, -38, 2], [150, -38, 2], [150, -38, 14], [150, -48, 14]], 3.5, 12, { P, tube: 1.3 });
  tubeItems("joy.cable", jc, 1.3, { tone: "mid", maxLength: 16, spacing: 1, owner: "joy.cable", limp: true, rims: [2.4, 2.4] });
  // desk, tower, monitor, keyboard
  const DK = { x: -218, y: -34, w: 76, d: 72, r: 1.5 };
  box(DK, 70, 74, { tone: "mid", name: "desk.top", steps: 3, bevel: 0.6, extra: Ln(k.planOutline(k.insetPlan(DK, 2.4), 74, P, 3), { tone: "faint" }) });
  for (const [x, y] of [[-215, -31], [-149, -31], [-215, 35], [-149, 35]]) box({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.4 }, 0, 70, { tone: "mid", name: "desk.leg", steps: 2, bevel: 0.3 });
  box({ x: -213, y: -33, w: 62, d: 2, r: 0.3 }, 40, 70, { tone: "mid", name: "desk.panel", steps: 2, bevel: 0.2 });
  const PC = { x: -200, y: -29, w: 16, d: 30, r: 1 };
  box(PC, 0, 38, { tone: "hi", name: "pc.tower", steps: 3, bevel: 0.6, extra: Ln(rectX(-27, -3, 4, 34, -184) + segs([8, 11, 14, 17].map((z) => [[-184, -27, z], [-184, -3, z]])), { tone: "faint" }) + Dots([at([-184, -9, 30]), at([-184, -9, 26])], { size: 0.6, tone: "lo" }) });
  cyl(-185, -10, 9, 74, 1.6, { tone: "mid", name: "mon.foot", steps: 20, extra: Ln(k.ring(-185, -10, 5, 75.6, P, 16), { tone: "faint" }) });
  box({ x: -187, y: -12, w: 4, d: 4, r: 0.6 }, 75.6, 92, { tone: "mid", name: "mon.neck", steps: 2, bevel: 0.3 });
  const Fs = FY(-185, -8, 106);
  box({ x: -206, y: -10, w: 42, d: 2, r: 0.8 }, 92, 120, {
    tone: "hi",
    name: "mon.screen",
    steps: 3,
    bevel: 0.5,
    extra: Ln(rectY(-203, -167, 95, 117, -8) + G.circleOf(Fs, 0, 7, P, 28) + G.circleOf(Fs, 0, 4.4, P, 24) + segs([[[-192, -8, 106], [-178, -8, 106]], [[-185, -8, 99], [-185, -8, 113]]]), { tone: "faint" }),
  });
  const KB = { x: -198, y: 6, w: 28, d: 9, r: 1 };
  box(KB, 74, 75.6, { tone: "hi", name: "kb.board", steps: 2, bevel: 0.3, extra: Ln(segs([0, 1, 2].map((r) => [[-196, 8 + r * 2.6, 75.6], [-172, 8 + r * 2.6, 75.6]])), { tone: "lo", free: true }) });
  box({ x: -163, y: 8, w: 5, d: 8, r: 2 }, 74, 76.4, { tone: "hi", name: "kb.mouse", steps: 4, bevel: 0.5 });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const body = [...back, ...R.items.map((item) => `<g class="it" data-name="${item.name}" data-section="${item.section}">${item.svg}</g>`)];
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "A bridge-type coordinate measuring machine in an inspection room. A polished granite table with a grid of threaded inserts stands on a welded steel frame with anti-vibration mounts. A moving bridge rides air bearings along a guideway: two legs, a beam with a scale strip, a carriage with a drag chain and a square Z ram. At the foot of the ram a motorised two-axis head carries a touch-trigger probe with a stylus and a ruby ball, the only highlighted part. A forged flange sits on a modular fixture plate with strap clamps and locating pins. Beside it stand a stylus change rack, a joystick box, a controller cabinet with a signal tower, an air filter-regulator with a hose to the bridge, and an operator desk with a monitor and keyboard.",
  body,
};

const argStates = process.argv.find((a) => a.startsWith("--states="));
const states = argStates
  ? argStates.slice(9) === "all"
    ? Object.fromEntries(["base", "table", "bridge", "sensor", "load", "utilities", "controls"].map((s) => [s, "constraint"]))
    : Object.fromEntries(argStates.slice(9).split(",").map((s) => [s, "constraint"]))
  : {};

writeFigure({
  name: "cmm",
  title: "Coordinate measuring machine",
  svgOpts,
  states,
  plate: {
    fig: "Fig 10",
    title: "Coordinate measuring machine",
    hint: "Bridge CMM, probe on a forged flange",
    readout: "bore Ø 42.012 mm · tol ±0.015 · pass",
    keys: [
      { mark: "lit", label: "Touch-trigger probe on its motorised head: what the twin reads" },
      { mark: "raised", label: "Granite table, bridge, fixture and controls around the part" },
    ],
    caption:
      "A bridge CMM checks a forged and machined flange on a modular fixture. The twin reads the probe's measured features and flags drift before a part is scrapped or a lot is held. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
