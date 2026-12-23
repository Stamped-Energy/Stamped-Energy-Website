// control-cabinet: floor-standing PLC cabinet, door swung open, with the Stamped edge-gateway tap on the PLC rail.
// One lit part: the edge-gateway module (clipped on the DIN rail next to the PLC, patched to the switch and the CPU).
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const AZ = 62;
const EL = 25;

// ---- cabinet geometry -----------------------------------------------------------------------
const CX = 58; // half width
const CY = 17; // half depth
const ZF = 8; // floor (bottom of walls)
const ZR = 115; // roof underside
const TH = 2.5; // wall thickness
const YP = -13; // front face of the mounting plate

// door: hinged on the front left corner, swung open
const THETA = 140 * DEG;
const DC = [-CX, CY]; // hinge corner
const DD = [Math.cos(THETA), Math.sin(THETA)]; // along the door width
const DO = [-Math.sin(THETA), Math.cos(THETA)]; // outward (outer face) normal
const DN = [-DO[0], -DO[1]]; // inner face normal
const DW = 116;
const DZ0 = 9;
const DZ1 = 114.4;
const dp = (u, v, z) => [DC[0] + u * DD[0] + v * DO[0], DC[1] + u * DD[1] + v * DO[1], z];
const dring = (u0, u1, v0, v1) => [dp(u0, v0, 0), dp(u1, v0, 0), dp(u1, v1, 0), dp(u0, v1, 0)].map(([x, y]) => [x, y]);

const P = k.fitProjection(
  [
    ...k.boxCorners({ x: -CX - 3, y: -CY - 1, w: CX * 2 + 8, d: CY * 2 + 2 }, 0, 120),
    ...[0, DW].flatMap((u) => [DZ0, DZ1].map((z) => dp(u, -4, z))),
    [CX + 4, 0, 60],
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
const seg = (a, b) => k.segment(a, b, P);

const grounded = (s) => Boolean(s.ground) || /^(base|body|door\.slab)/.test(s.name ?? "");
const R = A.recorder(P, { ground: grounded });
const rec = R.solid;

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part") });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 2, bevel = 0.3, extra = "", inner = "", bias = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner, lit }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
// a rectangle in the door frame: u along the door, v out of it, z up
function dbox(u0, u1, v0, v1, z0, z1, { tone = "mid", name = "door.box", owner = "door", extra = "", bevel = 0.2, bias = 0 } = {}) {
  const id = R.nameFor(name);
  const ring = dring(u0, u1, v0, v1);
  const cx = ring.reduce((s, p) => s + p[0], 0) / 4;
  const cy = ring.reduce((s, p) => s + p[1], 0) / 4;
  put([cx, cy, (z0 + z1) / 2], S(k.extrude(ring, z0, z1 - z0, P, { convex: true, bevel }), { tone }) + extra, [rec(A.extruded(ring, z0, z1 - z0, { name: id, owner }))], { bias, name: id });
}
function cyl(cx, cy, r, z0, h, { tone = "mid", name = "cyl", owner, steps = 18, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([cx, cy, z0 + h / 2], S(k.cylinder(cx, cy, r, z0, h, P, steps, 0), { tone }) + extra, [rec(A.cylinder(cx, cy, r, z0, h, { name: id, owner }))], { bias, name: id });
}
function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, {}), { tone }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
}
function tubeItems(name, route, r, { tone = "mid", maxLength = 30, spacing, owner, rims, limp = false, touch, ends = [true, true] } = {}) {
  R.route(name, route, r, { owner: owner ?? name, ends, rims, limp, touch });
  tubePieces(route, r, P, { maxLength, ...(spacing ? { spacing } : {}), caps: true }).forEach((part, index) => put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { name: `${name}:${index}` }));
}
const frontDots = (xs, y, zs, opts = {}) => Dots(xs.flatMap((x) => zs.map((z) => at([x, y, z]))), { size: 0.4, tone: "hi", ...opts });

// =============================================================================================
// BASE: plinth
// =============================================================================================
const PLINTH = { x: -CX + 2, y: -CY + 2, w: CX * 2 - 4, d: CY * 2 - 4, r: 1.5 };
const back = [`<path class="iso-halo" d="${k.haloOf({ x: -CX, y: -CY, w: CX * 2, d: CY * 2, r: 2 }, -3, 11, P)}"/>`];
{
  const slots = [];
  for (let x = -46; x <= 46; x += 7) slots.push(seg([x, PLINTH.y + PLINTH.d, 2.2], [x, PLINTH.y + PLINTH.d, 5.8]));
  const sideSlots = [];
  for (let y = -10; y <= 10; y += 5) sideSlots.push(seg([PLINTH.x + PLINTH.w, y, 2.2], [PLINTH.x + PLINTH.w, y, 5.8]));
  box(PLINTH, 0, ZF, {
    tone: "lo",
    name: "base.plinth",
    steps: 4,
    bevel: 0.8,
    extra: Ln(slots.join("") + sideSlots.join(""), { tone: "faint", free: true }) + Dots(k.corners(PLINTH, 3).map(([x, y]) => at([x, y, ZF])), { size: 0.5, tone: "mid" }),
    inner: Ln(seg([PLINTH.x, PLINTH.y + PLINTH.d, 7], [PLINTH.x + PLINTH.w, PLINTH.y + PLINTH.d, 7]), { tone: "faint" }),
  });
}

// =============================================================================================
// STRUCTURE: enclosure shell, front frame, roof, fan and louvre, eye bolts
// =============================================================================================
const WALLS = [
  { n: "back", plan: { x: -CX, y: -CY, w: CX * 2, d: TH, r: 0 } },
  { n: "left", plan: { x: -CX, y: -CY + TH, w: TH, d: CY * 2 - TH, r: 0 } },
  { n: "right", plan: { x: CX - TH, y: -CY + TH, w: TH, d: CY * 2 - TH, r: 0 } },
];
for (const wl of WALLS) {
  let extra = "";
  let inner = "";
  if (wl.n === "right") {
    // outer side face seams, nameplate
    extra = Ln(seg([CX, -9, ZF], [CX, -9, ZR]) + seg([CX, 12, ZF], [CX, 12, ZR]), { tone: "faint" });
  }
  if (wl.n === "back") inner = Ln(seg([-CX, -CY + TH, 60], [CX, -CY + TH, 60]), { tone: "faint" });
  box(wl.plan, ZF, ZR, { tone: "mid", name: `body.wall-${wl.n}`, owner: "body", steps: 2, bevel: 0.2, extra, inner });
}
// roof
box({ x: -CX - 0.8, y: -CY - 0.8, w: CX * 2 + 1.6, d: CY * 2 + 1.6, r: 1.2 }, ZR, ZR + 3, {
  tone: "mid",
  name: "body.roof",
  owner: "body",
  steps: 3,
  bevel: 0.6,
  extra: Ln(k.planOutline(k.insetPlan({ x: -CX - 0.8, y: -CY - 0.8, w: CX * 2 + 1.6, d: CY * 2 + 1.6, r: 1.2 }, 3), ZR + 3, P, 3), { tone: "faint" }),
});
for (const x of [-40, 40]) {
  cyl(x, -2, 3.4, ZR + 3, 1.4, { tone: "mid", name: "body.eye-base", owner: "body", steps: 14 });
  cyl(x, -2, 1.5, ZR + 4.4, 3.2, { tone: "hi", name: "body.eye-stem", owner: "body", steps: 10 });
}
// front frame: return flange around the door opening
box({ x: -CX + TH, y: CY - 2.5, w: 3, d: 2.5, r: 0 }, ZF + 2, ZR, { tone: "mid", name: "body.frame-l", owner: "body", steps: 1, bevel: 0.2 });
box({ x: CX - TH - 3, y: CY - 2.5, w: 3, d: 2.5, r: 0 }, ZF + 2, ZR, { tone: "mid", name: "body.frame-r", owner: "body", steps: 1, bevel: 0.2 });
box({ x: -CX + TH + 3, y: CY - 2.5, w: CX * 2 - TH * 2 - 6, d: 2.5, r: 0 }, ZR - 3, ZR, { tone: "mid", name: "body.frame-t", owner: "body", steps: 1, bevel: 0.2 });
box({ x: -CX + TH + 3, y: CY - 2.5, w: CX * 2 - TH * 2 - 6, d: 2.5, r: 0 }, ZF + 2, ZF + 5, { tone: "mid", name: "body.frame-b", owner: "body", steps: 1, bevel: 0.2 });

// mounting plate and DIN rails
box({ x: -53, y: -14.5, w: 106, d: 1.5, r: 0 }, 11, 113, {
  tone: "lo",
  name: "body.plate",
  owner: "body",
  steps: 1,
  bevel: 0.2,
  extra: Dots([[-51, 13], [51, 13], [-51, 111], [51, 111], [-51, 62], [51, 62]].map(([x, z]) => at([x, YP, z])), { size: 0.55, tone: "mid" }),
});
const RAILS = { A: 96.5, B: 65, C: 31 };
for (const [row, zc] of Object.entries(RAILS)) {
  const slots = [];
  for (let x = -45; x <= 44; x += 4) slots.push(seg([x, YP + 1, zc - 0.6], [x + 2, YP + 1, zc - 0.6]));
  box({ x: -46.6, y: YP, w: 93.2, d: 1, r: 0 }, zc - 2.25, zc + 2.25, { tone: "mid", name: `body.rail-${row}`, owner: "body", steps: 1, bevel: 0.2, extra: Ln(slots.join(""), { tone: "faint" }) });
}

// left wall inside: protective-earth bar, cabinet thermostat
{
  const lx = -CX + TH;
  box({ x: lx, y: -8, w: 1.4, d: 16, r: 0.2 }, 30, 38, {
    tone: "hi",
    name: "body.pe-bar",
    owner: "body",
    steps: 1,
    bevel: 0.15,
    extra: Dots(Array.from({ length: 6 }, (_, i) => at([lx + 1.4, -6 + i * 2.4, 36.4])), { size: 0.5, tone: "mid" }) + Dots(Array.from({ length: 6 }, (_, i) => at([lx + 1.4, -6 + i * 2.4, 31.6])), { size: 0.5, tone: "mid" }),
  });
  box({ x: lx, y: -3, w: 3.4, d: 6, r: 0.5 }, 74, 86, {
    tone: "mid",
    name: "body.thermostat",
    owner: "body",
    steps: 2,
    bevel: 0.3,
    extra: Dots([at([lx + 3.4, 0, 82]), at([lx + 3.4, 0, 77.5])], { size: 0.8, tone: "hi" }) + Ln(seg([lx + 3.4, -2, 79.8], [lx + 3.4, 2, 79.8]), { tone: "faint" }),
  });
}

// side wall: filter fan (top) and louvre outlet (bottom)
{
  const FAN = { x: CX, y: -10, w: 3, d: 20, r: 1.2 };
  const FF = G.frameOf([CX + 3, 0, 94], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  box(FAN, 82, 106, {
    tone: "mid",
    name: "body.fan-frame",
    owner: "body",
    steps: 3,
    bevel: 0.4,
    extra: Dots([[-8, 84.2], [8, 84.2], [-8, 103.8], [8, 103.8]].map(([y, z]) => at([CX + 3, y, z])), { size: 0.5, tone: "hi" }),
  });
  disc(FF, 0, 0.7, 8.6, {
    tone: "hi",
    name: "body.fan-guard",
    owner: "body",
    extra:
      Ln(G.circleOf(FF, 0.7, 6.6, P, 28) + G.circleOf(FF, 0.7, 4.0, P, 22) + G.circleOf(FF, 0.7, 1.6, P, 14), { tone: "lo" }) +
      Ln(G.spokesOf(FF, 0.7, 1.6, 8.6, 12, P), { tone: "faint" }) +
      Dots([at(G.pointOf(FF, 0.7, 0, 0))], { size: 0.7, tone: "hi" }),
  });
  const LV = { x: CX, y: -10, w: 2.4, d: 20, r: 1 };
  box(LV, 22, 46, { tone: "mid", name: "body.louvre-frame", owner: "body", steps: 3, bevel: 0.4 });
  for (let i = 0; i < 6; i++) {
    const z = 24.4 + i * 3.4;
    box({ x: CX + 2.4, y: -8.6, w: 1.8, d: 17.2, r: 0.4 }, z, z + 1.6, { tone: "mid", name: "body.louvre-slat", owner: "body", steps: 2, bevel: 0.2 });
  }
}
// door hinges: leaf on the frame, leaf on the door, barrel between them
const PIN = dp(-1.0, -3.2, 0);
for (const zc of [24, 62, 100]) {
  box({ x: -57.4, y: CY, w: 4.6, d: 1.1, r: 0.3 }, zc - 5, zc + 5, { tone: "mid", name: "door.hinge-leaf-body", owner: "door", steps: 1, bevel: 0.2, extra: Dots([at([-56.0, CY + 1.1, zc - 3]), at([-56.0, CY + 1.1, zc + 3])], { size: 0.45, tone: "hi" }) });
  cyl(PIN[0], PIN[1], 1.5, zc - 6, 12, { tone: "hi", name: "door.hinge-barrel", owner: "door", steps: 12, extra: Ln(k.ring(PIN[0], PIN[1], 1.5, zc, P, 12), { tone: "faint" }) });
  dbox(-1.4, 3, -3.8, -2.6, zc - 4, zc + 4, { tone: "mid", name: "door.hinge-link" });
  dbox(3, 9, -3.8, 0, zc - 5, zc + 5, { tone: "mid", name: "door.hinge-leaf-door", extra: Dots([at(dp(6, -3.8, zc - 3)), at(dp(6, -3.8, zc + 3))], { size: 0.45, tone: "hi" }) });
}
// door slab with its return flange, gasket and latch rod
dbox(0, DW, 0, 2.5, DZ0, DZ1, { tone: "mid", name: "door.slab", bevel: 0.5 });
dbox(0, 3, -3, 0, DZ0, DZ1, { tone: "mid", name: "door.flange-hinge" });
dbox(DW - 3, DW, -3, 0, DZ0, DZ1, { tone: "mid", name: "door.flange-latch" });
dbox(3, DW - 3, -3, 0, DZ1 - 3, DZ1, { tone: "mid", name: "door.flange-top" });
dbox(3, DW - 3, -3, 0, DZ0, DZ0 + 3, { tone: "mid", name: "door.flange-bottom" });
// gasket: a loop of soft seal on the flange face
dbox(0.8, 2.2, -3.8, -3, DZ0 + 1, DZ1 - 1, { tone: "lo", name: "door.gasket-hinge", bevel: 0 });
dbox(DW - 2.2, DW - 0.8, -3.8, -3, DZ0 + 1, DZ1 - 1, { tone: "lo", name: "door.gasket-latch", bevel: 0 });
dbox(2.2, DW - 2.2, -3.8, -3, DZ1 - 2.2, DZ1 - 0.8, { tone: "lo", name: "door.gasket-top", bevel: 0 });
dbox(2.2, DW - 2.2, -3.8, -3, DZ0 + 0.8, DZ0 + 2.2, { tone: "lo", name: "door.gasket-bottom", bevel: 0 });
// two-point latch rod with guides
dbox(DW - 6.5, DW - 5.2, -4.2, -3, DZ0 + 6, DZ1 - 6, { tone: "hi", name: "door.latch-rod", bevel: 0.1 });
for (const z of [28, 62, 96]) dbox(DW - 8, DW - 3.7, -3, 0, z - 2, z + 2, { tone: "mid", name: "door.latch-guide", extra: Dots([at(dp(DW - 5.85, -3, z))], { size: 0.4, tone: "hi" }) });
dbox(DW - 12, DW - 3.7, -5.4, -4.2, 52, 58, { tone: "hi", name: "door.latch-cam", bevel: 0.1 });

// =============================================================================================
// DOOR DEVICES (rear view): HMI, pilot lights, isolator, schematic pocket
// =============================================================================================
{
  // touch panel, seen from behind: body, clamp tabs, connectors
  {
    const h = { u0: 26, u1: 58, z0: 74, z1: 98 };
    dbox(h.u0, h.u1, -7, 0, h.z0, h.z1, {
      tone: "hi",
      name: "dev.hmi-rear",
      extra:
        Ln([0.2, 0.4, 0.6, 0.8].map((f) => seg(dp(h.u0 + (h.u1 - h.u0) * f, -7, h.z0), dp(h.u0 + (h.u1 - h.u0) * f, -7, h.z1))).join("") + seg(dp(h.u0, -7, (h.z0 + h.z1) / 2), dp(h.u1, -7, (h.z0 + h.z1) / 2)), { tone: "faint", free: "end" }) +
        Dots([[2.5, 2.5], [-2.5, 2.5], [2.5, -2.5], [-2.5, -2.5]].map(([du, dz]) => at(dp(du > 0 ? h.u0 + du : h.u1 + du, -7, dz > 0 ? h.z0 + dz : h.z1 + dz))), { size: 0.5, tone: "mid" }),
    });
    for (const z of [h.z0 + 4, h.z1 - 8]) {
      dbox(h.u0 - 3.5, h.u0, -2, 0, z, z + 4, { tone: "mid", name: "dev.hmi-clamp", extra: Dots([at(dp(h.u0 - 1.75, -2, z + 2))], { size: 0.4, tone: "hi" }) });
      dbox(h.u1, h.u1 + 3.5, -2, 0, z, z + 4, { tone: "mid", name: "dev.hmi-clamp", extra: Dots([at(dp(h.u1 + 1.75, -2, z + 2))], { size: 0.4, tone: "hi" }) });
    }
    dbox(h.u1 - 10, h.u1 - 3, -10.5, -7, h.z0 + 3, h.z0 + 9, { tone: "mid", name: "dev.hmi-connector", extra: Dots([at(dp(h.u1 - 8, -10.5, h.z0 + 6)), at(dp(h.u1 - 5, -10.5, h.z0 + 6))], { size: 0.4, tone: "hi" }) });
    dbox(h.u0 + 4, h.u0 + 12, -10.5, -7, h.z1 - 9, h.z1 - 3, { tone: "mid", name: "dev.hmi-power", extra: Ln(seg(dp(h.u0 + 4, -10.5, h.z1 - 6), dp(h.u0 + 12, -10.5, h.z1 - 6)), { tone: "faint", free: "end" }) });
  }
  // pilot lights and the emergency stop (rear: body, ring nut, terminal tab)
  [[66, 104, 0], [74, 104, 1], [82, 104, 2]].forEach(([u, z, i]) => {
    const F = G.frameAlong(dp(u, 0, z), [DN[0], DN[1], 0]);
    disc(F, 0, 2.2, 3.1, { tone: "mid", name: "dev.lamp-nut", owner: "door", extra: Ln(G.circleOf(F, 2.2, 1.7, P, 12), { tone: "faint" }) });
    disc(F, 2.2, 6.4, 2.0, { tone: "hi", name: "dev.lamp-body", owner: "door", extra: Ln(G.circleOf(F, 6.4, 1.0, P, 10), { tone: "faint" }) });
    if (i === 1) disc(F, 6.4, 8.2, 0.9, { tone: "mid", name: "dev.lamp-tab", owner: "door" });
  });
  {
    const F = G.frameAlong(dp(94, 0, 104), [DN[0], DN[1], 0]);
    disc(F, 0, 2.4, 4.4, { tone: "mid", name: "dev.estop-nut", owner: "door", extra: Dots(G.dotsOf(F, 2.4, 3.4, 6, P, { all: true }), { size: 0.35, tone: "hi" }) });
    disc(F, 2.4, 8, 3.0, { tone: "hi", name: "dev.estop-body", owner: "door", extra: Ln(G.circleOf(F, 8, 1.6, P, 12), { tone: "faint" }) });
    disc(F, 8, 9.6, 1.2, { tone: "mid", name: "dev.estop-contact", owner: "door" });
  }
  // main isolator: rear mechanism and coupling shaft down to the cabinet-side switch
  dbox(94, 106, -5.4, 0, 80, 94, {
    tone: "mid",
    name: "dev.isolator-body",
    extra: Dots([at(dp(96, -5.4, 82)), at(dp(104, -5.4, 82)), at(dp(96, -5.4, 92)), at(dp(104, -5.4, 92))], { size: 0.45, tone: "hi" }) + Ln(seg(dp(94, -5.4, 87), dp(106, -5.4, 87)), { tone: "faint", free: "end" }),
  });
  {
    const F = G.frameAlong(dp(100, -5.4, 87), [DN[0], DN[1], 0]);
    disc(F, 0, 6, 1.1, { tone: "hi", name: "dev.isolator-shaft", owner: "door" });
    disc(F, 6, 7.4, 1.8, { tone: "mid", name: "dev.isolator-collar", owner: "door", extra: Dots(G.dotsOf(F, 7.4, 1.2, 3, P, { all: true }), { size: 0.35, tone: "hi" }) });
  }
  // schematic pocket with a drawing standing out of it
  dbox(33, 67, -0.7, 0, 24, 47, {
    tone: "hi",
    name: "dev.schematic-sheet",
    bevel: 0,
    extra: Ln([30, 32.5, 35, 37.5, 40, 42.5, 45].map((z) => seg(dp(36, -0.7, z), dp(64 - (z % 3) * 4, -0.7, z))).join(""), { tone: "faint", free: true }),
  });
  dbox(31, 69, -1.9, -0.7, 22, 36, { tone: "mid", name: "dev.schematic-pocket", extra: Ln(seg(dp(31, -1.9, 30), dp(69, -1.9, 30)), { tone: "faint" }) });
  dbox(31, 32.6, -1.9, 0, 36, 37.4, { tone: "mid", name: "dev.schematic-tab-l", bevel: 0 });
  dbox(67.4, 69, -1.9, 0, 36, 37.4, { tone: "mid", name: "dev.schematic-tab-r", bevel: 0 });
}
// =============================================================================================
// WIRING: ducts, gland plate, glands, field cables
// =============================================================================================
function duct(name, x0, x1, z0, z1, { vertical = false, cover = null } = {}) {
  const d = 7;
  const y1 = YP + d;
  const slots = [];
  if (!vertical) {
    for (let x = x0 + 1.6; x < x1 - 1; x += 2.6) {
      slots.push(seg([x, y1, z0 + 0.4], [x, y1, z0 + 2.2]), seg([x, y1, z1 - 2.2], [x, y1, z1 - 0.4]));
    }
  } else {
    for (let z = z0 + 1.6; z < z1 - 1; z += 2.6) slots.push(seg([x0 + 0.4, y1, z], [x0 + 2.0, y1, z]), seg([x1 - 2.0, y1, z], [x1 - 0.4, y1, z]));
  }
  box({ x: x0, y: YP, w: x1 - x0, d, r: 0 }, z0, z1, { tone: "mid", name: `wire.${name}`, owner: "wire", steps: 1, bevel: 0.25, extra: Ln(slots.join(""), { tone: "lo" }) });
  if (cover) {
    const [c0, c1] = cover;
    if (!vertical) box({ x: c0, y: y1, w: c1 - c0, d: 0.9, r: 0 }, z0 + 0.6, z1 - 0.6, { tone: "hi", name: `wire.${name}-cover`, owner: "wire", steps: 1, bevel: 0.15, extra: Ln(seg([c0, y1 + 0.9, (z0 + z1) / 2], [c1, y1 + 0.9, (z0 + z1) / 2]), { tone: "faint", free: "end" }) });
    else box({ x: x0 + 0.6, y: y1, w: x1 - x0 - 1.2, d: 0.9, r: 0 }, c0, c1, { tone: "hi", name: `wire.${name}-cover`, owner: "wire", steps: 1, bevel: 0.15 });
  }
}
duct("duct-v-left", -52.8, -46.6, 24, 113, { vertical: true, cover: [58, 100] });
duct("duct-v-right", 46.6, 52.8, 24, 113, { vertical: true, cover: [58, 100] });
duct("duct-top", -46.6, 46.6, 107, 113, { cover: [-30, 30] });
duct("duct-1", -46.6, 46.6, 80, 87, { cover: [-34, 34] });
duct("duct-2", -46.6, 46.6, 43, 50, { cover: [-34, 34] });

// gland plate (cabinet floor), glands with lock nut and seal nut, cables rising to the strips and ducts
box({ x: -CX + TH, y: -CY + TH, w: CX * 2 - TH * 2, d: CY * 2 - TH - 0, r: 0 }, ZF, 10, {
  tone: "lo",
  name: "wire.gland-plate",
  owner: "wire",
  steps: 1,
  bevel: 0.3,
  extra: Dots([[-52, -10], [52, -10], [-52, 14], [52, 14]].map(([x, y]) => at([x, y, 10])), { size: 0.55, tone: "mid" }) + Ln(k.planOutline(k.insetPlan({ x: -CX + TH, y: -CY + TH, w: CX * 2 - TH * 2, d: CY * 2 - TH, r: 0 }, 3), 10, P, 1), { tone: "faint" }),
});
function gland(x, y, rBody, h, rCable, zTop) {
  cyl(x, y, rBody + 0.7, 10, 1.8, { tone: "mid", name: "wire.gland-lock", owner: `gland@${x}`, steps: 6, extra: Ln(k.ring(x, y, rBody - 0.4, 11.8, P, 10), { tone: "faint" }) });
  cyl(x, y, rBody, 11.8, h - 1.8 - 3, { tone: "hi", name: "wire.gland-body", owner: `gland@${x}`, steps: 14 });
  cyl(x, y, rBody + 0.5, 10 + h - 3, 3, { tone: "mid", name: "wire.gland-dome", owner: `gland@${x}`, steps: 6, extra: Ln(k.ring(x, y, rCable + 0.5, 10 + h, P, 10), { tone: "faint" }) });
  const top = 10 + h;
  tubeItems(`wire.cable@${x}`, [[x, y, top], [x, y, zTop]], rCable, { tone: "mid", owner: `wire.cable@${x}`, rims: [rCable, rCable], maxLength: 40, spacing: 1.2 });
}
gland(11.4, -7.5, 2.9, 7, 1.3, 22);
gland(22.2, -7.5, 2.9, 7, 1.3, 22);
gland(33.0, -7.5, 2.9, 7, 1.3, 22);
gland(-49.7, -8.5, 3.4, 7.4, 2.0, 24);
gland(49.7, -8.5, 3.4, 7.4, 2.0, 24);

// =============================================================================================
// POWER: main breaker, MCBs, PSU, safety relay (row A)
// =============================================================================================
{
  const z0 = 88;
  const z1 = 105;
  const y0 = YP + 1;
  const mod = (name, x0, w, d, { tone = "mid", zb = z0, zt = z1, extra = "" } = {}) => {
    box({ x: x0, y: y0, w, d, r: 0.6 }, zb, zt, { tone, name, steps: 2, bevel: 0.35, extra });
    return y0 + d;
  };
  // main breaker (3 poles) with big handle
  {
    const x0 = -44;
    const w = 15;
    const y1 = mod("pwr.main-breaker", x0, w, 11, {
      extra: Ln([1, 2].map((i) => seg([x0 + (w / 3) * i, y0 + 11, z0], [x0 + (w / 3) * i, y0 + 11, z1])).join(""), { tone: "faint" }) + Dots([0, 1, 2].map((i) => at([x0 + (w / 3) * (i + 0.5), y0 + 3, z1])), { size: 0.5, tone: "hi" }),
    });
    box({ x: x0 + 4, y: y1, w: 7, d: 3.4, r: 0.6 }, 94, 100, { tone: "hi", name: "pwr.breaker-handle", steps: 2, bevel: 0.4, extra: Ln(seg([x0 + 4, y1 + 3.4, 97], [x0 + 11, y1 + 3.4, 97]), { tone: "faint", free: "end" }) });
  }
  // six single-pole MCBs
  for (let i = 0; i < 6; i++) {
    const x0 = -28.4 + i * 5.3;
    const y1 = mod("pwr.mcb", x0, 5, 9.5, { extra: Dots([at([x0 + 2.5, y0 + 3, z1]), at([x0 + 2.5, y0 + 3, z0])], { size: 0.45, tone: "hi" }) });
    box({ x: x0 + 1.2, y: y1, w: 2.6, d: 1.5, r: 0.3 }, 95.5, 100.5, { tone: "hi", name: "pwr.mcb-toggle", steps: 1, bevel: 0.2 });
    box({ x: x0 + 0.8, y: y1, w: 3.4, d: 0.5, r: 0.1 }, 90, 93, { tone: "lo", name: "pwr.mcb-label", steps: 1, bevel: 0 });
  }
  // power supply with vent slots, trimmer and status LEDs
  {
    const x0 = 5;
    const w = 20;
    const yf = y0 + 12;
    mod("pwr.psu", x0, w, 12, {
      tone: "hi",
      extra:
        Ln([0, 1, 2, 3, 4].map((i) => seg([x0 + 2, yf, 100.6 - i * 1.5], [x0 + w - 2, yf, 100.6 - i * 1.5])).join(""), { tone: "faint", free: true }) +
        Ln(seg([x0, yf, 92.6], [x0 + w, yf, 92.6]) + seg([x0, yf, 90], [x0 + w, yf, 90]), { tone: "faint", free: "end" }) +
        Dots([at([x0 + 4, yf, 91.3]), at([x0 + 7, yf, 91.3]), at([x0 + w - 4, yf, 91.3])], { size: 0.5, tone: "mid" }) +
        Dots([at([x0 + 3, y0 + 3, z1]), at([x0 + 6, y0 + 3, z1]), at([x0 + w - 3, y0 + 3, z1]), at([x0 + w - 6, y0 + 3, z1])], { size: 0.5, tone: "mid" }),
    });
  }
  // safety relay
  {
    const x0 = 27.5;
    const w = 9;
    mod("pwr.safety-relay", x0, w, 10, { extra: Dots([at([x0 + 2.4, y0 + 10, 101]), at([x0 + 4.5, y0 + 10, 101]), at([x0 + 6.6, y0 + 10, 101]), at([x0 + 3.4, y0 + 10, 92]), at([x0 + 5.8, y0 + 10, 92])], { size: 0.42, tone: "hi" }) + Ln(seg([x0, y0 + 10, 97], [x0 + w, y0 + 10, 97]), { tone: "faint", free: "end" }) });
  }
  box({ x: 38.5, y: y0, w: 1.8, d: 8, r: 0.3 }, 92, 100, { tone: "hi", name: "pwr.end-clamp", steps: 1, bevel: 0.2, extra: Dots([at([39.4, y0 + 8, 96])], { size: 0.4, tone: "mid" }) });
}

// =============================================================================================
// PLC: CPU and five I/O cards (row B)
// =============================================================================================
{
  const zb = 54;
  const zt = 76;
  const y0 = YP + 1;
  const port = (x0, y1, z0) => {
    box({ x: x0, y: y1, w: 3.6, d: 0.8, r: 0.2 }, z0, z0 + 2.6, {
      tone: "hi",
      name: "plc.cpu-port",
      steps: 1,
      bevel: 0,
      extra: Ln(k.planOutline({ x: x0 + 0.6, y: y1 + 0.8, w: 2.4, d: 0.0001, r: 0 }, z0, P, 1), { tone: "faint" }) + Dots([at([x0 + 1.8, y1 + 0.8, z0 + 1.3])], { size: 0.45, tone: "lo" }),
    });
  };
  // CPU
  {
    const x0 = -22;
    const w = 14;
    const y1 = y0 + 10;
    box({ x: x0, y: y0, w, d: 10, r: 0.6 }, zb, zt, {
      tone: "hi",
      name: "plc.cpu",
      steps: 2,
      bevel: 0.35,
      extra:
        Ln(k.planOutline({ x: x0 + 1.2, y: y1, w: w - 2.4, d: 0.0001, r: 0 }, 66, P, 1), { tone: "faint" }) +
        Ln(seg([x0 + 1.5, y1, 71], [x0 + w - 1.5, y1, 71]) + seg([x0 + 1.5, y1, 63.4], [x0 + w - 1.5, y1, 63.4]) + seg([x0 + 1.5, y1, 71], [x0 + 1.5, y1, 63.4]) + seg([x0 + w - 1.5, y1, 71], [x0 + w - 1.5, y1, 63.4]), { tone: "lo" }) +
        Dots([0, 1, 2, 3].map((i) => at([x0 + 2.4 + i * 3, y1, 73.6])), { size: 0.45, tone: "mid" }) +
        Dots([at([x0 + 3, y1, 61]), at([x0 + w - 3, y1, 61])], { size: 0.55, tone: "mid" }) +
        Dots([at([x0 + 3, y0 + 3, zt]), at([x0 + w - 3, y0 + 3, zt])], { size: 0.45, tone: "mid" }),
    });
    port(x0 + 1.6, y1, 55.2);
    port(x0 + 8.8, y1, 55.2);
  }
  // I/O cards
  for (let i = 0; i < 5; i++) {
    const x0 = -7 + i * 9.4;
    const w = 9;
    const y1 = y0 + 9.5;
    box({ x: x0, y: y0, w, d: 9.5, r: 0.5 }, zb, zt, {
      tone: "mid",
      name: "plc.io-card",
      steps: 2,
      bevel: 0.3,
      extra:
        Dots(Array.from({ length: 8 }, (_, j) => at([x0 + 1.4 + (j % 4) * 2 + (j > 3 ? 0 : 0), y1, j > 3 ? 72.2 : 74])), { size: 0.38, tone: "hi" }) +
        Ln(seg([x0, y1, 70.2], [x0 + w, y1, 70.2]), { tone: "faint", free: "end" }),
    });
    // removable front connector with terminal clips
    box({ x: x0 + 0.8, y: y1, w: w - 1.6, d: 1.6, r: 0.3 }, 56, 68.5, {
      tone: "lo",
      name: "plc.io-connector",
      steps: 1,
      bevel: 0.2,
      extra:
        Dots(Array.from({ length: 12 }, (_, j) => at([x0 + 2.4 + (j % 2) * 4, y1 + 1.6, 57.6 + Math.floor(j / 2) * 2])), { size: 0.4, tone: "hi" }) +
        Ln(seg([x0 + 4.5, y1 + 1.6, 56], [x0 + 4.5, y1 + 1.6, 68.5]), { tone: "faint" }),
    });
  }
  // bus end cover and rail end clamp
  box({ x: 40.2, y: y0, w: 1.6, d: 9.5, r: 0.3 }, zb, zt, { tone: "hi", name: "plc.end-cover", steps: 1, bevel: 0.2 });
  box({ x: 43.3, y: y0, w: 1.8, d: 8, r: 0.3 }, 61, 69, { tone: "hi", name: "plc.end-clamp", steps: 1, bevel: 0.2, extra: Dots([at([44.2, y0 + 8, 65])], { size: 0.4, tone: "mid" }) });
}

// =============================================================================================
// NETWORK: Ethernet switch (row C)
// =============================================================================================
{
  const x0 = -44;
  const w = 14;
  const y0 = YP + 1;
  const y1 = y0 + 10;
  box({ x: x0, y: y0, w, d: 10, r: 0.6 }, 22, 40, {
    tone: "mid",
    name: "net.switch",
    steps: 2,
    bevel: 0.35,
    extra:
      Dots(Array.from({ length: 8 }, (_, j) => at([x0 + 2 + j * 1.4, y1, 32])), { size: 0.34, tone: "hi" }) +
      Ln(seg([x0, y1, 29.6], [x0 + w, y1, 29.6]) + seg([x0, y1, 25.5], [x0 + w, y1, 25.5]), { tone: "faint", free: "end" }) +
      Dots([at([x0 + 3, y0 + 3, 40]), at([x0 + 11, y0 + 3, 40])], { size: 0.45, tone: "hi" }),
  });
  for (let i = 0; i < 4; i++) {
    const px = -43.1 + i * 3.2;
    box({ x: px, y: y1, w: 2.6, d: 0.8, r: 0.1 }, 35.9, 38.5, { tone: "hi", name: "net.switch-port", steps: 1, bevel: 0, extra: Dots([at([px + 1.3, y1 + 0.8, 37.2])], { size: 0.4, tone: "lo" }) });
  }
  box({ x: -28.2, y: y0, w: 1.8, d: 8, r: 0.3 }, 26, 36, { tone: "hi", name: "net.end-clamp", steps: 1, bevel: 0.2 });
}

// =============================================================================================
// TERMINALS: relays on sockets, terminal blocks with number marker dots (row C)
// =============================================================================================
{
  const y0 = YP + 1;
  for (let i = 0; i < 5; i++) {
    const x0 = -25.4 + i * 6.4;
    box({ x: x0, y: y0, w: 6, d: 9.5, r: 0.4 }, 22, 29.5, {
      tone: "lo",
      name: "term.relay-socket",
      steps: 1,
      bevel: 0.25,
      extra: Dots([at([x0 + 1.5, y0 + 9.5, 24.5]), at([x0 + 4.5, y0 + 9.5, 24.5]), at([x0 + 1.5, y0 + 9.5, 27.2]), at([x0 + 4.5, y0 + 9.5, 27.2])], { size: 0.4, tone: "hi" }),
    });
    box({ x: x0 + 0.4, y: y0 + 0.4, w: 5.2, d: 8.7, r: 0.5 }, 29.5, 41, {
      tone: "mid",
      name: "term.relay",
      steps: 2,
      bevel: 0.35,
      extra:
        Dots([at([x0 + 2.2, y0 + 9.1, 38.5]), at([x0 + 3.9, y0 + 9.1, 38.5])], { size: 0.42, tone: "hi" }) +
        Ln(seg([x0 + 0.4, y0 + 9.1, 34.4], [x0 + 5.6, y0 + 9.1, 34.4]) + seg([x0 + 0.4, y0 + 9.1, 32.4], [x0 + 5.6, y0 + 9.1, 32.4]), { tone: "faint", free: "end" }),
    });
  }
  // terminal blocks: 10 strips with screw dots, entry slots and marker dots (1 to 3 per marker)
  for (let i = 0; i < 10; i++) {
    const x0 = 6 + i * 3.6;
    const cx = x0 + 1.8;
    const group = i % 5 === 0 || i % 5 === 4;
    box({ x: x0, y: y0, w: 3.5, d: 9, r: 0.3 }, 22, 41.5, {
      tone: i % 5 === 4 ? "hi" : "mid",
      name: "term.block",
      steps: 1,
      bevel: 0.25,
      extra:
        Dots([at([cx, y0 + 9, 36.6]), at([cx, y0 + 9, 27.0])], { size: 0.62, tone: "hi" }) +
        Ln(seg([cx - 1.0, y0 + 9, 32.6], [cx + 1.0, y0 + 9, 32.6]) , { tone: "faint" }) +
        Dots(Array.from({ length: (i % 3) + 1 }, (_, j) => at([cx - ((i % 3) * 0.55) / 2 + j * 0.6, y0 + 9, 39.8])), { size: 0.26, tone: "lo" }) +
        (group ? Dots([at([cx, y0 + 4, 41.5])], { size: 0.4, tone: "hi" }) : ""),
    });
  }
  box({ x: 42.2, y: y0, w: 1.4, d: 9, r: 0.2 }, 22, 41.5, { tone: "hi", name: "term.end-plate", steps: 1, bevel: 0.15 });
  box({ x: 44.2, y: y0, w: 1.8, d: 8, r: 0.3 }, 26, 36, { tone: "hi", name: "term.end-clamp", steps: 1, bevel: 0.2 });
}

// =============================================================================================
// THE LIT PART: Stamped edge-gateway tap (row B, left of the PLC), with antenna and two patch cables
// =============================================================================================
{
  const x0 = -44;
  const w = 20;
  const y0 = YP + 1;
  const y1 = y0 + 14; // protrudes past the neighbours so it reads as an add-on
  const zb = 52.5;
  const zt = 77.5;
  const lit = true;
  box({ x: x0, y: y0, w, d: 14, r: 0.9 }, zb, zt, {
    tone: "hi",
    lit,
    name: "gw.body",
    steps: 3,
    bevel: 0.5,
    extra:
      Ln(k.planOutline({ x: x0 + 1.4, y: y1, w: w - 2.8, d: 0.0001, r: 0 }, 66, P, 1), { tone: "faint" }) +
      Ln([seg([x0 + 2, y1, 70], [x0 + w - 2, y1, 70]), seg([x0 + 2, y1, 62.5], [x0 + w - 2, y1, 62.5]), seg([x0 + 2, y1, 70], [x0 + 2, y1, 62.5]), seg([x0 + w - 2, y1, 70], [x0 + w - 2, y1, 62.5])].join(""), { tone: "lo" }) +
      Dots(Array.from({ length: 6 }, (_, j) => at([x0 + 2.8 + j * 2.9, y1, 74.4])), { size: 0.55, tone: "hi" }) +
      Ln(Array.from({ length: 7 }, (_, j) => seg([x0 + 4.5 + j * 1.8, y0 + 3, zt], [x0 + 4.5 + j * 1.8, y1 - 3, zt])).join(""), { tone: "lo", free: true }) +
      Ln(seg([x0, y1, 67.6], [x0 + w, y1, 67.6]), { tone: "faint", free: "end" }),
  });
  // two RJ45 ports
  const PORTS = [-38.6, -27.6];
  PORTS.forEach((px) => {
    box({ x: px - 2, y: y1, w: 4, d: 1.0, r: 0.2 }, 55.2, 58, {
      tone: "mid",
      name: "gw.port",
      steps: 1,
      bevel: 0,
      extra: Dots([at([px, y1 + 1.0, 56.6])], { size: 0.5, tone: "lo" }) + Ln(k.planOutline({ x: px - 1.3, y: y1 + 1.0, w: 2.6, d: 0.0001, r: 0 }, 55.7, P, 1), { tone: "faint" }),
    });
  });
  // DIN-rail release latch under the body
  box({ x: x0 + 7, y: y1 - 3, w: 6, d: 3, r: 0.3 }, 50.2, zb, { tone: "hi", name: "gw.latch", steps: 1, bevel: 0.15, extra: Dots([at([x0 + 10, y1, 51.3])], { size: 0.4, tone: "mid" }) });
  // antenna: stub base and rubber duck
  cyl(-33, -3, 1.9, zt, 1.4, { tone: "mid", name: "gw.antenna-base", steps: 8 });
  cyl(-33, -3, 1.0, zt + 1.4, 6.5, { tone: "hi", name: "gw.antenna", steps: 10 });
  // patch cable A: gateway port to the switch; patch cable B: gateway port to the CPU
  const routeA = G.fillet([[PORTS[0], y1 + 1.0, 56.6], [PORTS[0], y1 + 6, 56.6], [PORTS[0], y1 + 6, 37.2], [PORTS[0], -2 + 0.8, 37.2]], 2.6, 12, { P, tube: 0.65 });
  tubeItems("gw.patch-switch", routeA, 0.65, { tone: "hi", owner: "gw.patch-switch", rims: [1.1, 1.1], maxLength: 30, spacing: 1, touch: ["gw.port*", "net.switch-port*"] });
  const routeB = G.fillet([[PORTS[1], y1 + 1.0, 56.6], [PORTS[1], y1 + 5, 56.6], [-19.8 + 1.8, y1 + 5, 56.6], [-19.8 + 1.8, -2 + 0.8, 56.6]], 2.6, 12, { P, tube: 0.65 });
  tubeItems("gw.patch-plc", routeB, 0.65, { tone: "hi", owner: "gw.patch-plc", rims: [1.1, 1.1], maxLength: 30, spacing: 1, touch: ["gw.port*", "plc.cpu-port*"] });
}

// =============================================================================================
// SETTLE, SECTION, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const SECTION_RULES = [
  [/^gw\./, "sensor"],
  [/^net\./, "network"],
  [/^term\./, "terminals"],
  [/^plc\./, "plc"],
  [/^pwr\./, "power"],
  [/^wire\./, "wiring"],
  [/^dev\./, "door-devices"],
  [/^base\./, "base"],
  [/^(body|door)\./, "structure"],
];
const sectionOf = (name) => (SECTION_RULES.find(([re]) => re.test(name)) ?? [, "UNTAGGED"])[1];
const body = [section("base", back), ...R.items.map((item) => section(sectionOf(item.name), `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));
const parts = R.solids.length + R.tubes.length;

writeFigure({
  name: "control-cabinet",
  title: "Control cabinet",
  states,
  svgOpts: {
    width: W,
    height: H,
    label:
      "A floor-standing PLC control cabinet on a plinth with its door swung open on three hinges. The inside of the door carries the rear of a touch panel, pilot lights, a main isolator and a schematic pocket. Inside, DIN rails carry a main breaker, miniature breakers, a power supply, a PLC CPU with I/O cards, relays, terminal blocks and an Ethernet switch, between slotted wiring ducts, with cable glands on the floor plate and a filter fan and louvre on the side wall. One highlighted DIN-rail edge gateway sits next to the PLC with two patch cables to the CPU and the switch.",
    body,
  },
  plate: {
    fig: "Fig 18",
    title: "Control cabinet",
    hint: "PLC cabinet with the door open",
    readout: "Edge gateway · 2 ports linked · read-only tap",
    keys: [
      { mark: "lit", label: "Edge-gateway tap: plugs into the PLC and switch, the twin reads from here" },
      { mark: "raised", label: "Existing PLC, I/O, power and wiring: left untouched" },
    ],
    caption:
      "A standard PLC cabinet, door open. The Stamped edge gateway clips onto the PLC rail and takes one patch cable to the switch and one to the CPU, so the twin reads plant data from the controls already there. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
