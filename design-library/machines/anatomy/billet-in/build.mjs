// billet-in: raw-material receiving station. Billet bundle on a steel pallet, on a platform floor scale,
// weighing indicator on a pillar, heat tag on the bundle. One lit part: the scale's corner load cell.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure } from "../../stamped.mjs";
import { makeKit, renderBody } from "./shared.mjs";

// CLI: --states recolours every section; --state=load:fault,structure:#7C3AED recolours chosen ones (verification only)
const stateArgs = (all) => {
  if (process.argv.includes("--states")) return Object.fromEntries(all.map((s) => [s, "constraint"]));
  const arg = process.argv.find((a) => a.startsWith("--state="));
  return arg ? Object.fromEntries(arg.slice(8).split(",").map((p) => p.split(":"))) : {};
};

const W = 760;
const H = 520;
const FLOOR = { x: -125, y: -92, w: 328, d: 212, r: 5 };

const P = k.fitProjection(
  [...k.boxCorners(FLOOR, -5, 0), [150, -66, 116], [0, 0, 100], [-68, -46, 100], [160, 50, 46]],
  W,
  H,
  { pad: 58, azimuth: 38, elevation: 30 },
);
const R = A.recorder(P);
const K = makeKit(P, R);
const { at, Ln, Dots, S, sec, box, cyl, turned, disc, wedge, tubeItems, roundLoop, steelPallet, floorScale, indicator, junctionBox, FX, put } = K;

// =================================================================================================
// BASE: floor slab with painted lanes and floor anchors
// =================================================================================================
sec("base");
const back = [`<path class="iso-halo" d="${k.haloOf(FLOOR, -5, 5, P)}"/>`];
{
  const lane1 = { x: -117, y: -84, w: 312, d: 196, r: 2 };
  const lane2 = { x: -111, y: -78, w: 300, d: 184, r: 2 };
  const inlay = { x: -2 - 62, y: -2 - 100, w: 0, d: 0, r: 0 };
  void inlay;
  // keep-clear marks around the scale: corner ticks
  const ticks = [];
  for (const [x, y, sx, sy] of [[-111, -78, 1, 1], [189, -78, -1, 1], [-111, 106, 1, -1], [189, 106, -1, -1]]) {
    ticks.push(k.segment([x, y, 0], [x + sx * 22, y, 0], P), k.segment([x, y, 0], [x, y + sy * 22, 0], P));
  }
  box(FLOOR, -5, 0, {
    tone: "lo",
    name: "stand.floor",
    bevel: 1.2,
    steps: 4,
    extra: Ln(k.planOutline(lane1, 0, P, 2), { tone: "faint" }) + Ln(k.planOutline(lane2, 0, P, 2), { tone: "faint" }) + Ln(ticks.join(""), { tone: "mid" }) + Dots(k.corners(FLOOR, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }),
    inner: Ln(k.sideSeam(FLOOR, -2.5, P, 4), { tone: "faint" }),
  });
}

// =================================================================================================
// SCALE: frame, four shear-beam load cells (one lit), pan, ramp
// =================================================================================================
sec("scale");
const SC = floorScale({ cx: 0, cy: 0, litCell: [1, 1] });

// =================================================================================================
// STRUCTURE: steel pallet, cross beams and cheek stakes
// =================================================================================================
sec("structure");
const deckTop = steelPallet({ cx: 0, cy: 0, z0: SC.deckTop });
const BZ = deckTop + 6; // beam top
for (const bx of [-48, 0, 48]) {
  const plan = { x: bx - 4, y: -43, w: 8, d: 86, r: 1 };
  box(plan, deckTop, BZ, {
    tone: "mid",
    name: "rack.beam",
    owner: "rack",
    steps: 2,
    bevel: 0.6,
    inner: Ln(k.sideSeam(plan, deckTop + 3, P, 2), { tone: "faint" }),
    extra: Dots([at([bx, 40, BZ]), at([bx, -40, BZ]), at([bx, 0, BZ])], { size: 0.5, tone: "hi" }),
  });
  const F = G.frameOf([bx, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  wedge(F, [[33.8, BZ], [37.3, BZ], [41.4, BZ + 28], [37.9, BZ + 28]], -3.5, 3.5, { tone: "mid", name: "rack.stake", owner: "rack", extra: Dots([at([bx + 3.5, 38.5, BZ + 24])], { size: 0.45, tone: "hi" }) });
  wedge(F, [[-37.3, BZ], [-33.8, BZ], [-37.9, BZ + 28], [-41.4, BZ + 28]], -3.5, 3.5, { tone: "mid", name: "rack.stake", owner: "rack", extra: Dots([at([bx + 3.5, -38.5, BZ + 24])], { size: 0.45, tone: "hi" }) });
}

// =================================================================================================
// LOAD: the billet bundle, strapping, seals and the heat tag
// =================================================================================================
sec("load");
const BR = 6.5;
const BD = 2 * BR;
const BL = 136;
const rowZ = (row) => BZ + BR + row * BD * 0.8660254;
const bundle = [];
for (let row = 0; row < 4; row++) {
  const n = row % 2 === 0 ? 5 : 4;
  for (let i = 0; i < n; i++) bundle.push({ row, i, n, y: (i - (n - 1) / 2) * BD, z: rowZ(row) });
}
const billetProfile = [[0, BR - 0.9], [0.9, BR], [BL - 0.9, BR], [BL, BR - 0.9]];
bundle.forEach((b, idx) => {
  const F = FX(-BL / 2, b.z, b.y);
  const ang = (idx * 1.9) % (Math.PI * 2);
  const dab = idx % 3 === 0 ? Dots([at(G.pointOf(F, BL, BR * 0.58, ang))], { size: 1.7, tone: "lo" }) : "";
  turned(F, billetProfile, {
    tone: "hi",
    name: "billet",
    owner: "bundle",
    steps: 28,
    inner: G.arcOf(F, BL - 8, BR, P) + G.arcOf(F, BL - 12, BR, P),
    extra:
      Ln(G.circleOf(F, BL, BR * 0.62, P, 20), { tone: "faint" }) +
      Dots([at(G.pointOf(F, BL, 0, 0))], { size: 0.8, tone: "mid" }) +
      Ln(k.segment(G.pointOf(F, BL, 1.6, 0), G.pointOf(F, BL, 1.6, Math.PI), P) + k.segment(G.pointOf(F, BL, 1.6, Math.PI / 2), G.pointOf(F, BL, 1.6, -Math.PI / 2), P), { tone: "lo" }) +
      dab,
  });
});

// two steel straps with seals, hugging the bundle
const strapPts = (x) => [
  [x, -34.6, BZ - 3.5],
  [x, 34.6, BZ - 3.5],
  [x, 34.6, rowZ(2)],
  [x, 27.5, rowZ(3) + BR + 1.6],
  [x, -27.5, rowZ(3) + BR + 1.6],
  [x, -34.6, rowZ(2)],
];
let tagAt = null;
const dz = BZ - 39.5;
[-28, 28].forEach((x, i) => {
  const name = `strap${i + 1}`;
  tubeItems(name, roundLoop(strapPts(x), 6, 6), 0.9, { tone: "lo", maxLength: 12, closed: true, owner: name, limp: true });
  const seal = { x: x - 3.5, y: 35.4, w: 7, d: 2.6, r: 0.5 };
  box(seal, 54 + dz, 58.2 + dz, { ground: true, tone: "hi", name: `${name}.seal`, owner: name, steps: 2, bevel: 0.3, extra: Ln(k.segment([x - 2, 38, 56.1 + dz], [x + 2, 38, 56.1 + dz], P), { tone: "lo", free: true }) });
  const seal2 = { x: x - 3.5, y: -38, w: 7, d: 2.6, r: 0.5 };
  box(seal2, 58 + dz, 62.2 + dz, { ground: true, tone: "hi", name: `${name}.seal-b`, owner: name, steps: 2, bevel: 0.3 });
  if (i === 1) tagAt = x;
});

// heat tag wired to the near strap seal
{
  const x = tagAt;
  const plate = { x: x - 6, y: 36.0, w: 12, d: 0.8, r: 0.3 };
  const face = { o: [x - 6, 36.85, 40.5 + dz], u: [1, 0, 0], v: [0, 0, 1] };
  tubeItems("tag.wire", [[x, 36.4, 54 + dz], [x, 36.4, 51.95 + dz]], 0.4, { tone: "mid", maxLength: 8, owner: "tag.wire", limp: true, caps: true, touch: ["tag.plate*", "strap2.seal*"] });
  box(plate, 40.5 + dz, 52 + dz, { ground: true, tone: "hi", name: "tag.plate", owner: "tag", steps: 2, bevel: 0.2, extra: K.rules(face, 1.4, 10.6, 1.4, 8.6, 4) + Dots([at([x, 36.85, 50.2 + dz])], { size: 0.6, tone: "mid" }) });
}

// =================================================================================================
// CONTROLS: junction box on a post, and the weighing indicator on its pillar
// =================================================================================================
const JBX = 162;
const JBY = 48;
sec("controls");
const JB = junctionBox({ x: JBX, y: JBY, z0: 26, w: 24, d: 18, h: 16 });
// glands on the junction box (west for the load-cell cable, north for the run to the indicator)
sec("controls");
{
  const Fw = G.frameAlong([JBX - 12, JBY, 34], [-1, 0, 0]);
  disc(Fw, 0, 1.4, 4.4, { tone: "hi", name: "jb.gland-nut", owner: "jb" });
  disc(Fw, 1.4, 6, 3.0, { tone: "mid", name: "jb.gland", owner: "jb" });
  disc(Fw, 6, 8.4, 3.6, { tone: "hi", name: "jb.gland-cap", owner: "jb", extra: Ln(G.circleOf(Fw, 8.4, 1.8, P, 14), { tone: "faint" }) });
  const Fn = G.frameAlong([JBX + 12, JBY, 34], [1, 0, 0]);
  disc(Fn, 0, 1.4, 4.4, { tone: "hi", name: "jb.gland-nut", owner: "jb" });
  disc(Fn, 1.4, 6, 3.0, { tone: "mid", name: "jb.gland", owner: "jb" });
  disc(Fn, 6, 8.4, 3.6, { tone: "hi", name: "jb.gland-cap", owner: "jb", extra: Ln(G.circleOf(Fn, 8.4, 1.8, P, 14), { tone: "faint" }) });
}
const IND = indicator({ x: 150, y: -66 });

// =================================================================================================
// SENSOR: cable from the load cell gland to the junction box (the lit part's lead)
// =================================================================================================
sec("sensor");
{
  const lit = SC.cells.find((c) => c.lit);
  const start = [lit.glandEnd - 0.1, lit.yc, lit.z];
  const route = G.fillet([start, [127, lit.yc, lit.z], [127, lit.yc, 34], [JBX - 12 - 8.4 + 0.1, JBY, 34]], 4.2, 12, { P, tube: 1.5 });
  tubeItems("sensor.cable", route, 1.5, { tone: "mid", maxLength: 12, owner: "sensor.cable", rims: [3.6, 3.6], limp: true, touch: ["sensor.gland*", "jb.gland*"] });
}
sec("utilities");
{
  const start = [JBX + 12 + 8.4 - 0.1, JBY, 34];
  const route = G.fillet([start, [190, JBY, 34], [190, JBY, 2.4], [190, -66, 2.4], [190, -66, 14], [150 + 3.8, -66, 14]], 4.2, 12, { P, tube: 1.5 });
  tubeItems("cable.indicator", route, 1.5, { tone: "mid", maxLength: 12, owner: "cable.indicator", rims: [3.6, 1.5], limp: true, touch: ["jb.gland*", "indicator.column*", "indicator.flange*"] });
}

// =================================================================================================
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = renderBody(R, back);
const parts = R.solids.length + R.tubes.length;

const svgOpts = {
  width: W,
  height: H,
  label:
    "A billet receiving station: a neat bundle of round steel billets with centre marks and painted ends, strapped and tagged, on a steel pallet with cross beams and cheek stakes. The pallet stands on a low-profile platform floor scale with four load cells and a ramp. A weighing indicator on a pillar stands beside it, wired through a junction box. The corner load cell is the only highlighted part.",
  body,
};

writeFigure({
  name: "billet-in",
  title: "Billet receiving",
  svgOpts,
  states: stateArgs(["base", "scale", "structure", "load", "controls", "utilities", "sensor"]),
  plate: {
    fig: "Fig 5",
    title: "Billet receiving",
    hint: "Billet bundle on the platform scale",
    readout: "heat 24-1187 · 1.92 t · 23 billets",
    keys: [
      { mark: "lit", label: "Scale load cell: what the twin reads" },
      { mark: "raised", label: "Billet bundle, pallet, scale and indicator" },
    ],
    caption:
      "Raw material arrives as a strapped bundle on a steel pallet and is weighed on the floor scale. The twin reads the corner load cell, ties the weight to the heat number and starts the billets' clock. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
