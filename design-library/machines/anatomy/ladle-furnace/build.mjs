// Ladle refining furnace for a steel melt shop: the ladle on its transfer car, a water-cooled lid with
// three electrodes, the electrode mast and the alloy feed. Drawn with the same kit as the arc furnace.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";
import { section, writeFigure } from "../../stamped.mjs";

const W = 760, H = 560;
const P = k.fitProjection([[-200, -140, 0], [220, 160, 0], [0, 0, 330]], W, H, { pad: 60 });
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
const CX = -10;
const PLINTH = { x: -202, y: -118, w: 414, d: 236, r: 5 };
const back = [`<g data-section="base"><path class="iso-halo" d="${k.haloOf(PLINTH, -6, 6, P)}"/></g>`];
box(PLINTH, -6, 0, { tone: "lo", name: "stand.plinth", bevel: 1.2, steps: 4, bias: -50,
  extra: Ln(k.planOutline(k.insetPlan(PLINTH, 6), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }) });

// ---------------------------------------------------------------- transfer car on rails
SEC = "load";
for (const y of [-78, 66]) box({ x: -196, y, w: 402, d: 12, r: 1 }, 0, 5, { tone: "lo", name: "ladle.rail", steps: 2, bevel: 0.3, bias: -30 });
box({ x: CX - 104, y: -88, w: 208, d: 176, r: 4 }, 14, 30, { tone: "mid", name: "ladle.car", steps: 2, bevel: 0.7, bias: -8,
  extra: Dots(k.corners({ x: CX - 104, y: -88, w: 208, d: 176, r: 4 }, 8).map(([x, y]) => at([x, y, 30])), { size: 0.6, tone: "hi" }) });
for (const x of [CX - 70, CX + 70]) {
  const F = G.frameOf([x, 86, 14], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  put([x, 92, 14], S(G.disc(0, 9, 14, F, P, {}), { tone: "mid" }) , [rec(A.disc(F, 0, 9, 14, { name: "ladle.wheel" }))], { bias: 5, name: "ladle.wheel" });
}

// ---------------------------------------------------------------- ladle
SEC = "structure";
turned(FZ(CX, 0, 30), [[0, 72], [8, 78]], { tone: "mid", name: "ladle.base" });
const LB = FZ(CX, 0, 38);
turned(LB, [[0, 74], [100, 90]], { tone: "mid", name: "ladle.body",
  extra: Faded(G.ribsOf(LB, 5, 95, 83, 20, P, { fade: [0.1, 0.5] }), { tone: "lo" })
    + Ln(G.arcOf(LB, 28, 78.5, P) + G.arcOf(LB, 70, 85.2, P), { tone: "mid", free: true }) });
turned(FZ(CX, 0, 138), [[0, 96], [10, 96]], { tone: "hi", name: "ladle.rim",
  extra: Dots(G.dotsOf(FZ(CX, 0, 138), 10, 92, 30, P, {}), { size: 0.45, tone: "mid" }) });
for (const side of [-1, 1]) {
  const F = G.frameOf([CX + side * 88, 0, 106], [side, 0, 0], [0, 1, 0], [0, 0, 1]);
  put([CX + side * 98, 0, 106], S(G.disc(0, 16, 15, F, P, {}), { tone: "hi" }), [rec(A.disc(F, 0, 16, 15, { name: "ladle.trunnion" }))], { bias: side > 0 ? 6 : -6, name: "ladle.trunnion" });
}

// ---------------------------------------------------------------- water-cooled lid
turned(FZ(CX, 0, 150), [[0, 92], [9, 90], [22, 66], [30, 40]], { tone: "hi", name: "roof.dome",
  extra: Ln(G.arcOf(FZ(CX, 0, 150), 9, 90, P) + G.arcOf(FZ(CX, 0, 150), 22, 66, P), { tone: "lo", free: true }) });

// ---------------------------------------------------------------- electrodes
SEC = "process";
const EL = [[CX - 24, -14], [CX + 24, -14], [CX, 26]];
const ETOP = 268;
for (const [x, y] of EL) {
  turned(FZ(x, y, 180), [[0, 12], [7, 12]], { tone: "mid", name: "electrode.port" });
  turned(FZ(x, y, 187), [[0, 7.5], [ETOP - 187, 7.5]], { tone: "hi", name: "electrode.column",
    extra: Ln(G.arcOf(FZ(x, y, 187), 34, 7.5, P), { tone: "lo", free: true }) });
}

// ---------------------------------------------------------------- mast, arms, cables
SEC = "drive";
const MX = CX - 168;
box({ x: MX - 8, y: -50, w: 52, d: 100, r: 2 }, 0, 12, { tone: "mid", name: "mast.foot", steps: 2, bevel: 0.5 });
box({ x: MX, y: -38, w: 34, d: 76, r: 2 }, 12, 268, { tone: "mid", name: "mast.column", steps: 2, bevel: 0.6,
  extra: [70, 130, 190, 250].map((z) => Ln(k.segment([MX, 38, z], [MX + 34, 38, z], P), { tone: "lo", free: true })).join("")
    + Ln(k.segment([MX + 34, -18, 22], [MX + 34, -18, 260], P) + k.segment([MX + 34, 18, 22], [MX + 34, 18, 260], P), { tone: "faint", free: true }) });
box({ x: MX - 4, y: -42, w: 42, d: 84, r: 2 }, 268, 279, { tone: "hi", name: "mast.head", steps: 2, bevel: 0.5 });
for (const [x, y] of EL) {
  const z = ETOP - 20;
  box({ x: MX + 32, y: y - 6, w: x - MX - 32 + 11, d: 12, r: 1 }, z, z + 11, { tone: "hi", name: "arm.beam", steps: 2, bevel: 0.4 });
  turned(FZ(x, y, z - 6), [[0, 12.5], [23, 12.5]], { tone: "mid", name: "arm.clamp" });
}
SEC = "utilities";
for (const [x, y] of EL) {
  tubeItems("cable", [[MX + 36, y, 264], [MX + 60, y, 288], [CX - 70, y, 294], [CX - 30, y, 278], [x - 2, y, 265]], 3.6, { tone: "mid", maxLength: 14 });
}

// ---------------------------------------------------------------- alloy hopper and feed chute
SEC = "load";
const HX = 150, HY = -70;
for (const [x, y] of [[HX - 24, HY - 22], [HX + 24, HY - 22], [HX - 24, HY + 22], [HX + 24, HY + 22]]) {
  box({ x: x - 4, y: y - 4, w: 8, d: 8, r: 1 }, 0, 214, { tone: "mid", name: "hopper.leg", steps: 2, bevel: 0.3 });
}
box({ x: HX - 34, y: HY - 30, w: 68, d: 60, r: 2 }, 214, 222, { tone: "lo", name: "hopper.deck", steps: 2, bevel: 0.3 });
turned(FZ(HX, HY, 222), [[0, 14], [28, 36], [60, 36]], { tone: "mid", name: "hopper.bin",
  extra: Ln(G.arcOf(FZ(HX, HY, 222), 44, 36, P), { tone: "lo", free: true }) });
turned(FZ(HX, HY, 282), [[0, 39], [6, 39]], { tone: "hi", name: "hopper.lid" });
tubeItems("chute", [[HX - 6, HY + 4, 212], [HX - 34, HY + 20, 196], [CX + 72, -28, 182], [CX + 50, -24, 170]], 9, { tone: "hi", maxLength: 16 });

A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = [...back, ...R.items.map((item) => section(item.section ?? "structure", `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
writeFigure({
  name: "ladle-furnace",
  title: "Ladle refining furnace",
  svgOpts: { width: W, height: H, label: "A ladle refining furnace: a steel ladle on a transfer car under a water-cooled lid with three graphite electrodes, an electrode mast and an alloy feed hopper.", body },
  plate: { fig: "Fig", title: "Ladle refining furnace", hint: "Steel melt shop", caption: "Ladle refining furnace." },
});
