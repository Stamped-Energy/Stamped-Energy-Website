// heat-exchanger: shell-and-tube exchanger (TEMA style) on two saddles, with a valve manifold.
// Cutaway windows in the shell and in the channel show baffles, tube bundle, tubesheet and pass partition.
// One lit part: the outlet temperature transmitter on the shell-side outlet pipe.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure, section } from "../../stamped.mjs";

const DEG = Math.PI / 180;
const W = 760;
const H = 520;
const ZA = 76; // shell axis height
const RO = 30; // shell and channel outer radius
const RI = 27.4; // inner radius
const AZ = 55;
const EL = 28;
const T = 3.2; // flange thickness
const RS = 5.5; // shell-side pipe radius
const RT = 5.2; // tube-side pipe radius
const RB = 4.6; // bypass pipe radius
const ZH = 142; // upper header height
const ZL = 11; // lower header height
const LH = 8; // valve half length
const XB = 208; // bypass x
const X0 = 165; // first valve flange on the tube-side headers
const XE = 230; // end of the tube-side headers
const XC = 133; // channel nozzle x

const PLINTH = { x: -200, y: -44, w: 440, d: 160, r: 5 };

const P = k.fitProjection(
  [
    ...k.boxCorners(PLINTH, -8, 0),
    [-176, 0, 172],
    [236, 0, 172],
    [45, 112, 122],
    [133, 0, 176],
    [208, 0, 176],
    [-165, 0, 120],
  ],
  W,
  H,
  { pad: 60, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);

const R = A.recorder(P);
const rec = R.solid;
const F0 = G.frameOf([0, 0, ZA], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FX = (x, z, y = 0) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part") });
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
  const opts = { ...(bevel ? { bevel } : {}), ...(steps ? { steps } : {}) };
  const shape = rec(A.disc(F, s0, s1, r, { name: id, owner }));
  put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, opts), { tone }) + extra, [shape], { bias, name: id });
  return shape;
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

// ---- flat polygons and window clipping -------------------------------------------------------
const flat = (d, { tone = "mid", shade } = {}) =>
  S({ fill: d, shades: ["", shade === 1 ? d : "", "", ""], top: shade === undefined ? d : "", outline: d, crease: "" }, { tone });
const inPoly = ([x, y], poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
// the parts of segment a-b that lie inside the polygon
function clipSeg(a, b, poly) {
  const ts = [0, 1];
  const r = [b[0] - a[0], b[1] - a[1]];
  for (let i = 0; i < poly.length; i++) {
    const c = poly[i];
    const d = poly[(i + 1) % poly.length];
    const s = [d[0] - c[0], d[1] - c[1]];
    const den = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(den) < 1e-9) continue;
    const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
    const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    if (t > 0 && t < 1 && u >= 0 && u <= 1) ts.push(t);
  }
  ts.sort((x, y) => x - y);
  const pt = (t) => [a[0] + r[0] * t, a[1] + r[1] * t];
  const out = [];
  for (let i = 0; i < ts.length - 1; i++) {
    if (ts[i + 1] - ts[i] < 1e-5) continue;
    if (!inPoly(pt((ts[i] + ts[i + 1]) / 2), poly)) continue;
    const last = out[out.length - 1];
    if (last && Math.abs(last[1][0] - pt(ts[i])[0]) < 1e-4 && Math.abs(last[1][1] - pt(ts[i])[1]) < 1e-4) last[1] = pt(ts[i + 1]);
    else out.push([pt(ts[i]), pt(ts[i + 1])]);
  }
  return out;
}
const segPath = (list) => list.map(([p, q]) => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("");
function windowPoly(F, s0, s1, r, a0, a1, n = 16) {
  const p = (s, a) => at(G.pointOf(F, s, r, a));
  const out = [p(s0, a0), p(s1, a0)];
  for (let i = 1; i < n; i++) out.push(p(s1, a0 + ((a1 - a0) * i) / n));
  out.push(p(s1, a1), p(s0, a1));
  for (let i = n - 1; i >= 1; i--) out.push(p(s0, a0 + ((a1 - a0) * i) / n));
  return out;
}
// clip a convex-or-not 2D polygon [[y,z]] by the half plane z <= zc (up = false) or z >= zc (up = true)
function halfPlane(poly, zc, keepBelow) {
  const inside = (p) => (keepBelow ? p[1] <= zc : p[1] >= zc);
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const t = (zc - a[1]) / (b[1] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * t, zc]);
    }
  }
  return out;
}

const WIN_FILL = `style="fill:color-mix(in srgb,var(--anatomy-shade-0) 55%,var(--anatomy-lo))"`;
let winN = 0;
// the cut wall of a window: a band between the outer and the inner boundary, and its outline
function rimOf(F, s0, s1, a0, a1) {
  const outer = windowPoly(F, s0, s1, RO, a0, a1);
  const inner = windowPoly(F, s0, s1, RI, a0, a1);
  const band = k.pathOf(outer, true) + k.pathOf(inner, true);
  return `<path d="${band}" fill-rule="evenodd" style="fill:var(--anatomy-top)"/>` + `<path class="iso-line iso-edge" data-tone="hi" d="${k.pathOf(outer, true)}"/>` + Ln(k.pathOf(inner, true), { tone: "lo" });
}

// =============================================================================================
// FOUNDATION AND SADDLES
// =============================================================================================
const back = [`<path class="iso-halo" d="${k.haloOf(PLINTH, -8, 8, P)}"/>`];
box(PLINTH, -8, 0, {
  tone: "lo",
  name: "stand.plinth",
  bevel: 1.2,
  steps: 4,
  extra: Ln(k.planOutline(k.insetPlan(PLINTH, 5), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }),
  bias: -50,
});
// drip lip along the near edge and a drain
box({ x: PLINTH.x + 4, y: PLINTH.y + PLINTH.d - 6, w: PLINTH.w - 8, d: 2.4, r: 0.6 }, 0, 2.6, { tone: "mid", name: "stand.lip", steps: 2, bevel: 0.3 });
{
  const F = G.frameOf([-150, PLINTH.y + PLINTH.d, -3], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  disc(F, 0, 5, 2.6, { tone: "mid", name: "stand.drain", extra: Ln(G.circleOf(F, 5, 1.4, P, 14), { tone: "faint" }) });
}

function saddle(cx, name) {
  const base = { x: cx - 13, y: -40, w: 26, d: 80, r: 2 };
  box(base, 0, 4, { tone: "mid", name: `stand.${name}-plate`, steps: 3, bevel: 0.5, extra: Ln(k.planOutline(k.insetPlan(base, 2.2), 4, P, 3), { tone: "faint" }) });
  for (const [bx, by] of [[cx - 7, -35], [cx + 7, -35], [cx - 7, 35], [cx + 7, 35]]) {
    cyl(bx, by, 3.2, 4, 0.8, { tone: "lo", name: "stand.washer", steps: 14 });
    cyl(bx, by, 2.4, 4.8, 2.6, { tone: "mid", name: "stand.anchor-nut", steps: 6, extra: Ln(k.ring(bx, by, 1.0, 7.4, P, 10), { tone: "lo" }) });
    cyl(bx, by, 1.1, 7.4, 2.2, { tone: "hi", name: "stand.anchor-stud", steps: 10 });
  }
  // one web plate across the shell: flat centre and two chamfer facets that stop on the shell surface
  const web = (poly, s0, s1, F, nm) => {
    const id = R.nameFor(nm);
    put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.prismOf(F, poly, s0, s1, P), { tone: "mid" }), [rec(A.prism(F, poly, s0, s1, { name: id, owner: "shell" }))], { name: id });
  };
  const Fw = G.frameOf([cx - 4, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const zt = ZA - RO;
  web([[-8, 4], [8, 4], [8, zt], [-8, zt]], 0, 8, Fw, `stand.${name}-web`);
  web([[8, 4], [27, 4], [27, 58.5], [8, zt]], 0, 8, Fw, `stand.${name}-web`);
  web([[-27, 4], [-8, 4], [-8, zt], [-27, 58.5]], 0, 8, Fw, `stand.${name}-web`);
  // triangular gusset ribs on the visible face of the web
  for (const gy of [-17, 0, 17]) {
    const Fg = G.frameOf([0, gy - 1.5, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]);
    const poly = [[4, cx + 4], [4, cx + 17], [zt + (gy ? 6 : 0) - 8, cx + 4]];
    const id = R.nameFor(`stand.${name}-gusset`);
    put([cx + 8, gy, 20], S(G.prismOf(Fg, poly, 0, 3, P), { tone: "mid" }), [rec(A.prism(Fg, poly, 0, 3, { name: id, owner: "shell" }))], { name: id });
  }
}

// =============================================================================================
// SHELL and CHANNEL (cutaway windows), flanges, bonnet
// =============================================================================================
const SX0 = -122;
const SX1 = 100;
const CX0 = 114;
const CX1 = 152;
const RBUN = 15.5; // tube bundle radius
const BX = [-52, -22, 8]; // baffle stations
const SHELL = rec(A.solid(F0, [[SX0, RO], [SX1, RO]], { name: "shell.body", owner: "shell" }));
const CHAN = rec(A.solid(F0, [[CX0, RO], [CX1, RO]], { name: "channel.barrel", owner: "shell" }));

function cutaway({ solid, s0, s1, a0, a1, interior }) {
  const win = windowPoly(F0, s0, s1, RO, a0, a1);
  const id = `hx-win${winN++}`;
  const cavity = `<path d="${k.pathOf(win, true)}" ${WIN_FILL}/>`;
  const clipped = `<clipPath id="${id}"><path d="${k.pathOf(win, true)}"/></clipPath><g clip-path="url(#${id})">${interior(win)}</g>`;
  return section("structure", solid, cavity) + section("process", clipped) + section("structure", rimOf(F0, s0, s1, a0, a1));
}

// shell: tube bundle with fouled patches, tube lines and segmental baffles
function shellInterior(win) {
  let out = S(G.solidOf([[SX0 + 4, RBUN], [104, RBUN]], F0, P), { tone: "mid" });
  const patch = (sa, sb, aa, ab) => {
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push(at(G.pointOf(F0, sa, RBUN, aa + ((ab - aa) * i) / 8)));
    for (let i = 8; i >= 0; i--) pts.push(at(G.pointOf(F0, sb, RBUN, aa + ((ab - aa) * i) / 8)));
    return `<path d="${k.pathOf(pts, true)}" style="fill:var(--anatomy-mid);fill-opacity:.55"/>`;
  };
  out += patch(BX[1] + 1.4, BX[2] - 1.4, 38 * DEG, 88 * DEG) + patch(BX[0] + 1.4, BX[1] - 1.4, 60 * DEG, 104 * DEG) + patch(BX[2] + 1.4, 36, 22 * DEG, 54 * DEG);
  let lo = "";
  let hi = "";
  const fouled = new Set([-24, -21, -18, 9, 12, 15, 45, 48, 51, 54]);
  for (let deg = -54; deg <= 112; deg += 3) {
    const a = deg * DEG;
    if (G.facingOf(F0, a, P) < 0.05) continue;
    const pa = at(G.pointOf(F0, SX0 + 6, RBUN - 0.4, a));
    const pb = at(G.pointOf(F0, 104, RBUN - 0.4, a));
    const list = clipSeg(pa, pb, win);
    if (fouled.has(deg)) hi += segPath(list);
    else lo += segPath(list);
  }
  out += Ln(lo, { tone: "lo" }) + Ln(hi, { tone: "mid" });
  const cutAt = 0.5 * RI;
  const sector = (r) => Array.from({ length: 41 }, (_, t) => {
    const a = -12 * DEG + (118 * DEG * t) / 40;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  BX.forEach((bx, index) => {
    const keepBelow = index % 2 === 0; // plate cut at the top (first, third) or at the bottom
    const outer = sector(RI - 0.9);
    const poly2 = halfPlane([...outer, ...sector(RBUN).reverse()], keepBelow ? cutAt : -cutAt, keepBelow);
    const face = poly2.map(([y, z]) => at([bx + 1.6, y, ZA + z]));
    const arc = outer.filter(([, z]) => (keepBelow ? z <= cutAt : z >= -cutAt));
    const strip = [...arc.map(([y, z]) => at([bx + 1.6, y, ZA + z])), ...arc.map(([y, z]) => at([bx - 1.6, y, ZA + z])).reverse()];
    out += flat(k.pathOf(strip, true), { tone: "lo", shade: 1 }) + flat(k.pathOf(face, true), { tone: "mid" });
    // tie rod ends on the plate face
    const holes = [-60, 20, 100].map((deg) => {
      const a = deg * DEG;
      return at([bx + 1.2, (RI - 3.4) * Math.cos(a), ZA + (RI - 3.4) * Math.sin(a)]);
    });
    out += Dots(holes.filter((p, i) => inPoly(p, face) && inPoly(p, win)), { size: 0.55, tone: "hi" });
  });
  return out;
}

// channel: tubesheet face with tube ends, and the horizontal pass partition
function channelInterior(win) {
  const XTS = 109;
  let out = flat(G.circleOf(F0, XTS, RI - 0.2, P, 60), { tone: "mid" });
  const ends = [];
  const fouledEnds = [];
  const pitch = 5.1;
  let row = 0;
  for (let z = -23; z <= 23; z += pitch * 0.866, row++) {
    if (Math.abs(z) < 2.6) continue;
    for (let y = -25 + (row % 2 ? pitch / 2 : 0); y <= 25; y += pitch) {
      if (Math.hypot(y, z) > RI - 3.4) continue;
      const p = at([XTS, y, ZA + z]);
      if (!inPoly(p, win)) continue;
      if (z < 0 && (Math.round(y * 3 + z * 7) % 5 === 0)) fouledEnds.push(p);
      else ends.push(p);
    }
  }
  out += Dots(ends, { size: 0.75, tone: "hi" }) + Dots(fouledEnds, { size: 1.05, tone: "hi" });
  const plan = { x: XTS, y: -26.6, w: 48, d: 53.2, r: 0.6 };
  out += S(k.slabOf(plan, ZA - 1.1, 2.2, P, 2, 0.3), { tone: "mid" });
  return out;
}

{
  const seams = [-100, 76].map((s) => Ln(G.arcOf(F0, s, RO, P), { tone: "faint" })).join("");
  const svg = cutaway({ solid: S(G.solidOf([[SX0, RO], [SX1, RO]], F0, P), { tone: "mid", inner: seams }), s0: -70, s1: 28, a0: -38 * DEG, a1: 68 * DEG, interior: shellInterior });
  put([(SX0 + SX1) / 2, 0, ZA], svg, [SHELL], { name: "shell.body" });
}
{
  const svg = cutaway({ solid: S(G.solidOf([[CX0, RO], [CX1, RO]], F0, P), { tone: "mid" }), s0: 118, s1: 150, a0: -42 * DEG, a1: 72 * DEG, interior: channelInterior });
  put([(CX0 + CX1) / 2, 0, ZA], svg, [CHAN], { name: "channel.barrel" });
}

saddle(-78, "saddle-a");
saddle(70, "saddle-b");

// flanges: shell/bonnet on the left, shell/tubesheet/channel/cover on the right
disc(F0, -127, -122, 37, { tone: "mid", name: "shell.flange-l", owner: "shell" });
disc(F0, -132, -127, 37, { tone: "mid", name: "shell.flange-bonnet", owner: "shell" });
disc(F0, 100, 105, 37, { tone: "mid", name: "shell.flange-r", owner: "shell" });
disc(F0, 105, 109, 36, { tone: "lo", name: "shell.tubesheet", owner: "shell", extra: Ln(G.arcOf(F0, 107, 36, P), { tone: "faint" }) });
disc(F0, 109, 114, 37, { tone: "mid", name: "channel.flange-a", owner: "shell" });
disc(F0, 152, 157, 37, { tone: "mid", name: "channel.flange-b", owner: "shell" });
{
  const Fc = FX(163, ZA);
  disc(F0, 157, 163, 37, {
    tone: "mid",
    name: "channel.cover",
    owner: "shell",
    extra: Ln(G.circleOf(Fc, 0, 36, P, 64), { tone: "faint" }) + Ln(G.circleOf(Fc, 0, 22, P, 48), { tone: "faint" }),
  });
  disc(F0, 163, 166, 8.5, { tone: "hi", name: "channel.cover-boss", owner: "shell", extra: Ln(G.circleOf(FX(166, ZA), 0, 5.2, P, 24), { tone: "lo" }) });
}
function nuts(face, r, count, name, phase = 0) {
  const F = FX(face, ZA);
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * Math.PI * 2;
    const Fn = G.frameAlong(G.pointOf(F, 0, r, a), [1, 0, 0]);
    disc(Fn, 0, 2.6, 2.3, { tone: "hi", name, owner: name, steps: 6, extra: Ln(G.circleOf(Fn, 2.6, 0.9, P, 8), { tone: "lo" }) });
  }
}
nuts(-122, 34, 12, "shell.nut-l", 0.13);
nuts(114, 34, 12, "channel.nut-a", 0.13);
nuts(163, 33.5, 12, "channel.nut-cover", 0.13);

// bonnet (floating head cover): barrel and elliptical dish
{
  const FB = G.frameOf([-132, 0, ZA], [-1, 0, 0], [0, 0, 1], [0, 1, 0]);
  const radius = (s) => (s <= 8 ? 33 : 33 * Math.sqrt(Math.max(0, 1 - ((s - 8) / 18) ** 2)));
  const slope = (s) => {
    if (s <= 8) return 0;
    const u = Math.min(0.97, (s - 8) / 18);
    return (-33 * u) / (18 * Math.sqrt(1 - u * u));
  };
  const prof = [[0, 33], [8, 33]];
  for (let i = 1; i <= 18; i++) {
    const s = 8 + (18 * 0.95 * i) / 18;
    prof.push([s, radius(s), 1]);
  }
  turned(FB, prof, {
    tone: "mid",
    name: "shell.bonnet",
    owner: "shell",
    smooth: { slope, radius, rows: 6 },
    radius,
    inner: G.arcOf(FB, 4, 33, P) + G.arcOf(FB, 8, 33, P),
  });
}

// nameplate and lifting lugs on the shell
{
  const rules = [ZA + 3.2, ZA + 0.8, ZA - 1.6].map((z, i) => k.segment([-111.4, RO + 0.9, z], [-111.4 + [17, 13, 15][i], RO + 0.9, z], P)).join("");
  box({ x: -114, y: RO - 0.1, w: 22, d: 1, r: 0.4 }, ZA - 6, ZA + 6, { tone: "hi", name: "shell.nameplate", owner: "shell", steps: 2, bevel: 0.3, extra: Ln(rules, { tone: "lo", free: true }) + Dots([at([-112.6, RO + 0.9, ZA - 4.6]), at([-93.4, RO + 0.9, ZA + 4.6])], { size: 0.4, tone: "mid" }) });
  for (const xl of [-38, 18]) {
    const z0 = ZA + Math.sqrt(RO * RO - 49);
    box({ x: xl - 1.5, y: -7, w: 3, d: 14, r: 1 }, ZA + RO, z0 + 15, { tone: "mid", name: "shell.lug", owner: "shell", steps: 3, bevel: 0.4, extra: Ln(k.sideRing([xl + 1.5, 0, z0 + 8.5], 3.2, "x", P, 16), { tone: "faint" }) });
  }
}
// vent on top and drain low on the near side
{
  const top = padOn(SHELL, [88, 0, ZA + RO], [0, 0, 1], 3.8, 5.4, { name: "shell.vent-neck", owner: "shell.vent", tone: "mid" });
  const F = FZ(88, 0, top[2]);
  disc(F, 0, 1.6, 4.8, { tone: "hi", name: "shell.vent-flange", owner: "shell.vent" });
  disc(FZ(88, 0, top[2] + 1.6), 0, 3, 3.2, { tone: "hi", name: "shell.vent-plug", owner: "shell.vent", steps: 6, extra: Ln(G.circleOf(FZ(88, 0, top[2] + 4.6), 0, 1.4, P, 10), { tone: "lo" }) });
  const dir = G.unit3([0, 0.643, -0.766]);
  const end = padOn(SHELL, G.add3([-30, 0, ZA], G.mul3(dir, RO + 0.2)), dir, 4.2, 4.6, { name: "shell.drain-neck", owner: "shell.drain", tone: "mid" });
  const Fd = G.frameAlong(end, dir);
  disc(Fd, 0, 2.6, 3.0, { tone: "hi", name: "shell.drain-plug", owner: "shell.drain", steps: 6, extra: Ln(G.circleOf(Fd, 2.6, 1.3, P, 12), { tone: "lo" }) });
}

// =============================================================================================
// FITTINGS: pipes with flanges, valves, tees, gauge, supports
// =============================================================================================
function pipe(points, r, { name = "pipe", bend, rf = r * 1.8, flanges = [true, true], mated = ["-", "+"], t = T, tone = "mid", gaps: extra = [], maxLength = 30, bolts = 8, touch, blind = false } = {}) {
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
  const dotsOn = (F, tangent, matedSide, size = 0.45) => {
    const sgn = G.dot3(tangent, V) >= 0 ? 1 : -1;
    const dotted = (sgn > 0 ? "+" : "-") !== matedSide;
    return dotted ? Dots(G.dotsOf(F, (sgn * t) / 2, rf * 0.78, bolts, P, { all: true }), { size, tone: "hi" }) : "";
  };
  for (const c of collars) {
    const F = G.frameAlong(c.centre, c.tangent);
    disc(F, -t / 2, t / 2, rf, { tone, name: `${id}.flange`, owner: id, extra: dotsOn(F, c.tangent, mated[c.index]) });
  }
  if (blind) {
    const tangent = G.tangentAlong(line, total);
    const Fb = G.frameAlong(G.add3(G.pointAlong(line, total), G.mul3(tangent, t / 2)), tangent);
    disc(Fb, -t / 2, t / 2, rf, { tone: "hi", name: `${id}.blind`, owner: `${id}.blind`, extra: dotsOn(Fb, tangent, "-") });
  }
  return line;
}

function handwheel(name, c, d, side, Rw, rt, owner, hubR) {
  const ring = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return G.add3(c, G.add3(G.mul3(d, Rw * Math.cos(a)), G.mul3(side, Rw * Math.sin(a))));
  });
  tubeItems(`${name}.rim`, ring, rt, { closed: true, owner, tone: "mid", maxLength: 400, spacing: 1.6, touch: [`${name}.spoke*`], breaks: [45, 135, 225, 315].map((a) => (a / 360) * G.pathLength([...ring, ring[0]])) });
  for (const a of [45, 135, 225, 315]) {
    const dir = G.add3(G.mul3(d, Math.cos(a * DEG)), G.mul3(side, Math.sin(a * DEG)));
    const p0 = G.add3(c, G.mul3(dir, hubR));
    const p1 = G.add3(c, G.mul3(dir, Rw - rt));
    disc(G.frameAlong(p0, G.unit3(G.sub3(p1, p0))), 0, G.len3(G.sub3(p1, p0)), Math.max(0.7, rt * 0.6), { tone: "mid", name: `${name}.spoke`, owner });
  }
}

// inline gate valve: flanges, bulged body, bonnet, yoke, stem and handwheel. The stem points along `stem`.
function valve(name, centre, dir, r, rf, Lh, stem) {
  const d = G.unit3(dir);
  const up = G.unit3(stem);
  const side = G.unit3(G.cross3(d, up));
  const sgn = G.dot3(d, V) >= 0 ? 1 : -1;
  const P3 = (s, u = 0, w = 0) => G.add3(centre, G.add3(G.mul3(d, s), G.add3(G.mul3(up, u), G.mul3(side, w))));
  const flange = (s0, matedSide) => {
    const F = G.frameAlong(P3(s0), d);
    const dotted = (sgn > 0 ? "+" : "-") !== matedSide;
    disc(F, 0, T, rf, { tone: "hi", name: `${name}.flange`, owner: name, extra: dotted ? Dots(G.dotsOf(F, sgn > 0 ? T : 0, rf * 0.78, 8, P, { all: true }), { size: 0.45, tone: "hi" }) : "" });
  };
  flange(-Lh - T, "-");
  flange(Lh, "+");
  const rn = r * 1.12;
  const cr = r * 1.6;
  const xb = Lh - 3;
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
  const bodyShape = turned(G.frameAlong(centre, d), prof, { tone: "mid", name: `${name}.body`, owner: name, smooth: { slope: (s) => slope(s), rows: 4 } });
  padOn(bodyShape, P3(0, cr - 1.2), up, r * 0.62, r * 0.55 + 1.2, { name: `${name}.bonnet-pad`, owner: name, tone: "mid" });
  const Fb = G.frameAlong(P3(0, cr + r * 0.55), up);
  disc(Fb, 0, r * 0.25, r * 0.92, { tone: "mid", name: `${name}.bonnet-flange`, owner: name, extra: Dots(G.dotsOf(Fb, r * 0.25, r * 0.74, 8, P, { all: true }), { size: 0.42, tone: "hi" }) });
  const u1 = cr + r * 0.8;
  disc(G.frameAlong(P3(0, u1), up), 0, r * 0.55, r * 0.5, { tone: "mid", name: `${name}.neck`, owner: name });
  const up_ = u1 + r * 1.5;
  for (const sg of [-1, 1]) disc(G.frameAlong(P3(0, u1, sg * r * 0.72), up), 0, up_ - u1, r * 0.17, { tone: "mid", name: `${name}.yoke-post`, owner: name, steps: 14 });
  const us = u1 + r * 0.55;
  const uh = up_ + r * 0.44 + r * 0.5;
  disc(G.frameAlong(P3(0, us), up), 0, up_ - us, r * 0.12, { tone: "hi", name: `${name}.stem`, owner: name, steps: 12 });
  disc(G.frameAlong(P3(0, up_ + r * 0.44), up), 0, uh - up_ - r * 0.44, r * 0.12, { tone: "hi", name: `${name}.stem-top`, owner: name, steps: 12 });
  disc(G.frameAlong(P3(0, up_ + r * 0.22, -0.95 * r), side), 0, 1.9 * r, r * 0.22, { tone: "mid", name: `${name}.yoke`, owner: name, steps: 10 });
  disc(G.frameAlong(P3(0, uh), up), 0, r * 0.3, r * 0.3, { tone: "mid", name: `${name}.hub`, owner: name, steps: 18, extra: Ln(G.circleOf(G.frameAlong(P3(0, uh), up), r * 0.3, r * 0.2, P, 16), { tone: "lo" }) });
  handwheel(`${name}.wheel`, P3(0, uh + r * 0.15), d, side, r * 0.95, r * 0.1, name, r * 0.3);
  disc(G.frameAlong(P3(0, uh + r * 0.3), up), 0, r * 0.2, r * 0.14, { tone: "hi", name: `${name}.nut`, owner: name, steps: 10 });
}

// header collar and branch: the tee where the bypass leaves a header
function tee(name, cx, zc, branch, rHeader, rBranch) {
  const rc = rHeader * 1.4;
  const collar = disc(FX(cx, zc), -8, 8, rc, { tone: "mid", name: `${name}.collar`, owner: name });
  const end = padOn(collar, [cx, 0, zc + branch[2] * rc], branch, rBranch * 1.4, 6, { name: `${name}.branch`, owner: name, tone: "mid" });
  disc(G.frameAlong(end, branch), 0, T, rBranch * 1.8, { tone: "hi", name: `${name}.flange`, owner: name });
  return G.add3(end, G.mul3(branch, T));
}

// dial thermometer on a pipe top, dial facing the viewer
function gauge(name, pipeTop, rGauge, { stubLen, angle, bossR = 3.4 }) {
  const up = [0, 0, 1];
  disc(G.frameAlong(pipeTop, up), 0, 2.6, bossR, { tone: "mid", name: `${name}.boss`, owner: name });
  const bossEnd = G.add3(pipeTop, G.mul3(up, 2.6));
  disc(G.frameAlong(bossEnd, up), 0, stubLen, 1.9, { tone: "mid", name: `${name}.stub`, owner: name });
  const centre = G.add3(bossEnd, G.mul3(up, stubLen + rGauge * 0.9));
  const Fg = G.frameOf(centre, [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const prof = [[-4, rGauge * 0.74], [-2, rGauge * 0.9], [3.2, rGauge * 0.9], [3.2, rGauge], [5, rGauge]];
  const step = (270 * DEG) / 27;
  const from = -45 * DEG;
  const minor = G.spokesOf(Fg, 5.05, rGauge * 0.66, rGauge * 0.78, 28, P, { from, to: from + step * 28 });
  const major = Array.from({ length: 10 }, (_, i) => G.spokesOf(Fg, 5.05, rGauge * 0.58, rGauge * 0.78, 1, P, { phase: from + i * 3 * step })).join("");
  const needle = G.spokesOf(Fg, 5.12, 0, rGauge * 0.62, 1, P, { phase: angle * DEG });
  const face =
    Ln(G.circleOf(Fg, 5.05, rGauge * 0.84, P, 40), { tone: "faint" }) +
    Ln(minor, { tone: "lo" }) +
    Ln(major, { tone: "mid" }) +
    Ln(needle, { tone: "hi", free: true }) +
    Dots([at(G.pointOf(Fg, 5.12, 0, 0))], { size: 0.7, tone: "hi" }) +
    Dots(G.dotsOf(Fg, 5, rGauge * 0.96, 6, P, { all: true, phase: 0.3 }), { size: 0.3, tone: "lo" });
  turned(Fg, prof, { tone: "hi", name: `${name}.case`, owner: name, extra: face, bias: 0.2 });
}

function support(x, y, zc, rPipe, name, alongX = true) {
  const zb = zc - rPipe;
  box({ x: x - 10, y: y - 10, w: 20, d: 20, r: 2 }, 0, 3, { tone: "mid", name: `${name}-base`, steps: 3, bevel: 0.4, extra: Dots(k.corners({ x: x - 10, y: y - 10, w: 20, d: 20 }, 3).map(([cx, cy]) => at([cx, cy, 3])), { size: 0.5, tone: "hi" }) + Ln(k.ring(x, y, 6, 3, P, 20), { tone: "faint" }) });
  cyl(x, y, 4.2, 3, zb - 6 - 3, { tone: "mid", name: `${name}-column`, steps: 20, extra: Ln(k.sideArc(x, y, 4.2, 12, P, 12), { tone: "faint" }) });
  const cw = alongX ? { x: x - 4, y: y - rPipe * 0.7, w: 8, d: rPipe * 1.4, r: 1.2 } : { x: x - rPipe * 0.7, y: y - 4, w: rPipe * 1.4, d: 8, r: 1.2 };
  box(cw, zb - 6, zb, { tone: "mid", name: `${name}-cradle`, steps: 3, bevel: 0.5 });
}
function shoe(x, zc, rPipe, name) {
  box({ x: x - 4, y: -6, w: 8, d: 12, r: 1 }, 0, zc - rPipe, { tone: "mid", name, steps: 2, bevel: 0.4, extra: Dots([at([x - 2, -3.6, zc - rPipe]), at([x + 2, -3.6, zc - rPipe]), at([x - 2, 3.6, zc - rPipe]), at([x + 2, 3.6, zc - rPipe])], { size: 0.4, tone: "hi" }) });
}

let TEE_TOP;
let TEE_BOT;
// ---- shell side in: top nozzle, riser, run to the left edge with valve and inlet thermometer ----
{
  const top = padOn(SHELL, [-102, 0, ZA + RO], [0, 0, 1], 7, 6, { name: "shellside.in-neck", owner: "shellside.in-nozzle", tone: "mid" });
  disc(FZ(-102, 0, top[2]), 0, T, RS * 1.8, { tone: "hi", name: "shellside.in-nozzle", owner: "shellside.in-nozzle" });
  pipe([[-102, 0, top[2] + T], [-102, 0, ZH], [-130, 0, ZH]], RS, { name: "shellside.in", touch: ["ctrl.therm*"] });
  gauge("ctrl.therm", [-114, 0, ZH + RS], 8.4, { stubLen: 8, angle: 62 });
  valve("manifold.v-shell-in", [-130 - T - LH, 0, ZH], [-1, 0, 0], RS, RS * 1.8, LH, [0, 0, 1]);
  pipe([[-130 - 2 * (T + LH), 0, ZH], [-178, 0, ZH]], RS, { name: "shellside.in-off", blind: true, touch: ["shellside.support-in*"] });
  support(-170, 0, ZH, RS, "shellside.support-in");
}
// ---- shell side out: side nozzle toward the viewer, spool with the transmitter, valve, edge ----
{
  const end = padOn(SHELL, [45, RO, ZA], [0, 1, 0], 7, 6, { name: "shellside.out-neck", owner: "shellside.out-nozzle", tone: "mid" });
  disc(G.frameAlong(end, [0, 1, 0]), 0, T, RS * 1.8, { tone: "hi", name: "shellside.out-nozzle", owner: "shellside.out-nozzle" });
  pipe([[45, end[1] + T, ZA], [45, 68, ZA]], RS, { name: "shellside.out", touch: ["sensor.boss*"] });
  valve("manifold.v-shell-out", [45, 68 + T + LH, ZA], [0, 1, 0], RS, RS * 1.8, LH, [0, 0, 1]);
  pipe([[45, 68 + 2 * (T + LH), ZA], [45, 107, ZA]], RS, { name: "shellside.out-off", blind: true, touch: ["shellside.support-out*"] });
  support(45, 98.7, ZA, RS, "shellside.support-out", false);
}
// ---- tube side in: top of the channel, riser, header to the right ----
{
  const top = padOn(CHAN, [XC, 0, ZA + RO], [0, 0, 1], 6.8, 5, { name: "tubeside.in-neck", owner: "tubeside.in-nozzle", tone: "mid" });
  disc(FZ(XC, 0, top[2]), 0, T, RT * 1.8, { tone: "hi", name: "tubeside.in-nozzle", owner: "tubeside.in-nozzle" });
  pipe([[XC, 0, top[2] + T], [XC, 0, ZH], [X0, 0, ZH]], RT, { name: "tubeside.in" });
  valve("manifold.v-tube-in", [X0 + T + LH, 0, ZH], [1, 0, 0], RT, RT * 1.8, LH, [0, 0, 1]);
  const x0 = X0 + 2 * (T + LH);
  pipe([[x0, 0, ZH], [XE, 0, ZH]], RT, { name: "tubeside.in-off", blind: true, gaps: [[XB - 8 - x0, XB + 8 - x0]], touch: ["manifold.tee-top*"] });
  TEE_TOP = tee("manifold.tee-top", XB, ZH, [0, 0, -1], RT, RB);
}
// ---- tube side out: bottom of the channel, drop, low header to the right ----
{
  const bottom = padOn(CHAN, [XC, 0, ZA - RO], [0, 0, -1], 6.8, 5, { name: "tubeside.out-neck", owner: "tubeside.out-nozzle", tone: "mid" });
  disc(G.frameAlong(bottom, [0, 0, -1]), 0, T, RT * 1.8, { tone: "hi", name: "tubeside.out-nozzle", owner: "tubeside.out-nozzle" });
  pipe([[XC, 0, bottom[2] - T], [XC, 0, ZL], [X0, 0, ZL]], RT, { name: "tubeside.out" });
  valve("manifold.v-tube-out", [X0 + T + LH, 0, ZL], [1, 0, 0], RT, RT * 1.8, LH, [0, 0, 1]);
  const x0 = X0 + 2 * (T + LH);
  pipe([[x0, 0, ZL], [XE, 0, ZL]], RT, { name: "tubeside.out-off", blind: true, gaps: [[XB - 8 - x0, XB + 8 - x0]], touch: ["tubeside.shoe*", "manifold.tee-bot*"] });
  TEE_BOT = tee("manifold.tee-bot", XB, ZL, [0, 0, 1], RT, RB);
  shoe(195.3, ZL, RT, "tubeside.shoe-a");
  shoe(221.4, ZL, RT, "tubeside.shoe-b");
}
// ---- bypass between the two tube-side headers, with its valve ----
{
  const zv = 86.8;
  pipe([TEE_TOP, [XB, 0, zv + LH + T]], RB, { name: "manifold.bypass-a" });
  valve("manifold.v-bypass", [XB, 0, zv], [0, 0, -1], RB, RB * 1.8, LH, [0, 1, 0]);
  pipe([[XB, 0, zv - LH - T], TEE_BOT], RB, { name: "manifold.bypass-b" });
}

// =============================================================================================
// THE LIT PART: outlet temperature transmitter on a thermowell in the shell-side outlet pipe
// =============================================================================================
{
  const px = 45;
  const py = 52;
  const zt = ZA + RS;
  disc(G.frameAlong([px, py, zt], [0, 0, 1]), 0, 4, 3.8, { tone: "mid", name: "sensor.boss", owner: "sensor.well" });
  disc(G.frameAlong([px, py, zt + 4], [0, 0, 1]), 0, 4.2, 6.6, { tone: "hi", name: "sensor.adapter", owner: "sensor.well", steps: 6, extra: Ln(G.circleOf(G.frameAlong([px, py, zt + 4], [0, 0, 1]), 4.2, 3.8, P, 14), { tone: "lo" }) });
  disc(G.frameAlong([px, py, zt + 8.2], [0, 0, 1]), 0, 12, 3.6, { tone: "hi", name: "sensor.well", owner: "sensor.well" });
  const zh = zt + 20.2;
  const Fh = FZ(px, py, zh);
  const hr = 14;
  turned(Fh, [[0, hr], [13, hr], [15.6, hr - 2.6], [17, hr - 2.6]], {
    tone: "hi",
    lit: true,
    name: "sensor.head",
    bias: 0.3,
    extra: Ln(G.arcOf(Fh, 4, hr, P), { tone: "faint" }) + Ln(k.knurl(px, py, hr, zh + 4, zh + 13, 54, P), { tone: "lo" }) + Ln(G.circleOf(Fh, 17, 7.6, P, 22), { tone: "faint" }) + Dots(G.dotsOf(Fh, 17, 9.2, 4, P, { all: true, phase: 0.8 }), { size: 0.5, tone: "hi" }),
  });
  disc(G.frameAlong([px, py, zh + 17], [0, 0, 1]), 0, 3.4, 2.6, { tone: "hi", name: "sensor.plug", owner: "sensor.head", steps: 12, bias: 0.3 });
  // cable gland on the side of the head, then the cable to the junction box
  const zg = zh + 7.4;
  const Fg = G.frameAlong([px + hr - 0.4, py, zg], [1, 0, 0]);
  disc(Fg, 0, 1.6, 3.6, { tone: "hi", name: "sensor.gland-nut", owner: "sensor.gland", steps: 6 });
  disc(Fg, 1.6, 5.6, 2.6, { tone: "mid", name: "sensor.gland", owner: "sensor.gland" });
  disc(Fg, 5.6, 8.2, 3.2, { tone: "hi", name: "sensor.gland-cap", owner: "sensor.gland", extra: Ln(G.circleOf(Fg, 8.2, 1.6, P, 12), { tone: "faint" }) });
  // junction box on a post
  const jx = 90;
  box({ x: jx - 9, y: py - 8, w: 18, d: 16, r: 1.5 }, 0, 3, { tone: "mid", name: "ctrl.jb-plate", steps: 3, bevel: 0.4, extra: Dots(k.corners({ x: jx - 9, y: py - 8, w: 18, d: 16 }, 3).map(([cx, cy]) => at([cx, cy, 3])), { size: 0.5, tone: "hi" }) });
  cyl(jx, py, 2.6, 3, 79, { tone: "mid", name: "ctrl.jb-post", steps: 16 });
  const BXJ = { x: jx - 7, y: py - 6, w: 14, d: 12, r: 1 };
  const bTop = 96;
  box(BXJ, 82, bTop, { tone: "mid", name: "ctrl.jb", bevel: 0.6, steps: 2, inner: Ln(k.sideSeam(BXJ, 89, P, 2), { tone: "faint" }), extra: Dots(k.corners(BXJ, 2.2).map(([cx, cy]) => at([cx, cy, bTop])), { size: 0.45, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(BXJ, 2.6), bTop, P, 2), { tone: "faint" }) });
  cyl(jx, py, 2.0, bTop, 3, { tone: "hi", name: "ctrl.jb-gland", steps: 10 });
  const route = G.fillet([[px + hr - 0.4 + 8.2, py, zg], [jx, py, zg], [jx, py, bTop + 3]], 6, 14, { P, tube: 1.0 });
  tubeItems("sensor.cable", route, 1.0, { tone: "mid", maxLength: 14, spacing: 1, owner: "sensor.cable", limp: true, rims: [3.2, 2.0] });
}

// =============================================================================================
// SETTLE ORDER, DRAW, AUDIT
// =============================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const RAW = new Set(["shell.body", "channel.barrel"]);
const SECTION_RULES = [
  [/^sensor\./, "sensor"],
  [/^ctrl\./, "controls"],
  [/^manifold\./, "manifold"],
  [/^tubeside\./, "tube-side"],
  [/^shellside\./, "shell-side"],
  [/^shell\.|^channel\./, "structure"],
  [/^stand\./, "base"],
];
const sectionOf = (name) => (SECTION_RULES.find(([re]) => re.test(name)) ?? [, "UNTAGGED"])[1];
const body = [
  section("base", back),
  ...R.items.map((item) => (RAW.has(item.name) ? `<g class="it" data-name="${item.name}">${item.svg}</g>` : section(sectionOf(item.name), `<g class="it" data-name="${item.name}">${item.svg}</g>`))),
];
const statesArg = process.argv.includes("--states") ? process.argv[process.argv.indexOf("--states") + 1] ?? "" : "";
const states = Object.fromEntries(statesArg.split(",").filter(Boolean).map((p) => p.split("=")));
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "A shell-and-tube heat exchanger on two saddle supports bolted to a plinth: a bolted channel head with a pass partition at the near end, a floating-head bonnet at the far end, shell-side nozzles on top and toward the viewer, and a cutaway window in the shell showing baffles and a tube bundle with darker fouled patches. A second window in the channel shows the tubesheet with tube ends. A valve manifold carries isolation valves on all four streams and a bypass line with its valve on the tube side. A single outlet temperature transmitter on a thermowell in the shell-side outlet pipe, wired to a junction box, is the only highlighted part.",
  body,
};

writeFigure({
  name: "heat-exchanger",
  title: "Heat exchanger",
  svgOpts,
  states,
  plate: {
    fig: "Fig 15",
    title: "Heat exchanger",
    hint: "Shell-and-tube exchanger with valve manifold",
    readout: "ΔT 38 K · outlet 94 °C · shell side",
    keys: [
      { mark: "lit", label: "Outlet temperature transmitter on the shell-side outlet: what the twin reads" },
      { mark: "raised", label: "Shell, tube bundle, channel head and valve manifold" },
    ],
    caption:
      "A shell-and-tube exchanger with its valve manifold and tube-side bypass. Fouling on the tubes shows up first as a falling temperature difference across the exchanger, which the twin reads at the outlet transmitter. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P, { crowd: [["shellside.out", "shell.body"]] });
