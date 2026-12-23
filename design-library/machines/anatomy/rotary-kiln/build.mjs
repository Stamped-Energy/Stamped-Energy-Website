// rotary-kiln: inclined rotary kiln on two riding tyres with girth gear drive, burner hood (cut away),
// feed-end housing and a shell pyrometer. One lit part: the shell scanner head on its post.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const AZ = 54;
const EL = 25;

// ---- kiln geometry: s runs along the shell axis from the feed (high) end to the discharge (low) end ----
const TH = 5.5 * DEG;
const C = Math.cos(TH);
const SN = Math.sin(TH);
const Z0 = 128;
const AX = [C, 0, -SN];
const UU = [SN, 0, C];
const VV = [0, 1, 0];
const K = (s, du = 0, dv = 0) => [s * C + du * SN, dv, Z0 - s * SN + du * C];
const FK = (du = 0, dv = 0) => G.frameOf(K(0, du, dv), AX, UU, VV);
const RS = 34; // shell radius
const TY = 46; // tyre radius
const RR = 16; // support roller radius
const RG = 50; // girth gear tip radius
const RP = 14; // pinion radius
const TYRES = [70, 305];
const TW = 18;
const SG = 212; // girth gear centre
const SW = 341; // hood back wall (on s)
const GAP = 0.12;

const PLINTH = { x: -76, y: -84, w: 576, d: 198, r: 5 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH, -8, 0),
    [-70, 0, 258],
    [150, 114, 134],
    [440, -62, 170],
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

const R = A.recorder(P);
const rec = R.solid;
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [0, 0, 1], [1, 0, 0]);
const pt = (F, s, x, y) => G.add3(F.o, G.add3(G.mul3(F.a, s), G.add3(G.mul3(F.u, x), G.mul3(F.v, y))));
const seg = (a, b) => k.segment(a, b, P);

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part") });
}

// ---- primitives -----------------------------------------------------------------------------
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const shape = rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps));
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner }) + extra, [shape], { bias, name: id });
  return shape;
}
const boxW = (x0, x1, y0, y1, z0, z1, o = {}) => box({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: o.r ?? 0.5 }, z0, z1, o);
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
function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0, inner = "" } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P), { tone, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
}
function ringb(F, s0, s1, rIn, rOut, { tone = "mid", name = "ring", owner, extra = "", bias = 0, inner = "" } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.ringBand(s0, s1, rIn, rOut, F, P), { tone, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [rec(A.ring(F, s0, s1, rIn, rOut, { name: id, owner }))], { bias, name: id });
}
function prism(F, poly, s0, s1, { tone = "mid", name = "prism", owner, extra = "", inner = "", bias = 0, lit = false } = {}) {
  const id = R.nameFor(name);
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.prismOf(F, poly, s0, s1, P), { tone, inner, lit }) + extra, [rec(A.prism(F, poly, s0, s1, { name: id, owner }))], { bias, name: id });
}
function ball(c, r, { tone = "mid", name = "ball", owner } = {}) {
  const id = R.nameFor(name);
  put(c, S(G.sphereOf(c, r, P, { steps: G.stepsFor(r, 20) }), { tone }), [rec(A.ball(c, r, { name: id, owner }))], { name: id });
}
function padOn(host, point, outward, a, h, { name = "pad", tone = "hi", owner, bias = 0.1 } = {}) {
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
  put(G.add3(point, G.mul3(axis, h / 2)), S(G.saddleOf(F, a, start, h, P), { tone }), [rec(A.disc(F, low - 0.05, h, a, { name: id, owner, seated: true, cut: hosts }))], { bias, name: id });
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
const rrect = (hu, hv, rad = 2.5, n = 3) => {
  const out = [];
  const corners = [[hu - rad, hv - rad, 0], [-hu + rad, hv - rad, 90], [-hu + rad, -hv + rad, 180], [hu - rad, -hv + rad, 270]];
  for (const [cx, cy, a0] of corners) for (let i = 0; i <= n; i++) out.push([cx + rad * Math.cos((a0 + (90 * i) / n) * DEG), cy + rad * Math.sin((a0 + (90 * i) / n) * DEG)]);
  return out;
};
function flangeDisc(F, s0, s1, r, { dots = null, bolts = 8, boltR, name = "flange", owner, tone = "mid" } = {}) {
  let extra = "";
  if (dots !== null) extra = Dots(G.dotsOf(F, dots, boltR ?? r * 0.78, bolts, P, { all: true }), { size: 0.45, tone: "hi" });
  disc(F, s0, s1, r, { tone, name, owner, extra });
}
function pipe(points, r, { name = "pipe", bend, rf = r * 1.55, flanges = [true, true], dots = [null, null], t = 3, tone = "mid", gaps: extra = [], maxLength = 30, bolts = 8, touch, blind = false } = {}) {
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

// =============================================================================================
// FOUNDATION: plinth, riding-station piers
// =============================================================================================
const back = [`<path class="iso-halo" d="${k.haloOf(PLINTH, -8, 8, P)}"/>`];
box(PLINTH, -8, 0, { tone: "lo", name: "stand.plinth", bevel: 1.2, steps: 4, extra: Ln(k.planOutline(k.insetPlan(PLINTH, 5), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 8).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }), bias: -50 });

const ZP = [];
TYRES.forEach((s, i) => {
  const xc = K(s)[0];
  const zc = K(s, -(TY + RR + GAP) * Math.cos(30 * DEG))[2];
  const zp = Math.floor(zc - RR - 14 - 3);
  ZP[i] = zp;
  const plan = { x: xc - 32, y: -48, w: 64, d: 96, r: 2 };
  box(plan, 0, zp, { tone: "lo", name: "stand.pier", bevel: 1, steps: 3, extra: Ln(k.planOutline(k.insetPlan(plan, 4), zp, P, 3), { tone: "faint" }), inner: Ln(k.sideSeam(plan, zp * 0.5, P, 3), { tone: "faint" }) });
  const sole = k.insetPlan(plan, 2);
  box(sole, zp, zp + 3, { tone: "mid", name: "stand.sole-plate", bevel: 0.5, steps: 2 });
  for (const [x, y] of k.corners(sole, 3.4)) {
    cyl(x, y, 3.2, zp + 3, 1, { tone: "lo", name: "stand.anchor-washer", steps: 14 });
    cyl(x, y, 2.4, zp + 4, 2.4, { tone: "mid", name: "stand.anchor-nut", steps: 12, extra: Ln(k.ring(x, y, 1.0, zp + 6.4, P, 10), { tone: "lo" }) });
  }
});

// =============================================================================================
// SHELL, TYRES, RIDING ROLLERS, THRUST ROLLER
// =============================================================================================
const F0 = FK();
function shellBand(s0, s1, name, { seams = [], owner, longSeam = 0.9 } = {}) {
  let inner = "";
  for (const s of seams) inner += G.arcOf(F0, s, RS, P);
  const extra = longSeam === null ? "" : Ln(G.ribsOf(F0, s0, s1, RS, 1, P, { phase: longSeam, least: 0.05 }), { tone: "faint" });
  turned(F0, [[s0, RS], [s1, RS]], { tone: "mid", name, owner, inner, extra });
}
function collar(s0, s1, r, name, owner) {
  disc(F0, s0, s1, r, { tone: "hi", name, owner, extra: Ln(G.circleOf(F0, s1, r * 0.9, P, 40), { tone: "faint" }) });
}
const seamsIn = (a, b, pitch) => {
  const out = [];
  for (let s = a + pitch; s < b - 4; s += pitch) out.push(s);
  return out;
};

const T1 = TYRES[0];
const T2 = TYRES[1];
shellBand(14, T1 - 15, "shell.a", { seams: seamsIn(14, T1 - 15, 21), longSeam: 0.9 });
collar(T1 - 15, T1 - 9, 38.5, "shell.stop");
collar(T1 + 9, T1 + 15, 38.5, "shell.stop");
shellBand(T1 + 15, SG - 12, "shell.b", { seams: seamsIn(T1 + 15, SG - 12, 28), longSeam: 1.0 });
collar(SG - 12, SG - 6, 37, "shell.carrier");
collar(SG + 6, SG + 12, 37, "shell.carrier");
shellBand(SG + 12, T2 - 15, "shell.c", { seams: seamsIn(SG + 12, T2 - 15, 28), longSeam: 0.9 });
collar(T2 - 15, T2 - 9, 38.5, "shell.stop");
collar(T2 + 9, T2 + 15, 38.5, "shell.stop");
shellBand(T2 + 15, 339, "shell.d", { seams: [326], longSeam: 0.9, owner: "hood" });
shellBand(339, 343, "shell.d-mid", { longSeam: 0.9, owner: "hood" });

for (const s of TYRES) {
  const s0 = s - TW / 2;
  const s1 = s + TW / 2;
  disc(F0, s0, s1, TY, {
    tone: "hi",
    name: "tyre.ring",
    extra: Ln(G.circleOf(F0, s1, TY - 4.5, P, 60), { tone: "faint" }) + Ln(G.circleOf(F0, s1, RS + 5.5, P, 40), { tone: "faint" }) + Dots(G.dotsOf(F0, s1, TY - 2.2, 14, P, { all: true, phase: 0.2 }), { size: 0.4, tone: "mid" }),
    inner: G.arcOf(F0, s, TY, P),
  });
}

function roller(s, side, i) {
  const D = TY + RR + GAP;
  const du = -D * Math.cos(30 * DEG);
  const dv = side * D * Math.sin(30 * DEG);
  const F = FK(du, dv);
  const half = 11;
  const owner = `roller-${i}-${side}`;
  turned(F, [[s - half, RR], [s + half, RR]], {
    tone: "hi",
    name: "roller.body",
    owner,
    extra: Ln(G.circleOf(F, s + half, RR - 3, P, 28), { tone: "faint" }) + Dots(G.dotsOf(F, s + half, RR - 1.6, 8, P, { all: true, phase: 0.3 }), { size: 0.35, tone: "mid" }),
    inner: G.arcOf(F, s, RR, P),
  });
  for (const sg of [-1, 1]) {
    turned(F, [[sg > 0 ? s + half : s - half - 2.5, 6.4], [sg > 0 ? s + half + 2.5 : s - half, 6.4]], { tone: "hi", name: "roller.hub", owner, extra: Ln(G.circleOf(F, sg > 0 ? s + half + 2.5 : s - half - 2.5, 3.6, P, 16), { tone: "faint" }) });
    const c = K(s + sg * (half + 10), du, dv);
    const zTop = c[2] + 6;
    const bx = c[0];
    boxW(bx - 7.5, bx + 7.5, c[1] - 8.5, c[1] + 8.5, ZP[i] + 3, zTop, {
      tone: "mid",
      name: "stand.brg",
      owner,
      bevel: 0.6,
      steps: 2,
      extra: Dots([at([bx - 4.5, c[1] - 5.5, zTop]), at([bx + 4.5, c[1] - 5.5, zTop]), at([bx - 4.5, c[1] + 5.5, zTop]), at([bx + 4.5, c[1] + 5.5, zTop])], { size: 0.45, tone: "hi" }) + Ln(k.ring(bx, c[1], 3.2, zTop, P, 14), { tone: "faint" }),
    });
  }
}
TYRES.forEach((s, i) => [-1, 1].forEach((side) => roller(s, side, i)));

// thrust roller: a vertical-axis wheel pressing on the tyre's discharge-side face, between the two support rollers
{
  const cx = K(T2 + TW / 2 + 8 + GAP, -45, 0);
  const F = G.frameAlong(cx, UU);
  const owner = "thrust";
  turned(F, [[-6, 8], [6, 8]], {
    tone: "hi",
    name: "thrust.roller",
    owner,
    extra: Ln(G.circleOf(F, 6, 5, P, 18), { tone: "faint" }) + Dots(G.dotsOf(F, 6, 6.6, 6, P, { all: true, phase: 0.4 }), { size: 0.35, tone: "mid" }),
  });
  const zb = cx[2] - 6;
  const zs = ZP[1] + 3;
  boxW(cx[0] - 8, cx[0] + 8, -9, 9, zs, zb, { tone: "mid", name: "stand.thrust-pillar", owner, steps: 2, bevel: 0.6, extra: Dots([at([cx[0] - 4, -5, zb]), at([cx[0] + 4, -5, zb]), at([cx[0] - 4, 5, zb]), at([cx[0] + 4, 5, zb])], { size: 0.45, tone: "hi" }) + Ln(seg([cx[0] - 8, 9, zs + 8], [cx[0] + 8, 9, zs + 8]), { tone: "faint", free: true }) });
}

// =============================================================================================
// DRIVE: girth gear, pinion, gearbox, coupling guard, main motor
// =============================================================================================
disc(F0, SG - 6, SG + 6, RG, {
  tone: "hi",
  name: "gear.ring",
  extra: Ln(G.ribsOf(F0, SG - 6, SG + 6, RG, 150, P, { least: 0.1 }), { tone: "lo" }) + Dots(G.dotsOf(F0, SG + 6, RG - 8, 18, P, { all: true, phase: 0.15 }), { size: 0.45, tone: "mid" }),
  inner: G.arcOf(F0, SG - 6, RG, P) + G.arcOf(F0, SG + 6, RG - 1, P),
});
const PD = RG + RP + 0.3;
const PIN = { du: -PD * Math.sin(35 * DEG), dv: PD * Math.cos(35 * DEG) };
const FP = FK(PIN.du, PIN.dv);
{
  const o = "pinion";
  turned(FP, [[SG - 6, RP], [SG + 6, RP]], { tone: "hi", name: "pinion.gear", owner: o, extra: Ln(G.ribsOf(FP, SG - 6, SG + 6, RP, 34, P, { least: 0.1 }), { tone: "lo" }) + Ln(G.circleOf(FP, SG + 6, RP - 3.4, P, 28), { tone: "faint" }), inner: G.arcOf(FP, SG - 6, RP, P) });
  turned(FP, [[197, 6.5], [SG - 6, 6.5]], { tone: "hi", name: "pinion.shaft", owner: o });
  turned(FP, [[SG + 6, 5.5], [SG + 14, 5.5]], { tone: "hi", name: "pinion.stub", owner: o });
  const c = K(SG + 20, PIN.du, PIN.dv);
  boxW(c[0] - 14, c[0] + 14, c[1] - 18, c[1] + 18, 0, 6, { tone: "lo", name: "stand.pinion-footing", owner: o, bevel: 1, steps: 3, extra: Dots([at([c[0] - 10, c[1] - 14, 6]), at([c[0] + 10, c[1] - 14, 6]), at([c[0] - 10, c[1] + 14, 6]), at([c[0] + 10, c[1] + 14, 6])], { size: 0.5, tone: "mid" }) });
  boxW(c[0] - 8, c[0] + 8, c[1] - 14, c[1] + 14, 6, c[2] + 8, {
    tone: "mid",
    name: "stand.pinion-pier",
    owner: o,
    bevel: 0.6,
    steps: 2,
    extra: Dots([at([c[0] - 3, c[1] - 7, c[2] + 8]), at([c[0] + 3, c[1] - 7, c[2] + 8]), at([c[0] - 3, c[1] + 7, c[2] + 8]), at([c[0] + 3, c[1] + 7, c[2] + 8])], { size: 0.45, tone: "hi" }) + Ln(k.ring(c[0], c[1], 3.4, c[2] + 8, P, 14), { tone: "faint" }),
  });
}
// kiln-aligned base frame carrying motor and gearbox, on four pedestals
{
  const o = "drive";
  const s0 = 106;
  const s1 = 196;
  prism(FP, [[-22.5, -26], [-18, -26], [-18, 26], [-22.5, 26]], s0, s1, {
    tone: "lo",
    name: "drive.baseplate",
    owner: o,
    extra: Dots([pt(FP, 110, -18, -22), pt(FP, 110, -18, 22), pt(FP, 192, -18, -22), pt(FP, 192, -18, 22)].map(at), { size: 0.5, tone: "hi" }),
  });
  boxW(K(106)[0] - 4, K(198)[0] + 6, PIN.dv - 32, PIN.dv + 32, 0, 6, { tone: "lo", name: "stand.drive-footing", owner: o, bevel: 1, steps: 3, extra: Dots([at([K(110)[0], PIN.dv - 28, 6]), at([K(110)[0], PIN.dv + 28, 6]), at([K(194)[0], PIN.dv - 28, 6]), at([K(194)[0], PIN.dv + 28, 6])], { size: 0.5, tone: "mid" }) });
  for (const s of [114, 140, 168, 190]) {
    const c = K(s, PIN.du - 22.5, PIN.dv);
    boxW(c[0] - 4.5, c[0] + 4.5, c[1] - 22, c[1] + 22, 6, c[2] + 0.3 - 0.6, { tone: "lo", name: "stand.drive-ped", owner: o, bevel: 0.6, steps: 2 });
  }
  // motor
  const M0 = 113;
  const M1 = 149;
  const MR = 18;
  turned(FP, [[M0, MR], [M1, MR]], {
    tone: "mid",
    name: "motor.frame",
    owner: o,
    extra: Ln(G.ribsOf(FP, M0, M1, MR, 44, P, { least: 0.1 }), { tone: "lo" }),
  });
  turned(FP, [[M0 - 8, 13], [M0 - 6, 16.5], [M0, 18]], { tone: "mid", name: "motor.cowl", owner: o, extra: Ln(G.arcOf(FP, M0 - 4, 16, P), { tone: "faint" }) });
  turned(FP, [[M1, 18], [M1 + 3, 18]], { tone: "mid", name: "motor.shield", owner: o, extra: Dots(G.dotsOf(FP, M1 + 3, 15.4, 8, P, { all: true }), { size: 0.4, tone: "hi" }) });
  // terminal box on top
  const tc = K(131, PIN.du + MR, PIN.dv);
  boxW(tc[0] - 7, tc[0] + 7, tc[1] - 8, tc[1] + 8, tc[2] + 0.4, tc[2] + 12, {
    tone: "mid",
    name: "ctl.motor-box",
    owner: o,
    steps: 2,
    bevel: 0.6,
    extra: Dots([at([tc[0] - 4, tc[1] - 5, tc[2] + 12]), at([tc[0] + 4, tc[1] - 5, tc[2] + 12]), at([tc[0] - 4, tc[1] + 5, tc[2] + 12]), at([tc[0] + 4, tc[1] + 5, tc[2] + 12])], { size: 0.45, tone: "hi" }),
  });
  // coupling guard
  turned(FP, [[M1 + 3, 11], [158, 11]], { tone: "mid", name: "motor.guard", owner: o, extra: Ln(G.ribsOf(FP, M1 + 3, 158, 11, 12, P, { least: 0.3 }), { tone: "faint" }) });
  // gearbox: housing with split line, ribs, bolts, filler and drain
  const g0 = 158;
  const g1 = 194;
  const GP = rrect(17.5, 19.5, 3.5, 3);
  const GF = G.frameOf(FP.o, FP.a, FP.u, FP.v);
  const split = [];
  for (const s of [164, 173, 182, 190]) split.push(at(pt(GF, s, 0, 19.5)));
  const ribs = [-9, -3, 3, 9].map((v) => seg(pt(GF, g0 + 4, 17.5, v), pt(GF, g1 - 4, 17.5, v))).join("");
  prism(GF, GP.map(([x, y]) => [x - 0.5, y]), g0, g1, {
    tone: "mid",
    name: "gbox.housing",
    owner: o,
    extra: Dots(split, { size: 0.5, tone: "hi" }) + Ln(seg(pt(GF, g0 + 1, 0, 19.5), pt(GF, g1 - 1, 0, 19.5)), { tone: "faint", free: true }) + Ln(ribs, { tone: "lo", free: true }),
  });
  turned(GF, [[g1, 9.5], [g1 + 3, 9.5]], { tone: "hi", name: "gbox.boss", owner: o, extra: Dots(G.dotsOf(GF, g1 + 3, 7.6, 6, P, { all: true }), { size: 0.4, tone: "mid" }) });
  const bt = K(176, PIN.du + 17, PIN.dv);
  cyl(bt[0], bt[1], 2.2, bt[2] - 0.2, 4, { tone: "hi", name: "gbox.breather", owner: o, steps: 10 });
  cyl(bt[0], bt[1], 3.4, bt[2] + 3.8, 2.4, { tone: "mid", name: "gbox.breather-cap", owner: o, steps: 14 });
}

// =============================================================================================
// FEED END: housing, seal ring, chute
// =============================================================================================
{
  const o = "feed";
  const X0 = -58;
  const X1 = 4;
  const Z1 = 52;
  const Z2 = 172;
  // stepped concrete pier under the housing
  boxW(-56, 2, -52, 52, 0, 10, { tone: "lo", name: "stand.feed-footing", owner: o, bevel: 1, steps: 3, extra: Dots([at([-52, -48, 10]), at([-52, 48, 10]), at([-2, -48, 10]), at([-2, 48, 10])], { size: 0.5, tone: "mid" }) });
  boxW(-52, -2, -46, 46, 10, Z1, { tone: "lo", name: "stand.feed-pier", owner: o, bevel: 1, steps: 3, extra: Ln(k.planOutline(k.insetPlan({ x: -52, y: -46, w: 50, d: 92, r: 2 }, 4), Z1, P, 3), { tone: "faint" }) });
  const frame = { x: X0, y: -52, w: X1 - X0, d: 104, r: 2 };
  const faceY = 52;
  box(frame, Z1, Z2, {
    tone: "mid",
    name: "feed.housing",
    owner: o,
    bevel: 1,
    steps: 3,
    inner: Ln(k.sideSeam(frame, 78, P, 3) + k.sideSeam(frame, 150, P, 3), { tone: "faint" }),
    extra:
      Dots([[X1, -46, 60], [X1, 46, 60], [X1, -46, 164], [X1, 46, 164], [X1, -46, 112], [X1, 46, 112], [X1, 0, 60], [X1, 0, 164], [X1, -46, 86], [X1, 46, 86], [X1, -46, 138], [X1, 46, 138]].map(at), { size: 0.5, tone: "hi" }) +
      Ln(seg([X1, -48, 56], [X1, 48, 56]) + seg([X1, -48, 168], [X1, 48, 168]) + seg([X1, -48, 56], [X1, -48, 168]) + seg([X1, 48, 56], [X1, 48, 168]), { tone: "faint" }),
  });
  // +y face: stiffeners, hinged door with handle
  for (const x of [-55, -31, -7]) boxW(x - 2.5, x + 2.5, faceY, faceY + 2.5, Z1 + 4, Z2 - 4, { tone: "mid", name: "feed.rib", owner: o, steps: 2, bevel: 0.4 });
  boxW(-47, -17, faceY + 2.5, faceY + 4.5, 76, 148, {
    tone: "hi",
    name: "feed.door",
    owner: o,
    bevel: 0.5,
    steps: 2,
    extra:
      Dots([at([-44, faceY + 4.5, 80]), at([-20, faceY + 4.5, 80]), at([-44, faceY + 4.5, 144]), at([-20, faceY + 4.5, 144]), at([-44, faceY + 4.5, 112]), at([-20, faceY + 4.5, 112])], { size: 0.45, tone: "mid" }) +
      Ln(seg([-44.5, faceY + 4.5, 83], [-19.5, faceY + 4.5, 83]) + seg([-44.5, faceY + 4.5, 141], [-19.5, faceY + 4.5, 141]) + seg([-44.5, faceY + 4.5, 83], [-44.5, faceY + 4.5, 141]) + seg([-19.5, faceY + 4.5, 83], [-19.5, faceY + 4.5, 141]), { tone: "faint" }),
  });
  boxW(-22.5, -21, faceY + 4.5, faceY + 9, 104, 120, { tone: "hi", name: "feed.handle", owner: o, steps: 2, bevel: 0.3 });
  for (const z of [84, 112, 140]) cyl(-47.8, faceY + 3.5, 1.5, z - 3, 6, { tone: "mid", name: "feed.hinge", owner: o, steps: 10 });
  // sight glass on the seal face
  {
    const Fg = G.frameOf([X1, 24, 150], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    disc(Fg, 0, 1.6, 6.4, { tone: "hi", name: "feed.sight", owner: o, extra: Ln(G.circleOf(Fg, 1.6, 4.2, P, 20), { tone: "faint" }) + Ln(seg([X1 + 1.6, 22, 148], [X1 + 1.6, 26, 152]), { tone: "mid", free: true }) });
  }
  // roof: lifting lugs and a flanged vent stub
  for (const [lx, ly] of [[-52, -34], [-52, 34], [-6, -34], [-6, 34]]) {
    boxW(lx - 4, lx + 4, ly - 1.5, ly + 1.5, Z2, Z2 + 11, { tone: "mid", name: "feed.lug", owner: o, steps: 2, bevel: 0.4, extra: Ln(k.sideRing([lx, ly + 1.5, Z2 + 7], 2.4, "x", P, 14), { tone: "faint" }) });
  }
  cyl(-8, 0, 6.5, Z2, 6, { tone: "mid", name: "feed.vent", owner: o, steps: 20, extra: Ln(k.ring(-8, 0, 4.6, Z2 + 6, P, 16), { tone: "faint" }) });
  // seal ring on the housing face
  disc(F0, 5, 14, 41, { tone: "hi", name: "feed.seal", owner: o, extra: Ln(G.circleOf(F0, 14, 37.5, P, 44), { tone: "faint" }) + Dots(G.dotsOf(F0, 14, 39.2, 16, P, { all: true, phase: 0.1 }), { size: 0.4, tone: "mid" }) });
  // chute: saddle pad on the roof, inclined pipe up to the preheater
  const d = G.unit3([-0.5, 0, 0.866]);
  const hostShape = R.solids.find((sh) => sh.name === "feed.housing");
  const end = padOn(hostShape, [-30, 0, Z2], d, 17, 8, { name: "chute.pad", owner: o, tone: "mid" });
  const FC = G.frameAlong(end, d);
  turned(FC, [[0, 13.5], [20, 13.5]], { tone: "mid", name: "chute.pipe", owner: o, inner: G.arcOf(FC, 10, 13.5, P) });
  disc(FC, 20, 24, 17, { tone: "hi", name: "chute.collar", owner: o, extra: Dots(G.dotsOf(FC, 24, 14.5, 8, P, { all: true }), { size: 0.4, tone: "mid" }) });
  turned(FC, [[24, 13.5], [62, 13.5]], { tone: "mid", name: "chute.pipe", owner: o, inner: G.arcOf(FC, 40, 13.5, P) + G.arcOf(FC, 52, 13.5, P) });
  disc(FC, 62, 66, 19, { tone: "hi", name: "chute.flange", owner: o, extra: Dots(G.dotsOf(FC, 66, 16.4, 10, P, { all: true }), { size: 0.45, tone: "hi" }) });
}

// =============================================================================================
// HOOD (firing hood), cut away on the viewer side, with nose, lining, bed and burner
// =============================================================================================
const HX0 = 341;
const HX1 = 432;
const HY = 60;
const HZ0 = 20;
const HZ1 = 152;
const HA = HX0 + 5; // inner face of the back wall
const HB = HX1 - 5; // inner face of the end wall
{
  const o = "hood";
  boxW(HX0 - 3, HX1 + 4, -HY - 4, HY + 4, 0, 14, { tone: "lo", name: "stand.hood-base", owner: o, bevel: 1, steps: 3, extra: Ln(k.planOutline(k.insetPlan({ x: HX0 - 3, y: -HY - 4, w: HX1 - HX0 + 7, d: 2 * HY + 8, r: 2 }, 4), 14, P, 3), { tone: "faint" }) });
  boxW(HX0 - 2, HX1 + 2, -HY, HY, 14, HZ0, { tone: "mid", name: "hood.floor", owner: o, bevel: 0.5, steps: 2 });
  // back wall (the kiln enters here) built round an opening
  const zc = K(345.1)[2];
  const OP = 36.8;
  const wallOpts = { tone: "hi", name: "hood.back-wall", owner: o, bevel: 0.6, steps: 2 };
  boxW(HX0, HA, OP, HY, HZ0, HZ1, wallOpts);
  boxW(HX0, HA, -HY, -OP, HZ0, HZ1, wallOpts);
  boxW(HX0, HA, -OP, OP, zc + OP, HZ1, wallOpts);
  boxW(HX0, HA, -OP, OP, HZ0, zc - OP, wallOpts);
  // end wall (viewer side, +x) built round the burner port
  const zb = K(431.5, -3, -1)[2];
  const PH = 9.5;
  const ew = { tone: "hi", name: "hood.end-wall", owner: o, bevel: 0.6, steps: 2 };
  const YC = 22;
  boxW(HB, HX1, -HY, YC, zb + PH, HZ1, { ...ew, extra: Dots([[-48, 138], [-24, 138], [0, 138], [18, 138]].map(([y, z]) => at([HX1, y, z])), { size: 0.5, tone: "mid" }) + Ln(seg([HX1, -HY + 6, zb + PH + 8], [HX1, YC - 4, zb + PH + 8]), { tone: "faint", free: true }) });
  boxW(HB, HX1, -HY, YC, HZ0, zb - PH, { ...ew, extra: Dots([[-48, 32], [-24, 32], [0, 32], [18, 32]].map(([y, z]) => at([HX1, y, z])), { size: 0.5, tone: "mid" }) + Ln(seg([HX1, -HY + 6, zb - PH - 8], [HX1, YC - 4, zb - PH - 8]), { tone: "faint", free: true }) });
  boxW(HB, HX1, YC, HY, HZ0, 40, { ...ew, name: "hood.end-sill", extra: Dots([[34, 32], [48, 32], [HY - 6, 32], [HY - 6, 46]].map(([y, z]) => at([HX1, y, z])), { size: 0.5, tone: "mid" }) });
  boxW(HB, HX1, -1 + PH, YC, zb - PH, zb + PH, { ...ew, extra: Dots([[-1 + PH + 4, zb + 4], [-1 + PH + 4, zb - 4], [YC - 4, zb + 4], [YC - 4, zb - 4]].map(([y, z]) => at([HX1, y, z])), { size: 0.5, tone: "mid" }) });
  boxW(HB, HX1, -HY, -1 - PH, zb - PH, zb + PH, { ...ew, extra: Dots([[-HY + 8, zb + 4], [-HY + 8, zb - 4], [-1 - PH - 8, zb + 4], [-1 - PH - 8, zb - 4]].map(([y, z]) => at([HX1, y, z])), { size: 0.5, tone: "mid" }) });
  // far wall: steel plate with a refractory lining inside
  boxW(HA, HB, -HY, -HY + 4, HZ0, HZ1, { tone: "hi", name: "hood.far-wall", owner: o, bevel: 0.5, steps: 2 });
  boxW(HA, HB, -HY + 4, -HY + 10, HZ0, HZ1, {
    tone: "mid",
    name: "hood.far-lining",
    owner: o,
    bevel: 0.3,
    steps: 2,
    extra: Ln([36, 52, 68, 84, 100, 116, 132].map((z) => seg([HA + 2, -HY + 10, z], [HB - 2, -HY + 10, z])).join("") + [0, 1, 2, 3].map((i) => seg([HA + 14 + i * 22, -HY + 10, 36], [HA + 14 + i * 22, -HY + 10, 52]) + seg([HA + 25 + i * 22, -HY + 10, 68], [HA + 25 + i * 22, -HY + 10, 84])).join(""), { tone: "faint", free: true }),
  });
  // near wall cut away along a diagonal: steel plate and lining show on the cut edge
  const xs1 = HA + 17;
  const xs2 = HA + 60;
  const zs = 40;
  const poly = (x0, x1) => [[HZ0, x0], [HZ0, x1], [zs, x1], [zs, xs2], [HZ1, xs1], [HZ1, x0]];
  const FNW = FY(0, 0, 0);
  const zAt = (x) => HZ1 - ((HZ1 - zs) * (x - xs1)) / (xs2 - xs1);
  prism(FNW, poly(HA, HB), HY - 4, HY, {
    tone: "hi",
    name: "hood.near-wall",
    owner: o,
    extra:
      Dots([[HA + 8, 34], [HA + 8, 138], [HA + 8, 86], [HA + 34, 34], [HA + 34, 86], [HA + 60, 34], [HA + 85, 34], [HA + 85, 46]].map(([x, z]) => at([x, HY, z])), { size: 0.5, tone: "mid" }) +
      Ln(seg([HA + 17, HY, HZ0 + 5], [HA + 17, HY, HZ1 - 5]) + seg([HA + 40, HY, HZ0 + 5], [HA + 40, HY, zAt(HA + 40) - 5]), { tone: "faint", free: true }),
  });
  prism(FNW, poly(HA, HB), HY - 10, HY - 4, { tone: "lo", name: "hood.near-lining", owner: o });
  // roof: plate over the back stub, and over the far half, cut straight along its near edge
  boxW(HX0 - 2, xs1 + 2, -HY - 2, HY + 2, HZ1, HZ1 + 6, { tone: "hi", name: "hood.roof", owner: o, bevel: 0.7, steps: 2, extra: Dots([[HX0 + 3, -HY + 3], [xs1 - 3, -HY + 3], [HX0 + 3, HY - 3], [xs1 - 3, HY - 3], [HX0 + 3, 0], [xs1 - 3, 0]].map(([x, y]) => at([x, y, HZ1 + 6])), { size: 0.5, tone: "mid" }) });
  boxW(xs1 + 2, HX1 + 2, -HY - 2, 6, HZ1, HZ1 + 6, { tone: "hi", name: "hood.roof-far", owner: o, bevel: 0.7, steps: 2, extra: Dots([[xs1 + 8, -HY + 3], [HX1 - 3, -HY + 3], [xs1 + 8, 0], [HX1 - 3, 0], [(xs1 + HX1) / 2, -HY + 3], [(xs1 + HX1) / 2, 0]].map(([x, y]) => at([x, y, HZ1 + 6])), { size: 0.5, tone: "mid" }) });
  boxW(xs1 + 2, HB, -HY + 10, 6, HZ1 - 5, HZ1, { tone: "lo", name: "hood.roof-lining", owner: o, bevel: 0.3, steps: 2 });
}

// seal plate and lamella ring where the shell enters the hood
// ---- nose of the kiln inside the hood: steel shell with its refractory lip, a recessed backstop and the bed ----
const SN0 = 351.5; // where the nose pieces start on s
const SFR = SN0 + 38; // mouth plane
{
  const o = "hood";
  disc(F0, 343, 349, 52.5, {
    tone: "hi",
    name: "hood.seal-plate",
    owner: o,
    extra: Ln(G.circleOf(F0, 349, 46.5, P, 64), { tone: "faint" }) + Dots(G.dotsOf(F0, 349, 49.6, 20, P, { all: true, phase: 0.2 }), { size: 0.5, tone: "mid" }),
    inner: G.arcOf(F0, 346, 52.5, P),
  });
  disc(F0, 349, SN0, 42, {
    tone: "mid",
    name: "hood.lamella",
    owner: o,
    extra: Ln(G.spokesOf(F0, SN0, 37, 41.5, 48, P, { phase: 0.1 }), { tone: "lo" }) + Ln(G.circleOf(F0, SN0, 39.2, P, 56), { tone: "faint" }),
    inner: G.arcOf(F0, 350.2, 42, P),
  });
}
{
  const o = "hood";
  const ri = 20.5;
  const hb = 7.5;
  const uc = -ri + hb;
  const p0 = Math.acos(uc / ri);
  const hv = Math.sqrt(ri * ri - uc * uc);
  const bedPoly = [
    ...Array.from({ length: 13 }, (_, i) => {
      const a = p0 + (i / 12) * (2 * Math.PI - 2 * p0);
      return [ri * Math.cos(a), ri * Math.sin(a)];
    }),
    ...Array.from({ length: 7 }, (_, i) => {
      const t = -0.75 + i * 0.25;
      return [uc + 2.6 * (1 - t * t), hv * t];
    }),
  ];
  // dark bore seen through the mouth: a disc deep inside the nose, clipped to the mouth outline
  const sbk = SFR - 13;
  const boreSvg =
    `<clipPath id="kiln-mouth"><path d="${G.circleOf(F0, SFR, 20.5, P, 56)}"/></clipPath><g clip-path="url(#kiln-mouth)"><path d="${G.circleOf(F0, sbk, 20.5, P, 56)}" fill="#3a3d43" stroke="none"/>` +
    Ln(G.spokesOf(F0, sbk, 6, 20.2, 30, P, { phase: 0.05 }) + G.circleOf(F0, sbk, 13, P, 40) + G.circleOf(F0, sbk, 6, P, 28), { tone: "faint", free: true }) +
    `</g>`;
  const sb = SFR - 1.5;
  prism(F0, bedPoly, SFR - 12.5, sb, {
    tone: "mid",
    name: "bed.clinker",
    owner: "bed",
    extra:
      Dots([[uc - 2.5, -8], [uc - 2, -3], [uc - 3, 4], [uc - 2.4, 9], [uc - 4.6, -11], [uc - 5, -6], [uc - 4.6, 1], [uc - 5, 7], [uc - 6.6, -8], [uc - 6.4, -2], [uc - 6.6, 4], [uc + 0.8, -5], [uc + 1, 2], [uc + 0.6, 8]].map(([u, v]) => at(pt(F0, sb, u, v))), { size: 0.6, tone: "hi" }),
  });
  ringb(F0, SN0, SFR, 20.5, 36.5, {
    tone: "hi",
    name: "hood.nose",
    owner: o,
    extra:
      boreSvg +
      Ln(G.circleOf(F0, SFR, 28.5, P, 60), { tone: "faint" }) +
      Ln(G.circleOf(F0, SFR, 34.2, P, 60), { tone: "faint" }) +
      Ln(G.spokesOf(F0, SFR, 21, 28, 40, P, { phase: 0.1 }), { tone: "lo" }) +
      Dots(G.dotsOf(F0, SFR, 31.4, 16, P, { all: true, phase: 0.3 }), { size: 0.45, tone: "mid" }),
    inner: G.arcOf(F0, SN0 + 18, 36.5, P) + G.arcOf(F0, SFR - 6, 36.5, P),
  });
}
// clinker heap on the hood floor under the nose: a few faceted low lumps
{
  const lump = (cx, cy, z0, h, r, rot, n, tone = "mid", name = "bed.lump") => {
    const poly = Array.from({ length: n }, (_, i) => [r * Math.cos(rot + (i * 2 * Math.PI) / n), r * 0.85 * Math.sin(rot + (i * 2 * Math.PI) / n)]);
    prism(FZ(cx, cy, z0), poly, 0, h, { tone, name, owner: "bed" });
  };
  const z = HZ0;
  lump(402, 2, z, 6, 11, 0.2, 7, "mid");
  lump(417, 16, z, 5, 8, 0.6, 6, "hi");
  lump(386, 16, z, 5, 8, 0.1, 6, "hi");
  lump(416, -14, z, 5, 8, 0.4, 5, "mid");
  lump(392, -16, z, 4.5, 7, 0.7, 5, "hi");
  lump(402, 2, z + 6, 4.5, 6.5, 0.9, 6, "hi");
  lump(417, 16, z + 5, 3.5, 4.5, 0.3, 5, "mid");
}

// =============================================================================================
// BURNER on its trolley, entering the hood through the open front
// =============================================================================================
const FB = FK(-3, -1);
{
  const o = "burner";
  const LIP1 = SFR + 4;
  turned(FB, [[LIP1, 2.6], [LIP1 + 5, 5.6], [LIP1 + 9, 5.6]], { tone: "hi", name: "burner.nozzle", owner: o, extra: Ln(G.arcOf(FB, LIP1 + 3, 5.2, P), { tone: "faint" }) });
  const runs = [[LIP1 + 9, 418], [421, 435]];
  for (const [aa, bb] of runs) turned(FB, [[aa, 5.6], [bb, 5.6]], { tone: "mid", name: "burner.pipe", owner: o });
  for (const sc of [418, 435]) disc(FB, sc, sc + 3, 7.6, { tone: "hi", name: "burner.collar", owner: o, extra: Dots(G.dotsOf(FB, sc + 3, 6.2, 6, P, { all: true }), { size: 0.38, tone: "mid" }) });
  turned(FB, [[438, 9], [452, 9]], { tone: "mid", name: "burner.body", owner: o, extra: Ln(G.ribsOf(FB, 438, 452, 9, 14, P, { least: 0.3 }), { tone: "faint" }), inner: G.arcOf(FB, 445, 9, P) });
  prism(FB, rrect(9.5, 9.5, 2, 2), 452, 468, {
    tone: "hi",
    name: "burner.head",
    owner: o,
    extra: Dots([[-6, -6], [6, -6], [-6, 6], [6, 6]].map(([u, v]) => at(pt(FB, 468, u, v))), { size: 0.45, tone: "mid" }) + Ln(G.circleOf(FB, 468, 4, P, 16), { tone: "faint" }),
  });
  // trolley: rails and two saddles
  const x0 = HX1 + 6;
  const x1 = K(480)[0];
  for (const y of [-13, 13]) boxW(x0, x1, y - 2, y + 2, 0, 4, { tone: "mid", name: "stand.rail", owner: o, bevel: 0.3, steps: 2 });
  for (const [sc, rr] of [[444, 9], [460, 9.5]]) {
    const c = K(sc, -3 - rr, -1);
    const bx = c[0];
    boxW(bx - 5, bx + 5, -10, 8, 4, c[2] + 0.4, { tone: "mid", name: "stand.saddle", owner: o, bevel: 0.6, steps: 2, extra: Dots([at([bx - 2.5, -7, c[2] + 0.4]), at([bx + 2.5, -7, c[2] + 0.4]), at([bx - 2.5, 5, c[2] + 0.4]), at([bx + 2.5, 5, c[2] + 0.4])], { size: 0.4, tone: "hi" }) });
  }
}

// =============================================================================================
// UTILITIES: fuel line and primary air line off the burner head
// =============================================================================================
{
  const p0 = K(468, -3, -1);
  const x1 = p0[0] + 12;
  const step = G.add3(p0, G.mul3(AX, 6));
  pipe([p0, step, [x1, p0[1], 40], [x1, 22, 40]], 2.4, { name: "util.fuel", flanges: [true, true], dots: ["+", null], rf: 4.6, blind: true, bolts: 6, touch: ["burner.head*"] });
  const b = K(461, -3, -1);
  const ZA = 18;
  const RA = 4.2;
  pipe([[b[0], b[1] + 9.5, b[2]], [b[0], 30, b[2]], [b[0], 30, ZA], [b[0], 62, ZA]], RA, { name: "util.air", flanges: [true, true], dots: ["+", null], rf: 6.4, blind: true, touch: ["burner.head*", "stand.air-*"] });
  boxW(b[0] - 6, b[0] + 6, 44, 56, 0, ZA - RA - 3, { tone: "mid", name: "stand.air-support", steps: 2, bevel: 0.5 });
  boxW(b[0] - 6, b[0] + 6, 44, 56, ZA - RA - 3, ZA - RA, { tone: "mid", name: "stand.air-cradle", steps: 2, bevel: 0.4 });
}

// =============================================================================================
// THE LIT PART: shell scanner (infrared pyrometer head) on a bracket beside the shell, cable to a junction box
// =============================================================================================
{
  const o = "scanner";
  const xs = K(262)[0];
  const zs = K(262)[2];
  const th = 36 * DEG;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  const nA = [0, c, -sn];
  const up = [0, sn, c];
  const front = [xs, -62 + 14 * c, zs + 55 - 14 * sn];
  const FH = G.frameOf(front, nA, [-1, 0, 0], up);
  // smooth housing with a rounded front, aimed down at the shell from the free (far) side
  prism(FH, rrect(13, 11, 3, 3), -30, 0, {
    tone: "hi",
    lit: true,
    name: "sensor.head",
    owner: o,
    bias: 0.3,
    extra: Dots([[-10.4, -8.2], [10.4, -8.2], [-10.4, 8.2], [10.4, 8.2]].map(([u, v]) => at(pt(FH, 0, u, v))), { size: 0.45, tone: "mid" }),
  });
  ringb(FH, 0, 2, 7, 10, { tone: "mid", name: "sensor.lens-ring", owner: o, bias: 1, extra: Dots(G.dotsOf(FH, 2, 8.5, 8, P, { all: true, phase: 0.5 }), { size: 0.38, tone: "hi" }) });
  {
    const sg = 1.2;
    const d0 = G.circleOf(FH, sg, 7.1, P, 36);
    const id = R.nameFor("sensor.lens-glass");
    put(
      G.add3(FH.o, G.mul3(FH.a, sg)),
      `<path d="${d0}" fill="#2c2f35" stroke="none"/>` + Ln(G.circleOf(FH, sg, 4, P, 24), { tone: "faint" }) + Dots([at(pt(FH, sg, 2.8, 2.8))], { size: 0.7, tone: "hi" }),
      [rec(A.disc(FH, 0, sg, 7.1, { name: id, owner: o }))],
      { name: id, bias: 1.5 },
    );
  }
  // heat shield plate on top
  prism(FH, [[-15, 10.9], [15, 10.9], [15, 13], [-15, 13]], -33, -1, { tone: "mid", name: "sensor.shield", owner: o });
  // post, base plate, junction box and cable
  const sB = -16;
  const pbY = front[1] + nA[1] * sB - up[1] * 11;
  const pbZ = front[2] + nA[2] * sB - up[2] * 11;
  const xg = xs + 10;
  const bz1 = pbZ - 16;
  boxW(xs - 4.5, xs + 4.5, pbY - 4.5, pbY + 4.5, 3, pbZ + 3.5, { tone: "mid", name: "stand.scanner-post", owner: o, bevel: 0.6, steps: 2, extra: Ln(k.sideSeam({ x: xs - 4.5, y: pbY - 4.5, w: 9, d: 9, r: 0.5 }, 80, P, 2), { tone: "faint" }) });
  boxW(xs - 12, xs + 12, pbY - 11, pbY + 11, 0, 3, { tone: "mid", name: "stand.scanner-plate", owner: o, bevel: 0.5, steps: 2, extra: Dots([at([xs - 9, pbY - 8, 3]), at([xs + 9, pbY - 8, 3]), at([xs - 9, pbY + 8, 3]), at([xs + 9, pbY + 8, 3])], { size: 0.5, tone: "hi" }) });
  boxW(xs + 4.5, xs + 26, pbY - 7, pbY + 7, bz1 - 14, bz1, {
    tone: "mid",
    name: "ctl.scanner-box",
    owner: o,
    bevel: 0.7,
    steps: 2,
    extra: Dots([at([xs + 8, pbY + 7, bz1 - 3]), at([xs + 18, pbY + 7, bz1 - 3]), at([xs + 8, pbY + 7, bz1 - 11]), at([xs + 18, pbY + 7, bz1 - 11])], { size: 0.45, tone: "hi" }) + Ln(seg([xs + 6, pbY + 7, bz1 - 7], [xs + 20, pbY + 7, bz1 - 7]), { tone: "faint", free: true }),
  });
  cyl(xg, pbY, 2.4, pbZ - 4, 6, { tone: "hi", name: "sensor.gland", owner: o, steps: 12 });
  cyl(xg, pbY, 2.2, bz1, 3, { tone: "hi", name: "ctl.scanner-gland", owner: o, steps: 10 });
  tubeItems("sensor.cable", [[xg, pbY, pbZ - 4], [xg, pbY, bz1 + 3]], 1.2, { tone: "mid", maxLength: 16, limp: true, touch: ["sensor.gland*", "ctl.scanner-gland*"] });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const SECTION_RULES = [
  [/^sensor\.|^stand\.scanner|^stand\.jb/, "sensor"],
  [/^ctl\./, "controls"],
  [/^(gear|pinion|motor|gbox|drive)\.|^stand\.(pinion|drive)/, "drive"],
  [/^(bed|clinker)\./, "load"],
  [/^(util)\.|^stand\.air/, "utilities"],
  [/^(hood|feed|chute|burner|refr)\.|^stand\.(saddle|rail)/, "process"],
  [/^(shell|tyre|roller|thrust)\.|^stand\.(brg|thrust)/, "structure"],
  [/^stand\./, "base"],
];
const sectionOf = (name) => (SECTION_RULES.find(([re]) => re.test(name)) ?? [, "UNTAGGED"])[1];
const body = [section("base", back), ...R.items.map((item) => section(sectionOf(item.name), `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
const untagged = R.items.filter((i) => sectionOf(i.name) === "UNTAGGED").map((i) => i.name);
if (untagged.length) console.warn("UNTAGGED:", [...new Set(untagged)].join(", "));
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "A rotary kiln for cement, steel or minerals: a long steel shell sloping down from the feed housing at the high end to a cut-away firing hood at the low end, carried on two riding tyres that each turn on a pair of support rollers on concrete piers, with a thrust roller on one tyre. A girth gear on the shell is driven by a pinion, gearbox and main motor on the near side. The hood shows the refractory-lined nose, a bed of clinker and the burner on its trolley with fuel and air lines. A shell pyrometer on a bracket beside the shell, wired to a junction box, is the only highlighted part.",
  body,
};

writeFigure({
  name: "rotary-kiln",
  title: "Rotary kiln",
  svgOpts,
  states,
  plate: {
    fig: "Fig 13",
    title: "Rotary kiln",
    hint: "Inclined kiln, girth gear drive, firing hood cut away",
    readout: "Shell skin · 312 °C · 3.4 rpm",
    keys: [
      { mark: "lit", label: "Shell pyrometer scanner: what the twin reads" },
      { mark: "raised", label: "Shell, riding tyres, drive, hood and burner" },
    ],
    caption:
      "A rotary kiln on two riding tyres, turned by a girth gear and pinion. The twin reads the shell scanner, which maps shell skin temperature around the burning zone, and flags refractory wear and ring build-up before the shell hot-spots. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P, { allow: [["bed.clinker", "hood.nose"], ["hood.seal-plate", "hood.back-wall"], ["hood.lamella", "hood.back-wall"], ["hood.seal-plate", "hood.far-lining"], ["sensor.lens-ring", "sensor.lens-glass"]] });
