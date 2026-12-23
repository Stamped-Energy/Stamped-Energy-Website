// dispatch: finished parts leave. Two pallets of cartons (one on a floor scale, one on a hand pallet truck),
// a packing table with label printer, tape dispenser, parts tote and a fixed barcode scanner on its stand,
// and a roller-shutter dock door behind. One lit part: the barcode scanner head.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import * as A from "../../kit/audit.mjs";
import { writeFigure } from "../../stamped.mjs";
import { makeKit, renderBody } from "../billet-in/shared.mjs";

// CLI: --states recolours every section; --state=load:fault,structure:#7C3AED recolours chosen ones (verification only)
const stateArgs = (all) => {
  if (process.argv.includes("--states")) return Object.fromEntries(all.map((s) => [s, "constraint"]));
  const arg = process.argv.find((a) => a.startsWith("--state="));
  return arg ? Object.fromEntries(arg.slice(8).split(",").map((p) => p.split(":"))) : {};
};

const W = 760;
const H = 520;
const FLOOR = { x: -200, y: -122, w: 426, d: 216, r: 5 };

const P = k.fitProjection([...k.boxCorners(FLOOR, -5, 0), [-180, 60, 146], [-72, -116, 136], [210, -62, 128], [66, -30, 114], [187, 62, 126], [-190, -50, 0]], W, H, { pad: 46, azimuth: 38, elevation: 30 });
const R = A.recorder(P);
const K = makeKit(P, R);
const { at, Ln, Dots, S, sec, box, cyl, turned, disc, wedge, tubeItems, roundLoop, steelPallet, floorScale, indicator, FX, FY, FZ, put } = K;

// =================================================================================================
// BASE: floor slab with lane markings
// =================================================================================================
sec("base");
const back = [`<path class="iso-halo" d="${k.haloOf(FLOOR, -5, 5, P)}"/>`];
{
  const lane1 = { x: -192, y: -114, w: 410, d: 200, r: 2 };
  const lane2 = { x: -186, y: -108, w: 398, d: 188, r: 2 };
  const ticks = [];
  for (const [x, y, sx, sy] of [[-186, -108, 1, 1], [212, -108, -1, 1], [-186, 80, 1, -1], [212, 80, -1, -1]]) ticks.push(k.segment([x, y, 0], [x + sx * 20, y, 0], P), k.segment([x, y, 0], [x, y + sy * 20, 0], P));
  box(FLOOR, -5, 0, {
    tone: "lo",
    name: "stand.floor",
    bevel: 1.2,
    steps: 4,
    extra: Ln(k.planOutline(lane1, 0, P, 2), { tone: "faint" }) + Ln(k.planOutline(lane2, 0, P, 2), { tone: "faint" }) + Ln(ticks.join(""), { tone: "mid" }) + Ln(k.planOutline({ x: 36, y: 32, w: 134, d: 62, r: 1 }, 0, P, 2), { tone: "mid" }) + Ln(k.planOutline({ x: 41, y: 37, w: 124, d: 52, r: 1 }, 0, P, 2), { tone: "faint" }) + Dots(k.corners(FLOOR, 9).map(([x, y]) => at([x, y, 0])), { size: 0.55, tone: "mid" }),
    inner: Ln(k.sideSeam(FLOOR, -2.5, P, 4), { tone: "faint" }),
  });
}

// =================================================================================================
// STRUCTURE: dock door frame with roller shutter, leveler and bumpers
// =================================================================================================
sec("structure");
{
  const slats = [];
  const cur = { x: -105, y: -118, w: 140, d: 4, r: 0.6 };
  const zs0 = 74;
  const zs1 = 122;
  // leveler plate and bumpers
  const lev = { x: -100, y: -106, w: 130, d: 18, r: 1.5 };
  box(lev, 0, 2.4, { tone: "lo", name: "dock.leveler", owner: "dock", steps: 3, bevel: 0.5, extra: Ln(k.planOutline(k.insetPlan(lev, 2.4), 2.4, P, 3), { tone: "faint" }) + Dots([at([-92, -104, 2.4]), at([22, -104, 2.4]), at([-92, -90, 2.4]), at([22, -90, 2.4])], { size: 0.5, tone: "hi" }) });
  for (const bx of [-113, 35]) box({ x: bx, y: -120, w: 8, d: 6, r: 1 }, 0, 18, { tone: "lo", name: "dock.bumper", owner: "dock", steps: 2, bevel: 0.5, extra: Dots([at([bx + 4, -114, 18])], { size: 0.4, tone: "hi" }) });
  // jambs and header
  for (const px of [-113, 35]) {
    const jam = { x: px, y: -120, w: 8, d: 10, r: 0.8 };
    box({ x: px, y: -112, w: 8, d: 4, r: 0.5 }, 18, zs1 + 14, { tone: "mid", name: "dock.jamb", owner: "dock", steps: 2, bevel: 0.4, extra: Dots([at([px + 4, -108, 40]), at([px + 4, -108, 80])], { size: 0.4, tone: "hi" }) });
    box({ x: px + (px < 0 ? 4 : 0), y: -120, w: 4, d: 8, r: 0.5 }, 18, zs1 + 14, { tone: "mid", name: "dock.jamb-web", owner: "dock", steps: 2, bevel: 0.3 });
    void jam;
  }
  box({ x: -113, y: -120, w: 156, d: 12, r: 1 }, zs1, zs1 + 14, { tone: "mid", name: "dock.header", owner: "dock", steps: 3, bevel: 0.6, inner: Ln(k.sideSeam({ x: -113, y: -120, w: 156, d: 12, r: 1 }, zs1 + 7, P, 3), { tone: "faint" }), extra: Dots([-100, -60, -20, 20].map((x) => at([x, -108, zs1 + 14])), { size: 0.45, tone: "hi" }) });
  // curtain with slat lines on the +y face (face at y = -114)
  for (let z = zs0 + 5; z < zs1; z += 5) slats.push(k.segment([-105, -113.9, z], [35, -113.9, z], P));
  box(cur, zs0, zs1, { tone: "hi", name: "dock.curtain", owner: "dock", steps: 2, bevel: 0.3, extra: Ln(slats.join(""), { tone: "lo" }) + Dots([at([-102, -113.9, zs0 + 2.5]), at([32, -113.9, zs0 + 2.5])], { size: 0.5, tone: "mid" }) });
  box({ x: -105, y: -118, w: 140, d: 4, r: 0.6 }, zs0 - 5, zs0, { tone: "mid", name: "dock.bottom-bar", owner: "dock", steps: 2, bevel: 0.3 });
}

// =================================================================================================
// SCALE: floor scale for pallet A (reuses the billet-in scale), ramp towards the viewer
// =================================================================================================
const AX = -35;
const AY = -45;
sec("scale");
const SC = floorScale({ cx: AX, cy: AY, w: 150, d: 84, deckW: 96, deckD: 84, rampW: 66, rampLen: 50, litCell: null, light: true });

// =================================================================================================
// pallets and cartons
// =================================================================================================
const CW = 42;
const CD = 33;
const CH = 24;
const LAYERS = 3;

function stack({ cx, cy, z0, name, wrap = [], labels = [], strap = false, protectors = [[1, 1], [-1, 1]] }) {
  sec("structure");
  const deckTop = steelPallet({ cx, cy, z0, w: 84, d: 66, name: `pallet.${name}` });
  sec("load");
  const top = deckTop + LAYERS * CH;
  for (let layer = 0; layer < LAYERS; layer++)
    for (const ix of [0, 1])
      for (const iy of [0, 1]) {
        const plan = { x: cx - CW + ix * CW, y: cy - CD + iy * CD, w: CW, d: CD, r: 0.8 };
        const z1 = deckTop + layer * CH;
        const z2 = z1 + CH;
        const lines = [k.sideSeam(plan, z2 - 3.5, P, 2)];
        for (const wz of wrap) if (wz > z1 + 0.5 && wz < z2 - 0.5) lines.push(k.sideSeam(plan, wz, P, 2));
        let extra = "";
        if (layer === LAYERS - 1) {
          const mx = plan.x + CW / 2;
          const tape = [k.segment([mx - 2.4, plan.y, z2], [mx - 2.4, plan.y + CD, z2], P), k.segment([mx + 2.4, plan.y, z2], [mx + 2.4, plan.y + CD, z2], P)];
          extra = Ln(tape.join(""), { tone: "lo", free: true });
        }
        box(plan, z1, z2, { tone: "hi", name: `carton.${name}`, owner: `stack.${name}`, steps: 2, bevel: 0.5, inner: Ln(lines.join(""), { tone: "faint" }), extra });
      }
  // top cap
  const cap = { x: cx - CW - 1.4, y: cy - CD - 1.4, w: CW * 2 + 2.8, d: CD * 2 + 2.8, r: 1.6 };
  box(cap, top, top + 2.6, { tone: "mid", name: `cap.${name}`, owner: `stack.${name}`, steps: 3, bevel: 0.5, inner: Ln(k.sideSeam(cap, top + 1.3, P, 3), { tone: "faint" }), extra: Ln(k.planOutline(k.insetPlan(cap, 2.6), top + 2.6, P, 3), { tone: "faint" }) });
  // corner edge protectors
  for (const [sx, sy] of protectors) {
    const xo = sx > 0 ? cx + CW : cx - CW - 0.9;
    const yo = sy > 0 ? cy + CD : cy - CD - 0.9;
    box({ x: xo, y: sy > 0 ? cy + CD - 5.5 : cy - CD - 0.9, w: 0.9, d: 6.4, r: 0.2 }, deckTop, top, { tone: "mid", name: `edge.${name}`, owner: `stack.${name}`, steps: 2, bevel: 0.2 });
    box({ x: sx > 0 ? cx + CW - 5.5 : cx - CW, y: yo, w: 5.5, d: 0.9, r: 0.2 }, deckTop, top, { tone: "mid", name: `edge.${name}`, owner: `stack.${name}`, steps: 2, bevel: 0.2 });
  }
  // shipping labels as rule-line plates
  for (const lb of labels) {
    if (lb.face === "x") {
      const x = cx + CW;
      const face = { o: [x + 0.5, lb.at - 8, lb.z], u: [0, 1, 0], v: [0, 0, 1] };
      box({ x, y: lb.at - 8, w: 0.5, d: 16, r: 0.2 }, lb.z, lb.z + 11, { tone: "hi", name: `label.${name}`, owner: `stack.${name}`, steps: 2, bevel: 0.1, extra: K.rules(face, 1.5, 14.5, 4.2, 10, 3, { tone: "lo" }) + K.barcode(face, 1.5, 14.5, 0.9, 3.2, lb.seed) });
    } else {
      const y = cy + CD;
      const face = { o: [lb.at - 8, y + 0.5, lb.z], u: [1, 0, 0], v: [0, 0, 1] };
      box({ x: lb.at - 8, y, w: 16, d: 0.5, r: 0.2 }, lb.z, lb.z + 11, { tone: "hi", name: `label.${name}`, owner: `stack.${name}`, steps: 2, bevel: 0.1, extra: K.rules(face, 1.5, 14.5, 4.2, 10, 3, { tone: "lo" }) + K.barcode(face, 1.5, 14.5, 0.9, 3.2, lb.seed) });
    }
  }
  if (strap) {
    strap.forEach((zz, i) => {
      const o = 3.6;
      const pts = [[cx, cy - CD - o, zz], [cx + CW + o, cy - CD - o, zz], [cx + CW + o, cy + CD + o, zz], [cx - CW - o, cy + CD + o, zz], [cx - CW - o, cy - CD - o, zz]];
      const nm = `strap.${name}${i + 1}`;
      tubeItems(nm, roundLoop(pts, 5, 6), 0.9, { tone: "lo", maxLength: 8, closed: true, owner: nm, limp: true });
      box({ x: cx + 6, y: cy + CD + o + 0.8, w: 7, d: 2.6, r: 0.5 }, zz - 2.1, zz + 2.1, { ground: true, tone: "hi", name: `${nm}.seal`, owner: nm, steps: 2, bevel: 0.3 });
    });
  }
  return top + 2.6;
}

// pallet A on the scale: strapping and a label
const aTop = stack({
  cx: AX,
  cy: AY,
  z0: SC.deckTop,
  name: "a",
  strap: [SC.deckTop + 12.5 + 18, SC.deckTop + 12.5 + 54],
  labels: [{ face: "y", at: AX - 14, z: SC.deckTop + 12.5 + 30, seed: 3 }, { face: "x", at: AY + 14, z: SC.deckTop + 12.5 + 5, seed: 7 }],
  protectors: [[1, 1], [-1, 1]],
});
void aTop;

// pallet B on the hand pallet truck: stretch wrap, labels
const BX = 128;
const BY = -62;
const BZ0 = 3;
const bDeck = BZ0 + 12.5;
stack({
  cx: BX,
  cy: BY,
  z0: BZ0,
  name: "b",
  strap: [bDeck + 18, bDeck + 54],
  labels: [{ face: "y", at: BX + 12, z: bDeck + 28, seed: 11 }, { face: "x", at: BY - 14, z: bDeck + 4, seed: 5 }],
  protectors: [[1, 1], [1, -1]],
});

// =================================================================================================
// HANDLING: hand pallet trucks (one under pallet B, one parked)
// =================================================================================================
sec("handling");
function jack({ hx, cy, dir, name }) {
  const X = (d) => hx + dir * d;
  const xr = (d0, d1) => ({ x: Math.min(X(d0), X(d1)), w: Math.abs(d1 - d0) });
  for (const o of [-13.5, 13.5]) {
    const f = { ...xr(0, 88), y: cy + o - 6, d: 12, r: 3 };
    box(f, 0, 13, { tone: "mid", name: `${name}.fork`, owner: name, steps: 4, bevel: 0.8, inner: Ln(k.sideSeam(f, 6, P, 4), { tone: "faint" }), extra: Ln(k.planOutline(k.insetPlan(f, 2.2), 13, P, 4), { tone: "faint" }) + Dots([at([X(40), cy + o, 13])], { size: 0.5, tone: "hi" }) });
    const Fr = G.frameOf([X(93), cy + o, 5], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    disc(Fr, -5, 5, 5, { tone: "hi", name: `${name}.roller`, owner: name, extra: Ln(G.circleOf(Fr, 5, 2, P, 12), { tone: "faint" }) + Dots([at(G.pointOf(Fr, 5, 0, 0))], { size: 0.5, tone: "mid" }) });
  }
  const cb = { ...xr(-8, 0), y: cy - 21, d: 42, r: 1.5 };
  box(cb, 0, 12.5, { tone: "mid", name: `${name}.crossbar`, owner: name, steps: 3, bevel: 0.6, inner: Ln(k.sideSeam(cb, 6, P, 3), { tone: "faint" }) });
  const hp = { ...xr(-26, -8), y: cy - 10, d: 20, r: 2 };
  box(hp, 12.5, 38, { tone: "hi", name: `${name}.pump`, owner: name, steps: 3, bevel: 0.8, inner: Ln(k.sideSeam(hp, 24, P, 3), { tone: "faint" }), extra: Ln(k.planOutline(k.insetPlan(hp, 2.4), 38, P, 3), { tone: "faint" }) + Dots(k.corners(hp, 3).map(([x, y]) => at([x, y, 38])), { size: 0.55, tone: "mid" }) });
  cyl(X(-17), cy, 4.2, 38, 8, { tone: "mid", name: `${name}.boss`, owner: name, steps: 16, extra: Ln(k.ring(X(-17), cy, 2.4, 46, P, 12), { tone: "faint" }) });
  for (const sy of [-1, 1]) {
    const Fw = G.frameOf([X(-4), cy + sy * 21, 6], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const y0 = sy > 0 ? 0 : -7;
    disc(Fw, y0, y0 + 7, 6, { tone: "lo", name: `${name}.wheel`, owner: name, extra: Ln(G.circleOf(Fw, sy > 0 ? 7 : 0, 2.6, P, 12), { tone: "faint" }) });
  }
  // tiller: angled up and back to a block with a loop grip and a release lever
  const route = G.fillet([[X(-17), cy, 46], [X(-17), cy, 56], [X(-47), cy, 90], [X(-47), cy, 99]], 7, 12, { P, tube: 1.9 });
  tubeItems(`${name}.tiller`, route, 1.9, { tone: "mid", maxLength: 16, owner: `${name}.tiller`, rims: [4.2, 1.9], touch: [`${name}.boss*`, `${name}.grip*`] });
  const gb = { ...xr(-51, -43), y: cy - 4, d: 8, r: 1.2 };
  box(gb, 99, 105, { tone: "mid", name: `${name}.grip-block`, owner: `${name}.grip`, steps: 2, bevel: 0.4 });
  const loop = Array.from({ length: 24 }, (_, i) => [X(-47), cy + 13 * Math.cos((i / 24) * Math.PI * 2 - Math.PI / 2 + Math.PI), 112.6 + 6 * Math.sin((i / 24) * Math.PI * 2 - Math.PI / 2 + Math.PI)]);
  tubeItems(`${name}.grip-loop`, loop, 1.6, { tone: "hi", maxLength: 400, spacing: 1.2, closed: true, owner: `${name}.grip`, limp: true });
  box({ ...xr(-43, -39), y: cy - 1.5, d: 3, r: 0.5 }, 95, 103, { tone: "hi", name: `${name}.lever`, owner: `${name}.grip`, steps: 2, bevel: 0.2, extra: Dots([at([X(-39), cy, 95])], { size: 0.5, tone: "mid" }) });
}
const BX0 = BX + 58;
jack({ hx: BX0, cy: BY, dir: -1, name: "truckb" });
jack({ hx: 140, cy: 62, dir: -1, name: "jack" });

// =================================================================================================
// STRUCTURE / LOAD / CONTROLS: packing table
// =================================================================================================
const TX0 = -192;
const TY0 = -52;
const TW = 78;
const TD = 132;
const TZ = 73;
sec("structure");
{
  const top = { x: TX0, y: TY0, w: TW, d: TD, r: 1.5 };
  box(top, TZ, TZ + 3, { tone: "mid", name: "table.top", owner: "table", steps: 3, bevel: 0.8, inner: Ln(k.sideSeam(top, TZ + 1.5, P, 3), { tone: "faint" }), extra: Ln(k.planOutline(k.insetPlan(top, 2.2), TZ + 3, P, 3), { tone: "faint" }) });
  for (const lx of [TX0 + 3, TX0 + TW - 7])
    for (const ly of [TY0 + 3, TY0 + TD - 7]) box({ x: lx, y: ly, w: 4, d: 4, r: 0.6 }, 0, TZ, { tone: "mid", name: "table.leg", owner: "table", steps: 2, bevel: 0.3, extra: Dots([at([lx + 2, ly + 4, 4]), at([lx + 4, ly + 2, 4])], { size: 0.35, tone: "hi" }) });
  box({ x: TX0 + 6, y: TY0 + 6, w: TW - 12, d: TD - 12, r: 1 }, 20, 22.5, { tone: "lo", name: "table.shelf", owner: "table", steps: 2, bevel: 0.4, extra: Ln(k.planOutline(k.insetPlan({ x: TX0 + 6, y: TY0 + 6, w: TW - 12, d: TD - 12, r: 1 }, 2), 22.5, P, 2), { tone: "faint" }) });
  for (const rx of [TX0 + 3.5, TX0 + TW - 6.5]) box({ x: rx, y: TY0 + 7, w: 3, d: TD - 14, r: 0.4 }, 40, 44, { tone: "mid", name: "table.rail", owner: "table", steps: 2, bevel: 0.2 });
  // tape dispenser: base, big roll, cutter arm
  box({ x: -182, y: -2, w: 30, d: 16, r: 1.5 }, TZ + 3, TZ + 8, { tone: "mid", name: "tape.base", owner: "tape", steps: 3, bevel: 0.5 });
  const Fr = G.frameOf([-167, 6, TZ + 16], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  disc(Fr, -5.5, 5.5, 8, { tone: "hi", name: "tape.roll", owner: "tape", extra: Ln(G.circleOf(Fr, 5.5, 3.2, P, 16), { tone: "mid" }) + Ln(G.circleOf(Fr, 5.5, 6.6, P, 18), { tone: "faint" }) });
  box({ x: -152, y: 0, w: 10, d: 12, r: 0.8 }, TZ + 3, TZ + 12, { tone: "mid", name: "tape.arm", owner: "tape", steps: 2, bevel: 0.3, extra: Ln(k.segment([-142, 1.5, TZ + 12], [-142, 10.5, TZ + 12], P), { tone: "lo", free: true }) });
}
sec("load");
{
  // parts tote with forged parts
  const tote = { x: -186, y: -48, w: 36, d: 40, r: 1.5 };
  box(tote, TZ + 3, TZ + 5, { tone: "lo", name: "tote.floor", owner: "tote", steps: 2, bevel: 0.3 });
  const t = 1.8;
  const hh = 16;
  const z1 = TZ + 5 + hh;
  box({ x: tote.x, y: tote.y, w: t, d: tote.d, r: 0.4 }, TZ + 5, z1, { tone: "mid", name: "tote.wall", owner: "tote", steps: 2, bevel: 0.2 });
  box({ x: tote.x + tote.w - t, y: tote.y, w: t, d: tote.d, r: 0.4 }, TZ + 5, z1, { tone: "mid", name: "tote.wall-front", owner: "tote", steps: 2, bevel: 0.2, extra: Ln(k.segment([tote.x + tote.w, tote.y + 12, z1 - 4], [tote.x + tote.w, tote.y + 28, z1 - 4], P), { tone: "lo", free: true }) });
  box({ x: tote.x + t, y: tote.y, w: tote.w - 2 * t, d: t, r: 0.4 }, TZ + 5, z1, { tone: "mid", name: "tote.wall-side", owner: "tote", steps: 2, bevel: 0.2 });
  box({ x: tote.x + t, y: tote.y + tote.d - t, w: tote.w - 2 * t, d: t, r: 0.4 }, TZ + 5, z1, { tone: "mid", name: "tote.wall-side", owner: "tote", steps: 2, bevel: 0.2, extra: Ln(k.segment([tote.x + 8, tote.y + tote.d, z1 - 4], [tote.x + 28, tote.y + tote.d, z1 - 4], P), { tone: "lo", free: true }) });
  [[-178, -40, 11], [-170, -30, 9], [-160, -42, 12], [-176, -20, 10], [-162, -22, 9], [-156, -32, 11]].forEach(([x, y, h]) => cyl(x, y, 4.4, TZ + 5, h, { tone: "hi", name: "tote.part", owner: "tote", steps: 6, extra: Ln(k.ring(x, y, 2, TZ + 5 + h, P, 10), { tone: "lo" }) }));
  // the carton under the scanner, label up
  const cart = { x: -140, y: 52, w: 22, d: 16, r: 0.6 };
  const ctop = TZ + 3 + 14;
  const face = { o: [-135, 55, ctop + 0.5], u: [1, 0, 0], v: [0, 1, 0] };
  box(cart, TZ + 3, ctop, { tone: "hi", name: "scan.carton", owner: "carton", steps: 2, bevel: 0.5, inner: Ln(k.sideSeam(cart, ctop - 3.5, P, 2), { tone: "faint" }), extra: Ln(k.segment([-129, 52, ctop], [-129, 68, ctop], P) + k.segment([-129 + 4.8, 52, ctop], [-129 + 4.8, 68, ctop], P), { tone: "lo", free: true }) });
  box({ x: -137, y: 54.5, w: 13, d: 11, r: 0.3 }, ctop, ctop + 0.5, { tone: "hi", name: "scan.label", owner: "carton", steps: 2, bevel: 0.1, extra: K.rules(face, 1.2, 11, 5.2, 9.8, 3, { tone: "lo" }) + K.barcode(face, 1.2, 11.8, 0.8, 4, 4) });
}
sec("controls");
{
  // label printer with a label coming out of the slot
  const body = { x: -184, y: 24, w: 32, d: 26, r: 2 };
  box(body, TZ + 3, TZ + 13, { tone: "mid", name: "printer.body", owner: "printer", steps: 3, bevel: 0.7, inner: Ln(k.sideSeam(body, TZ + 8, P, 3), { tone: "faint" }), extra: Dots([at([-152, 29, TZ + 5.5]), at([-152, 33, TZ + 5.5]), at([-152, 37, TZ + 5.5]), at([-152, 44, TZ + 11])], { size: 0.6, tone: "hi" }) });
  const lid = { x: -183, y: 25, w: 29, d: 24, r: 2 };
  box(lid, TZ + 13, TZ + 20, { tone: "hi", name: "printer.lid", owner: "printer", steps: 3, bevel: 0.8, inner: Ln(k.sideSeam(lid, TZ + 16.5, P, 3), { tone: "faint" }), extra: Ln(k.planOutline(k.insetPlan(lid, 3), TZ + 20, P, 3), { tone: "faint" }) + Ln(k.segment([-168, 27, TZ + 20], [-168, 47, TZ + 20], P), { tone: "lo", free: true }) });
  const lface = { o: [-152, 29, TZ + 8.6], u: [1, 0, 0], v: [0, 1, 0] };
  box({ x: -152, y: 29, w: 24, d: 14, r: 0.4 }, TZ + 8, TZ + 8.6, { tone: "hi", name: "printer.label", owner: "printer", steps: 2, bevel: 0.1, extra: K.rules(lface, 1.5, 14, 1.5, 7.5, 3, { tone: "lo" }) + K.barcode(lface, 16, 22.4, 1.5, 12.5, 9) });
  const hub = { x: -190, y: 69, w: 12, d: 10, r: 1.2 };
  box(hub, TZ + 3, TZ + 11, { tone: "mid", name: "hub.box", owner: "hub", steps: 3, bevel: 0.5, inner: Ln(k.sideSeam(hub, TZ + 8, P, 3), { tone: "faint" }), extra: Dots([at([-178, 72, TZ + 7]), at([-178, 76, TZ + 7])], { size: 0.5, tone: "hi" }) + Ln(k.planOutline(k.insetPlan(hub, 2), TZ + 11, P, 3), { tone: "faint" }) });
}
// weighing indicator beside the scale
const IND = indicator({ x: 66, y: -30 });

// =================================================================================================
// SENSOR: fixed-mount barcode scanner. Gooseneck post, angled head, lens window facing down at the label.
// =================================================================================================
sec("sensor");
{
  const bx = -180;
  const by = 60;
  const ph = (40 * Math.PI) / 180;
  const a = [Math.cos(ph), 0, -Math.sin(ph)];
  const v = [Math.sin(ph), 0, Math.cos(ph)];
  box({ x: bx - 8, y: by - 8, w: 16, d: 16, r: 1.2 }, TZ + 3, TZ + 5.4, { tone: "mid", name: "scanner.base", owner: "scanner", steps: 3, bevel: 0.4, extra: Dots(k.corners({ x: bx - 8, y: by - 8, w: 16, d: 16 }, 2).map(([x, y]) => at([x, y, TZ + 5.4])), { size: 0.5, tone: "hi" }) + Ln(k.ring(bx, by, 4.6, TZ + 5.4, P, 16), { tone: "faint" }) });
  cyl(bx, by, 3.4, TZ + 5.4, 3, { tone: "hi", name: "scanner.collar", owner: "scanner", steps: 16 });
  const zTop = 128;
  const R0 = [bx + 14 + a[0] * 14, by, zTop + a[2] * 14];
  const HL = 16;
  const C = [R0[0] + a[0] * HL, by, R0[2] + a[2] * HL];
  const neck = G.fillet([[bx, by, TZ + 8.4], [bx, by, zTop], [bx + 14, by, zTop], R0], 7, 12, { P, tube: 2.2 });
  tubeItems("scanner.neck", neck, 2.2, { tone: "mid", maxLength: 14, owner: "scanner.neck", rims: [3.4, 2.2], touch: ["scanner.collar*", "sensor.scanner*"] });
  const F = G.frameOf(C, a, [0, 1, 0], v);
  const poly = [[-11, -8.5], [11, -8.5], [11, 8.5], [-11, 8.5]];
  wedge(F, poly, -HL, HL, { tone: "hi", lit: true, name: "sensor.scanner", owner: "scanner", bias: 0.2 });
  // lens window on the front face
  const Cf = G.add3(C, G.mul3(a, HL));
  const Fw = G.frameOf(Cf, a, [0, 1, 0], v);
  disc(Fw, 0, 1, 7.8, { tone: "lo", name: "scanner.window", owner: "scanner", extra: Ln(G.circleOf(Fw, 1, 6.2, P, 22), { tone: "faint" }) });
  disc(Fw, 1, 3.6, 5.2, { tone: "hi", name: "scanner.lens", owner: "scanner", extra: Ln(G.circleOf(Fw, 3.6, 3.2, P, 18), { tone: "faint" }) + Dots(G.dotsOf(Fw, 3.6, 4.2, 4, P, { all: true, phase: 0.8 }), { size: 0.35, tone: "lo" }) });
  // cable gland on top of the head, cable up over the neck and down to the hub
  const Gp = G.add3(C, G.mul3(v, 8.5));
  const Fg = G.frameAlong(Gp, v);
  disc(Fg, 0, 1.4, 4, { tone: "hi", name: "scanner.gland-nut", owner: "scanner" });
  disc(Fg, 1.4, 5, 2.8, { tone: "mid", name: "scanner.gland", owner: "scanner" });
  disc(Fg, 5, 7.2, 3.4, { tone: "hi", name: "scanner.gland-cap", owner: "scanner", extra: Ln(G.circleOf(Fg, 7.2, 1.7, P, 14), { tone: "faint" }) });
  const Ge = G.add3(Gp, G.mul3(v, 7.1));
  const hubTop = TZ + 11;
  const route = G.fillet([Ge, G.add3(Ge, G.mul3(v, 6)), [Ge[0] + 6 * v[0], by, 141], [-184, by, 141], [-184, 74, 141], [-184, 74, hubTop + 0.05]], 6, 12, { P, tube: 1.3 });
  tubeItems("scanner.cable", route, 1.3, { tone: "mid", maxLength: 12, owner: "scanner.cable", rims: [3.4, 1.3], limp: true, touch: ["scanner.gland*", "hub.box*"] });
}

// =================================================================================================
// UTILITIES: cable from the scale load cell to the weighing indicator
// =================================================================================================
sec("utilities");
{
  const cell = SC.cells.find((c) => c.sx > 0 && c.sy > 0);
  const start = [cell.glandEnd - 0.1, cell.yc, cell.z];
  const route = G.fillet([start, [54, cell.yc, cell.z], [54, -30, cell.z], [66 - 3.8, -30, cell.z]], 4.5, 12, { P, tube: 1.5 });
  tubeItems("cable.indicator", route, 1.5, { tone: "mid", maxLength: 12, owner: "cable.indicator", rims: [3.0, 1.5], limp: true, touch: ["scale.cell-gland*", "indicator.column*"] });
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
    "A dispatch bay: two pallets of corrugated cartons with edge protectors, top caps, strapping, stretch wrap and shipping labels. One pallet stands on a floor scale with a weighing indicator, the other is lifted on a hand pallet truck. Beside them a packing table carries a label printer, tape dispenser, a parts tote and a fixed barcode scanner on its stand. A roller-shutter dock door stands at the back. The scanner head is the only highlighted part.",
  body,
};

writeFigure({
  name: "dispatch",
  title: "Dispatch bay",
  svgOpts,
  states: stateArgs(["base", "structure", "scale", "load", "handling", "controls", "utilities", "sensor"]),
  plate: {
    fig: "Fig 12",
    title: "Dispatch bay",
    hint: "Pallets, packing table and scanner",
    readout: "2 pallets · 480 parts · truck 14:20",
    keys: [
      { mark: "lit", label: "Barcode scanner: what the twin reads" },
      { mark: "raised", label: "Pallets, scale, packing table and dock" },
    ],
    caption:
      "Finished parts are packed, labelled and weighed before they leave. The twin reads the barcode scanner, matches each pallet to its order and closes the part's last step. Reading is illustrative.",
  },
});

console.log(`items ${R.items.length} · solids ${R.solids.length} · routes ${R.routes.length} · parts ${parts}`);
A.auditOrExit(R, P);
