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
const PLINTH = { x: -172, y: -112, w: 344, d: 232, r: 5 };
const back = [`<g data-section="base"><path class="iso-halo" d="${k.haloOf(PLINTH, -6, 6, P)}"/></g>`];
box(PLINTH, -6, 0, { tone: "lo", name: "stand.plinth", bevel: 1.2, steps: 4, bias: -50,
  extra: Ln(k.planOutline(k.insetPlan(PLINTH, 6), 0, P), { tone: "faint" }) + Dots(k.corners(PLINTH, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }) });

// ---------------------------------------------------------------- furnace
SEC = "structure";
// tilt cradle rockers
for (const y of [-58, 46]) {
  box({ x: -92, y, w: 184, d: 12, r: 1 }, 0, 16, { tone: "mid", name: "cradle.rocker", steps: 2, bevel: 0.4,
    extra: Dots([[-80, y + 6, 16], [80, y + 6, 16]].map(at), { size: 0.45, tone: "hi" }) });
}
const RS = 74;
// lower shell, slightly tapered hearth
turned(FZ(0, 0, 16), [[0, RS - 14], [10, RS - 4], [22, RS]], { tone: "mid", name: "shell.hearth" });
// upper shell with cooling-panel seams
turned(FZ(0, 0, 38), [[0, RS], [78, RS]], { tone: "mid", name: "shell.body",
  extra: Faded(G.ribsOf(FZ(0, 0, 38), 4, 74, RS, 28, P, { fade: [0.1, 0.55] }), { tone: "lo" })
    + Ln(G.arcOf(FZ(0, 0, 38), 40, RS, P), { tone: "lo", free: true }) });
// roof ring
turned(FZ(0, 0, 116), [[0, RS + 5], [7, RS + 5]], { tone: "hi", name: "roof.ring",
  extra: Dots(G.dotsOf(FZ(0, 0, 116), 7, RS + 1, 24, P, {}), { size: 0.42, tone: "mid" }) });
// domed roof
turned(FZ(0, 0, 123), [[0, RS + 1], [5, RS - 8], [14, RS - 28], [20, RS - 52], [23, 28]], { tone: "hi", name: "roof.dome",
  extra: Ln(G.arcOf(FZ(0, 0, 123), 9, RS - 20, P), { tone: "faint", free: true }) });

// slag door on the near side
box({ x: -16, y: RS - 4, w: 32, d: 8, r: 1 }, 48, 78, { tone: "hi", name: "shell.slag-door", steps: 2, bevel: 0.4,
  extra: Ln(k.segment([-10, RS + 4, 54], [10, RS + 4, 54], P) + k.segment([-10, RS + 4, 70], [10, RS + 4, 70], P), { tone: "lo", free: true }) });

// ---------------------------------------------------------------- electrodes
SEC = "process";
const EL = [[-24, -14], [24, -14], [0, 26]];
const ETOP = 236;
for (const [x, y] of EL) {
  turned(FZ(x, y, 146), [[0, 10], [5, 10]], { tone: "mid", name: "electrode.port" });
  turned(FZ(x, y, 151), [[0, 6.2], [ETOP - 151, 6.2]], { tone: "hi", name: "electrode.column",
    extra: Ln(G.arcOf(FZ(x, y, 151), 40, 6.2, P), { tone: "lo", free: true }) + Ln(G.arcOf(FZ(x, y, 151), 86, 6.2, P), { tone: "lo", free: true }) });
}

// ---------------------------------------------------------------- mast, arms, cables
SEC = "drive";
const MAST = { x: -158, y: -40, w: 36, d: 80, r: 2 };
box(MAST, 0, 262, { tone: "mid", name: "mast.column", steps: 2, bevel: 0.6,
  extra: [60, 120, 180, 240].map((z) => Ln(k.segment([-158, 40, z], [-122, 40, z], P), { tone: "lo", free: true })).join("")
    + Dots([[-152, 40, 20], [-128, 40, 20], [-152, 40, 250], [-128, 40, 250]].map(at), { size: 0.45, tone: "hi" }) });
// mast head
box({ x: -162, y: -44, w: 44, d: 88, r: 2 }, 262, 274, { tone: "hi", name: "mast.head", steps: 2, bevel: 0.5 });

for (const [x, y] of EL) {
  const z = ETOP - 4;
  box({ x: -124, y: y - 5.5, w: x + 124 + 10, d: 11, r: 1 }, z, z + 10, { tone: "hi", name: "arm.beam", steps: 2, bevel: 0.4 });
  // clamp head around the electrode
  turned(FZ(x, y, z - 6), [[0, 11], [20, 11]], { tone: "mid", name: "arm.clamp" });
}

// flexible power cables from the mast head down to the arm clamps, looping up
SEC = "utilities";
for (const [x, y] of EL) {
  const route = [
    [-120, y, 256],
    [-96, y, 278],
    [-60, y, 286],
    [-24, y, 272],
    [x - 2, y, ETOP + 16],
  ];
  tubeItems("cable", route, 3.2, { tone: "mid", maxLength: 14 });
}

// ---------------------------------------------------------------- pouring spout, front right
SEC = "structure";
box({ x: 58, y: 34, w: 40, d: 26, r: 2 }, 62, 80, { tone: "mid", name: "spout.runner", steps: 2, bevel: 0.5 });
box({ x: 92, y: 36, w: 10, d: 22, r: 1 }, 56, 80, { tone: "hi", name: "spout.lip", steps: 2, bevel: 0.4 });



A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = [...back, ...R.items.map((item) => section(item.section ?? "structure", `<g class="it" data-name="${item.name}">${item.svg}</g>`))];
writeFigure({
  name: "arc-furnace",
  title: "Electric arc furnace",
  svgOpts: { width: W, height: H, label: "An electric arc furnace: round shell on a tilt cradle, domed roof, three graphite electrodes held by arms from a mast, power cables and a pouring spout.", body },
  plate: { fig: "Fig", title: "Electric arc furnace", hint: "Steel melt shop furnace", caption: "Electric arc furnace." },
});
