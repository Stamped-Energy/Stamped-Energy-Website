// Electric arc furnace (EAF) for a steel melt shop: round shell on a tilt cradle, domed roof
// with three graphite electrodes, electrode mast and arms, pouring spout. Drawn with the
// anatomy kit so stroke, shading and camera match the other plant sprites.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { section, writeFigure } from "../../stamped.mjs";

const W = 760, H = 560;
const P = k.fitProjection([[-200, -140, 0], [220, 160, 0], [0, 0, 300]], W, H, { pad: 60 });
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const Faded = (list, style) => k.fadedSvg(list, style);
const R = A.recorder(P);
const rec = R.solid;
let SEC = "structure";
const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);

function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
  R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part"), section: SEC });
}
function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps))], { bias, name: id });
}
function turned(F, profile, { tone = "mid", name = "turned", owner, extra = "", bias = 0 } = {}) {
  const id = R.nameFor(name);
  const paths = G.solidOf(profile, F, P, {});
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  put(G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone }) + extra, [rec(A.solid(F, profile, { name: id, owner }))], { bias, name: id });
}
function tubeItems(name, route, r, { tone = "mid", maxLength = 30 } = {}) {
  R.route(name, route, r, { owner: name });
  tubePieces(route, r, P, { maxLength }).forEach((part, index) =>
    put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { name: `${name}:${index}` }),
  );
}

// ---------------------------------------------------------------- base
SEC = "base";
const CX = -30;
const PLINTH = { x: -202, y: -112, w: 414, d: 224, r: 5 };
const back = [`<g data-section="base"><path class="iso-halo" d="${k.haloOf(PLINTH, -6, 6, P)}"/></g>`];

box(PLINTH, -6, 0, { tone: "lo", name: "stand.plinth", bevel: 1.2, steps: 4, bias: -50,
  extra: Ln(k.planOutline(k.insetPlan(PLINTH, 6), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }) });

// ---------------------------------------------------------------- furnace
SEC = "structure";
// tilt cradle rockers and platform
for (const y of [-72, 58]) {
  box({ x: CX - 112, y, w: 224, d: 14, r: 1 }, 0, 14, { tone: "mid", name: "cradle.rocker", steps: 2, bevel: 0.4, bias: -10,
    extra: Dots([[CX - 98, y + 7, 14], [CX, y + 7, 14], [CX + 98, y + 7, 14]].map(at), { size: 0.45, tone: "hi" }) });
}
turned(FZ(CX, 0, 12), [[0, 86], [8, 96]], { tone: "mid", name: "cradle.platform" });

const RS = 96;
// lower shell, slightly tapered hearth
turned(FZ(CX, 0, 20), [[0, RS - 16], [10, RS - 5], [20, RS]], { tone: "mid", name: "shell.hearth" });
// upper shell with cooling-panel seams
turned(FZ(CX, 0, 40), [[0, RS], [78, RS]], { tone: "mid", name: "shell.body",
  extra: Faded(G.ribsOf(FZ(CX, 0, 40), 4, 74, RS, 32, P, { fade: [0.1, 0.55] }), { tone: "lo" })
    + Ln(G.arcOf(FZ(CX, 0, 40), 12, RS, P), { tone: "lo", free: true })
    + Ln(G.arcOf(FZ(CX, 0, 40), 65, RS, P), { tone: "lo", free: true }) });
// roof ring
turned(FZ(CX, 0, 118), [[0, RS + 5], [8, RS + 5]], { tone: "hi", name: "roof.ring",
  extra: Dots(G.dotsOf(FZ(CX, 0, 118), 8, RS + 1, 32, P, {}), { size: 0.42, tone: "mid" }) });
// domed roof
turned(FZ(CX, 0, 126), [[0, RS + 1], [5, RS - 9], [14, RS - 32], [21, RS - 62], [24, 40]], { tone: "hi", name: "roof.dome",
  extra: Ln(G.arcOf(FZ(CX, 0, 126), 8, RS - 22, P), { tone: "faint", free: true })
    + Ln(G.circleOf(FZ(CX, 0, 150), 0, 40, P), { tone: "lo", free: true }) });

// slag door on the near side
box({ x: CX - 22, y: RS - 5, w: 44, d: 10, r: 1 }, 48, 88, { tone: "hi", name: "shell.slag-door", steps: 2, bevel: 0.4, bias: 8,
  extra: Ln(k.segment([CX - 14, RS + 5, 56], [CX + 14, RS + 5, 56], P) + k.segment([CX - 14, RS + 5, 80], [CX + 14, RS + 5, 80], P)
    + k.segment([CX - 14, RS + 5, 56], [CX - 14, RS + 5, 80], P) + k.segment([CX + 14, RS + 5, 56], [CX + 14, RS + 5, 80], P), { tone: "lo", free: true }) });

// ---------------------------------------------------------------- electrodes
SEC = "process";
const EL = [[CX - 31, -18], [CX + 31, -18], [CX, 33]];
const ETOP = 190;
for (const [x, y] of EL) {
  turned(FZ(x, y, 150), [[0, 12], [6, 12]], { tone: "mid", name: "electrode.port" });
  turned(FZ(x, y, 156), [[0, 7.5], [ETOP - 156, 7.5]], { tone: "hi", name: "electrode.column",
    extra: Ln(G.arcOf(FZ(x, y, 156), 30, 7.5, P), { tone: "lo", free: true }) });
}

// ---------------------------------------------------------------- mast, arms, cables
SEC = "drive";
const MX = CX - 157;
box({ x: MX - 8, y: -52, w: 54, d: 104, r: 2 }, 0, 10, { tone: "mid", name: "mast.foot", steps: 2, bevel: 0.5 });
const MAST = { x: MX, y: -42, w: 36, d: 84, r: 2 };
box(MAST, 10, 210, { tone: "mid", name: "mast.column", steps: 2, bevel: 0.6,
  extra: [60, 110, 160, 200].map((z) => Ln(k.segment([MX, 42, z], [MX + 36, 42, z], P), { tone: "lo", free: true })).join("")
    + Ln(k.segment([MX + 36, -20, 20], [MX + 36, -20, 202], P) + k.segment([MX + 36, 20, 20], [MX + 36, 20, 202], P), { tone: "faint", free: true })
    + Dots([[MX + 6, 42, 22], [MX + 30, 42, 22], [MX + 6, 42, 198], [MX + 30, 42, 198]].map(at), { size: 0.45, tone: "hi" }) });
// mast head
box({ x: MX - 4, y: -46, w: 44, d: 92, r: 2 }, 210, 221, { tone: "hi", name: "mast.head", steps: 2, bevel: 0.5 });

for (const [x, y] of EL) {
  const z = ETOP - 4;
  box({ x: MX + 34, y: y - 6, w: x - MX - 34 + 11, d: 12, r: 1 }, z, z + 11, { tone: "hi", name: "arm.beam", steps: 2, bevel: 0.4 });
  // clamp head around the electrode
  turned(FZ(x, y, z - 6), [[0, 12.5], [21, 12.5]], { tone: "mid", name: "arm.clamp" });
}

// flexible power cables from the mast head down to the arm clamps, looping up
SEC = "utilities";
for (const [x, y] of EL) {
  const route = [
    [MX + 38, y, 206],
    [MX + 64, y, 220],
    [CX - 64, y, 226],
    [CX - 24, y, 216],
    [x - 2, y, ETOP + 15],
  ];
  tubeItems("cable", route, 3.6, { tone: "mid", maxLength: 14 });
}

// ---------------------------------------------------------------- pouring spout and receiving ladle
SEC = "structure";
box({ x: CX + 82, y: 12, w: 58, d: 32, r: 2 }, 70, 90, { tone: "hi", name: "spout.runner", steps: 2, bevel: 0.5,
  extra: Ln(k.segment([CX + 88, 19, 90], [CX + 140, 19, 90], P) + k.segment([CX + 88, 37, 90], [CX + 140, 37, 90], P), { tone: "mid", free: true }) });
box({ x: CX + 136, y: 12, w: 10, d: 32, r: 1 }, 64, 88, { tone: "hi", name: "spout.lip", steps: 2, bevel: 0.4 });

// ladle transfer car on rails
SEC = "load";
const LX = CX + 171, LY = 28;
for (const y of [LY - 30, LY + 24]) {
  box({ x: LX - 66, y, w: 104, d: 6, r: 1 }, 0, 4, { tone: "lo", name: "ladle.rail", steps: 2, bevel: 0.2, bias: -20 });
}
box({ x: LX - 43, y: LY - 39, w: 86, d: 78, r: 3 }, 8, 17, { tone: "mid", name: "ladle.car", steps: 2, bevel: 0.6,
  extra: Dots(k.corners({ x: LX - 43, y: LY - 39, w: 86, d: 78, r: 3 }, 6).map(([x, y]) => at([x, y, 17])), { size: 0.5, tone: "hi" }) });
for (const [x, y] of [[LX - 29, LY + 32], [LX + 29, LY + 32]]) {
  const F = G.frameOf([x, y, 9], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  put([x, y + 4, 9], S(G.disc(0, 9, 7, F, P, {}), { tone: "mid" }), [rec(A.disc(F, 0, 9, 7, { name: "ladle.wheel" }))], { bias: 5, name: "ladle.wheel" });
}

// open steel ladle, wider at the rim, with a visible molten surface
const LF = FZ(LX, LY, 17);
turned(LF, [[0, 27], [5, 30], [43, 37], [47, 39], [51, 39]], { tone: "mid", name: "ladle.body",
  extra: Ln(G.arcOf(LF, 15, 32, P) + G.arcOf(LF, 34, 35.5, P), { tone: "lo", free: true })
    + S(G.disc(51, 51.2, 33, LF, P, {}), { tone: "mid", lit: true })
    + Ln(G.circleOf(LF, 51.2, 29, P), { tone: "lo", free: true }) });

// ladle trunnions
for (const side of [-1, 1]) {
  const F = G.frameOf([LX, LY + side * 35, 52], [0, side, 0], [1, 0, 0], [0, 0, 1]);
  put([LX, LY + side * 39, 52], S(G.disc(0, 9, 7, F, P, {}), { tone: "hi" }), [rec(A.disc(F, 0, 9, 7, { name: "ladle.trunnion" }))], { name: "ladle.trunnion" });
}

// ---------------------------------------------------------------- furnace transformer, rear right
SEC = "utilities";
const TR = { x: 88, y: -102, w: 110, d: 62, r: 3 };
box({ x: 82, y: -106, w: 122, d: 70, r: 2 }, 0, 8, { tone: "lo", name: "transformer.base", steps: 2, bevel: 0.4 });
box(TR, 8, 91, { tone: "mid", name: "transformer.tank", steps: 3, bevel: 0.8,
  extra: Ln(k.segment([94, -40, 18], [192, -40, 18], P), { tone: "faint", free: true }) });
box({ x: 84, y: -105, w: 118, d: 68, r: 2 }, 91, 97, { tone: "hi", name: "transformer.cover", steps: 2, bevel: 0.5 });
for (let i = 0; i < 8; i++) {
  const x = 94 + i * 13;
  box({ x, y: -40, w: 4, d: 15, r: 0.8 }, 17, 83, { tone: "mid", name: "transformer.fin", steps: 2, bevel: 0.3 });
}
for (let i = 0; i < 4; i++) {
  const y = -98 + i * 14;
  box({ x: 198, y, w: 10, d: 4, r: 0.8 }, 17, 83, { tone: "mid", name: "transformer.fin", steps: 2, bevel: 0.3 });
}
for (let i = 0; i < 3; i++) {
  const x = 108 + i * 34;
  turned(FZ(x, -70, 97), [[0, 8], [4, 8], [5, 5], [9, 7], [12, 4], [16, 6], [19, 3.5], [23, 3.5]], { tone: "hi", name: "transformer.bushing" });
}

A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = [...back, ...R.items.map((item) => section(item.section ?? "structure", `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
writeFigure({
  name: "arc-furnace",
  title: "Electric arc furnace",
  svgOpts: { width: W, height: H, label: "An electric arc furnace: round shell on a tilt cradle, domed roof, three graphite electrodes held by arms from a mast, power cables and a pouring spout.", body },
  plate: { fig: "Fig", title: "Electric arc furnace", hint: "Steel melt shop furnace", caption: "Electric arc furnace." },
});
