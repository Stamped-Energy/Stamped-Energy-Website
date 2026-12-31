// welding-cell: robotic arc-welding cell. Six-axis robot with a welding torch, a fixture table with a clamped part,
// a weld controller cabinet, wire drum and shielding-gas cylinder.
// One lit part: the welding torch at the wrist.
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

const rectY = (y, x0, x1, z0, z1) => k.pathOf([at([x0, y, z0]), at([x1, y, z0]), at([x1, y, z1]), at([x0, y, z1])], true);
const segs = (list) => list.map(([a, b]) => k.pathOf([at(a), at(b)])).join("");
const slotsY = (y, x0, x1, z0, step, count, h = 1.6) => Array.from({ length: count }, (_, i) => rectY(y, x0, x1, z0 + i * step, z0 + i * step + h)).join("");
const dist3 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const unit = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const chamfer = (hu, hv, c = 1.4) => [
  [-hu + c, -hv], [hu - c, -hv], [hu, -hv + c], [hu, hv - c],
  [hu - c, hv], [-hu + c, hv], [-hu, hv - c], [-hu, -hv + c],
];

// A link from point a to point b, rectangular in section, with chamfered edges.
function link(a, b, hu, hv, opts = {}) {
  const dir = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const F = G.frameAlong(a, dir);
  prism(F, chamfer(hu, hv, opts.chamfer ?? 1.6), 0, dist3(a, b), { tone: "mid", name: "robot.link", owner: "robot", ...opts });
}
function joint(at3, axis, r, half, opts = {}) {
  const F = G.frameAlong(add(at3, mul(unit(axis), -half)), axis);
  disc(F, 0, half * 2, r, { tone: "hi", name: "robot.joint", owner: "robot", ...opts });
}

// =============================================================================================
// BASE: cell floor
// =============================================================================================
sec("base");
const BASEP = { x: -150, y: -108, w: 310, d: 214, r: 3 };
const halo = [section("base", `<path class="iso-halo" d="${k.haloOf(BASEP, 0, 10, P)}"/>`)];
box(BASEP, 0, 8, {
  tone: "lo",
  name: "cell.floor",
  bevel: 0.8,
  steps: 3,
  extra:
    Ln(k.planOutline(k.insetPlan(BASEP, 6), 8, P), { tone: "faint" }) +
    Ln(
      segs([
        [[-90, -102, 8], [-90, 100, 8]],
        [[-30, -102, 8], [-30, 100, 8]],
        [[30, -102, 8], [30, 100, 8]],
        [[90, -102, 8], [90, 100, 8]],
        [[-144, -48, 8], [154, -48, 8]],
        [[-144, 8, 8], [154, 8, 8]],
        [[-144, 64, 8], [154, 64, 8]],
      ]),
      { tone: "faint" },
    ),
});

// FIXTURE: two-station turntable with clamps
// =============================================================================
sec("structure");
const TX = 46, TY = 22;
cyl(TX, TY, 34, 8, 5, { tone: "lo", name: "turntable.base", owner: "turntable", steps: 36 });
cyl(TX, TY, 30, 13, 26, { tone: "mid", name: "turntable.drum", owner: "turntable", steps: 36 });
cyl(TX, TY, 36, 39, 4, {
  tone: "hi",
  name: "turntable.plate",
  owner: "turntable",
  steps: 40,
  extra: Dots(Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return at([TX + Math.cos(a) * 32, TY + Math.sin(a) * 32, 43]);
  }), { size: 0.45, tone: "mid" }),
});
cyl(TX, TY, 6, 43, 10, { tone: "mid", name: "turntable.column", owner: "turntable", steps: 18 });
cyl(TX, TY, 8, 51, 3, { tone: "hi", name: "turntable.cap", owner: "turntable", steps: 16 });
bx(TX + 28, TX + 40, TY - 8, TY + 8, 10, 42, { tone: "mid", name: "turntable.drive", owner: "turntable", bevel: 0.4 });

function station(cx, cy) {
  bx(cx - 16, cx + 16, cy - 12, cy + 12, 43, 46, { tone: "hi", name: "station.plate", owner: "fixture", bevel: 0.25 });
  bx(cx - 11, cx + 11, cy - 7, cy + 6, 46, 50, { tone: "mid", name: "station.part", owner: "part", bevel: 0.25 });
  bx(cx - 11, cx + 11, cy + 3, cy + 7, 50, 66, { tone: "mid", name: "station.flange", owner: "part", bevel: 0.25 });
  for (const dx of [-13, 13]) {
    bx(cx + dx - 3.2, cx + dx + 3.2, cy - 9, cy - 3, 46, 52, { tone: "hi", name: "station.clamp", owner: "fixture", bevel: 0.2 });
    cyl(cx + dx, cy - 6, 1.2, 52, 5, { tone: "hi", name: "station.clamp-screw", owner: "fixture", steps: 10 });
    bx(cx + dx - 3.2, cx + dx + 3.2, cy + 5, cy + 10, 46, 52, { tone: "hi", name: "station.clamp", owner: "fixture", bevel: 0.2 });
    cyl(cx + dx, cy + 7.5, 1.2, 52, 5, { tone: "hi", name: "station.clamp-screw", owner: "fixture", steps: 10 });
  }
}
station(TX - 16, TY + 2);
station(TX + 16, TY - 4);
bx(TX - 1.4, TX + 1.4, TY - 28, TY + 28, 43, 62, { tone: "mid", name: "turntable.divider", owner: "turntable", bevel: 0.2 });

// =============================================================================================
// ROBOT: pedestal, six-axis arm, torch
// =============================================================================================
sec("drive");
const RX = -62, RY = 8;
cyl(RX, RY, 26, 8, 6, { tone: "lo", name: "robot.foot", owner: "robot", steps: 28, extra: Dots([0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + 0.3; return at([RX + Math.cos(a) * 21, RY + Math.sin(a) * 21, 14]); }), { size: 0.55, tone: "hi" }) });
cyl(RX, RY, 20, 14, 16, { tone: "mid", name: "robot.pedestal", owner: "robot", steps: 28 });
cyl(RX, RY, 22, 30, 5, { tone: "hi", name: "robot.slew-ring", owner: "robot", steps: 28 });
cyl(RX, RY, 17, 35, 22, { tone: "mid", name: "robot.turret", owner: "robot", steps: 28 });
// shoulder housing
bx(RX - 16, RX + 16, RY - 15, RY + 15, 57, 78, { tone: "mid", name: "robot.shoulder-housing", owner: "robot", bevel: 1.2, r: 2 });
const SH = [RX, RY, 70];
joint(SH, [0, 1, 0], 13, 17, { name: "robot.shoulder" });

// upper arm rises back and up, elbow, forearm reaches toward the fixture and down
const ELB = [RX + 8, RY - 6, 132];
const WRI = [RX + 62, RY + 10, 108];
const TIP = [30, 24, 68];
link([SH[0], SH[1], SH[2] + 4], ELB, 9, 8, { name: "robot.upper-arm", tone: "mid" });
joint(ELB, [0, 1, 0], 11, 12, { name: "robot.elbow" });
link(ELB, WRI, 7.2, 6.4, { name: "robot.forearm", tone: "mid" });
joint(WRI, unit([TIP[0] - WRI[0], TIP[1] - WRI[1], TIP[2] - WRI[2]]), 7.5, 8, { name: "robot.wrist" });

// torch: neck from wrist toward the part, then a bent nozzle
sec("process");
const NECK = [WRI[0] + (TIP[0] - WRI[0]) * 0.55, WRI[1] + (TIP[1] - WRI[1]) * 0.55, WRI[2] + (TIP[2] - WRI[2]) * 0.55];
link(WRI, NECK, 4.2, 4.2, { name: "torch.neck", tone: "hi", chamfer: 0.8 });
// gooseneck bend
const BEND = [NECK[0] + 6, NECK[1] + 2, NECK[2] - 10];
link(NECK, BEND, 3.4, 3.4, { name: "torch.bend", tone: "hi", chamfer: 0.6 });
link(BEND, TIP, 2.6, 2.6, { name: "torch.nozzle", tone: "mid", chamfer: 0.5, lit: true });
// contact tip
{
  const dir = unit([TIP[0] - BEND[0], TIP[1] - BEND[1], TIP[2] - BEND[2]]);
  const F = G.frameAlong(TIP, dir);
  disc(F, 0, 4, 1.3, { tone: "hi", name: "torch.tip", owner: "torch" });
}

// wire feeder on the upper arm, and dress pack
sec("utilities");
bx(RX - 2, RX + 16, RY - 16, RY - 4, 96, 112, { tone: "mid", name: "feeder.body", owner: "feeder", bevel: 0.6, r: 1 });
cylY(RY - 22, RY - 16, RX + 7, 104, 7, { tone: "hi", name: "feeder.spool", owner: "feeder" });

// cable from cabinet to robot base, and hose along the arm
const cable = G.fillet([[118, -62, 28], [118, -78, 16], [40, -78, 12], [-20, -40, 12], [RX, RY - 22, 16]], 10, 12, { P, tube: 1.6 });
tubeItems("utilities.cable", cable, 1.6, { tone: "mid", maxLength: 16, owner: "utilities" });
const hose = G.fillet([[RX + 6, RY - 10, 108], [ELB[0] - 2, ELB[1] - 12, ELB[2] + 6], [WRI[0] - 4, WRI[1] - 8, WRI[2] + 8], [NECK[0], NECK[1] - 4, NECK[2] + 2]], 8, 10, { P, tube: 1.3 });
tubeItems("utilities.hose", hose, 1.3, { tone: "mid", maxLength: 12, owner: "utilities", limp: true });

// =============================================================================================
// CONTROLLER CABINET, wire drum, gas cylinder
// =============================================================================================
sec("controls");
const CX0 = 96, CX1 = 142, CY0 = -78, CY1 = -40;
bx(CX0, CX1, CY0, CY1, 8, 12, { tone: "lo", name: "cabinet.plinth", owner: "cabinet", bevel: 0.3 });
bx(CX0, CX1, CY0, CY1, 12, 92, {
  tone: "mid",
  name: "cabinet.body",
  owner: "cabinet",
  bevel: 0.6,
  extra:
    Ln(rectY(CY1, CX0 + 4, CX1 - 4, 18, 86), { tone: "faint" }) +
    Ln(rectY(CY1, CX0 + 8, CX0 + 28, 62, 78), { tone: "lo" }) +
    Ln(slotsY(CY1, CX0 + 8, CX1 - 8, 24, 3.2, 6, 1.3), { tone: "faint" }) +
    Dots([at([CX1 - 10, CY1, 48]), at([CX1 - 16, CY1, 48])], { size: 0.7, tone: "hi" }),
});
bx(CX0 - 1, CX1 + 1, CY0 - 1, CY1 + 1, 92, 96, { tone: "hi", name: "cabinet.roof", owner: "cabinet", bevel: 0.4 });
// stack light on cabinet
cyl(CX1 - 8, (CY0 + CY1) / 2, 3.2, 96, 8, { tone: "mid", name: "cabinet.stack", owner: "cabinet", steps: 14 });
cyl(CX1 - 8, (CY0 + CY1) / 2, 3.2, 104, 5, { tone: "hi", name: "cabinet.stack-top", owner: "cabinet", steps: 14, lit: false });

// wire drum
sec("utilities");
cyl(118, 28, 16, 8, 3, { tone: "lo", name: "drum.base", owner: "drum", steps: 24 });
cyl(118, 28, 14, 11, 22, { tone: "mid", name: "drum.body", owner: "drum", steps: 24 });
cyl(118, 28, 15, 33, 3, { tone: "hi", name: "drum.lid", owner: "drum", steps: 24 });

// gas cylinder
cyl(146, 62, 9, 8, 4, { tone: "lo", name: "gas.foot", owner: "gas", steps: 20 });
cyl(146, 62, 8, 12, 62, { tone: "mid", name: "gas.bottle", owner: "gas", steps: 22 });
cyl(146, 62, 5, 74, 6, { tone: "hi", name: "gas.shoulder", owner: "gas", steps: 18 });
cyl(146, 62, 2.4, 80, 8, { tone: "hi", name: "gas.valve", owner: "gas", steps: 12 });
bx(142, 150, 58, 66, 86, 90, { tone: "mid", name: "gas.regulator", owner: "gas", bevel: 0.2 });



// ---- machine detail, no perimeter fence, so the cell sits at the same scale as its neighbours ----
sec("drive");
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2 + 0.2;
  cyl(RX + Math.cos(a) * 22.5, RY + Math.sin(a) * 22.5, 1.15, 13.6, 1.3, { tone: "hi", name: "robot.bolt", owner: "robot", steps: 8 });
}
// shoulder and elbow bolt circles
for (const [c, r] of [[SH, 9], [ELB, 7.5]]) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    cyl(c[0] + Math.cos(a) * r, c[1] + 16.5, 0.9, c[2] + Math.sin(a) * r - 0.4, 0.8, { tone: "hi", name: "robot.joint-bolt", owner: "robot", steps: 8 });
  }
}
// cable dress along the outside of the arm
const dress = G.fillet([
  [RX - 8, RY + 16, 48],
  [RX - 14, RY + 18, 78],
  [ELB[0] - 10, ELB[1] + 14, ELB[2] + 4],
  [WRI[0] - 6, WRI[1] + 12, WRI[2] + 8],
  [NECK[0], NECK[1] + 6, NECK[2] + 4],
], 10, 12, { P, tube: 1.8 });
sec("utilities");
tubeItems("utilities.dress", dress, 1.8, { tone: "mid", maxLength: 14, owner: "utilities", limp: true });

sec("controls");
bx(CX1 - 8, CX1 - 5.5, CY1, CY1 + 1.5, 40, 58, { tone: "hi", name: "cabinet.handle", owner: "cabinet", bevel: 0.2 });
for (const z of [22, 76]) bx(CX0 - 1.3, CX0 + 1.1, CY1, CY1 + 1.5, z, z + 7, { tone: "hi", name: "cabinet.hinge", owner: "cabinet", bevel: 0.15 });
bx(CX0 + 7, CX0 + 28, CY1, CY1 + 0.7, 48, 55, { tone: "hi", name: "cabinet.plate", owner: "cabinet", bevel: 0.1 });
// side louvres
for (let i = 0; i < 5; i++) bx(CX1, CX1 + 0.8, CY0 + 6, CY1 - 6, 28 + i * 4, 29.4 + i * 4, { tone: "lo", name: "cabinet.louvre", owner: "cabinet", bevel: 0.1 });

sec("process");
{
  const dir = unit([TIP[0] - BEND[0], TIP[1] - BEND[1], TIP[2] - BEND[2]]);
  for (const s of [0.2, 0.48, 0.76]) {
    const p = [BEND[0] + (TIP[0] - BEND[0]) * s, BEND[1] + (TIP[1] - BEND[1]) * s, BEND[2] + (TIP[2] - BEND[2]) * s];
    const F = G.frameAlong(p, dir);
    disc(F, 0, 1.2, 3.4, { tone: "hi", name: "torch.ring", owner: "torch" });
  }
}

sec("utilities");
const gasHose = G.fillet([[146, 62, 86], [150, 48, 60], [148, 10, 22], [136, -28, 16], [124, -42, 22]], 8, 10, { P, tube: 1.1 });
tubeItems("utilities.gas-hose", gasHose, 1.1, { tone: "mid", maxLength: 12, owner: "utilities", limp: true });


// =============================================================================================
// CELL EQUIPMENT
// =============================================================================================
sec("structure");
function fenceRun(posts, along) {
  for (const [x, y] of posts) {
    bx(x - 1.8, x + 1.8, y - 1.8, y + 1.8, 8, 86, { tone: "mid", name: "fence.post", owner: "fence", bevel: 0.2 });
    bx(x - 3.4, x + 3.4, y - 3.4, y + 3.4, 8, 11.5, { tone: "lo", name: "fence.foot", owner: "fence", bevel: 0.2 });
    cyl(x, y, 2.1, 86, 2.2, { tone: "hi", name: "fence.cap", owner: "fence", steps: 10 });
  }
  for (let i = 0; i < posts.length - 1; i++) {
    const [x0, y0] = posts[i];
    const [x1, y1] = posts[i + 1];
    for (const z of [22, 52, 82]) {
      if (along === "x") bx(Math.min(x0, x1), Math.max(x0, x1), y0 - 1.1, y0 + 1.1, z, z + 1.8, { tone: "hi", name: "fence.rail", owner: "fence", bevel: 0.1 });
      else bx(x0 - 1.1, x0 + 1.1, Math.min(y0, y1), Math.max(y0, y1), z, z + 1.8, { tone: "hi", name: "fence.rail", owner: "fence", bevel: 0.1 });
    }
    const lines = [];
    if (along === "x") {
      const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 7));
      for (let k = 1; k < n; k++) {
        const x = x0 + (x1 - x0) * (k / n);
        lines.push([[x, y0, 16], [x, y0, 82]]);
      }
      for (let z = 20; z < 82; z += 6) lines.push([[x0, y0, z], [x1, y0, z]]);
    } else {
      const n = Math.max(4, Math.round(Math.abs(y1 - y0) / 7));
      for (let k = 1; k < n; k++) {
        const y = y0 + (y1 - y0) * (k / n);
        lines.push([[x0, y, 16], [x0, y, 82]]);
      }
      for (let z = 20; z < 82; z += 6) lines.push([[x0, y0, z], [x0, y1, z]]);
    }
    bx(along === "x" ? x0 : x0 - 0.3, along === "x" ? x0 + 0.4 : x0 + 0.3, along === "x" ? y0 - 0.3 : y0, along === "x" ? y0 + 0.3 : y0 + 0.4, 16, 16.4, {
      tone: "lo",
      name: "fence.mesh",
      owner: "fence",
      bevel: 0,
      extra: Ln(segs(lines), { tone: "lo" }),
    });
  }
}
fenceRun([[-142, -100], [-78, -100], [-14, -100], [50, -100], [114, -100], [150, -100]], "x");
fenceRun([[-142, -100], [-142, -42], [-142, 16], [-142, 74]], "y");

sec("utilities");
{
  const mid = [(SH[0] + ELB[0]) / 2 + 2, (SH[1] + ELB[1]) / 2, (SH[2] + ELB[2]) / 2];
  bx(ELB[0] - 28, ELB[0] - 8, ELB[1] + 8, ELB[1] + 26, ELB[2] - 10, ELB[2] + 12, {
    tone: "mid",
    name: "feeder.housing",
    owner: "feeder",
    bevel: 0.5,
    r: 1,
    extra: Ln(rectY(mid[1] + 24, mid[0] - 3, mid[0] + 10, mid[2] - 3, mid[2] + 8), { tone: "faint" }),
  });
  cylY(ELB[1] + 26, ELB[1] + 34, ELB[0] - 18, ELB[2] + 1, 9, { tone: "hi", name: "feeder.spool", owner: "feeder" });
  cylY(ELB[1] + 34, ELB[1] + 36, ELB[0] - 18, ELB[2] + 1, 2.6, { tone: "mid", name: "feeder.hub", owner: "feeder" });
  const conduit = G.fillet([
    [mid[0] - 16, mid[1] + 8, mid[2] + 12],
    [ELB[0] + 8, ELB[1] + 12, ELB[2] + 1],
    [WRI[0], WRI[1] + 10, WRI[2] + 6],
    [NECK[0] + 1, NECK[1] + 6, NECK[2] + 3],
    [BEND[0], BEND[1] + 3, BEND[2] + 2],
  ], 8, 10, { P, tube: 1.5 });
  tubeItems("utilities.feeder-conduit", conduit, 1.5, { tone: "mid", maxLength: 12, owner: "utilities", limp: true });
}

// fume hood
const HX = 46, HY = 22;
bx(HX - 30, HX + 32, HY - 26, HY + 28, 112, 118, { tone: "mid", name: "hood.canopy", owner: "hood", bevel: 0.5 });
bx(HX - 26, HX + 28, HY - 22, HY + 24, 106, 112, { tone: "lo", name: "hood.skirt", owner: "hood", bevel: 0.3 });
for (const x of [HX - 22, HX + 22]) bx(x - 1.2, x + 1.2, HY - 28, HY - 24, 118, 148, { tone: "hi", name: "hood.hanger", owner: "hood", bevel: 0.1 });
bx(HX - 30, HX + 32, HY - 32, HY - 24, 146, 151, { tone: "mid", name: "hood.support", owner: "hood", bevel: 0.2 });
cyl(HX + 2, HY - 4, 7, 118, 20, { tone: "mid", name: "hood.riser", owner: "hood", steps: 20 });
cyl(HX + 2, HY - 4, 8.2, 136, 3, { tone: "hi", name: "hood.flange", owner: "hood", steps: 20 });
const duct = G.fillet([[HX + 2, HY - 4, 139], [HX + 2, HY - 4, 156], [HX + 2, HY - 46, 156], [HX + 2, -96, 156]], 8, 10, { P, tube: 6.5 });
tubeItems("utilities.duct", duct, 6.5, { tone: "mid", maxLength: 18, owner: "hood" });

// torch cleaner
sec("process");
bx(-34, -12, 62, 84, 8, 12, { tone: "lo", name: "cleaner.base", owner: "cleaner", bevel: 0.3 });
bx(-32, -14, 64, 82, 12, 34, { tone: "mid", name: "cleaner.body", owner: "cleaner", bevel: 0.4, extra: Ln(rectY(82, -29, -17, 16, 30), { tone: "faint" }) });
cyl(-23, 73, 6, 34, 7, { tone: "hi", name: "cleaner.cup", owner: "cleaner", steps: 18 });
cyl(-23, 73, 3.2, 38, 5, { tone: "lo", name: "cleaner.bore", owner: "cleaner", steps: 14 });
bx(-31, -27, 66, 70, 34, 46, { tone: "hi", name: "cleaner.reamer", owner: "cleaner", bevel: 0.2 });

// light curtain
sec("controls");
for (const x of [-46, 104]) {
  bx(x - 2.2, x + 2.2, 94, 99, 8, 76, { tone: "mid", name: "curtain.post", owner: "curtain", bevel: 0.2 });
  bx(x - 3.4, x + 3.4, 92.5, 100.5, 8, 11, { tone: "lo", name: "curtain.foot", owner: "curtain", bevel: 0.2 });
  for (let z = 16; z < 72; z += 7) bx(x - 0.7, x + 0.7, 98.6, 99.4, z, z + 1.4, { tone: "hi", name: "curtain.lens", owner: "curtain", bevel: 0.05 });
}
// light tower
cyl(86, -68, 2.2, 96, 8, { tone: "mid", name: "tower.stem", owner: "tower", steps: 12 });
cyl(86, -68, 3.4, 104, 6, { tone: "hi", name: "tower.lamp", owner: "tower", steps: 12 });
cyl(86, -68, 3.4, 110, 6, { tone: "mid", name: "tower.lamp", owner: "tower", steps: 12 });
cyl(86, -68, 3.4, 116, 5, { tone: "hi", name: "tower.lamp", owner: "tower", steps: 12 });

// cable trays
sec("utilities");
bx(-40, 92, -70, -58, 14, 18, { tone: "mid", name: "tray.run", owner: "tray", bevel: 0.2 });
for (const x of [-36, -6, 24, 54, 84]) bx(x - 1, x + 1, -70, -58, 8, 14, { tone: "lo", name: "tray.foot", owner: "tray", bevel: 0.1 });
bx(-46, -38, -64, -18, 14, 18, { tone: "mid", name: "tray.branch", owner: "tray", bevel: 0.2 });
bx(88, 98, -64, -58, 14, 18, { tone: "mid", name: "tray.to-cabinet", owner: "tray", bevel: 0.2 });

// parts rack
sec("structure");
for (const [x, y] of [[-128, 48], [-92, 48], [-128, 86], [-92, 86]]) {
  bx(x - 1.6, x + 1.6, y - 1.6, y + 1.6, 8, 54, { tone: "mid", name: "rack.post", owner: "rack", bevel: 0.15 });
}
bx(-130, -90, 46, 88, 24, 27, { tone: "lo", name: "rack.shelf", owner: "rack", bevel: 0.2 });
bx(-130, -90, 46, 88, 50, 53, { tone: "mid", name: "rack.shelf", owner: "rack", bevel: 0.2 });
for (const [x, y, z] of [[-124, 54, 27], [-110, 54, 27], [-124, 70, 27], [-110, 70, 27], [-118, 62, 53]]) {
  bx(x, x + 12, y, y + 9, z, z + 4, { tone: "hi", name: "rack.part", owner: "part", bevel: 0.2 });
  bx(x, x + 12, y + 6, y + 9, z + 4, z + 12, { tone: "mid", name: "rack.part-flange", owner: "part", bevel: 0.15 });
}

// sensor section so the sprite meta has a lit part: the torch nozzle is lit above.
sec("sensor");
cyl(TIP[0], TIP[1], 1.6, TIP[2] - 1, 2, { tone: "hi", name: "sensor.torch", owner: "torch", steps: 10 });

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = [...halo, ...R.items.map((item) => `<g class="it" data-name="${item.name}" data-section="${item.section}">${item.svg}</g>`)];
writeFigure({
  name: "welding-cell",
  title: "Robotic welding cell",
  svgOpts: {
    width: W,
    height: H,
    label: "A robotic welding cell: a six-axis robot with a welding torch over a fixture holding a clamped part, beside a weld controller cabinet, a wire drum and a shielding-gas cylinder.",
    body,
  },
  plate: {
    fig: "Fig",
    title: "Robotic welding cell",
    hint: "Robot, torch, fixture and weld controller",
    readout: "weld current · wire feed · tip wear",
    keys: [{ mark: "lit", label: "Welding torch" }],
    caption: "A robotic welding cell.",
  },
});
console.log(`items ${R.items.length}`);
try { A.auditOrExit(R, P); } catch (e) { console.error(e); }
