// quench-tank: agitated oil quench tank with a load elevator, side-entry agitators, external
// oil-to-water cooling loop, extraction hood, fire lid and access walkway.
// One lit part: the quenchant temperature probe (RTD head) on the tank wall.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { section, writeFigure } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 540;
const AZ = 52;
const EL = 36;

// ---- layout constants -----------------------------------------------------------------------
const PLINTH = { x: -164, y: -104, w: 436, d: 248, r: 5 };
const TX0 = -100; // tank outer x min
const TX1 = 80; // tank outer x max
const TY0 = -60;
const TY1 = 60;
const TZ_FLOOR = 10;
const TZ_WALL0 = 14;
const TZ_RIM = 100; // top of wall, rim lip sits on it
const TZ_TOP = 104; // top of rim lip
const OIL = 88; // quenchant surface
const WT = 4; // wall thickness

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH, -6, 0),
    [-40, -90, 185],
    [-140, 0, 190],
    [200, 40, 130],
    [-165, 0, 100],
    [60, 150, 60],
  ],
  W,
  H,
  { pad: 60, azimuth: AZ, elevation: EL },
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
let SEC = "structure";
const FX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FY = (x, y, z, d = 1) => G.frameOf([x, y, z], [0, d, 0], [1, 0, 0], [0, 0, 1]);
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part"), section: SEC });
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
function ringBand(F, s0, s1, rIn, rOut, { tone = "mid", name = "ring", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.ringBand(s0, s1, rIn, rOut, F, P), { tone }) + extra, [rec(A.ring(F, s0, s1, rIn, rOut, { name: id, owner }))], { bias, name: id });
}
function prism(F, polygon, s0, s1, { tone = "mid", name = "prism", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const cu = polygon.reduce((a, p) => [a[0] + p[0] / polygon.length, a[1] + p[1] / polygon.length], [0, 0]);
  const centre = G.add3(G.add3(F.o, G.mul3(F.u, cu[0])), G.add3(G.mul3(F.v, cu[1]), G.mul3(F.a, (s0 + s1) / 2)));
  put(centre, S(G.prismOf(F, polygon, s0, s1, P), { tone }) + extra, [rec(A.prism(F, polygon, s0, s1, { name: id, owner }))], { bias, name: id });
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
const corners4 = (plan, inset) => k.corners(plan, inset);

// =============================================================================================
// BASE: plinth and tank skid beams
// =============================================================================================
SEC = "base";
const back = [`<g data-section="base"><path class="iso-halo" d="${k.haloOf(PLINTH, -6, 6, P)}"/></g>`];
box(PLINTH, -6, 0, {
  tone: "lo",
  name: "stand.plinth",
  bevel: 1.2,
  steps: 4,
  extra: Ln(k.planOutline(k.insetPlan(PLINTH, 6), 0, P), { tone: "faint" }) + Dots(corners4(PLINTH, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }),
  bias: -50,
});
// tank skid beams
for (const y of [-47, 35]) {
  box({ x: TX0 - 4, y, w: TX1 - TX0 + 8, d: 12, r: 1 }, 0, TZ_FLOOR, {
    tone: "mid",
    name: "stand.skid-beam",
    steps: 2,
    bevel: 0.4,
    extra: Dots(k.corners({ x: TX0 - 4, y, w: TX1 - TX0 + 8, d: 12 }, 3).map(([x, yy]) => at([x, yy, TZ_FLOOR])), { size: 0.4, tone: "hi" }),
  });
}

// =============================================================================================
// STRUCTURE: tank shell
// =============================================================================================
SEC = "structure";
const FLOORP = { x: TX0, y: TY0, w: TX1 - TX0, d: TY1 - TY0, r: 1 };
box(FLOORP, TZ_FLOOR, TZ_WALL0, { tone: "mid", name: "tank.floor", owner: "tank", steps: 2, bevel: 0.4 });
const WALL_FAR = { x: TX0, y: TY0, w: TX1 - TX0, d: WT, r: 0.5 };
const WALL_LEFT = { x: TX0, y: TY0 + WT, w: WT, d: TY1 - TY0 - 2 * WT, r: 0.5 };
const WALL_NEAR = { x: TX0, y: TY1 - WT, w: TX1 - TX0, d: WT, r: 0.5 };
const WALL_RIGHT = { x: TX1 - WT, y: TY0 + WT, w: WT, d: TY1 - TY0 - 2 * WT, r: 0.5 };
const IN = { x: TX0 + WT, y: TY0 + WT, w: TX1 - TX0 - 2 * WT, d: TY1 - TY0 - 2 * WT, r: 0.5 };

// far walls first (painter order is settled later; this is only the item order)
box(WALL_FAR, TZ_WALL0, TZ_RIM, { tone: "mid", name: "tank.wall-far", owner: "tank", steps: 2, bevel: 0.3, inner: Ln(k.sideSeam(WALL_FAR, 56, P, 2), { tone: "faint" }) });
box(WALL_LEFT, TZ_WALL0, TZ_RIM, { tone: "mid", name: "tank.wall-left", owner: "tank", steps: 2, bevel: 0.3 });
box(WALL_NEAR, TZ_WALL0, TZ_RIM, { tone: "mid", name: "tank.wall-near", owner: "tank", steps: 2, bevel: 0.3, inner: Ln(k.sideSeam(WALL_NEAR, 56, P, 2), { tone: "faint" }) });
box(WALL_RIGHT, TZ_WALL0, TZ_RIM, { tone: "mid", name: "tank.wall-right", owner: "tank", steps: 2, bevel: 0.3, inner: Ln(k.sideSeam(WALL_RIGHT, 56, P, 2), { tone: "faint" }) });

// rim lips
const LIP_FAR = { x: TX0 - 4, y: TY0 - 4, w: TX1 - TX0 + 8, d: 8, r: 0.5 };
const LIP_LEFT = { x: TX0 - 4, y: TY0 + 4, w: 8, d: TY1 - TY0 - 8, r: 0.5 };
const LIP_NEAR = { x: TX0 - 4, y: TY1 - 4, w: TX1 - TX0 + 8, d: 8, r: 0.5 };
const LIP_RIGHT = { x: TX1 - 4, y: TY0 + 4, w: 8, d: TY1 - TY0 - 8, r: 0.5 };
const lipDots = (plan, along) => {
  const pts = [];
  if (along === "x") for (let x = plan.x + 8; x < plan.x + plan.w - 4; x += 16) pts.push(at([x, plan.y + plan.d / 2, TZ_TOP]));
  else for (let y = plan.y + 8; y < plan.y + plan.d - 4; y += 16) pts.push(at([plan.x + plan.w / 2, y, TZ_TOP]));
  return Dots(pts, { size: 0.42, tone: "hi" });
};
box(LIP_FAR, TZ_RIM, TZ_TOP, { tone: "mid", name: "tank.lip-far", owner: "tank", steps: 2, bevel: 0.3, extra: lipDots(LIP_FAR, "x") });
box(LIP_LEFT, TZ_RIM, TZ_TOP, { tone: "mid", name: "tank.lip-left", owner: "tank", steps: 2, bevel: 0.3, extra: lipDots(LIP_LEFT, "y") });
box(LIP_NEAR, TZ_RIM, TZ_TOP, { tone: "mid", name: "tank.lip-near", owner: "tank", steps: 2, bevel: 0.3, extra: lipDots(LIP_NEAR, "x") });
box(LIP_RIGHT, TZ_RIM, TZ_TOP, { tone: "mid", name: "tank.lip-right", owner: "tank", steps: 2, bevel: 0.3, extra: lipDots(LIP_RIGHT, "y") });

// stiffener ribs and bands on the near (y+) wall and the right (x+) wall
{
  const ribsX = [-46, 2];
  for (const xr of ribsX) box({ x: xr - 3, y: TY1, w: 6, d: 4, r: 0.4 }, TZ_WALL0, TZ_RIM, { tone: "mid", name: "tank.rib-near", owner: "tank", steps: 2, bevel: 0.3 });
  // horizontal band between the ribs (z 44..49 is behind the agitator flanges, so band sits above them)
  const edges = [TX0 + 3, ...ribsX.flatMap((xr) => [xr - 3, xr + 3]), 44];
  for (let i = 0; i < edges.length; i += 2) {
    const x0 = edges[i];
    const x1 = edges[i + 1];
    if (x1 - x0 > 1) box({ x: x0, y: TY1, w: x1 - x0, d: 2.4, r: 0.3 }, 66, 71, { tone: "mid", name: "tank.band-near", owner: "tank", steps: 2, bevel: 0.3 });
  }
  const ribsY = [-38, -8, 18];
  for (const yr of ribsY) box({ x: TX1, y: yr - 3, w: 4, d: 6, r: 0.4 }, TZ_WALL0, TZ_RIM, { tone: "mid", name: "tank.rib-right", owner: "tank", steps: 2, bevel: 0.3 });
}
// ---- the quenchant bath (process)
SEC = "process";
{
  const ripples = [];
  for (let j = 0; j < 9; j++) {
    const y0 = -48 + j * 12;
    const pts = [];
    const xa = -86 + (j % 3) * 10;
    const xb = 66 - ((j + 1) % 3) * 10;
    for (let t = 0; t <= 24; t++) {
      const x = xa + ((xb - xa) * t) / 24;
      pts.push([x, y0 + 1.6 * Math.sin((x + j * 17) / 9)]);
    }
    ripples.push(k.onTop(pts, OIL, P));
  }
  box(IN, TZ_WALL0, OIL, { tone: "lo", name: "bath.oil", owner: "bath", steps: 2, bevel: 0.3, extra: Ln(ripples.join(""), { tone: "mid", free: true }) });
}

// =============================================================================================
// ELEVATOR: guide columns, crosshead, hoist cylinder, carriage, arms, platform, basket
// =============================================================================================
const CX = [-72, 12]; // column centres
const CY = -80;
const ZC = 179; // column top
for (const cx of CX) {
  SEC = "base";
  const plate = { x: cx - 14, y: -96, w: 28, d: 32, r: 1.5 };
  box(plate, 0, 5, {
    tone: "mid",
    name: "stand.col-plate",
    steps: 2,
    bevel: 0.4,
    extra: Dots(k.corners(plate, 3.4).map(([x, y]) => at([x, y, 5])), { size: 0.5, tone: "hi" }),
  });
  // gussets either side of the column foot
  for (const sx of [-1, 1]) box({ x: sx > 0 ? cx + 5 : cx - 9, y: CY - 4, w: 4, d: 8, r: 0.3 }, 5, 24, { tone: "mid", name: "stand.col-gusset", steps: 2, bevel: 0.3 });
  SEC = "elevator";
  box({ x: cx - 5, y: CY - 5, w: 10, d: 10, r: 0.6 }, 5, ZC, {
    tone: "mid",
    name: "lift.column",
    owner: "lift",
    steps: 2,
    bevel: 0.5,
    extra: Ln(k.rise([cx - 2.4, CY + 5, 5], 5, ZC, P) + k.rise([cx + 2.4, CY + 5, 5], 5, ZC, P), { tone: "faint" }),
  });
  SEC = "structure";
  for (const zt of [42, 88]) box({ x: cx - 4, y: CY + 5, w: 8, d: -(CY + 5) + TY0, r: 0.4 }, zt, zt + 6, { tone: "mid", name: "tank.tie", owner: "tank", steps: 2, bevel: 0.3 });
}
SEC = "elevator";
// crosshead
const CROSS = { x: -80, y: -89, w: 100, d: 18, r: 1.2 };
box(CROSS, ZC, ZC + 12, {
  tone: "mid",
  name: "lift.crosshead",
  owner: "lift",
  steps: 3,
  bevel: 0.6,
  extra: Dots(k.corners(CROSS, 3.4).map(([x, y]) => at([x, y, ZC + 12])), { size: 0.5, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(CROSS, 3), ZC + 12, P, 3), { tone: "faint" }),
  inner: Ln(k.sideSeam(CROSS, ZC + 6, P, 3), { tone: "faint" }),
});
// hoist cylinder (hangs from the crosshead)
const HX0 = -30;
{
  const F = FZ(HX0, CY, 0);
  const zr = 114;
  cyl(HX0, CY, 10, 169, 10, { tone: "mid", name: "hoist.head-cap", owner: "hoist", steps: 28, extra: Ln(k.sideArc(HX0, CY, 10, 174, P, 14), { tone: "faint" }) + Dots(k.corners({ x: HX0 - 6, y: CY - 6, w: 12, d: 12 }, 1).map(([x, y]) => at([x, y, 179])), { size: 0.35, tone: "hi" }) });
  cyl(HX0, CY, 8, 136, 33, { tone: "hi", name: "hoist.barrel", owner: "hoist", steps: 28, extra: Ln(k.sideArc(HX0, CY, 8, 152, P, 12), { tone: "faint" }) + Ln(k.sideArc(HX0, CY, 8, 160, P, 12), { tone: "faint" }) });
  cyl(HX0, CY, 10, 128, 8, { tone: "mid", name: "hoist.gland-cap", owner: "hoist", steps: 28, extra: Ln(k.sideArc(HX0, CY, 10, 132, P, 14), { tone: "faint" }) });
  cyl(HX0, CY, 4, zr, 14, { tone: "hi", name: "hoist.rod", owner: "hoist", steps: 16 });
  void F;
  // port stubs and hoses to the valve block on the right column
  const BLK = { x: CX[1] - 5 - 9, y: CY - 5, w: 9, d: 10, r: 0.8 };
  box(BLK, 150, 170, { tone: "mid", name: "hoist.valve-block", owner: "hoist", steps: 2, bevel: 0.4, extra: Dots(k.corners(BLK, 2).map(([x, y]) => at([x, y, 170])), { size: 0.4, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(BLK, 2.4), 170, P, 2), { tone: "faint" }) });
  for (const zp of [174, 132]) {
    const Fp = FX(HX0 + 9.5, CY, zp);
    disc(Fp, 0, 5.5, 2.5, { tone: "hi", name: "hoist.port", owner: "hoist" });
  }
  const hoseTop = G.fillet([[HX0 + 15, CY, 174], [CX[1] - 9.5, CY, 174], [CX[1] - 9.5, CY, 170.0]], 4, 10, { P, tube: 1.6 });
  tubeItems("hoist.hose-a", hoseTop, 1.6, { tone: "hi", maxLength: 12, spacing: 1, owner: "hoist.hose-a", limp: true });
  const hoseLow = G.fillet([[HX0 + 15, CY, 132], [CX[1] - 20, CY, 132], [CX[1] - 20, CY, 154], [CX[1] - 14, CY, 154]], 5, 10, { P, tube: 1.6 });
  tubeItems("hoist.hose-b", hoseLow, 1.6, { tone: "hi", maxLength: 12, spacing: 1, owner: "hoist.hose-b", limp: true });
}
// carriage: guide shoes and beam
const SHOE_Z = [96, 118];
for (const cx of CX) {
  box({ x: cx - 9, y: -75, w: 18, d: 5, r: 0.4 }, SHOE_Z[0], SHOE_Z[1], { tone: "hi", name: "lift.shoe-front", owner: "lift", steps: 2, bevel: 0.4, extra: Dots([at([cx - 6, -70, 114]), at([cx + 6, -70, 114]), at([cx - 6, -70, 100]), at([cx + 6, -70, 100])], { size: 0.45, tone: "mid" }) });
  for (const sx of [-1, 1]) box({ x: sx > 0 ? cx + 5 : cx - 9, y: -85, w: 4, d: 10, r: 0.3 }, SHOE_Z[0], SHOE_Z[1], { tone: "hi", name: "lift.shoe-side", owner: "lift", steps: 2, bevel: 0.3 });
}
const BEAM = { x: -63, y: -88, w: 66, d: 18, r: 1 };
box(BEAM, 100, 114, { tone: "mid", name: "lift.carriage", owner: "lift", steps: 2, bevel: 0.5, inner: Ln(k.sideSeam(BEAM, 107, P, 2), { tone: "faint" }), extra: Dots(k.corners(BEAM, 3).map(([x, y]) => at([x, y, 114])), { size: 0.5, tone: "hi" }) });
// cantilever arms and platform
for (const ax of [-54, -16]) box({ x: ax, y: -70, w: 10, d: 96, r: 0.6 }, 110, 120, { tone: "mid", name: "lift.arm", owner: "lift", steps: 2, bevel: 0.4, extra: Ln(k.lineOnTop([ax + 5, -66], [ax + 5, 22], 120, P), { tone: "faint" }) });
const PLAT = { x: -72, y: -52, w: 84, d: 76, r: 1.5 };
box(PLAT, 120, 124, { tone: "mid", name: "basket.platform", owner: "lift", steps: 3, bevel: 0.5, extra: Ln(k.planOutline(k.insetPlan(PLAT, 3), 124, P, 3), { tone: "faint" }) });

// basket frame
const BK = { x: -66, y: -46, w: 72, d: 64, r: 0.6 };
box(BK, 124, 127, { tone: "mid", name: "basket.floor", owner: "lift", steps: 2, bevel: 0.3, extra: Dots(k.dotGrid(BK.x + 6, BK.y + 6, 6, 5, 11, 127, P), { size: 0.35, tone: "lo" }) });
const PW = 3.2;
const postXY = [[BK.x, BK.y], [BK.x + BK.w - PW, BK.y], [BK.x, BK.y + BK.d - PW], [BK.x + BK.w - PW, BK.y + BK.d - PW]];
for (const [px, py] of postXY) box({ x: px, y: py, w: PW, d: PW, r: 0.3 }, 127, 154, { tone: "mid", name: "basket.post", owner: "lift", steps: 2, bevel: 0.3 });
const barsOf = (z0, z1, name) => {
  box({ x: BK.x + PW, y: BK.y, w: BK.w - 2 * PW, d: PW, r: 0.2 }, z0, z1, { tone: "mid", name: name + "-far", owner: "lift", steps: 2, bevel: 0.2 });
  box({ x: BK.x + PW, y: BK.y + BK.d - PW, w: BK.w - 2 * PW, d: PW, r: 0.2 }, z0, z1, { tone: "mid", name: name + "-near", owner: "lift", steps: 2, bevel: 0.2 });
  box({ x: BK.x, y: BK.y + PW, w: PW, d: BK.d - 2 * PW, r: 0.2 }, z0, z1, { tone: "mid", name: name + "-left", owner: "lift", steps: 2, bevel: 0.2 });
  box({ x: BK.x + BK.w - PW, y: BK.y + PW, w: PW, d: BK.d - 2 * PW, r: 0.2 }, z0, z1, { tone: "mid", name: name + "-right", owner: "lift", steps: 2, bevel: 0.2 });
};
barsOf(150, 154, "basket.rim");
// vertical wires, near faces and far faces
for (let i = 1; i < 6; i++) {
  const x = BK.x + PW + ((BK.w - 2 * PW) * i) / 6 - 0.7;
  for (const y of [BK.y + BK.d - 1.6, BK.y]) box({ x, y, w: 1.4, d: 1.6, r: 0.1 }, 127, 150, { tone: "lo", name: "basket.wire", owner: "lift", steps: 2, bevel: 0 });
}
for (let i = 1; i < 5; i++) {
  const y = BK.y + PW + ((BK.d - 2 * PW) * i) / 5 - 0.7;
  for (const x of [BK.x + BK.w - 1.6, BK.x]) box({ x, y, w: 1.6, d: 1.4, r: 0.1 }, 127, 150, { tone: "lo", name: "basket.wire", owner: "lift", steps: 2, bevel: 0 });
}
// lifting bail eyes on the top rim corners
for (const [px, py] of postXY) cyl(px + PW / 2, py + PW / 2, 1.8, 154, 3, { tone: "hi", name: "basket.eye", owner: "lift", steps: 10 });

// ---- the load: stacked forged rings, each with a real bore
SEC = "load";
let clipN = 0;
function boreWall(F, sTop, depth, r) {
  const ell = (sx) => Array.from({ length: 36 }, (_, i) => at(G.pointOf(F, sx, r, (i / 36) * Math.PI * 2)));
  const top = k.pathOf(ell(sTop), true);
  const bot = k.pathOf(ell(sTop - depth), true);
  const id = "bore" + clipN++;
  return `<clipPath id="${id}"><path d="${top}"/></clipPath><path d="${top}${bot}" fill="var(--anatomy-shade-0)" fill-rule="evenodd" clip-path="url(#${id})"/>`;
}
for (const [rx, ry] of [[-47, -28], [-13, -28], [-47, 0], [-13, 0]]) {
  for (const z0 of [127, 135]) {
    const F = FZ(rx, ry, z0);
    const top = z0 === 135;
    ringBand(F, 0, 8, 7, 14, { tone: "hi", name: "ring", owner: "ring", extra: (top ? boreWall(F, 8, 16, 7) : "") + Ln(G.circleOf(F, 8, 7, P, 36), { tone: "mid" }) + Ln(G.circleOf(F, 8, 12.6, P, 36), { tone: "faint" }) });
  }
}

// =============================================================================================
// HELPERS: pads, slots, flanges, pipes, valves, saddles
// =============================================================================================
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
    const tangent = G.tangentAlong(line, total);
    const end = G.pointAlong(line, total);
    const Fb = G.frameAlong(G.add3(end, G.mul3(tangent, t / 2)), tangent);
    flangeDisc(Fb, -t / 2, t / 2, rf, { dots: t / 2, bolts, name: `${id}.offskid-flange`, owner: `${id}.offskid`, tone: "hi" });
  }
  line.owner = id;
  return line;
}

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

function gateValve(name, xc, yc, zc, r, Lh) {
  const rn = r * 1.12;
  const cr = r * 1.6;
  const xb = Lh - 3;
  const Fv = FX(xc, yc, zc);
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
  padOn(bodyShape, [xc, yc, zt - 1.2], [0, 0, 1], r * 0.62, r * 0.55 + 1.2, { name: `${name}.bonnet-pad`, owner: name, tone: "mid" });
  const FT = zt + r * 0.55;
  const fb = FZ(xc, yc, FT);
  disc(fb, 0, r * 0.25, r * 0.92, { tone: "mid", name: `${name}.bonnet-flange`, owner: name, extra: Dots(G.dotsOf(fb, r * 0.25, r * 0.74, 8, P, { all: true }), { size: 0.42, tone: "hi" }) });
  const z1 = FT + r * 0.25;
  disc(FZ(xc, yc, z1), 0, r * 0.55, r * 0.5, { tone: "mid", name: `${name}.neck`, owner: name });
  const zp = z1 + r * 1.5;
  for (const sy of [-1, 1]) cyl(xc, yc + sy * r * 0.72, r * 0.17, z1, zp - z1, { tone: "mid", name: `${name}.yoke-post`, owner: name, steps: 14 });
  const zs = z1 + r * 0.55;
  cyl(xc, yc, r * 0.12, zs, zp - zs, { tone: "hi", name: `${name}.stem`, owner: name, steps: 12 });
  box({ x: xc - r * 0.4, y: yc - r * 0.95, w: r * 0.8, d: r * 1.9, r: 0.8 }, zp, zp + r * 0.22, { tone: "mid", name: `${name}.yoke`, owner: name, steps: 2, bevel: 0.3, extra: Dots([at([xc, yc - r * 0.72, zp + r * 0.22]), at([xc, yc + r * 0.72, zp + r * 0.22])], { size: 0.4, tone: "hi" }) });
  const zh = zp + r * 0.22;
  cyl(xc, yc, r * 0.12, zh, r * 0.5, { tone: "hi", name: `${name}.stem-top`, owner: name, steps: 12 });
  const zw = zh + r * 0.5;
  cyl(xc, yc, r * 0.3, zw, r * 0.3, { tone: "mid", name: `${name}.hub`, owner: name, steps: 18, extra: Ln(k.ring(xc, yc, r * 0.2, zw + r * 0.3, P, 16), { tone: "lo" }) });
  handwheel(`${name}.wheel`, xc, yc, zw + r * 0.15, r * 0.95, r * 0.1, name, r * 0.3);
  cyl(xc, yc, r * 0.14, zw + r * 0.3, r * 0.2, { tone: "hi", name: `${name}.nut`, owner: name, steps: 10 });
}
const flangeAt = (x0, y, z, t, rf, opts) => flangeDisc(FX(x0, y, z), 0, t, rf, opts);

// saddle under a horizontal cylinder (axis along x), centred on y = cy
function saddleX(cx, cy, zc, rBody, name, { w = 14, ear = rBody * 0.55, earD = 7, z0 = 8 } = {}) {
  box({ x: cx - w / 2, y: cy - ear, w, d: 2 * ear, r: 1 }, z0, zc - rBody, { tone: "mid", name: `stand.${name}-core`, steps: 2, bevel: 0.4 });
  const earTop = zc - Math.sqrt(rBody * rBody - ear * ear);
  for (const sy of [-1, 1]) {
    const y0 = sy > 0 ? cy + ear : cy - ear - earD;
    box({ x: cx - w / 2, y: y0, w, d: earD, r: 0.8 }, z0, earTop, { tone: "mid", name: `stand.${name}-ear`, steps: 2, bevel: 0.4, extra: Dots([at([cx, sy > 0 ? y0 + earD / 2 : y0 + earD / 2, earTop])], { size: 0.4, tone: "hi" }) });
  }
}
// cradle under a horizontal cylinder with axis along y, centred on x = cx
function saddleY(cx, cy, zc, rBody, name, { d = 10, ear = rBody * 0.38, earW = 6, z0 = 0 } = {}) {
  box({ x: cx - ear, y: cy - d / 2, w: 2 * ear, d, r: 1 }, z0, zc - rBody, { tone: "mid", name: `stand.${name}-core`, steps: 2, bevel: 0.4 });
  const earTop = zc - Math.sqrt(rBody * rBody - ear * ear);
  for (const sx of [-1, 1]) box({ x: sx > 0 ? cx + ear : cx - ear - earW, y: cy - d / 2, w: earW, d, r: 0.8 }, z0, earTop, { tone: "mid", name: `stand.${name}-ear`, steps: 2, bevel: 0.4 });
}

// =============================================================================================
// SIDE-ENTRY AGITATORS (flange and seal = process, gearhead and motor = drive)
// =============================================================================================
const AGZ = 50;
for (const xi of [-70, -22, 26]) {
  const own = `agit${xi}`;
  const Fa = G.frameOf([xi, TY1, AGZ], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  SEC = "process";
  turned(Fa, [[0, 15], [5, 15]], { tone: "mid", name: "agit.flange", owner: own, extra: Dots(G.dotsOf(Fa, 5, 12, 8, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "hi" }) + Ln(G.circleOf(Fa, 5, 6.2, P, 18), { tone: "faint" }) });
  turned(Fa, [[5, 9.5], [12, 9.5]], { tone: "hi", name: "agit.seal-housing", owner: own, extra: Ln(G.arcOf(Fa, 8.5, 9.5, P), { tone: "faint" }) });
  SEC = "drive";
  turned(Fa, [[12, 13], [24, 13]], {
    tone: "hi",
    name: "agit.gearhead",
    owner: own,
    extra: Faded(G.ribsOf(Fa, 12.5, 23.5, 13, 20, P, { fade: [0.1, 0.55] }), { tone: "lo" }) + Dots(G.dotsOf(Fa, 12, 11, 6, P, { all: true }), { size: 0.01, tone: "lo" }),
  });
  turned(Fa, [[24, 10.5], [34, 10.5]], { tone: "mid", name: "agit.lantern", owner: own, extra: Ln(slotsOn(Fa, 25.5, 32.5, 10.5, 9, 28, 0.2, 0.3), { tone: "lo" }) });
  turned(Fa, [[34, 15], [66, 15]], {
    tone: "mid",
    name: "agit.motor",
    owner: own,
    extra: Faded(G.ribsOf(Fa, 35, 65, 15, 36, P, { fade: [0.1, 0.55] }), { tone: "lo" }) + Ln(G.arcOf(Fa, 35.2, 15, P), { tone: "faint" }),
  });
  turned(Fa, [[66, 15], [72, 15]], { tone: "mid", name: "agit.cowl", owner: own, extra: Ln(slotsOn(Fa, 67, 71, 15, 16, 12, 0.1, 0.3), { tone: "lo" }) });
  // terminal box and gland
  const TB = { x: xi - 6, y: TY1 + 44, w: 12, d: 14, r: 1.2 };
  box(TB, AGZ + 15, AGZ + 25, { tone: "mid", name: "agit.terminal-box", owner: own, steps: 2, bevel: 0.5, extra: Dots(k.corners(TB, 2).map(([x, y]) => at([x, y, AGZ + 25])), { size: 0.4, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(TB, 2.2), AGZ + 25, P, 2), { tone: "faint" }) });
  // cradles under gearhead and motor
  SEC = "base";
  saddleY(xi, TY1 + 18, AGZ, 13, "agit-gear", { d: 9, ear: 5, earW: 6 });
  saddleY(xi, TY1 + 50, AGZ, 15, "agit-motor", { d: 22, ear: 6, earW: 6 });
}

// =============================================================================================
// WALKWAY, HANDRAIL, LADDER
// =============================================================================================
SEC = "structure";
const DECK = { x: -144, y: -64, w: 40, d: 136, r: 1.2 };
{
  const lines = [];
  for (let x = DECK.x + 5; x < DECK.x + DECK.w - 2; x += 5) lines.push(k.lineOnTop([x, DECK.y + 3], [x, DECK.y + DECK.d - 3], 104, P));
  box(DECK, 100, 104, { tone: "mid", name: "walk.deck", owner: "walk", steps: 2, bevel: 0.5, extra: Ln(k.planOutline(k.insetPlan(DECK, 2.2), 104, P, 2), { tone: "faint" }) + Ln(lines.join(""), { tone: "lo", free: true }) });
}
for (const x of [-142, -108]) box({ x, y: -64, w: 4, d: 136, r: 0.4 }, 94, 100, { tone: "mid", name: "walk.stringer", owner: "walk", steps: 2, bevel: 0.3 });
for (const [lx, ly] of [[-142, -62], [-142, 60], [-112, -62], [-112, 60]]) {
  box({ x: lx, y: ly, w: 6, d: 6, r: 0.5 }, 3, 94, { tone: "mid", name: "stand.walk-leg", steps: 2, bevel: 0.4 });
  box({ x: lx - 4, y: ly - 4, w: 14, d: 14, r: 1 }, 0, 3, { tone: "mid", name: "stand.walk-foot", steps: 2, bevel: 0.3, extra: Dots(k.corners({ x: lx - 4, y: ly - 4, w: 14, d: 14 }, 2).map(([x, y]) => at([x, y, 3])), { size: 0.4, tone: "hi" }) });
}
box({ x: -136, y: -61, w: 24, d: 3, r: 0.3 }, 40, 45, { tone: "mid", name: "stand.walk-brace", steps: 2, bevel: 0.3 });
box({ x: -136, y: 61, w: 24, d: 3, r: 0.3 }, 40, 45, { tone: "mid", name: "stand.walk-brace", steps: 2, bevel: 0.3 });
box({ x: -141, y: -56, w: 3, d: 116, r: 0.3 }, 40, 45, { tone: "mid", name: "stand.walk-brace", steps: 2, bevel: 0.3 });
// handrail: posts along the outer edge and the far end
const railPosts = [[-142.4, -63.4], [-142.4, -38], [-142.4, -12], [-142.4, 14], [-142.4, 40], [-142.4, 69.6], [-124, -63.4], [-106.4, -63.4]];
for (const [px, py] of railPosts) box({ x: px, y: py, w: 2.4, d: 2.4, r: 0.3 }, 104, 146, { tone: "mid", name: "walk.post", owner: "walk", steps: 2, bevel: 0.2 });
const railBar = (a, b, axis, z0, z1, name) => {
  // a, b: post coordinates on the running axis, fixed: the other coordinate
  const [lo, hi] = a[axis] < b[axis] ? [a, b] : [b, a];
  const run = lo[axis] + 2.4;
  const len = hi[axis] - run;
  if (len <= 0.5) return;
  if (axis === 1) box({ x: lo[0], y: run, w: 2.4, d: len, r: 0.2 }, z0, z1, { tone: "mid", name, owner: "walk", steps: 2, bevel: 0.2 });
  else box({ x: run, y: lo[1], w: len, d: 2.4, r: 0.2 }, z0, z1, { tone: "mid", name, owner: "walk", steps: 2, bevel: 0.2 });
};
for (let i = 0; i < 5; i++) {
  const a = railPosts[i];
  const b = railPosts[i + 1];
  railBar(a, b, 1, 143, 146, "walk.rail-top");
  railBar(a, b, 1, 125, 127.4, "walk.rail-mid");
  railBar(a, b, 1, 104, 108, "walk.toe");
}
railBar(railPosts[0], railPosts[6], 0, 143, 146, "walk.rail-top");
railBar(railPosts[0], railPosts[6], 0, 125, 127.4, "walk.rail-mid");
railBar(railPosts[0], railPosts[6], 0, 104, 108, "walk.toe");
railBar(railPosts[6], railPosts[7], 0, 143, 146, "walk.rail-top");
railBar(railPosts[6], railPosts[7], 0, 125, 127.4, "walk.rail-mid");
railBar(railPosts[6], railPosts[7], 0, 104, 108, "walk.toe");
// ladder down the near end
for (const lx of [-135, -121.6]) box({ x: lx, y: 72, w: 2.6, d: 2.6, r: 0.3 }, 0, 128, { tone: "mid", name: "stand.ladder-rail", steps: 2, bevel: 0.3 });
for (let z = 9; z < 122; z += 9) {
  const F = FX(-132.4, 73.3, z);
  disc(F, 0, 10.8, 1.1, { tone: "hi", name: "walk.rung", owner: "ladder", steps: 10 });
}
for (const z of [30, 70]) for (const lx of [-135, -121.6]) box({ x: lx, y: 74.6, w: 2.6, d: 4, r: 0.3 }, z, z + 3, { tone: "mid", name: "stand.ladder-clip", steps: 2, bevel: 0.2 });

// =============================================================================================
// FIRE LID, HINGED OPEN ON THE FAR SIDE, WITH ITS ACTUATOR
// =============================================================================================
{
  const th = 95 * DEG;
  const dv = [0, Math.cos(th), Math.sin(th)];
  const nv = [0, -Math.sin(th), Math.cos(th)];
  const O = [28, -58, 108.4];
  const FL = { o: O, a: nv, u: [1, 0, 0], v: dv };
  const pt = (u, v, s) => G.add3(G.add3(O, G.mul3([1, 0, 0], u)), G.add3(G.mul3(dv, v), G.mul3(nv, s)));
  const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const outline = (u0, v0, u1, v1, s) => k.pathOf([pt(u0, v0, s), pt(u1, v0, s), pt(u1, v1, s), pt(u0, v1, s)].map(at), true);
  prism(FL, rect(0, 4, 44, 60), 0, 5, { tone: "mid", name: "lid.panel", owner: "lid", extra: Ln(outline(3, 7, 41, 57, 0), { tone: "faint" }) });
  for (const [u0, u1] of [[8, 10.4], [20.8, 23.2], [33.6, 36]]) prism(FL, rect(u0, 8, u1, 56), -2.5, 0, { tone: "mid", name: "lid.rib", owner: "lid" });
  for (const [u0, u1] of [[2, 8], [10.4, 20.8], [23.2, 33.6], [36, 42]]) prism(FL, rect(u0, 28, u1, 30.4), -2.5, 0, { tone: "mid", name: "lid.cross-rib", owner: "lid" });
  for (const u of [4, 32]) prism(FL, rect(u, 0, u + 8, 4), 0, 5, { tone: "mid", name: "lid.hinge-tab", owner: "lid" });
  for (const u of [14, 28]) prism(FL, rect(u, 51, u + 2, 53), -7, 0, { tone: "mid", name: "lid.handle-post", owner: "lid" });
  prism(FL, rect(14, 51, 30, 53), -9.4, -7, { tone: "hi", name: "lid.handle", owner: "lid" });
  // actuator arm on the left edge, behind the panel
  prism(FL, rect(44, 34, 52, 46), 0, 12, { tone: "mid", name: "lid.arm", owner: "lid" });
  // hinge knuckles
  for (const x of [30, 62]) box({ x, y: -63.5, w: 8, d: 6, r: 0.6 }, TZ_TOP, 108, { tone: "hi", name: "lid.hinge-bracket", owner: "lid", steps: 2, bevel: 0.3, extra: Dots([at([x + 4, -60.5, 108])], { size: 0.5, tone: "mid" }) });
  // pneumatic actuator on a bracket off the far wall
  const arm = pt(48, 40, 10);
  const rx = 76;
  const ry = arm[1] + 0.2;
  box({ x: 71, y: -77, w: 10, d: 17, r: 0.8 }, 56, 62, { tone: "mid", name: "lid.bracket", owner: "lid", steps: 2, bevel: 0.4, extra: Dots([at([73.5, -74.5, 62]), at([78.5, -74.5, 62])], { size: 0.4, tone: "hi" }) });
  cyl(rx, -72, 5.6, 62, 4, { tone: "mid", name: "lid.cylinder-base", owner: "lid", steps: 20 });
  cyl(rx, -72, 4.4, 66, 44, { tone: "hi", name: "lid.cylinder", owner: "lid", steps: 20, extra: Ln(k.sideArc(rx, -72, 4.4, 74, P, 12), { tone: "faint" }) + Ln(k.sideArc(rx, -72, 4.4, 100, P, 12), { tone: "faint" }) });
  cyl(rx, -72, 5.4, 110, 4, { tone: "mid", name: "lid.cylinder-cap", owner: "lid", steps: 20 });
  cyl(rx, -72, 2.2, 114, 141.6 - 114, { tone: "hi", name: "lid.rod", owner: "lid", steps: 14 });
  void ry;
}

// =============================================================================================
// EXTRACTION HOOD: lateral plenum on the left rim and a duct that leaves the building
// =============================================================================================
SEC = "utilities";
{
  const PLEN = { x: -104, y: -52, w: 24, d: 104, r: 1.2 };
  const louv = [];
  for (let z = 108; z <= 120; z += 3) louv.push(k.segment([-80, -46, z], [-80, 46, z], P));
  box(PLEN, TZ_TOP, 122, { tone: "mid", name: "hood.plenum", owner: "hood", steps: 3, bevel: 0.6, extra: Ln(louv.join(""), { tone: "lo", free: true }) + Ln(k.planOutline(k.insetPlan(PLEN, 3), 122, P, 3), { tone: "faint" }) });
  // duct riser and bend, blind flange at the end (to the scrubber off the skid)
  box({ x: -137, y: -3, w: 6, d: 6, r: 0.5 }, 106, 168, { tone: "mid", name: "hood.strut", owner: "walk", steps: 2, bevel: 0.3 });
  box({ x: -140, y: -6, w: 12, d: 12, r: 1 }, 104, 106, { tone: "mid", name: "hood.strut-foot", owner: "walk", steps: 2, bevel: 0.3 });
  pipe([[-92, 0, 122], [-92, 0, 178], [-140, 0, 178]], 10, { name: "hood.duct", touch: ["hood.strut*"], rf: 12, flanges: [true, true], dots: ["+", null], bend: 22, bolts: 10, blind: true, maxLength: 40 });
}

// =============================================================================================
// COOLING LOOP: pump (motor = drive), shell-and-tube heat exchanger, valves and pipework
// =============================================================================================
const PY = 40; // pump axis y
const PZ = 42; // pump axis z
const PX = 194; // pump frame origin x (s runs toward -x, to the tank)
const FP = G.frameOf([PX, PY, PZ], [-1, 0, 0], [0, -1, 0], [0, 0, 1]);
SEC = "base";
box({ x: 128, y: 16, w: 140, d: 48, r: 2 }, 0, 8, {
  tone: "lo",
  name: "stand.pump-baseplate",
  steps: 3,
  bevel: 0.8,
  extra: Ln(k.planOutline(k.insetPlan({ x: 128, y: 16, w: 140, d: 48, r: 2 }, 4), 8, P, 3), { tone: "faint" }) + Dots(k.corners({ x: 128, y: 16, w: 140, d: 48 }, 4.4).map(([x, y]) => at([x, y, 8])), { size: 0.5, tone: "hi" }),
});
saddleX(PX - 2, PY, PZ, 13.5, "pump-bearing", { w: 16, ear: 8, earD: 6 });
saddleX(PX + 30, PY, PZ, 17, "motor-a", { w: 14, ear: 9, earD: 6 });
saddleX(PX + 52, PY, PZ, 17, "motor-b", { w: 14, ear: 9, earD: 6 });
// motor
SEC = "drive";
turned(FP, [[-62, 17], [-20, 17]], { tone: "mid", name: "motor.frame", owner: "pmotor", extra: Faded(G.ribsOf(FP, -61, -21, 17, 30, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
turned(FP, [[-72, 17.5], [-62, 17.5]], { tone: "mid", name: "motor.cowl", owner: "pmotor", extra: Ln(slotsOn(FP, -70.6, -63.4, 17.5, 14, 14, 0.1, 0.25), { tone: "lo" }) });
turned(FP, [[-20, 18.5], [-16, 18.5]], { tone: "mid", name: "motor.shield", owner: "pmotor", extra: Dots(G.dotsOf(FP, -16, 16, 8, P, { all: true }), { size: 0.5, tone: "hi" }) });
{
  const TB = { x: PX + 36, y: PY - 7, w: 14, d: 14, r: 1.2 };
  box(TB, PZ + 17, PZ + 28, { tone: "mid", name: "motor.terminal-box", owner: "pmotor", steps: 2, bevel: 0.5, extra: Dots(k.corners(TB, 2.2).map(([x, y]) => at([x, y, PZ + 28])), { size: 0.45, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(TB, 2.6), PZ + 28, P, 2), { tone: "faint" }) });
}
// pump
SEC = "utilities";
turned(FP, [[-16, 12], [-6, 12], [-6, 13.5], [12, 13.5]], { tone: "hi", name: "pump.bearing-housing", owner: "pump", extra: Ln(G.arcOf(FP, 3, 13.5, P), { tone: "faint" }) });
const CASING = turned(FP, [[12, 21], [14, 23], [32, 23], [34, 22], [34, 17]], {
  tone: "hi",
  name: "pump.casing",
  owner: "pump",
  smooth: false,
  extra: Ln(G.arcOf(FP, 18, 23, P), { tone: "faint" }) + Ln(G.arcOf(FP, 29, 23, P), { tone: "faint" }),
});
for (let i = 0; i < 10; i++) {
  const a = ((i + 0.5) / 10) * Math.PI * 2;
  const Fh = G.frameAlong(G.pointOf(FP, 34, 19.6, a), FP.a);
  disc(Fh, 0, 1.4, 1.5, { tone: "hi", name: "pump.casing-bolt", owner: "pump" });
}
turned(FP, [[34, 17], [44, 9], [46, 9]], { tone: "hi", name: "pump.suction-cover", owner: "pump", smooth: false });
flangeDisc(FP, 46, 49.2, 13, { dots: 49.2, bolts: 8, boltR: 10.6, name: "pump.suction-flange", owner: "pump", tone: "hi" });
const pumpDischargeTop = padOn(CASING, [PX - 24, PY, PZ + 23], [0, 0, 1], 7, 7, { name: "pump.discharge-neck", owner: "pump", tone: "hi" });
flangeDisc(FZ(PX - 24, PY, pumpDischargeTop[2]), 0, 3.2, 10.5, { dots: 3.2, name: "pump.discharge-flange", owner: "pump", tone: "hi", boltR: 8.4 });
{
  // casing drain plug on the low side facing the viewer
  const dir = G.unit3([0, 0.8, -0.6]);
  const point = G.add3([PX - 22, PY, PZ], G.mul3(dir, 23));
  const end = padOn(CASING, point, dir, 3.2, 3.6, { name: "pump.drain-boss", owner: "pump", tone: "mid" });
  disc(G.frameAlong(end, dir), 0, 2.2, 2.4, { tone: "hi", name: "pump.drain-plug", owner: "pump" });
}

// ---- suction line: tank outlet -> gate valve -> pump
SEC = "utilities";
flangeAt(TX1, PY, PZ, 3.2, 10.5, { dots: 3.2, bolts: 8, boltR: 8.4, name: "tank.outlet-flange", owner: "tank-outlet", tone: "hi" });
pipe([[83.2, PY, PZ], [95, PY, PZ]], 7, { name: "suction.pipe-a", flanges: [true, true], dots: ["+", null], rf: 10.5, bolts: 8 });
flangeAt(95, PY, PZ, 3.2, 10.5, { dots: 3.2, boltR: 8.4, name: "suction.valve-flange-a", owner: "suction.valve", tone: "hi" });
gateValve("suction.valve", 108.2, PY, PZ, 7, 10);
flangeAt(118.2, PY, PZ, 3.2, 10.5, { name: "suction.valve-flange-b", owner: "suction.valve", tone: "hi" });
pipe([[121.4, PY, PZ], [144.8, PY, PZ]], 7, { name: "suction.pipe-b", flanges: [true, true], dots: ["+", null], rf: 10.5 });

// ---- heat exchanger (oil on the shell side, plant water in the channel)
const HXY = -25;
const HXZ = 70;
const HXO = 140;
const FH = G.frameOf([HXO, HXY, HXZ], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
SEC = "base";
box({ x: 122, y: -50, w: 112, d: 50, r: 2 }, 0, 8, {
  tone: "lo",
  name: "stand.hx-baseplate",
  steps: 3,
  bevel: 0.8,
  extra: Ln(k.planOutline(k.insetPlan({ x: 122, y: -50, w: 112, d: 50, r: 2 }, 4), 8, P, 3), { tone: "faint" }) + Dots(k.corners({ x: 122, y: -50, w: 112, d: 50 }, 4.4).map(([x, y]) => at([x, y, 8])), { size: 0.5, tone: "hi" }),
});
saddleX(HXO + 28, HXY, HXZ, 19, "hx-a", { w: 14, ear: 10, earD: 7 });
saddleX(HXO + 48, HXY, HXZ, 19, "hx-b", { w: 14, ear: 10, earD: 7 });
SEC = "utilities";
turned(FH, [[-16, 19.5], [-3.2, 19.5]], { tone: "mid", name: "hx.rear-bonnet", owner: "hx", extra: Ln(G.arcOf(FH, -9, 19.5, P), { tone: "faint" }) });
turned(FH, [[-19.2, 22], [-16, 22]], { tone: "mid", name: "hx.rear-cover", owner: "hx" });
flangeDisc(FH, -3.2, 0, 24, { dots: 0, bolts: 14, boltR: 21.6, name: "hx.rear-flange", owner: "hx", tone: "hi" });
const SHELL = turned(FH, [[0, 19], [58, 19]], { tone: "hi", name: "hx.shell", owner: "hx", extra: Ln(G.arcOf(FH, 10, 19, P), { tone: "faint" }) + Ln(G.arcOf(FH, 48, 19, P), { tone: "faint" }), smooth: false });
flangeDisc(FH, 58, 62.2, 24, { dots: 62.2, bolts: 14, boltR: 21.6, name: "hx.front-flange", owner: "hx", tone: "hi" });
const CHANNEL = turned(FH, [[62.2, 19.5], [78, 19.5]], { tone: "mid", name: "hx.channel", owner: "hx", extra: Ln(G.arcOf(FH, 70, 19.5, P), { tone: "faint" }) });
flangeDisc(FH, 78, 81.2, 24, { dots: 81.2, bolts: 14, boltR: 21.6, name: "hx.channel-flange", owner: "hx", tone: "hi" });
turned(FH, [[81.2, 22], [84.4, 22]], { tone: "mid", name: "hx.cover", owner: "hx", extra: Dots(G.dotsOf(FH, 84.4, 18.4, 14, P, { all: true }), { size: 0.45, tone: "hi" }) + Ln(G.circleOf(FH, 84.4, 9, P, 22), { tone: "faint" }) });
// shell nozzles: oil in on top, oil out at the bottom
const hxIn = padOn(SHELL, [HXO + 30, HXY, HXZ + 19], [0, 0, 1], 7, 8, { name: "hx.inlet-neck", owner: "hx", tone: "hi" });
flangeDisc(FZ(HXO + 30, HXY, hxIn[2]), 0, 3.2, 10.5, { dots: 3.2, boltR: 8.4, name: "hx.inlet-flange", owner: "hx", tone: "hi" });
const hxOut = padOn(SHELL, [HXO + 10, HXY, HXZ - 19], [0, 0, -1], 7, 8, { name: "hx.outlet-neck", owner: "hx", tone: "hi" });
flangeDisc(G.frameAlong(hxOut, [0, 0, -1]), 0, 3.2, 10.5, { name: "hx.outlet-flange", owner: "hx", tone: "hi" });
// water connections on the channel, facing the viewer
for (const dz of [-9, 9]) {
  const yS = HXY + Math.sqrt(19.5 * 19.5 - dz * dz);
  const top = padOn(CHANNEL, [HXO + 70, yS, HXZ + dz], [0, 1, 0], 4.6, 10.5, { name: "hx.water-neck", owner: "hx", tone: "mid" });
  flangeDisc(FY(HXO + 70, top[1], HXZ + dz), 0, 3.2, 8, { dots: 3.2, bolts: 6, boltR: 6.2, name: "hx.water-flange", owner: "hx", tone: "hi" });
}

// ---- discharge line: pump top -> over to the exchanger inlet
pipe([[PX - 24, PY, pumpDischargeTop[2] + 3.2], [PX - 24, PY, 130], [PX - 24, HXY, 130], [PX - 24, HXY, hxIn[2] + 3.2]], 7, { name: "discharge.pipe", flanges: [true, true], dots: ["+", "-"], rf: 10.5, maxLength: 24 });

// ---- return line: exchanger bottom -> gate valve -> tank
pipe([[HXO + 10, HXY, hxOut[2] - 3.2], [HXO + 10, HXY, 24], [125.2, HXY, 24]], 6, { name: "return.pipe-a", flanges: [true, true], dots: ["-", "-"], rf: 9.5, bend: 14, maxLength: 24 });
flangeAt(122, HXY, 24, 3.2, 9.5, { name: "return.valve-flange-a", owner: "return.valve", tone: "hi" });
gateValve("return.valve", 112, HXY, 24, 6, 10);
flangeAt(98.8, HXY, 24, 3.2, 9.5, { dots: 3.2, boltR: 7.4, name: "return.valve-flange-b", owner: "return.valve", tone: "hi" });
pipe([[98.8, HXY, 24], [83.2, HXY, 24]], 6, { name: "return.pipe-b", flanges: [true, true], dots: [null, null], rf: 9.5 });
flangeAt(TX1, HXY, 24, 3.2, 9.5, { name: "tank.return-flange", owner: "tank-return", tone: "hi" });

// ---- extra: oil level gauge on the right wall (controls)
SEC = "controls";
{
  const GY = 6;
  for (const zs of [30, 86]) {
    disc(FX(TX1, GY, zs), 0, 8, 2.8, { tone: "mid", name: "gauge.stub", owner: "gauge" });
    box({ x: TX1 + 8, y: GY - 4, w: 8, d: 8, r: 1 }, zs - 4, zs + 4, { tone: "mid", name: "gauge.valve", owner: "gauge", steps: 2, bevel: 0.4, extra: Dots([at([TX1 + 16, GY, zs + 1.4])], { size: 0.5, tone: "hi" }) });
  }
  tubeItems("gauge.glass", [[TX1 + 12, GY, 34], [TX1 + 12, GY, 82]], 2.6, { tone: "hi", maxLength: 50, owner: "gauge.glass", touch: ["gauge.valve*", "gauge.scale*"] });
  const ticks = [];
  for (let z = 38; z <= 78; z += 4) ticks.push(k.segment([TX1 + 17.2, GY - 2.2, z], [TX1 + 17.2, GY - (z % 20 === 18 ? 0 : 0.9), z], P));
  box({ x: TX1 + 16, y: GY - 3, w: 1.2, d: 6, r: 0.2 }, 30, 86, { tone: "mid", name: "gauge.scale", owner: "gauge", steps: 2, bevel: 0.1, extra: Ln(ticks.join(""), { tone: "lo", free: true }) });
}

// =============================================================================================
// THE LIT PART: quenchant temperature probe (RTD in a thermowell) through the near wall
// =============================================================================================
{
  const RX = 62;
  const RZ = 80;
  const F = G.frameOf([RX, TY1, RZ], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  SEC = "sensor";
  turned(F, [[0, 9], [4, 9]], { tone: "mid", name: "rtd.boss", owner: "rtd", extra: Dots(G.dotsOf(F, 4, 7, 6, P, { all: true, phase: 0.3 }), { size: 0.5, tone: "hi" }) });
  turned(F, [[4, 5.4], [10, 5.4]], { tone: "hi", name: "rtd.adapter", owner: "rtd", steps: 6, extra: Ln(G.arcOf(F, 7, 5.4, P, { steps: 6 }), { tone: "faint" }) });
  turned(F, [[10, 3.4], [18, 3.4]], { tone: "mid", name: "rtd.nipple", owner: "rtd" });
  const gx = RX;
  const gy = TY1 + 18 + 4.3;
  {
    const c = [gx, gy, RZ];
    const id = R.nameFor("rtd.elbow");
    put(c, S(G.sphereOf(c, 4.8, P, { steps: 24 }), { tone: "hi" }), [rec(A.ball(c, 4.8, { name: id, owner: "rtd" }))], { name: id });
  }
  const FH2 = FZ(gx, gy, RZ + 3);
  const HEAD = turned(FH2, [[0, 7.5], [14, 7.5]], {
    tone: "hi",
    lit: true,
    name: "rtd.head",
    owner: "rtd",
    bias: 0.3,
    extra: Ln(G.arcOf(FH2, 2.5, 7.5, P), { tone: "faint" }) + Ln(G.arcOf(FH2, 11.5, 7.5, P), { tone: "faint" }) + Ln(G.circleOf(FH2, 14, 5, P, 20), { tone: "faint" }) + Dots(G.dotsOf(FH2, 14, 6.4, 4, P, { all: true, phase: 0.8 }), { size: 0.5, tone: "hi" }),
  });
  const gz = RZ + 3 + 14;
  cyl(gx, gy, 3, gz, 3, { tone: "hi", name: "rtd.gland-nut", owner: "rtd", steps: 6 });
  cyl(gx, gy, 2.2, gz + 3, 4, { tone: "mid", name: "rtd.gland-cap", owner: "rtd", steps: 12 });
  void HEAD;
  SEC = "controls";
  const JB = { x: 35, y: TY1, w: 12, d: 10, r: 1.2 };
  box(JB, 82, 96, { tone: "mid", name: "jb.box", owner: "jb", steps: 2, bevel: 0.5, extra: Dots(k.corners(JB, 2.2).map(([x, y]) => at([x, y, 96])), { size: 0.45, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(JB, 2.4), 96, P, 2), { tone: "faint" }) });
  cyl(41, TY1 + 6, 2.4, 96, 3, { tone: "hi", name: "jb.gland", owner: "jb", steps: 10 });
  SEC = "sensor";
  const route = G.fillet([[gx, gy, gz + 7], [gx, gy, 116], [41, gy, 116], [41, TY1 + 6, 116], [41, TY1 + 6, 99]], 5, 12, { P, tube: 1.3 });
  tubeItems("rtd.cable", route, 1.3, { tone: "mid", maxLength: 14, spacing: 1, owner: "rtd.cable", limp: true, rims: [2.2, 2.4] });
}

// =============================================================================================
// CONTROL CABINET
// =============================================================================================
{
  SEC = "base";
  const PED = { x: -150, y: 86, w: 32, d: 40, r: 1 };
  box(PED, 0, 6, { tone: "mid", name: "stand.cab-pedestal", steps: 2, bevel: 0.4 });
  SEC = "controls";
  const CAB = { x: -148, y: 88, w: 28, d: 36, r: 1 };
  const zt = 100;
  const Y1 = CAB.y + CAB.d;
  const X1 = CAB.x + CAB.w;
  const rectY = (x0, x1, z0, z1, y) => k.pathOf([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => at([x, y, z])), true);
  const rectX = (y0, y1, z0, z1, x) => k.pathOf([[y0, z0], [y1, z0], [y1, z1], [y0, z1]].map(([y, z]) => at([x, y, z])), true);
  const vents = [];
  for (let z = 14; z <= 24; z += 2.5) vents.push(k.segment([X1, CAB.y + 6, z], [X1, CAB.y + 24, z], P));
  box(CAB, 6, zt, {
    tone: "mid",
    name: "cab.body",
    owner: "cab",
    steps: 2,
    bevel: 0.8,
    extra:
      Ln(rectY(CAB.x + 3, X1 - 3, 12, zt - 4, Y1), { tone: "faint" }) +
      Ln(rectX(CAB.y + 3, Y1 - 3, 12, zt - 4, X1), { tone: "faint" }) +
      Ln(vents.join(""), { tone: "lo", free: true }) +
      Dots([at([CAB.x + 4.4, Y1, 70]), at([CAB.x + 4.4, Y1, 30]), at([X1, Y1 - 4.4, 70]), at([X1, Y1 - 4.4, 30])], { size: 0.6, tone: "hi" }),
  });
  // HMI window and lamp stack on the near door
  box({ x: CAB.x + 6, y: Y1, w: 16, d: 0.9, r: 0.3 }, 58, 82, { tone: "hi", name: "cab.hmi", owner: "cab", steps: 2, bevel: 0.2, extra: Ln(k.segment([CAB.x + 9, Y1 + 0.9, 64], [CAB.x + 19, Y1 + 0.9, 64], P) + k.segment([CAB.x + 9, Y1 + 0.9, 68], [CAB.x + 17, Y1 + 0.9, 68], P) + k.segment([CAB.x + 9, Y1 + 0.9, 72], [CAB.x + 19, Y1 + 0.9, 72], P), { tone: "lo", free: true }) });
  cyl(CAB.x + 14, CAB.y + 18, 4.4, zt, 3, { tone: "mid", name: "cab.beacon-base", owner: "cab", steps: 16 });
  cyl(CAB.x + 14, CAB.y + 18, 3.2, zt + 3, 3.5, { tone: "hi", name: "cab.beacon-a", owner: "cab", steps: 16 });
  cyl(CAB.x + 14, CAB.y + 18, 3.2, zt + 6.5, 3.5, { tone: "mid", name: "cab.beacon-b", owner: "cab", steps: 16 });
  cyl(CAB.x + 14, CAB.y + 18, 2.2, zt + 10, 2, { tone: "hi", name: "cab.beacon-cap", owner: "cab", steps: 14 });
  // cable glands along the foot of the near door
  for (const gxx of [CAB.x + 6, CAB.x + 11, CAB.x + 16]) {
    const Fg = FY(gxx, Y1, 9);
    disc(Fg, 0, 2.4, 1.8, { tone: "hi", name: "cab.gland", owner: "cab", steps: 8 });
  }
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const body = [...back, ...R.items.map((item) => section(item.section ?? "structure", `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "An agitated oil quench tank on a steel skid with a stiffened shell, rim lip, walkway with handrail and ladder. A load elevator with two guide columns, a hydraulic hoist and a carriage holds a wire basket of stacked forged rings raised above the oil. Three side-entry agitators, an external pump and oil-to-water heat exchanger loop, an extraction hood, a hinged fire lid and a control cabinet complete the machine. A single quenchant temperature probe on the tank wall is the only highlighted part.",
  body,
};

const STATE_ARG = process.argv.find((a) => a.startsWith("--states="));
const states = STATE_ARG ? Object.fromEntries(STATE_ARG.slice(9).split(",").map((p) => p.split(":"))) : {};
writeFigure({
  name: "quench-tank",
  title: "Quench tank",
  svgOpts,
  states,
  plate: {
    fig: "Fig 7",
    title: "Quench tank",
    hint: "Agitated oil bath with load elevator",
    readout: "oil 62 °C · agitation 3 of 3 · basket 1.8 t",
    keys: [
      { mark: "lit", label: "Quenchant temperature probe: what the twin reads" },
      { mark: "raised", label: "Tank, elevator, agitators and cooling loop" },
    ],
    caption:
      "An agitated oil quench tank with a load elevator. The twin reads the quenchant temperature at the tank wall and uses it, with agitation and load mass, to predict cooling rate and part hardness. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P, { crowd: [["return.pipe-b", "stand.skid-beam"]] });
