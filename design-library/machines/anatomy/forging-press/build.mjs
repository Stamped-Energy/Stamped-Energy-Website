// Four-column hydraulic forging press on a pit foundation, with its power unit, ladder and pendant.
// One lit part: the main-cylinder pressure transducer. Static rest pose.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const WIDTH = 760;
const HEIGHT = 620;
const P = k.fitProjection(
  [
    [-185, -150, 0], [300, -150, 0], [300, 14, 0], [170, 172, 0], [-185, 172, 0],
    [-100, -80, 440], [100, 80, 440], [-160, 60, 400],
  ],
  WIDTH,
  HEIGHT,
  { pad: 30, azimuth: 58, elevation: 34 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);

// ---------- painter: items ordered by separating planes, falling back to depth ----------
const items = [];
let SEC = "base"; // recolourable section for everything add()ed next (see SEC = ... below)
const [VX, VY] = k.towardViewer(P);
function add(svg, b, name = "") {
  const sc = [];
  for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) sc.push(at([x, y, z]));
  items.push({
    sec: SEC,
    svg,
    b,
    name,
    s: [Math.min(...sc.map((p) => p[0])), Math.min(...sc.map((p) => p[1])), Math.max(...sc.map((p) => p[0])), Math.max(...sc.map((p) => p[1]))],
    key: k.depthOf([(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], P),
  });
}
function sortItems() {
  const n = items.length;
  const out = Array.from({ length: n }, () => new Set());
  const indeg = new Array(n).fill(0);
  const E = 0.02;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const a = items[i], c = items[j];
      if (a.s[2] < c.s[0] || c.s[2] < a.s[0] || a.s[3] < c.s[1] || c.s[3] < a.s[1]) continue;
      let ab = 0, ba = 0;
      if (a.b[3] <= c.b[0] + E) ab++; else if (c.b[3] <= a.b[0] + E) ba++;
      if (a.b[4] <= c.b[1] + E) ab++; else if (c.b[4] <= a.b[1] + E) ba++;
      if (a.b[5] <= c.b[2] + E) ab++; else if (c.b[5] <= a.b[2] + E) ba++;
      if (ab && !ba) { out[i].add(j); indeg[j]++; }
      else if (ba && !ab) { out[j].add(i); indeg[i]++; }
    }
  const done = new Array(n).fill(false);
  const order = [];
  for (let c = 0; c < n; c++) {
    let pick = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (pick < 0 || items[i].key < items[pick].key)) pick = i;
    if (pick < 0) { cyc++; for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || indeg[i] < indeg[pick] || (indeg[i] === indeg[pick] && items[i].key < items[pick].key))) pick = i; }
    done[pick] = true;
    order.push(pick);
    for (const j of out[pick]) indeg[j]--;
  }
  return order.map((i) => items[i]);
}
let cyc = 0;

// ---------- helpers ----------
const box = (plan, z, h, style = {}, { steps = 3, bevel = 0.5, extra = "", inner = "", pad = 0 } = {}) => {
  add(S(k.slabOf(plan, z, h, P, steps, bevel), { tone: "mid", ...style, inner }) + extra, [plan.x - pad, plan.y - pad, z, plan.x + plan.w + pad, plan.y + plan.d + pad, z + h]);
};
const cyl = (cx, cy, r, z, h, style = {}, { steps = 28, bevel = 0, extra = "", inner = "" } = {}) => {
  add(S(k.cylinder(cx, cy, r, z, h, P, steps, bevel), { tone: "mid", ...style, inner }) + extra, [cx - r, cy - r, z, cx + r, cy + r, z + h]);
};
const hex = (cx, cy, r, z, h, style = {}, extra = "") => {
  add(S(k.extrude(k.circleRing(cx, cy, r, 6), z, h, P, { bevel: 0.7 }), { tone: "mid", ...style }) + L(k.ring(cx, cy, r * 0.58, z + h, P, 20), { tone: "faint" }) + extra, [cx - r, cy - r, z, cx + r, cy + r, z + h]);
};
function bbLathe(F, pr) {
  let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const [s, r] of pr) for (let a = 0; a < 16; a++) {
    const p = G.pointOf(F, s, r, (a / 16) * Math.PI * 2);
    b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.min(b[2], p[2]), Math.max(b[3], p[0]), Math.max(b[4], p[1]), Math.max(b[5], p[2])];
  }
  return b;
}
function turned(F, profile, style = {}, { extra = "", inner = "", bevel = 0, smooth, steps } = {}) {
  const opts = { bevel };
  if (smooth !== undefined) opts.smooth = smooth;
  if (steps) opts.steps = steps;
  add(S(G.solidOf(profile, F, P, opts), { tone: "mid", ...style, inner }) + extra, bbLathe(F, profile));
}
function discAt(centre, axis, s0, s1, r, style = {}, extra = "", opts = {}) {
  const F = G.frameAlong(centre, axis);
  add(S(G.disc(s0, s1, r, F, P, opts), { tone: "mid", ...style }) + extra, bbLathe(F, [[s0, r], [s1, r]]));
  return F;
}
const facing = (axis) => G.dot3(G.unit3(axis), G.viewOf(P)) > 0.12;
function ball(c, r, style = {}) {
  add(S(G.sphereOf(c, r, P, { steps: G.stepsFor(r, 32) }), { tone: "mid", ...style }), [c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r]);
}
function flange(centre, axis, r, t, tone = "mid", bolts = 0) {
  const F = G.frameAlong(centre, axis);
  const s = G.dot3(F.a, G.viewOf(P)) > 0 ? t / 2 : -t / 2;
  const dots = bolts && Math.abs(G.dot3(F.a, G.viewOf(P))) > 0.12 ? D(G.dotsOf(F, s, r * 0.74, bolts, P, { all: true }), { size: 0.4, tone: "mid" }) : "";
  add(S(G.disc(-t / 2, t / 2, r, F, P), { tone }) + dots, bbLathe(F, [[-t / 2, r], [t / 2, r]]));
}
function pipe(control, r, { tone = "mid", flanges = [true, true], bend = 2.6, maxLength = 14, bands = [], FR = 1.55 } = {}) {
  const line = G.fillet(control, Math.max(r * bend, 3), r > 3 ? 24 : 12, { P, tube: r });
  const total = G.pathLength(line);
  const t = Math.max(0.9, r * 0.55);
  const col = [];
  [0, 1].forEach((i) => {
    if (!flanges[i]) return;
    const sign = i ? 1 : -1;
    const tan = G.tangentAlong(line, i ? total : 0);
    col.push({ centre: G.add3(G.pointAlong(line, i ? total : 0), G.mul3(tan, (-sign * t) / 2)), tan, radius: r * FR, thick: t, gap: i ? [total - t, total] : [0, t], bolts: r > 3 ? 8 : 0, tone });
  });
  for (const share of bands) {
    const th = Math.max(0.8, r * 0.7);
    const along = total * share;
    col.push({ centre: G.pointAlong(line, along), tan: G.tangentAlong(line, along), radius: r * 1.2, thick: th, gap: [along - th / 2, along + th / 2], bolts: 0, tone: "lo" });
  }
  const gaps = col.map((c) => c.gap);
  tubePieces(line, r, P, { maxLength, spacing: Math.max(0.8, Math.min(2.4, r * 0.18)), gaps }).forEach((part) => {
    const pts = part.points;
    const rr = r + 0.3;
    const b = [Math.min(...pts.map((p) => p[0])) - rr, Math.min(...pts.map((p) => p[1])) - rr, Math.min(...pts.map((p) => p[2])) - rr, Math.max(...pts.map((p) => p[0])) + rr, Math.max(...pts.map((p) => p[1])) + rr, Math.max(...pts.map((p) => p[2])) + rr];
    add(tubeSvg(part, { tone }), b);
  });
  for (const c of col) flange(c.centre, c.tan, c.radius, c.thick, c.tone, c.bolts);
  return line;
}
function boss(origin, axis, r, s0, s1, style = {}) {
  return discAt(origin, axis, s0, s1, r, { tone: "mid", ...style }, facing(axis) ? L(G.circleOf(G.frameAlong(origin, axis), s1, r * 0.55, P, 16), { tone: "faint" }) : "");
}

// ---------- layout ----------
const COLS = [[85, 55], [85, -55], [-85, 55], [-85, -55]];
const Z = { bed0: 16, bed1: 48, bol1: 58, ch0: 194, ch1: 238, cr0: 320, cr1: 360 };

// floor
const FLOOR = [[-178, -144], [296, -144], [296, 12], [166, 12], [166, 170], [-178, 170]];
const FLOOR_IN = [[-170, -136], [288, -136], [288, 4], [158, 4], [158, 162], [-170, 162]];
add(
  `<path class="iso-halo" d="${k.extrude(FLOOR, -6, 6, P, { convex: false }).fill}"/>` +
    S(k.extrude(FLOOR, -6, 6, P, { convex: false, bevel: 0.6 }), { tone: "lo" }) +
    L(k.onTop(FLOOR_IN, 0, P, true), { tone: "faint" }) +
    L(k.lineOnTop([-171, 140], [159, 140], 0, P) + k.lineOnTop([150, -137], [150, 163], 0, P) + k.lineOnTop([-171, -20], [150, -20], 0, P), { tone: "faint" }) +
    D([[-163, -129], [281, -129], [281, -3], [-163, 155], [151, 155], [165, 11]].map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "lo" }),
  [-178, -144, -6, 296, 170, 0],
  "floor",
);

// plinth + anchor bolts
const PL = { x: -122, y: -96, w: 244, d: 192, r: 4 };
box(PL, 0, Z.bed0, { tone: "lo" }, { bevel: 0.8, steps: 4, extra: L(k.planOutline(k.insetPlan(PL, 6), Z.bed0, P, 3), { tone: "faint" }) });
{
  const spots = [];
  for (const y of [-62, 0, 62]) spots.push([-115, y], [115, y]);
  for (const x of [-70, 0, 70]) spots.push([x, -89], [x, 89]);
  for (const [x, y] of spots) {
    hex(x, y, 4.2, Z.bed0, 4, { tone: "mid" });
    cyl(x, y, 1.7, Z.bed0 + 4, 4.5, { tone: "mid" }, { steps: 12 });
  }
}
SEC = "structure";
// bed
const BED = { x: -106, y: -80, w: 212, d: 160, r: 4 };
box(BED, Z.bed0, Z.bed1 - Z.bed0, {}, {
  steps: 4, bevel: 0.9,
  inner: L(k.sideSeam(BED, 32, P, 4), { tone: "faint" }),
  extra:
    L(k.planOutline(k.insetPlan(BED, 4), Z.bed1, P, 3), { tone: "faint" }) +
    L([-70, -35, 0, 35, 70].map((x) => k.rise([x, 80], Z.bed0 + 3, Z.bed1 - 3, P)).join(""), { tone: "faint", free: true }),
});
// bed nameplate
{
  const p = { x: -36, y: 80, w: 72, d: 0.8, r: 0 };
  add(
    S(k.slabOf(p, 24, 16, P, 2, 0), { tone: "lo", crease: "none" }) +
      L([29, 34, 38].map((z, i) => k.segment([-30, 80.8, z], [i === 2 ? 4 : 30, 80.8, z], P)).join(""), { tone: "mid", free: true }) +
      D([[-33, 27], [33, 27], [-33, 37], [33, 37]].map(([x, z]) => at([x, 80.8, z])), { size: 0.4, tone: "mid" }),
    [-36, 80, 24, 36, 80.8, 40],
    "nameplate",
  );
}
// bed column nuts
for (const [cx, cy] of COLS) {
  cyl(cx, cy, 17.5, Z.bed1, 2, { tone: "lo" }, { steps: 32, bevel: 0.4 });
  hex(cx, cy, 15, Z.bed1 + 2, 12, { tone: "mid" });
}
SEC = "process";
// bolster with T-slots
const BOL = { x: -62, y: -42, w: 124, d: 84, r: 2 };
{
  const slots = [-24, 0, 24];
  let top = "";
  let faceT = "";
  for (const y of slots) {
    top += k.lineOnTop([-62, y - 3.5], [62, y - 3.5], Z.bol1, P) + k.lineOnTop([-62, y + 3.5], [62, y + 3.5], Z.bol1, P);
    const pts = [[y - 3.5, 58], [y - 3.5, 55], [y - 6, 55], [y - 6, 51.5], [y + 6, 51.5], [y + 6, 55], [y + 3.5, 55], [y + 3.5, 58]];
    faceT += k.pathOf(pts.map(([yy, z]) => at([62, yy, z])));
  }
  box(BOL, Z.bed1, Z.bol1 - Z.bed1, {}, { steps: 3, bevel: 0.7, extra: L(top, { tone: "lo" }) + L(faceT, { tone: "lo" }) + D(k.corners(BOL, 4).map(([x, y]) => at([x, y, Z.bol1])), { size: 0.45 }) });
}
// lower die holder, clamps, die, billet
box({ x: -46, y: -30, w: 92, d: 60, r: 2 }, 58, 10, {}, { steps: 3, bevel: 0.6 });
for (const sx of [-1, 1])
  for (const y of [-12, 12]) {
    const x = sx > 0 ? 46 : -58;
    box({ x, y: y - 6, w: 12, d: 12, r: 1.5 }, 58, 8, {}, { steps: 2, bevel: 0.4, extra: L(k.lineOnTop([x + (sx > 0 ? 3 : 9), y - 6], [x + (sx > 0 ? 3 : 9), y + 6], 66, P), { tone: "faint" }) });
    cyl(x + 6, y, 1.6, 66, 5, {}, { steps: 12 });
    hex(x + 6, y, 3.2, 71, 3, {});
  }
for (const sx of [-1, 1]) for (const y of [-24, 0, 24]) {
  hex(sx * 55, y, 3.4, 58, 3.4, {});
  cyl(sx * 55, y, 1.5, 61.4, 2, {}, { steps: 10 });
}
{
  const dp = { x: -32, y: -22, w: 64, d: 44, r: 2 };
  box(dp, 68, 16, { tone: "mid" }, {
    steps: 3, bevel: 0.7,
    inner: L(k.sideSeam(dp, 76, P, 3), { tone: "faint" }),
    extra: L(k.planOutline(k.insetPlan(dp, 5), 84, P, 3) + k.planOutline(k.insetPlan(dp, 11), 84, P, 6), { tone: "faint" }) + D(k.corners(dp, 3).map(([x, y]) => at([x, y, 84])), { size: 0.45 }),
  });
  {
    const BF = G.frameAlong([0, 0, 84], [0, 0, 1]);
    SEC = "load";
    const bp = [[0, 9], [1.6, 11], [12, 11], [13.6, 9]];
    turned(BF, bp, { tone: "hi" }, { bevel: 0.3, extra: L(k.ring(0, 0, 8.5, 97.6, P, 24), { tone: "faint" }) });
  }
  SEC = "process";
  // upper die + holder
  box(dp, 124, 20, { tone: "mid" }, { steps: 3, bevel: 0.7, inner: L(k.sideSeam(dp, 134, P, 3), { tone: "faint" }), extra: L(k.sideSeam(dp, 128, P, 3), { tone: "faint" }) + D([-24, -8, 8, 24].map((x) => at([x, 22, 139])), { size: 0.4 }) });
}
box({ x: -46, y: -30, w: 92, d: 60, r: 2 }, 144, 10, {}, { steps: 3, bevel: 0.6, inner: L(k.sideSeam({ x: -46, y: -30, w: 92, d: 60, r: 2 }, 149, P, 3), { tone: "faint" }) });
box({ x: -38, y: -26, w: 76, d: 52, r: 2 }, 154, Z.ch0 - 154, {}, { steps: 3, bevel: 0.5, inner: L(k.sideSeam({ x: -38, y: -26, w: 76, d: 52, r: 2 }, 174, P, 3), { tone: "faint" }) });
for (const x of [-58, 46]) for (const y of [-12, 12]) {
  box({ x, y: y - 6, w: 12, d: 12, r: 1.5 }, 144, 8, {}, { steps: 2, bevel: 0.4, extra: D([at([x + 6, y, 152])], { size: 0.5, tone: "hi" }) });
  cyl(x + 6, y, 1.6, 152, 5, {}, { steps: 12 });
  hex(x + 6, y, 3.2, 157, 3, {});
}

SEC = "structure";
// columns: lower segments (with guard bands), upper segments
function column(cx, cy, z0, z1, bandZs) {
  let svg = S(k.cylinder(cx, cy, 9, z0, z1 - z0, P, 28), { tone: "mid", crease: "none" });
  for (const bz of bandZs) svg += S(k.cylinder(cx, cy, 10.2, bz, 1.4, P, 28, 0.2), { tone: "mid" });
  add(svg, [cx - 10.2, cy - 10.2, z0, cx + 10.2, cy + 10.2, z1]);
}
for (const [cx, cy] of COLS) {
  column(cx, cy, 62, Z.ch0 - 5, [Z.ch0 - 6.4]);
  column(cx, cy, Z.ch1 + 4, Z.cr0, [Z.ch1 + 4]);
}
SEC = "crosshead";
// crosshead (slide)
const CH = { x: -106, y: -80, w: 212, d: 160, r: 4 };
box(CH, Z.ch0, Z.ch1 - Z.ch0, {}, {
  steps: 4, bevel: 0.9,
  inner: L(k.sideSeam(CH, (Z.ch0 + Z.ch1) / 2, P, 4), { tone: "faint" }),
  extra:
    L(k.planOutline(k.insetPlan(CH, 4), Z.ch1, P, 3), { tone: "faint" }) +
    L([-70, -35, 0, 35, 70].map((x) => k.rise([x, 80], Z.ch0 + 3, Z.ch1 - 3, P)).join("") + [-40, 0, 40].map((y) => k.rise([106, y], Z.ch0 + 3, Z.ch1 - 3, P)).join(""), { tone: "faint", free: true }) +
    D(k.corners(CH, 8).map(([x, y]) => at([x, y, Z.ch1])), { size: 0.5 }),
});
for (const [cx, cy] of COLS) {
  cyl(cx, cy, 12.5, Z.ch0 - 5, 5, {}, { steps: 28, bevel: 0.3 });
  cyl(cx, cy, 12.5, Z.ch1, 4, {}, { steps: 28, bevel: 0.3, extra: D(G.dotsOf(G.frameAlong([cx, cy, Z.ch1 + 4], [0, 0, 1]), 0, 11, 6, P, { all: true }), { size: 0.35 }) });
}
// ram, gland, lugs, return cylinders
{
  const F = G.frameAlong([0, 0, Z.ch1], [0, 0, 1]);
  add(S(k.cylinder(0, 0, 24, Z.ch1, 5, P, 40, 0.4), { tone: "mid" }) + D(G.dotsOf(F, 5, 20.5, 12, P, { all: true }), { size: 0.45 }), [-24, -24, Z.ch1, 24, 24, Z.ch1 + 5]);
  cyl(0, 0, 19, Z.ch1 + 5, Z.cr0 - 8 - Z.ch1 - 5, { tone: "hi", crease: "none" }, { steps: 40, inner: L(k.sideArc(0, 0, 19, Z.ch1 + 25, P, 20) + k.sideArc(0, 0, 19, Z.ch1 + 50, P, 20), { tone: "faint" }) });
  SEC = "drive";
  cyl(0, 0, 27, Z.cr0 - 8, 8, { tone: "mid" }, { steps: 40, bevel: 0.5, inner: L(k.sideArc(0, 0, 27, Z.cr0 - 4, P, 24), { tone: "faint" }) });
}
const RY = -24;
for (const x of [-66, 66]) {
  SEC = "crosshead";
  box({ x: x - 9, y: RY - 9, w: 18, d: 18, r: 3 }, Z.ch1, 6, {}, { steps: 3, bevel: 0.5, extra: D([at([x - 6, RY - 6, Z.ch1 + 6]), at([x + 6, RY + 6, Z.ch1 + 6])], { size: 0.4 }) });
  cyl(x, RY, 5, Z.ch1 + 6, 4, {}, { steps: 16 });
  cyl(x, RY, 4, Z.ch1 + 10, Z.cr0 - 10 - Z.ch1 - 10, { tone: "hi", crease: "none" }, { steps: 16 });
  SEC = "drive";
  cyl(x, RY, 9, Z.cr0 - 10, 10, {}, { steps: 24, bevel: 0.3, inner: L(k.sideArc(x, RY, 9, Z.cr0 - 5, P, 14), { tone: "faint" }) });
}
SEC = "structure";
// crown
const CR = { x: -106, y: -80, w: 212, d: 160, r: 4 };
box(CR, Z.cr0, Z.cr1 - Z.cr0, {}, {
  steps: 4, bevel: 0.9,
  inner: L(k.sideSeam(CR, Z.cr0 + 20, P, 4), { tone: "faint" }),
  extra:
    L(k.planOutline(k.insetPlan(CR, 4), Z.cr1, P, 3), { tone: "faint" }) +
    L([-70, -35, 0, 35, 70].map((x) => k.rise([x, 80], Z.cr0 + 3, Z.cr1 - 3, P)).join("") + [-40, 0, 40].map((y) => k.rise([106, y], Z.cr0 + 3, Z.cr1 - 3, P)).join(""), { tone: "faint", free: true }) +
    D(k.corners(CR, 8).map(([x, y]) => at([x, y, Z.cr1])), { size: 0.5 }),
});
// crown nameplate (+x face)
add(
  S(k.slabOf({ x: 106, y: -22, w: 0.8, d: 44, r: 0 }, Z.cr0 + 10, 20, P, 2, 0), { tone: "lo", crease: "none" }) +
    L([Z.cr0 + 15, Z.cr0 + 20, Z.cr0 + 25].map((z, i) => k.segment([106.8, -17, z], [106.8, i === 2 ? 0 : 17, z], P)).join(""), { tone: "mid", free: true }),
  [106, -22, Z.cr0 + 10, 106.8, 22, Z.cr0 + 30],
  "crown plate",
);
// column top nuts
for (const [cx, cy] of COLS) {
  cyl(cx, cy, 17.5, Z.cr1, 2, { tone: "lo" }, { steps: 32, bevel: 0.4 });
  hex(cx, cy, 15, Z.cr1 + 2, 12, { tone: "mid" });
  cyl(cx, cy, 8, Z.cr1 + 14, 9, {}, { steps: 24, bevel: 0.6 });
}
SEC = "drive";
// main cylinder (prisms)
{
  const F0 = G.frameAlong([0, 0, Z.cr1 + 10], [0, 0, 1]);
  cyl(0, 0, 44, Z.cr1, 10, { tone: "mid" }, { steps: 48, bevel: 0.6, extra: D(G.dotsOf(F0, 0, 38, 14, P, { all: true }), { size: 0.5 }) + L(k.ring(0, 0, 33.5, Z.cr1 + 10, P, 40), { tone: "faint" }) });
  cyl(0, 0, 32, Z.cr1 + 10, 42, { tone: "hi", crease: "none" }, { steps: 48, inner: L(k.sideArc(0, 0, 32, Z.cr1 + 24, P, 24) + k.sideArc(0, 0, 32, Z.cr1 + 40, P, 24), { tone: "faint" }) });
  cyl(0, 0, 36, Z.cr1 + 52, 12, { tone: "hi" }, { steps: 48, bevel: 0.6, extra: L(k.ring(0, 0, 27, Z.cr1 + 64, P, 36), { tone: "faint" }) + D(G.dotsOf(G.frameAlong([0, 0, Z.cr1 + 64], [0, 0, 1]), 0, 31.5, 12, P, { all: true }), { size: 0.45 }) });
  cyl(0, 0, 22, Z.cr1 + 64, 4, { tone: "hi" }, { steps: 36, bevel: 0.4 });
  cyl(0, 0, 3.5, Z.cr1 + 68, 6, { tone: "mid" }, { steps: 12 });
}
// return cylinders on the crown top
for (const x of [-66, 66]) {
  cyl(x, RY, 15, Z.cr1, 4, { tone: "mid" }, { steps: 28, bevel: 0.3, extra: D(G.dotsOf(G.frameAlong([x, RY, Z.cr1 + 4], [0, 0, 1]), 0, 12.8, 6, P, { all: true }), { size: 0.35 }) });
  cyl(x, RY, 11, Z.cr1 + 4, 36, {}, { steps: 28, bevel: 0.3, inner: L(k.sideArc(x, RY, 11, Z.cr1 + 16, P, 16) + k.sideArc(x, RY, 11, Z.cr1 + 28, P, 16), { tone: "faint" }) });
  cyl(x, RY, 12.5, Z.cr1 + 40, 6, {}, { steps: 28, bevel: 0.4, extra: L(k.ring(x, RY, 8, Z.cr1 + 46, P, 20), { tone: "faint" }) });
  cyl(x, RY, 2.5, Z.cr1 + 46, 4, {}, { steps: 10 });
}
// pressure transmitter on the cylinder head flange ring, cable to the junction box
{
  SEC = "sensor";
  const ang = (58 * Math.PI) / 180;
  const px = 30 * -Math.sin(ang), py = 30 * Math.cos(ang);
  const BZ = Z.cr1 + 64;
  cyl(px, py, 5.6, BZ, 4, {}, { steps: 20, bevel: 0.3 });
  hex(px, py, 6.4, BZ + 4, 5, {});
  const F = G.frameAlong([px, py, BZ + 9], [0, 0, 1]);
  const pr = [[0, 8.4], [3, 8.4], [3, 7.6], [22, 7.6], [22, 6.4], [24, 6.4], [24, 5.6], [34, 5.6], [34, 3.4], [39, 3.4]];
  turned(F, pr, { tone: "hi", lit: true }, { bevel: 0.35, inner: L(G.arcOf(F, 3, 8.4, P, { trim: -0.7 }) + G.arcOf(F, 22, 7.6, P, { trim: -0.7 }) + G.arcOf(F, 24, 6.4, P, { trim: -0.7 }), { tone: "faint" }) });
  const top = [px, py, BZ + 9 + 39];
  const J = { x: -68, y: 34, w: 12, d: 12, r: 1.5 };
  const jc = [-62, 40];
  SEC = "controls";
  box(J, Z.cr1, 14, {}, { steps: 2, bevel: 0.5, extra: L(k.planOutline(k.insetPlan(J, 2), Z.cr1 + 14, P, 2), { tone: "faint" }) + D(k.corners(J, 2).map(([x, y]) => at([x, y, Z.cr1 + 14])), { size: 0.4 }) });
  cyl(jc[0], jc[1], 2.2, Z.cr1 + 14, 4, {}, { steps: 12 });
  SEC = "sensor";
  const hz = top[2] + 4;
  const route = G.fillet([top, [px, py, hz], [jc[0], jc[1], hz], [jc[0], jc[1], Z.cr1 + 18]], 5, 14, { P, tube: 0.9 });
  tubePieces(route, 0.9, P, { maxLength: 10, spacing: 1 }).forEach((part) => {
    const pts = part.points;
    add(tubeSvg(part, { tone: "mid" }), [Math.min(...pts.map((p) => p[0])) - 1.2, Math.min(...pts.map((p) => p[1])) - 1.2, Math.min(...pts.map((p) => p[2])) - 1.2, Math.max(...pts.map((p) => p[0])) + 1.2, Math.max(...pts.map((p) => p[1])) + 1.2, Math.max(...pts.map((p) => p[2])) + 1.2]);
  });
}

SEC = "utilities";
// ---------- pipes to the press ----------
{
  const Zp = Z.cr1 + 34;
  const portX = Math.sqrt(32 * 32 - 8 * 8);
  boss([portX, 0, Zp], [1, 0, 0], 8, 0, 6.5);
  // manifold bosses (-x face)
  boss([170, -70, 22], [-1, 0, 0], 7, 0, 6);
  boss([170, -90, 22], [-1, 0, 0], 5, 0, 6);
  pipe([[164, -70, 22], [140, -70, 22], [140, 0, 22], [140, 0, Zp], [portX + 6.5, 0, Zp]], 4.5, { tone: "hi", bands: [0.3, 0.55, 0.8], maxLength: 16 });
  // return line P2: along the crown top to tee balls beside the return cylinders
  const R = 5.2, tb = Math.sqrt(R * R - 9);
  const ZR = Z.cr1 + 30;
  const YB = -52;
  pipe([[164, -90, 22], [150, -90, 22], [150, -90, ZR], [150, YB, ZR], [66 + tb, YB, ZR]], 3, { tone: "mid", flanges: [true, false], bands: [0.25, 0.6, 0.85], maxLength: 14 });
  const by = RY - Math.sqrt(11 * 11 - 4.5 * 4.5);
  for (const x of [66, -66]) {
    ball([x, YB, ZR], R);
    boss([x, by, ZR], [0, -1, 0], 4.5, 0, 5);
    pipe([[x, YB + tb, ZR], [x, by - 5, ZR]], 3, { tone: "mid", flanges: [false, true], maxLength: 14 });
  }
  pipe([[66 - tb, YB, ZR], [-66 + tb, YB, ZR]], 3, { tone: "mid", flanges: [false, false], bands: [0.5], maxLength: 14 });
}

SEC = "base";
// ---------- power unit ----------
const SK = { x: 158, y: -132, w: 132, d: 108, r: 3 };
box(SK, 0, 5, { tone: "lo" }, { steps: 3, bevel: 0.6, extra: L(k.planOutline(k.insetPlan(SK, 4), 5, P, 3), { tone: "faint" }) + D(k.corners(SK, 7).map(([x, y]) => at([x, y, 5])), { size: 0.5 }) });
SEC = "drive";
// tank
const TK = { x: 228, y: -124, w: 52, d: 80, r: 3 };
box(TK, 5, 49, {}, {
  steps: 3, bevel: 0.7,
  inner: L(k.sideSeam(TK, 30, P, 3), { tone: "faint" }),
  extra: L(k.planOutline(k.insetPlan(TK, 3), 54, P, 2), { tone: "faint" }) + D(k.corners(TK, 6).map(([x, y]) => at([x, y, 54])), { size: 0.45 }) + L([-112, -96].map((y) => k.rise([280, y], 8, 51, P)).join("") + [244, 262].map((x) => k.rise([x, -44], 8, 51, P)).join(""), { tone: "faint", free: true }),
});
// tank sight glass, drain, thermometer on +y face
add(
  S(k.slabOf({ x: 237, y: -44, w: 9, d: 0.9, r: 0 }, 14, 31, P, 2, 0), { tone: "lo", crease: "none" }) +
    L(Array.from({ length: 7 }, (_, i) => k.segment([237, -43.1, 16 + i * 4.6], [i % 2 ? 241 : 243, -43.1, 16 + i * 4.6], P)).join(""), { tone: "mid", free: true }) +
    D([at([241.5, -43.1, 17]), at([241.5, -43.1, 43])], { size: 0.5, tone: "hi" }),
  [237, -44, 14, 246, -43.1, 45],
  "sight glass",
);
discAt([262, -44, 9], [0, 1, 0], 0, 5, 2.6, {}, "");
discAt([262, -39, 9], [0, 1, 0], 0, 2, 4.2, {});
cyl(256, -60, 2.2, 54, 8, {}, { steps: 12 });
discAt([270, -44, 40], [0, 1, 0], 0, 2.6, 5, { tone: "mid" }, L(G.circleOf(G.frameAlong([270, -44, 40], [0, 1, 0]), 2.6, 3.4, P, 20), { tone: "faint" }));
// tank filler cap + breather on lid
cyl(240, -100, 5.5, 54, 4, {}, { steps: 20, bevel: 0.4, extra: L(k.knurl(240, -100, 5.5, 54, 58, 14, P), { tone: "lo" }) });
cyl(240, -60, 3.4, 54, 7, {}, { steps: 16, bevel: 0.3 });
// motor + pump adaptor
cyl(254, -84, 14, 54, 6, { tone: "mid" }, { steps: 32, bevel: 0.4, extra: D(G.dotsOf(G.frameAlong([254, -84, 60], [0, 0, 1]), 0, 12, 6, P, { all: true }), { size: 0.4 }) });
cyl(254, -84, 12, 60, 38, {}, { steps: 32, bevel: 0.4, extra: L(k.knurl(254, -84, 12, 60, 98, 26, P, 0.5), { tone: "lo" }) });
cyl(254, -84, 12.5, 98, 9, { tone: "mid" }, { steps: 32, bevel: 0.5, extra: L(k.ring(254, -84, 9.5, 107, P, 24), { tone: "faint" }) + L(k.knurl(254, -84, 12.5, 98, 107, 20, P, 0.3), { tone: "faint" }) });
cyl(254, -84, 3, 107, 4, {}, { steps: 12 });
// motor terminal box (+y side)
SEC = "controls";
box({ x: 248, y: -72, w: 12, d: 9, r: 1.5 }, 74, 11, {}, { steps: 2, bevel: 0.4, extra: D([at([254, -63, 80])], { size: 0.45, tone: "hi" }) });
// manifold block
SEC = "drive";
const MF = { x: 170, y: -100, w: 40, d: 44, r: 2 };
box(MF, 5, 31, {}, {
  steps: 2, bevel: 0.7,
  inner: L(k.sideSeam(MF, 20, P, 2), { tone: "faint" }),
  extra: L(k.planOutline(k.insetPlan(MF, 3), 36, P, 2), { tone: "faint" }) + D(k.corners(MF, 5).map(([x, y]) => at([x, y, 36])), { size: 0.45 }),
});
// relief valve, solenoid, filter-port bosses
cyl(180, -90, 5.2, 36, 10, { tone: "mid" }, { steps: 20, bevel: 0.4 });
cyl(180, -90, 4, 46, 12, { tone: "mid" }, { steps: 20, bevel: 0.3, extra: L(k.knurl(180, -90, 4, 46, 58, 10, P), { tone: "lo" }) });
hex(180, -90, 3.4, 58, 3, {});
cyl(180, -90, 1.7, 61, 4, { tone: "hi" }, { steps: 10 });
box({ x: 190, y: -98, w: 16, d: 16, r: 2 }, 36, 6, {}, { steps: 2, bevel: 0.4, extra: D(k.corners({ x: 190, y: -98, w: 16, d: 16 }, 2.6).map(([x, y]) => at([x, y, 42])), { size: 0.4 }) });
cyl(198, -90, 5.3, 42, 14, { tone: "mid" }, { steps: 20, bevel: 0.4, extra: L(k.ring(198, -90, 3, 56, P, 14), { tone: "faint" }) });
box({ x: 194, y: -94, w: 8, d: 8, r: 1 }, 56, 4, {}, { steps: 2, bevel: 0.3 });
for (const x of [180, 198]) cyl(x, -66, 3.6, 36, 3, {}, { steps: 14 });
// gauges on +y face of manifold
for (const x of [180, 198]) {
  const c = [x, -56, 20];
  const Fg = G.frameAlong(c, [0, 1, 0]);
  discAt(c, [0, 1, 0], 0, 3.5, 2.4, {});
  const faceS = 11;
  add(S(G.disc(3.5, faceS, 7.4, Fg, P, { bevel: 0.4 }), { tone: "mid" }) + L(G.circleOf(Fg, faceS, 5.9, P, 28), { tone: "faint" }) + L(Array.from({ length: 9 }, (_, i) => { const a = (-210 + i * 30) * Math.PI / 180; return k.segment(G.pointOf(Fg, faceS, 5.9, a), G.pointOf(Fg, faceS, i % 2 ? 4.9 : 4.4, a), P); }).join(""), { tone: "lo" }) + L(k.segment(G.pointOf(Fg, faceS, 0, 0), G.pointOf(Fg, faceS, 4.4, (x === 180 ? -20 : -55) * Math.PI / 180), P), { tone: "hi", free: true }) + D([at(G.pointOf(Fg, faceS, 0, 0))], { size: 0.55, tone: "hi" }), bbLathe(Fg, [[3.5, 7.4], [faceS, 7.4]]));
}
// filters
for (const x of [180, 198]) {
  cyl(x, -40, 7, 5, 37, {}, { steps: 24, bevel: 0.3, inner: L(k.sideArc(x, -40, 7, 12, P, 16) + k.sideArc(x, -40, 7, 36, P, 16), { tone: "faint" }), extra: L(k.knurl(x, -40, 7, 5, 42, 12, P, 0.6), { tone: "faint" }) });
  hex(x, -40, 7.6, 42, 6, {});
  cyl(x, -40, 3.2, 48, 3, {}, { steps: 12 });
}
// hoses filter -> manifold, suction manifold -> tank
SEC = "utilities";
for (const x of [180, 198]) pipe([[x, -40, 51], [x, -40, 64], [x, -66, 64], [x, -66, 39]], 2.2, { tone: "mid", maxLength: 12 });
pipe([[210, -78, 16], [228, -78, 16]], 4, { tone: "mid", maxLength: 18 });

SEC = "structure";
// ---------- ladder, platform, pendant, rails ----------
{
  const lx = -153, ys = [60, 78], LT = Z.cr1 + 38;
  let svg = "";
  svg += S(k.cylinder(lx, ys[0], 1.2, 2, LT - 2, P, 10), { tone: "mid", crease: "none" });
  for (let z = 14; z < Z.cr1 - 8; z += 14) svg += S(k.slabOf({ x: lx - 1, y: ys[0], w: 2, d: ys[1] - ys[0], r: 0 }, z, 1.8, P, 2, 0), { tone: "mid", crease: "none" });
  svg += S(k.cylinder(lx, ys[1], 1.2, 2, LT - 2, P, 10), { tone: "mid", crease: "none" });
  add(svg, [lx - 1.2, ys[0] - 1.2, 2, lx + 1.2, ys[1] + 1.2, LT], "ladder");
  box({ x: lx - 8, y: 54, w: 16, d: 30, r: 2 }, 0, 2, { tone: "mid" }, { steps: 2, bevel: 0.3, extra: D([[-6, 3], [6, 3], [-6, 27], [6, 27]].map(([dx, dy]) => at([lx + dx, 54 + dy, 2])), { size: 0.45 }) });
  box({ x: lx + 1.2, y: 56, w: 5, d: 2.5, r: 0 }, Z.cr1 - 18, 3, {}, { steps: 2, bevel: 0 });
  const DK = { x: -152, y: 34, w: 48, d: 56, r: 1 };
  box(DK, Z.cr1 - 4, 4, { tone: "mid" }, { steps: 2, bevel: 0.4, extra: L([-146, -138, -130, -122, -114].map((x) => k.lineOnTop([x, 34.5], [x, 89.5], Z.cr1, P)).join(""), { tone: "faint" }) });
  for (const y of [42, 82]) box({ x: -148, y: y - 2, w: 42, d: 4, r: 0.5 }, Z.cr1 - 13, 9, {}, { steps: 2, bevel: 0.3 });
  for (const [x, y] of [[-148, 36], [-148, 88], [-110, 36], [-110, 88]]) cyl(x, y, 1.5, Z.cr1, 30, {}, { steps: 10, bevel: 0 });
  for (const [y0, y1] of [[35, 56], [82, 89]]) {
    box({ x: -149, y: y0, w: 2, d: y1 - y0, r: 0 }, Z.cr1 + 28, 2, {}, { steps: 2, bevel: 0 });
    box({ x: -149, y: y0, w: 2, d: y1 - y0, r: 0 }, Z.cr1 + 14, 1.6, {}, { steps: 2, bevel: 0 });
  }
  box({ x: -149, y: 34.2, w: 40, d: 1.8, r: 0 }, Z.cr1 + 28, 2, {}, { steps: 2, bevel: 0 });
  box({ x: -149, y: 88, w: 40, d: 1.8, r: 0 }, Z.cr1 + 28, 2, {}, { steps: 2, bevel: 0 });
}
// die-change cart rails (+y)
SEC = "base";
for (const x of [-20, 14]) {
  box({ x, y: 96, w: 6, d: 66, r: 1 }, 0, 3.4, { tone: "mid" }, { steps: 2, bevel: 0.3, extra: L(k.lineOnTop([x + 3, 96.4], [x + 3, 161.6], 3.4, P), { tone: "faint" }) });
}
for (const y of [104, 124, 144]) box({ x: -26, y, w: 52, d: 5, r: 1 }, 0, 1.6, { tone: "lo" }, { steps: 2, bevel: 0 });
// die-change cart with a spare die
SEC = "process";
{
  const CY0 = 108;
  for (const x of [-17, 17]) for (const y of [CY0 + 8, CY0 + 38]) {
    const c = [x - 2, y, 7.9];
    discAt(c, [1, 0, 0], 0, 4, 4.5, { tone: "mid" }, L(G.circleOf(G.frameAlong(c, [1, 0, 0]), 4, 2, P, 14), { tone: "faint" }));
  }
  for (const y of [CY0 + 8, CY0 + 38]) box({ x: -15, y: y - 1.5, w: 30, d: 3, r: 0 }, 6.4, 3, { tone: "lo" }, { steps: 2, bevel: 0 });
  const CD = { x: -30, y: CY0, w: 60, d: 46, r: 2 };
  box(CD, 12.6, 6, {}, { steps: 3, bevel: 0.5, inner: L(k.sideSeam(CD, 15.6, P, 3), { tone: "faint" }), extra: D(k.corners(CD, 4).map(([x, y]) => at([x, y, 18.6])), { size: 0.45 }) });
  const SD = { x: -20, y: CY0 + 8, w: 40, d: 30, r: 2 };
  box(SD, 18.6, 20, {}, { steps: 3, bevel: 0.7, inner: L(k.sideSeam(SD, 28, P, 3), { tone: "faint" }), extra: L(k.planOutline(k.insetPlan(SD, 5), 38.6, P, 3) + k.planOutline(k.insetPlan(SD, 10), 38.6, P, 4), { tone: "faint" }) + D(k.corners(SD, 2.5).map(([x, y]) => at([x, y, 38.6])), { size: 0.4 }) });
  box({ x: CD.x + CD.w - 1, y: CY0 + 16, w: 3, d: 14, r: 1 }, 14, 4, { tone: "mid" }, { steps: 2, bevel: 0.2 });
}
// crown lifting lugs, crown and crosshead face details
SEC = "structure";
for (const x of [-40, 40]) {
  box({ x: x - 8, y: 70, w: 16, d: 3.2, r: 0.6 }, Z.cr1, 18, {}, { steps: 2, bevel: 0.3, extra: L(k.sideRing([x, 73.2, Z.cr1 + 10], 4.2, "y", P, 18), { tone: "mid" }) });
}
add(
  S(k.slabOf({ x: -42, y: 80, w: 84, d: 1.2, r: 0 }, Z.cr0 + 12, 18, P, 2, 0), { tone: "lo", crease: "none" }) +
    D([-38, -22, -6, 6, 22, 38].flatMap((x) => [at([x, 81.2, Z.cr0 + 15]), at([x, 81.2, Z.cr0 + 27])]), { size: 0.4, tone: "mid" }) +
    L(k.segment([-34, 81.2, Z.cr0 + 21], [34, 81.2, Z.cr0 + 21], P), { tone: "faint", free: true }),
  [-42, 80, Z.cr0 + 12, 42, 81.2, Z.cr0 + 30],
  "crown cover",
);
SEC = "crosshead";
add(
  S(k.slabOf({ x: -26, y: 80, w: 52, d: 2.6, r: 0 }, Z.ch0 + 14, 14, P, 2, 0.2), { tone: "mid" }) + D([-22, 22].map((x) => at([x, 82.6, Z.ch0 + 21])), { size: 0.45, tone: "hi" }),
  [-26, 80, Z.ch0 + 14, 26, 82.6, Z.ch0 + 28],
  "lube block",
);
for (const x of [-15, -5, 5, 15]) discAt([x, 82.6, Z.ch0 + 21], [0, 1, 0], 0, 3, 1.3, { tone: "hi" });
// pendant on stand
SEC = "controls";
{
  const px = -52, py = 150;
  box({ x: px - 12, y: py - 8, w: 24, d: 16, r: 2 }, 0, 4, { tone: "mid" }, { steps: 3, bevel: 0.5, extra: D(k.corners({ x: px - 12, y: py - 8, w: 24, d: 16 }, 3).map(([x, y]) => at([x, y, 4])), { size: 0.45 }) });
  cyl(px, py, 2.6, 4, 98, {}, { steps: 16 });
  cyl(px, py, 4.4, 40, 3, { tone: "mid" }, { steps: 16 });
  const HB = { x: px - 16, y: py - 6, w: 32, d: 12, r: 2 };
  box(HB, 102, 40, {}, { steps: 3, bevel: 0.6, inner: L(k.sideSeam(HB, 112, P, 3), { tone: "faint" }), extra: L(k.planOutline(k.insetPlan(HB, 2), 142, P, 2), { tone: "faint" }) });
  const yf = py + 6;
  add(S(k.slabOf({ x: px - 6, y: yf, w: 18, d: 0.8, r: 0 }, 121, 14, P, 2, 0), { tone: "lo", crease: "none" }) + L(k.segment([px - 3, yf + 0.8, 129], [px + 6, yf + 0.8, 129], P) + k.segment([px - 3, yf + 0.8, 125], [px + 3, yf + 0.8, 125], P), { tone: "mid", free: true }), [px - 6, yf, 121, px + 12, yf + 0.8, 135], "pendant display");
  for (const x of [px - 12, px - 5, px + 2, px + 9]) discAt([x, yf, 112], [0, 1, 0], 0, 1.8, 2.3, { tone: "mid" });
  discAt([px - 11, yf, 128], [0, 1, 0], 0, 3.6, 4.6, { tone: "hi" }, L(G.circleOf(G.frameAlong([px - 11, yf, 128], [0, 1, 0]), 3.6, 2.6, P, 16), { tone: "faint" }));
}

// seam bolt rows, crown corner lugs, lube lines, stroke scale
SEC = "structure";
{
  const rows = (z) => D([-96, -80, -64, -48, -32, -16, 0, 16, 32, 48, 64, 80, 96].map((x) => at([x, 80, z])).concat([-64, -48, -32, -16, 0, 16, 32, 48, 64].map((y) => at([106, y, z]))), { size: 0.4, tone: "mid" });
  SEC = "crosshead";
  add(rows((Z.ch0 + Z.ch1) / 2 + 3), [-96, 80, (Z.ch0 + Z.ch1) / 2 + 3, 106, 80.4, (Z.ch0 + Z.ch1) / 2 + 3.4], "ch bolt row");
  SEC = "structure";
  add(rows(Z.cr0 + 23), [-96, 80, Z.cr0 + 23, 106, 80.4, Z.cr0 + 23.4], "cr bolt row");
  add(rows(35), [-96, 80, 35, 106, 80.4, 35.4], "bed bolt row");
  box({ x: 95, y: -8, w: 3.2, d: 16, r: 0.6 }, Z.cr1, 18, {}, { steps: 2, bevel: 0.3, extra: L(k.sideRing([98.2, 0, Z.cr1 + 10], 4.2, "x", P, 18), { tone: "mid" }) });
  // lube lines on crosshead +y face
  for (const sx of [-1, 1]) {
    SEC = "crosshead";
    box({ x: sx > 0 ? 72 : -76, y: 80, w: 4, d: 3, r: 0 }, Z.ch0 + 18, 6, {}, { steps: 2, bevel: 0.2, extra: D([at([sx > 0 ? 74 : -74, 83, Z.ch0 + 21])], { size: 0.45, tone: "hi" }) });
    SEC = "utilities";
    const line = G.fillet([[sx * 26, 81.4, Z.ch0 + 21], [sx > 0 ? 72 : -72, 81.4, Z.ch0 + 21]], 3, 8, { P, tube: 0.8 });
    tubePieces(line, 0.8, P, { maxLength: 16, spacing: 1 }).forEach((part) => {
      const pts = part.points;
      add(tubeSvg(part, { tone: "mid" }), [Math.min(...pts.map((p) => p[0])) - 1, 80.4, Z.ch0 + 20, Math.max(...pts.map((p) => p[0])) + 1, 82.4, Z.ch0 + 22]);
    });
  }
  // stroke scale on the plinth, pointer on the crosshead
  SEC = "structure";
  const sx0 = -58, top = Z.ch1 - 6;
  box({ x: sx0 - 3, y: 84, w: 12, d: 7, r: 1 }, Z.bed0, 2, { tone: "mid" }, { steps: 2, bevel: 0.2 });
  let ticks = "";
  for (let z = 24, i = 0; z < top; z += 5, i++) ticks += k.segment([sx0, 88.6, z], [sx0 + (i % 5 === 0 ? 4 : 2.5), 88.6, z], P);
  add(S(k.slabOf({ x: sx0, y: 86, w: 6, d: 2.6, r: 0 }, Z.bed0 + 2, top - Z.bed0 - 2, P, 2, 0.2), { tone: "lo" }) + L(ticks, { tone: "mid", free: true }), [sx0, 86, Z.bed0 + 2, sx0 + 6, 88.6, top], "stroke scale");
  box({ x: sx0, y: 80, w: 6, d: 6, r: 0 }, 40, 4, {}, { steps: 2, bevel: 0 });
  SEC = "crosshead";
  box({ x: sx0 - 1, y: 80, w: 8, d: 10.5, r: 0.5 }, Z.ch0 + 4, 4, { tone: "mid" }, { steps: 2, bevel: 0.2 });
  box({ x: sx0 - 1, y: 90.5, w: 8, d: 1.4, r: 0 }, Z.ch0 + 4.4, 3, { tone: "hi" }, { steps: 2, bevel: 0 });
}
// ---------- paint ----------
const body = [];
const sorted = sortItems();
for (const it of sorted) body.push(section(it.sec, it.svg));
console.log("items", items.length, "cycles", cyc);

// Optional: node build.mjs --states drive=constraint,sensor=proposed (section=state or section=#hex)
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));
const readout = "ram 62 mm/s · 18.4 MN · stroke 410 mm";
writeFigure({
  name: "forging-press",
  title: "Four-column hydraulic forging press",
  svgOpts: {
    width: WIDTH,
    height: HEIGHT,
    label:
      "A four-column hydraulic forging press on a pit foundation: a bed with a T-slotted bolster and lower die, a moving crosshead with the upper die running on four columns with guide bushings, and a crown carrying the main cylinder and two return cylinders. A hydraulic power unit with tank, motor, manifold, gauges and filters feeds the cylinders through pipes. The pressure transducer on the main cylinder head is the part a digital twin reads.",
    body,
  },
  states,
  plate: {
    fig: "Fig 2",
    title: "Four-column forging press",
    hint: "Ram at mid-stroke over the billet",
    readout,
    keys: [
      { mark: "lit", label: "Main-cylinder pressure transducer: what the twin reads" },
      { mark: "raised", label: "Main cylinder, ram and billet" },
    ],
    caption: "A four-column hydraulic forging press. The main cylinder in the crown drives the crosshead down the columns onto the billet; a transducer on the cylinder head reports the pressure, from which force and ram speed are derived.",
  },
});
