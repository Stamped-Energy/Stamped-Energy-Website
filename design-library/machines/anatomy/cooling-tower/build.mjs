// cooling-tower: induced-draft counterflow cell with the front wall cut away, fan stack, drive deck and basin.
// One lit part: the fan-drive vibration sensor on the gearbox housing.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 560;
const AZ = 58;
const EL = 33;

// ---- key dimensions -------------------------------------------------------------------------
const CX = 76; // casing half length (x)
const CY = 52; // casing half width (y)
const ZW = 17; // casing foot (water surface)
const ZR = 170; // roof underside
const ZT = 174; // roof top
const ZS = 208; // stack rim
const SR_IN = 38;
const SR_OUT = 40.6;
const AXZ = 226; // gearbox input / motor axis height

const PLINTH = { x: -96, y: -70, w: 192, d: 140, r: 4 };
const BASIN = { x: -92, y: -66, w: 184, d: 132, r: 3 };
const WATER = { x: -86, y: -60, w: 172, d: 120, r: 2 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH, -6, 0),
    [0, 0, 266],
    [70, 0, 252],
    [136, -36, 12],
    [136, -8, 10],
    [-60, 88, 10],
    [90, 40, 200],
    [-80, 56, 200],
    [80, -56, 200],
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
const seg = (a, b) => k.segment(a, b, P);
const path = (pts) => "M" + pts.map((p) => at(p).map((n) => n.toFixed(1)).join(" ")).join("L");

const R = A.recorder(P);
const rec = R.solid;
const FX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // axis +x, u=y, v=z
const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]); // axis +y, u=x, v=z
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]); // axis +z, u=x, v=y

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part") });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
function cyl(cx, cy, r, z0, h, { tone = "mid", name = "cyl", owner, steps = 24, bevel = 0, extra = "", crease, lit = false, bias = 0 } = {}) {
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
function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0, bevel = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, bevel ? { bevel } : {}), { tone, lit }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
}
function ball(c, r, { tone = "mid", name = "ball", owner } = {}) {
  const id = R.nameFor(name);
  put(c, S(G.sphereOf(c, r, P, { steps: G.stepsFor(r, 24) }), { tone }), [rec(A.ball(c, r, { name: id, owner }))], { name: id });
}
function prism(F, polygon, s0, s1, { tone = "mid", name = "prism", owner, extra = "", inner = "", bias = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  const cen = polygon.reduce((a, p) => [a[0] + p[0] / polygon.length, a[1] + p[1] / polygon.length], [0, 0]);
  const mid = G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.add3(G.mul3(F.u, cen[0]), G.mul3(F.v, cen[1])));
  put(mid, S(G.prismOf(F, polygon, s0, s1, P), { tone, lit, inner }) + extra, [rec(A.prism(F, polygon, s0, s1, { name: id, owner }))], { bias, name: id });
}
function tubeItems(name, route, r, { tone = "mid", maxLength = 30, spacing, closed = false, gaps = [], owner, ends = [true, true], rims, limp = false, caps = true, bias = 0, touch, breaks = [], rings } = {}) {
  const id = name;
  R.route(id, route, r, { owner: owner ?? id, gaps, closed, ends, rims, limp, touch });
  tubePieces(route, r, P, { maxLength, ...(spacing ? { spacing } : {}), closed, gaps, caps, breaks, ...(rings ? { rings } : {}) }).forEach((part, index) =>
    put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { bias, name: `${id}:${index}` }),
  );
  return id;
}
const byDepth = (list) => [...list].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

function flangeDisc(F, s0, s1, r, { dots = null, bolts = 8, boltR, name = "flange", owner, tone = "mid" } = {}) {
  let extra = "";
  if (dots !== null) extra = Dots(G.dotsOf(F, dots, boltR ?? r * 0.78, bolts, P, { all: true }), { size: 0.45, tone: "hi" });
  disc(F, s0, s1, r, { tone, name, owner, extra });
}

// A flanged pipe route. dots = [startFace, endFace] ("+"/"-" along tangent), blind adds the mating flange off the unit.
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
    const tangent = G.tangentAlong(line, total);
    const end = G.pointAlong(line, total);
    const Fb = G.frameAlong(G.add3(end, G.mul3(tangent, t / 2)), tangent);
    flangeDisc(Fb, -t / 2, t / 2, rf, { dots: t / 2, bolts, name: `${id}.offunit-flange`, owner: `${id}.offunit`, tone: "hi" });
  }
  line.owner = id;
  return line;
}
function arcAtZ(line, zc) {
  const total = G.pathLength(line);
  let best = 0;
  let bd = 1e9;
  for (let s = 0; s <= total; s += 0.1) {
    const d = Math.abs(G.pointAlong(line, s)[2] - zc) + (Math.abs(G.tangentAlong(line, s)[2]) < 0.9 ? 5 : 0);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}

// =============================================================================================
// BASE: plinth, steel basin with rim, water, make-up float valve, overflow
// =============================================================================================
const back = [`<path class="iso-halo" d="${k.haloOf(PLINTH, -6, 6, P)}"/>`];
box(PLINTH, -6, 0, { tone: "lo", name: "stand.plinth", bevel: 1.2, steps: 4, extra: Ln(k.planOutline(k.insetPlan(PLINTH, 5), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 8).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }), bias: -50 });
box(BASIN, 0, 16, { tone: "lo", name: "stand.basin", bevel: 0.8, steps: 4, inner: Ln(k.sideSeam(BASIN, 8, P, 4), { tone: "faint" }) });
box(WATER, 16, 17, { tone: "lo", name: "stand.water", bevel: 0, steps: 3, extra: Ln(seg([-60, 57, 17], [-30, 57, 17]), { tone: "faint", free: true }) + Ln(seg([30, 56, 17], [58, 56, 17]), { tone: "faint", free: true }) + Ln(seg([79, -30, 17], [79, 4, 17]), { tone: "faint", free: true }) });
const RIMS = [
  { x: -92, y: 60, w: 184, d: 6, r: 1 },
  { x: -92, y: -66, w: 184, d: 6, r: 1 },
  { x: 86, y: -60, w: 6, d: 120, r: 1 },
  { x: -92, y: -60, w: 6, d: 120, r: 1 },
];
RIMS.forEach((rim, i) => box(rim, 16, 26, { tone: "lo", name: "stand.rim", bevel: 0.6, steps: 2, extra: i === 0 ? Dots([-80, -40, 0, 40, 80].map((x) => at([x, 63, 26])), { size: 0.45, tone: "mid" }) + Ln(seg([-90, 63, 26], [90, 63, 26]), { tone: "faint", free: true }) : i === 2 ? Dots([-48, -16, 16, 48].map((y) => at([89, y, 26])), { size: 0.45, tone: "mid" }) : "" }));
// overflow pipe and make-up float valve
pipe([[-60, 66, 8], [-60, 88, 8]], 3.8, { name: "over.pipe", rf: 6.4, dots: [null, null], blind: true, bolts: 6, tone: "mid" });
{
  const vx = 62;
  const vy = 63;
  cyl(vx, vy, 3.4, 26, 7.5, { tone: "mid", name: "makeup.body", owner: "makeup", steps: 20, extra: Ln(k.sideArc(vx, vy, 3.4, 30, P, 12), { tone: "faint" }) });
  cyl(vx, vy, 2.2, 33.5, 3, { tone: "hi", name: "makeup.cap", owner: "makeup", steps: 14 });
  const Fs = FX(vx + 3.4, vy, 32.6);
  disc(Fs, 0, 17, 2.2, { tone: "mid", name: "makeup.pipe", owner: "makeup" });
  flangeDisc(FX(vx + 20.4, vy, 32.6), 0, 3.2, 5.6, { name: "makeup.flange", owner: "makeup", tone: "hi", dots: 3.2, bolts: 6, boltR: 4.2 });
  const a = [vx, vy - 1, 31];
  const b = [vx, 56, 20.7];
  const dir = G.unit3(G.sub3(b, a));
  disc(G.frameAlong(a, dir), 0, G.len3(G.sub3(b, a)) - 3.7, 0.9, { tone: "hi", name: "makeup.arm", owner: "makeup" });
  ball([vx, 56, 20.6], 3.6, { tone: "hi", name: "makeup.float", owner: "makeup" });
}

// =============================================================================================
// STRUCTURE: posts, walls with the front cut away, louvres, roof, stack
// =============================================================================================
// corner posts
for (const [px, py] of [[-CX, -CY], [CX - 5, -CY], [-CX, CY - 5], [CX - 5, CY - 5]])
  box({ x: px, y: py, w: 5, d: 5, r: 0.5 }, ZW, ZT - 4, { tone: "mid", name: "shell.post", steps: 2, bevel: 0.4, extra: Dots([at([px + 2.5, py + 2.5, ZT - 6])], { size: 0.4, tone: "hi" }) });
// back wall and left wall (seen from inside)
box({ x: -CX + 5, y: -CY, w: 2 * CX - 10, d: 2.4, r: 0.4 }, ZW, ZR, { tone: "mid", name: "shell.wall-back", steps: 2, bevel: 0.3, extra: Ln(Array.from({ length: 21 }, (_, i) => seg([-CX + 9 + i * 7, -CY + 2.4, 66], [-CX + 9 + i * 7, -CY + 2.4, 166])).join(""), { tone: "faint" }) });
box({ x: -CX, y: -CY + 5, w: 2.4, d: 2 * CY - 10, r: 0.4 }, ZW, ZR, { tone: "mid", name: "shell.wall-left", steps: 2, bevel: 0.3, extra: Ln(Array.from({ length: 13 }, (_, i) => seg([-CX + 2.4, -CY + 9 + i * 7, ZW], [-CX + 2.4, -CY + 9 + i * 7, 166])).join(""), { tone: "faint" }) });
// right wall (closed, louvres below, ribs above)
box({ x: CX - 2.4, y: -CY + 5, w: 2.4, d: 2 * CY - 10, r: 0.4 }, ZW, ZR, {
  tone: "mid",
  name: "shell.wall-right",
  steps: 2,
  bevel: 0.3,
  inner: Ln(k.sideSeam({ x: CX - 2.4, y: -CY + 5, w: 2.4, d: 2 * CY - 10, r: 0.4 }, 164, P, 2), { tone: "faint" }),
  extra: Ln(Array.from({ length: 13 }, (_, i) => seg([CX, -CY + 9 + i * 7, 62], [CX, -CY + 9 + i * 7, 164])).join(""), { tone: "faint" }),
});
// front wall: louvre base and plenum band, with the middle removed
box({ x: -CX + 5, y: CY - 2.4, w: 2 * CX - 10, d: 2.4, r: 0.4 }, ZW, 58, { tone: "mid", name: "shell.wall-front-low", steps: 2, bevel: 0.3 });
box({ x: -CX + 5, y: CY - 3, w: 2 * CX - 10, d: 3.6, r: 0.5 }, 164, ZR, {
  tone: "mid",
  name: "shell.beam-front",
  steps: 2,
  bevel: 0.3,
  inner: Ln(k.sideSeam({ x: -CX + 5, y: CY - 3, w: 2 * CX - 10, d: 3.6, r: 0.5 }, 166, P, 2), { tone: "faint" }),
  extra: Dots([-60, -30, 0, 30, 60].map((x) => at([x, CY + 0.6, 167])), { size: 0.4, tone: "hi" }),
});
// belt rails and lip
box({ x: -CX + 5, y: CY, w: 2 * CX - 10, d: 1.6, r: 0.4 }, 58, 62, { tone: "mid", name: "shell.belt-front", steps: 2, bevel: 0.3, extra: Dots([-60, -30, 0, 30, 60].map((x) => at([x, CY + 1.6, 60])), { size: 0.4, tone: "hi" }) });
box({ x: CX, y: -CY + 5, w: 1.6, d: 2 * CY - 10, r: 0.4 }, 58, 62, { tone: "mid", name: "shell.belt-right", steps: 2, bevel: 0.3, extra: Dots([-30, -10, 10, 30].map((y) => at([CX + 1.6, y, 60])), { size: 0.4, tone: "hi" }) });
// louvres: slanted blade profile extruded along the face
const bladeY = (z0) => [[CY, z0 + 5], [CY, z0 + 3.4], [CY + 5.2, z0], [CY + 6, z0 + 1.4]];
const bladeX = (z0) => [[CX, z0 + 5], [CX, z0 + 3.4], [CX + 5.2, z0], [CX + 6, z0 + 1.4]];
for (const z0 of [27, 33.5, 40, 46.5, 53]) {
  prism(G.frameOf([-CX + 5, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]), bladeY(z0), 0, 2 * CX - 10, { tone: "mid", name: "shell.louvre-y" });
  prism(G.frameOf([0, -CY + 5, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]), bladeX(z0), 0, 2 * CY - 10, { tone: "mid", name: "shell.louvre-x" });
}
// roof deck with a round opening (keyhole outline, slit hidden behind the stack)
{
  const hx = 80;
  const hy = 54;
  const n = 56;
  const a0 = (-90 - 1.5) * DEG;
  const ring = [[-hx, -hy], [-0.15, -hy], [-0.15, -Math.sqrt(SR_IN * SR_IN - 0.15 * 0.15)]];
  for (let i = 0; i <= n; i++) {
    const a = a0 - (i / n) * (360 - 3) * DEG * 1;
    const ra = SR_IN - 0.02;
    ring.push([ra * Math.cos(a), ra * Math.sin(a)]);
  }
  ring.push([0.15, -hy], [hx, -hy], [hx, hy], [-hx, hy]);
  const id = R.nameFor("shell.roof");
  put([0, 0, 172], S(k.extrude(ring, ZR, ZT - ZR, P, { convex: false, bevel: 0.6 }), { tone: "mid" }) + Dots([-70, -35, 35, 70].flatMap((x) => [at([x, 49, ZT]), at([x, -49, ZT])]), { size: 0.5, tone: "hi" }), [rec(A.extruded(ring, ZR, ZT - ZR, { name: id }))], { name: id });
}
// fan stack: 16 wall segments so the far inside and the near outside both depth-sort
{
  const N = 16;
  const Fz = FZ(0, 0, ZT);
  for (let i = 0; i < N; i++) {
    if (i >= 1 && i <= 3) continue; // cut-away: the three segments facing the viewer
    const t0 = (i / N) * Math.PI * 2;
    const t1 = ((i + 1) / N) * Math.PI * 2;
    const poly = [[SR_IN * Math.cos(t0), SR_IN * Math.sin(t0)], [SR_OUT * Math.cos(t0), SR_OUT * Math.sin(t0)], [SR_OUT * Math.cos(t1), SR_OUT * Math.sin(t1)], [SR_IN * Math.cos(t1), SR_IN * Math.sin(t1)]];
    const tm = (t0 + t1) / 2;
    const vis = Math.cos(tm) * k.towardViewer(P)[0] + Math.sin(tm) * k.towardViewer(P)[1] > 0.05;
    const mk = (z) => [SR_OUT * Math.cos(t0), SR_OUT * Math.sin(t0), z];
    const mk1 = (z) => [SR_OUT * Math.cos(t1), SR_OUT * Math.sin(t1), z];
    const extra = vis ? Ln(seg(mk(ZT + 10), mk1(ZT + 10)), { tone: "faint" }) + Ln(seg(mk(ZS - 3), mk1(ZS - 3)), { tone: "faint" }) + Dots([at([(SR_OUT * Math.cos(t0) + SR_OUT * Math.cos(t1)) / 2, (SR_OUT * Math.sin(t0) + SR_OUT * Math.sin(t1)) / 2, ZT + 5])], { size: 0.42, tone: "hi" }) : "";
    prism(Fz, poly, 0, ZS - ZT, { tone: "mid", name: "shell.stack", extra });
  }
}
// drive beams across the stack rim, mounting plate, pedestal columns
for (const y0 of [3, -9]) box({ x: -43, y: y0, w: 117, d: 6, r: 0.6 }, ZS, 214, { tone: "mid", name: "shell.beam", steps: 2, bevel: 0.4, inner: Ln(k.sideSeam({ x: -43, y: y0, w: 117, d: 6, r: 0.6 }, 211, P, 2), { tone: "faint" }), extra: Dots([-36, -20, 52, 68].map((x) => at([x, y0 + 3, 214])), { size: 0.45, tone: "hi" }) });
for (const y0 of [3, -9]) {
  box({ x: 61, y: y0 - 2, w: 11, d: 10, r: 0.8 }, ZT, ZT + 2, { tone: "mid", name: "shell.column-base", steps: 2, bevel: 0.3, extra: Dots(k.corners({ x: 61, y: y0 - 2, w: 11, d: 10 }, 1.8).map(([x, y]) => at([x, y, ZT + 2])), { size: 0.4, tone: "hi" }) });
  box({ x: 63, y: y0, w: 7, d: 6, r: 0.6 }, ZT + 2, ZS, { tone: "mid", name: "shell.column", steps: 2, bevel: 0.3 });
}

// =============================================================================================
// PROCESS: fill pack, support beams, distribution header and spray, drift eliminators
// =============================================================================================
for (const bx of [-50, 0, 50]) box({ x: bx - 4, y: -CY + 2.4, w: 8, d: CY - 3 + CY - 2.4, r: 0.5 }, 58, 64, { tone: "mid", name: "fill.beam", steps: 2, bevel: 0.3 });
const FILL = { x: -64, y: -44, w: 128, d: 88, r: 1 };
[0, 1].forEach((tier) => {
  const z0 = 64 + tier * 12;
  const dir = tier % 2 ? -1 : 1;
  const lines = [];
  for (let x0 = FILL.x - 12; x0 < FILL.x + FILL.w; x0 += 6) {
    let xa = x0;
    let xb = x0 + dir * 12;
    let za = z0;
    let zb = z0 + 12;
    const lo = FILL.x;
    const hi = FILL.x + FILL.w;
    // clip the segment to the face
    const clip = (px, pz, qx, qz) => {
      let t0 = 0;
      let t1 = 1;
      const dx = qx - px;
      for (const [p, q] of [[-dx, px - lo], [dx, hi - px]]) {
        if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
        const r = q / p;
        if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
      }
      if (t0 >= t1) return null;
      return [px + dx * t0, pz + (qz - pz) * t0, px + dx * t1, pz + (qz - pz) * t1];
    };
    const c = clip(xa, za, xb, zb);
    if (c && Math.abs(c[0] - xa) < 0.01 && Math.abs(c[2] - xb) < 0.01) lines.push(seg([c[0], FILL.y + FILL.d, c[1]], [c[2], FILL.y + FILL.d, c[3]]));
  }
  box(FILL, z0, z0 + 12, { tone: "hi", name: "fill.tier", steps: 2, bevel: 0.4, extra: Ln(lines.join(""), { tone: "faint" }), inner: Ln(k.sideSeam(FILL, z0 + 6, P, 2), { tone: "faint", free: true }) });
});
// eliminator support rails and the eliminator pack
for (const y0 of [-42, -5]) box({ x: -CX + 2.4, y: y0, w: 2 * CX - 4.8, d: 5, r: 0.4 }, 108, 112, { tone: "mid", name: "elim.rail", steps: 2, bevel: 0.3 });
{
  const E = { x: -64, y: -44, w: 128, d: 44, r: 1 };
  const zig = [];
  for (let i = 0; i < 32; i++) {
    const xa = E.x + i * 4;
    zig.push([xa, E.y + E.d, i % 2 ? 112.5 : 123.5]);
  }
  zig.push([E.x + 128, E.y + E.d, 32 % 2 ? 112.5 : 123.5]);
  box(E, 112, 124, { tone: "hi", name: "elim.pack", steps: 2, bevel: 0.4, extra: Ln(path(zig), { tone: "faint" }) });
}
// distribution header, arms and nozzles
{
  const ZH = 101;
  const ZA2 = ZH - 4.4 - 2.3;
  const wallIn = CX - 2.4;
  const Fh = FX(-60, 0, ZH);
  disc(Fh, 0, wallIn - 3.2 + 60, 4.4, { tone: "hi", name: "dist.header", owner: "dist", extra: Ln(G.arcOf(Fh, 40, 4.4, P), { tone: "faint" }) + Ln(G.arcOf(Fh, 90, 4.4, P), { tone: "faint" }) });
  flangeDisc(FX(wallIn - 3.2, 0, ZH), 0, 3.2, 7.2, { name: "dist.flange", owner: "dist", tone: "hi", dots: -0.01, bolts: 8, boltR: 5.8 });
  disc(FX(-61.6, 0, ZH), 0, 1.6, 5.4, { tone: "hi", name: "dist.endcap", owner: "dist" });
  for (const ax of [-44, -22, 0, 22, 44]) {
    disc(FY(ax, -42, ZA2), 0, 84, 2.3, { tone: "hi", name: "dist.arm", owner: "dist", extra: Dots(G.dotsOf(FY(ax, -42, ZA2), 84, 0, 1, P, { all: true }), { size: 0.3, tone: "mid" }) });
    for (const ny of [-30, -10, 10, 30]) {
      cyl(ax, ny, 1.5, ZA2 - 5, 3.2, { tone: "hi", name: "dist.nozzle", owner: "dist", steps: 10 });
    }
  }
}

// =============================================================================================
// DRIVE: fan, shaft, gearbox, motor
// =============================================================================================
{
  const ZB = 192; // blade plane
  // hub and shaft
  const Fh = FZ(0, 0, ZB - 3);
  turned(Fh, [[0, 4.5], [1.5, 7.2], [10.5, 7.2], [12, 4.5]], { tone: "hi", name: "fan.hub", owner: "fan", extra: Ln(G.arcOf(Fh, 5, 7.2, P), { tone: "faint" }) });
  disc(FZ(0, 0, ZB + 9), 0, 214 - (ZB + 9), 2.6, { tone: "mid", name: "fan.shaft", owner: "fan", extra: Ln(G.arcOf(FZ(0, 0, ZB + 9), 3, 2.6, P), { tone: "faint" }) });
  for (let i = 0; i < 6; i++) {
    const phi = (i / 6) * Math.PI * 2 + 0.35;
    const F = G.frameOf([0, 0, ZB], [0, 0, 1], [Math.cos(phi), Math.sin(phi), 0], [-Math.sin(phi), Math.cos(phi), 0]);
    prism(F, [[7.2, -2.2], [20, -6.4], [36.2, -4.8], [36.2, 3.4], [20, 5.6], [7.2, 2.2]], 0, 2.2, { tone: "hi", name: "fan.blade", owner: "fan" });
  }
}
// gearbox on its mounting plate
{
  const GB = { x: -13, y: -12, w: 26, d: 24, r: 1.2 };
  box({ x: -16, y: -14, w: 32, d: 28, r: 1.5 }, 214, 216, { tone: "mid", name: "gear.plate", owner: "fan", steps: 3, bevel: 0.3, extra: Dots(k.corners({ x: -16, y: -14, w: 32, d: 28 }, 2).map(([x, y]) => at([x, y, 216])), { size: 0.45, tone: "hi" }) });
  box(GB, 216, 236, { tone: "hi", name: "gear.housing", owner: "fan", steps: 3, bevel: 0.7, inner: Ln(k.sideSeam(GB, 229, P, 3), { tone: "faint" }) + Ln(k.sideSeam(GB, 220, P, 3), { tone: "faint" }) });
  const cover = { x: 2, y: -8, w: 10, d: 16, r: 1 };
  box(cover, 236, 238, { tone: "hi", name: "gear.cover", owner: "fan", steps: 3, bevel: 0.4, extra: Dots(k.corners(cover, 2.2).map(([x, y]) => at([x, y, 238])), { size: 0.45, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(cover, 2.2), 238, P, 2), { tone: "faint" }) });
  cyl(7, -3, 1.8, 238, 4.5, { tone: "mid", name: "gear.breather-stem", owner: "fan", steps: 12 });
  cyl(7, -3, 3.1, 242.5, 3, { tone: "hi", name: "gear.breather-cap", owner: "fan", steps: 16, extra: Ln(k.knurl(7, -3, 3.1, 242.5, 245.5, 12, P), { tone: "lo" }) });
  // oil sight glass and drain on the near face
  const Fg = FY(9.5, 12, 224.5);
  disc(Fg, 0, 1.2, 3.3, { tone: "mid", name: "gear.sight-ring", owner: "fan", extra: Dots(G.dotsOf(Fg, 1.2, 2.6, 4, P, { all: true, phase: 0.8 }), { size: 0.3, tone: "hi" }) });
  disc(Fg, 1.2, 1.9, 2.3, { tone: "lo", name: "gear.sight-glass", owner: "fan", extra: Ln(seg([9.5 - 1.3, 12 + 1.9, 224.5 - 0.5], [9.5 + 1.3, 12 + 1.9, 224.5 - 0.5]), { tone: "mid", free: true }) });
  disc(FY(9.5, 12, 218), 0, 2.4, 1.4, { tone: "hi", name: "gear.drain", owner: "fan" });
  // input bearing boss on the motor side, output seal skirt under the plate
  const Fi = FX(13, 0, AXZ);
  disc(Fi, 0, 3.4, 7.8, { tone: "mid", name: "gear.input-boss", owner: "fan", extra: Dots(G.dotsOf(Fi, 3.4, 6.4, 8, P, { all: true, phase: 0.2 }), { size: 0.4, tone: "hi" }) });
  // nameplate on the near face
  box({ x: 5.6, y: 12, w: 7, d: 0.8, r: 0.3 }, 229, 232, { tone: "hi", name: "gear.nameplate", owner: "fan", steps: 2, bevel: 0.2, extra: Ln(seg([6.4, 12.8, 230.9], [11.6, 12.8, 230.9]), { tone: "lo", free: true }) + Ln(seg([6.4, 12.8, 229.9], [10, 12.8, 229.9]), { tone: "lo", free: true }) });
}
// motor, coupling guard
{
  const F0 = FX(0, 0, AXZ);
  const MR = 10.5;
  // coupling guard (slotted) between gearbox and motor
  disc(FX(16.4, 0, AXZ), 0, 1.4, 8.9, { tone: "mid", name: "motor.guard-lip-a", owner: "motor" });
  const slots = [];
  for (const [a, b] of [[18.5, 21.5], [23, 26]]) {
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + 0.1;
      if (G.facingOf(F0, ang, P) < 0.25) continue;
      const h = 9 * DEG;
      const pts = [];
      for (let t = 0; t <= 3; t++) pts.push(at(G.pointOf(F0, a, 8.4, ang - h + (t / 3) * 2 * h)));
      for (let t = 3; t >= 0; t--) pts.push(at(G.pointOf(F0, b, 8.4, ang - h + (t / 3) * 2 * h)));
      slots.push(k.pathOf(pts, true));
    }
  }
  turned(F0, [[17.8, 8.4], [28.2, 8.4]], { tone: "mid", name: "motor.guard", owner: "motor", extra: Ln(slots.join(""), { tone: "lo" }) });
  disc(FX(28.2, 0, AXZ), 0, 1.4, 8.9, { tone: "mid", name: "motor.guard-lip-b", owner: "motor" });
  // drive-end shield, frame with fins, fan cowl
  turned(F0, [[29.6, 10.9], [33.4, 10.9]], { tone: "mid", name: "motor.shield", owner: "motor", extra: Dots(G.dotsOf(F0, 33.4, 9.4, 8, P, { all: true, phase: 0.2 }), { size: 0.4, tone: "hi" }) });
  turned(F0, [[33.4, MR], [61, MR]], { tone: "hi", name: "motor.frame", owner: "motor", extra: Faded(G.ribsOf(F0, 33.4, 61, MR, 30, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  const dome = [];
  const R2 = MR + 0.5;
  for (let i = 0; i <= 10; i++) {
    const th = (i / 10) * (Math.PI / 2);
    dome.push([61 + 6 * Math.sin(th), R2 - (R2 - 7) * (1 - Math.cos(th)), i && i < 10 ? 1 : 0]);
  }
  turned(F0, [...dome], { tone: "mid", name: "motor.cowl", owner: "motor", smooth: true, extra: Ln(G.arcOf(F0, 64, R2 - 1.5, P), { tone: "faint" }) });
  // feet
  for (const x0 of [36, 51]) box({ x: x0, y: -12.5, w: 9, d: 25, r: 1 }, 214, 217, { tone: "mid", name: "motor.foot", owner: "motor", steps: 2, bevel: 0.3, extra: Dots([at([x0 + 4.5, -10.5, 217]), at([x0 + 4.5, 10.5, 217])], { size: 0.4, tone: "hi" }) });
  // terminal box with a conduit gland
  const TB = { x: 42, y: -4.5, w: 12, d: 9, r: 1.2 };
  box(TB, 236.5, 244, { tone: "mid", name: "motor.tbox", owner: "motor", steps: 3, bevel: 0.5, inner: Ln(k.sideSeam(TB, 240, P, 3), { tone: "faint" }) });
  const lid = k.insetPlan(TB, 1);
  box(lid, 244, 246, { tone: "mid", name: "motor.tbox-lid", owner: "motor", steps: 2, bevel: 0.3, extra: Dots(k.corners(lid, 2.2).map(([x, y]) => at([x, y, 246])), { size: 0.4, tone: "hi" }) });
  disc(FY(48, 4.5, 240), 0, 3, 2.6, { tone: "hi", name: "motor.tbox-gland", owner: "motor", extra: Ln(G.circleOf(FY(48, 4.5, 240), 3, 1.3, P, 12), { tone: "faint" }) });
}

// =============================================================================================
// ACCESS: handrail around the fan deck, caged-style access ladder
// =============================================================================================
{
  // posts stand inboard of the rails, so every rail runs as one continuous piece beside them
  const PX = 76.9;
  const PY = 50.9;
  const RXc = 79;
  const RYc = 53;
  const post = (x, y) => box({ x: x - 1.2, y: y - 1.2, w: 2.4, d: 2.4, r: 0.3 }, ZT, 198, { tone: "mid", name: "hr.post", owner: "hr", steps: 2, bevel: 0.3 });
  const railX = (x0, x1, y, z) => disc(FX(x0, y, z), 0, x1 - x0, 0.9, { tone: "mid", name: "hr.rail", owner: "hr" });
  const railY = (y0, y1, x, z) => disc(FY(x, y0, z), 0, y1 - y0, 0.9, { tone: "mid", name: "hr.rail", owner: "hr" });
  for (const sy of [1, -1]) {
    for (const x of [-PX, -PX / 2, 0, PX / 2, PX]) post(x, sy * PY);
    for (const z of [187, 196.6]) railX(-RXc + 0.9, RXc - 0.9, sy * RYc, z);
  }
  post(-PX, 0);
  for (const z of [187, 196.6]) railY(-PY - 1.2, PY + 1.2, -RXc, z);
  for (const y of [0, 14, 44]) post(PX, y);
  for (const z of [187, 196.6]) {
    railY(-PY - 1.2, 14, RXc, z);
    railY(44, PY + 1.2, RXc, z);
  }
  // ladder
  const LX = 89;
  const rails = [24, 38];
  for (const ry of rails) {
    box({ x: LX - 3.5, y: ry - 3, w: 7, d: 6, r: 0.5 }, 26, 28, { tone: "mid", name: "stand.ladder-foot", steps: 2, bevel: 0.3, extra: Dots([at([LX, ry, 28])], { size: 0.4, tone: "hi" }) });
    box({ x: LX - 1.5, y: ry - 1.5, w: 3, d: 3, r: 0.3 }, 28, 198, { tone: "mid", name: "ladder.rail", owner: "ladder", steps: 2, bevel: 0.25 });
  }
  for (let i = 0; i < 17; i++) {
    const z = 36 + i * 9.5;
    disc(FY(LX, rails[0] + 1.5, z), 0, rails[1] - rails[0] - 3, 0.85, { tone: "hi", name: "ladder.rung", owner: "ladder" });
  }
  for (const zb of [70, 110, 150]) for (const ry of rails) box({ x: CX, y: ry - 1.5, w: LX - 1.5 - CX, d: 3, r: 0.3 }, zb, zb + 3, { tone: "mid", name: "ladder.bracket", owner: "ladder", steps: 2, bevel: 0.2, extra: Dots([at([CX + 2.5, ry, zb + 3])], { size: 0.35, tone: "hi" }) });
}

// =============================================================================================
// UTILITIES: hot-water riser, cold-water outlet, supports
// =============================================================================================
{
  const RR = 5;
  const pts = [[CX, -36, 101], [100, -36, 101], [100, -36, 12], [136, -36, 12]];
  const probe = G.fillet(pts, Math.max(RR * 2.7, 3), 14, { P, tube: RR });
  const clamps = [72, 88];
  const gaps = clamps.map((zc) => {
    const at0 = arcAtZ(probe, zc);
    return [at0 - 1.5, at0 + 1.5];
  });
  pipe(pts, RR, { name: "riser.pipe", rf: 8.6, flanges: [true, true], dots: [null, "-"], blind: true, gaps, bolts: 8, touch: ["riser.clamp*", "stand.sup*"] });
  clamps.forEach((zc, i) => {
    const Fc = FZ(100, -36, zc - 1.5);
    disc(Fc, 0, 3, 7.4, { tone: "hi", name: "riser.clamp", owner: "riser.pipe", extra: Ln(G.circleOf(Fc, 3, 5.6, P, 20), { tone: "faint" }) + Dots(G.dotsOf(Fc, 3, 6.5, 4, P, { all: true, phase: 0.8 }), { size: 0.4, tone: "mid" }) });
    box({ x: CX, y: -36 - 1.5, w: 100 - 7.4 - CX, d: 3, r: 0.3 }, zc - 1.5, zc + 1.5, { tone: "mid", name: "riser.arm", owner: "riser.pipe", steps: 2, bevel: 0.2, extra: Dots([at([CX + 3, -36, zc + 1.5])], { size: 0.35, tone: "hi" }) });
  });
}
pipe([[92, -8, 8.5], [136, -8, 8.5]], 5.6, { name: "outlet.pipe", rf: 7.4, flanges: [true, true], dots: [null, null], blind: true, bolts: 8, touch: ["stand.sup*"] });
function support(x, y, zc, rPipe, name) {
  const zb = zc - rPipe;
  box({ x: x - 9, y: y - 11, w: 18, d: 22, r: 2 }, 0, 2, { tone: "mid", name: `stand.${name}-base`, steps: 3, bevel: 0.4, extra: Dots(k.corners({ x: x - 9, y: y - 11, w: 18, d: 22 }, 3).map(([cx, cy]) => at([cx, cy, 2])), { size: 0.45, tone: "hi" }) });
  if (zb - 6 > 4.5) cyl(x, y, 3.6, 2, zb - 6 - 2, { tone: "mid", name: `stand.${name}-column`, steps: 16 });
  box({ x: x - 5, y: y - rPipe * 0.7, w: 10, d: rPipe * 1.4, r: 1.2 }, Math.max(2, zb - 6), zb, { tone: "mid", name: `stand.${name}-cradle`, steps: 3, bevel: 0.4 });
}
support(116, -8, 8.5, 5.6, "sup-out");
support(118, -36, 12, 5, "sup-in");

// =============================================================================================
// CONTROLS and SENSOR: junction box on the handrail, accelerometer on the gearbox
// =============================================================================================
{
  const JB = { x: -9, y: 53.9, w: 12, d: 6, r: 0.8 };
  box(JB, 180, 194, { tone: "mid", name: "jb.box", owner: "jb", steps: 2, bevel: 0.5, extra: Dots(k.corners(JB, 1.6).map(([x, y]) => at([x, y, 194])), { size: 0.4, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(JB, 1.2), 194, P, 2), { tone: "faint" }) });
  // door seam on the near face
  box({ x: -7.8, y: 59.9, w: 9.6, d: 0.6, r: 0.2 }, 182, 192, { tone: "hi", name: "jb.door", owner: "jb", steps: 2, bevel: 0.2, extra: Dots([at([-6.8, 60.5, 190.8]), at([0.8, 60.5, 183.2])], { size: 0.35, tone: "mid" }) });
  cyl(-5, 57, 1.7, 194, 2.2, { tone: "hi", name: "jb.gland", owner: "jb", steps: 10 });
}
{
  // compact accelerometer: hex base on a machined pad, fat straight cylinder, small gland, cable to the junction box
  const xs = -5;
  box({ x: -11, y: -6, w: 12, d: 12, r: 1 }, 236, 237.5, { tone: "mid", name: "sensor.pad", owner: "sensor", steps: 3, bevel: 0.3, extra: Ln(k.planOutline(k.insetPlan({ x: -11, y: -6, w: 12, d: 12, r: 1 }, 1.2), 237.5, P, 2), { tone: "faint" }) });
  const Fz = FZ(xs, 0, 237.5);
  const hex = Array.from({ length: 6 }, (_, i) => [7.4 * Math.cos((i / 6) * Math.PI * 2), 7.4 * Math.sin((i / 6) * Math.PI * 2)]);
  prism(Fz, hex, 0, 3, { tone: "hi", name: "sensor.hex", owner: "sensor" });
  cyl(xs, 0, 6.4, 240.5, 13, { tone: "hi", lit: true, name: "sensor.body", owner: "sensor", steps: 28, bias: 0.3, extra: Ln(k.sideArc(xs, 0, 6.4, 244, P, 16), { tone: "faint" }) + Ln(k.ring(xs, 0, 4.2, 253.5, P, 20), { tone: "faint" }) });
  cyl(xs, 0, 2.6, 253.5, 3, { tone: "hi", lit: true, name: "sensor.gland", owner: "sensor", steps: 14, bias: 0.3 });
  cyl(xs, 0, 1.9, 256.5, 1.5, { tone: "mid", name: "sensor.gland-cap", owner: "sensor", steps: 12, bias: 0.3 });
  const route = G.fillet([[xs, 0, 258], [xs, 0, 263], [xs, 57, 263], [xs, 57, 196.2]], 6, 14, { P, tube: 1.2 });
  tubeItems("sensor.cable", route, 1.2, { tone: "mid", maxLength: 12, spacing: 1, owner: "sensor.cable", limp: true, rims: [1.9, 1.7], rings: { pitch: 2.2, twist: 1.2, cross: false, tone: "lo" }, touch: ["jb.gland*", "sensor.gland*"] });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const SECTION_RULES = [
  [/^sensor\.cable/, "sensor"],
  [/^sensor\./, "sensor"],
  [/^jb\.|^motor\.tbox/, "controls"],
  [/^hr\.|^ladder\.|^stand\.ladder/, "access"],
  [/^fill\.|^elim\.|^dist\./, "process"],
  [/^fan\.|^gear\.|^motor\./, "drive"],
  [/^riser\.|^outlet\.|^over\.|^makeup\.|^stand\.sup/, "utilities"],
  [/^shell\./, "structure"],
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
    "An induced-draft counterflow cooling tower cell on a water basin. The front wall is cut away to show the fill pack, the hot-water distribution header with spray nozzles and the drift eliminators; louvres close the lower casing. A fan stack on the roof holds the fan, driven through a slotted coupling by a motor and right-angle gearbox on beams across the stack. A hot-water riser and a cold-water outlet run off to a pump skid, an access ladder and handrail serve the fan deck, and one accelerometer on the gearbox housing, cabled to a junction box on the handrail, is the only highlighted part.",
  body,
};

writeFigure({
  name: "cooling-tower",
  title: "Cooling tower",
  svgOpts,
  states,
  plate: {
    fig: "Fig 17",
    title: "Cooling tower",
    hint: "Induced-draft cell, front wall cut away",
    readout: "Fan gearbox · 3.2 mm/s RMS · 148 rpm",
    keys: [
      { mark: "lit", label: "Vibration sensor on the fan gearbox: what the twin reads" },
      { mark: "raised", label: "Basin, casing, fill, spray, fan drive and piping" },
    ],
    caption:
      "A counterflow cooling tower cell with the front wall cut away. Hot water falls through the fill against the air the fan draws up. The twin watches the accelerometer on the fan gearbox and flags imbalance, bearing wear and gear mesh faults early. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
