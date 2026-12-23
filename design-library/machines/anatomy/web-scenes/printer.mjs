// The model printer: plant records go in on the left, a working miniature of the plant comes out on the right.
import { k, G } from "./scene.mjs";
import * as W from "./works.mjs";

const TRAY = { x0: -520, x1: -70, y0: -70, y1: 70 };
const BED = { x0: 0, x1: 470, y0: -150, y1: 150 };

const bench = (K) => {
  const { block, foot, ruler, lines, cyl, FX, disc, tubeItems } = K;
  // Records tray with rollers.
  for (const x of [-500, -300, -110]) for (const y of [-56, 56]) foot(x, y, -40, -20);
  block(TRAY.x0, TRAY.y0, TRAY.x1, TRAY.y1, -20, -6, { inset: 4, extra: "" });
  for (const y of [TRAY.y0, TRAY.y1 - 6]) block(TRAY.x0, y, TRAY.x1, y + 6, -6, 2, { inset: 0, screws: false, extra: K.Dots(Array.from({ length: 16 }, (_, i) => K.at([TRAY.x0 + 14 + i * 28, y + 3, 2])), { size: 0.7, tone: "hi" }) });
  for (let x = TRAY.x0 + 14; x < TRAY.x1 - 6; x += 14) disc(K.FY(x, 0, -3.2), -62, 62, 3, { tone: "mid", name: "roller" });
  // Print bed on its own base.
  for (const x of [30, 440]) for (const y of [-130, 130]) foot(x, y, -40, -24, 9);
  block(BED.x0 - 14, BED.y0 - 26, BED.x1 + 14, BED.y1 + 26, -24, -8, { inset: 4 });
  block(BED.x0, BED.y0, BED.x1, BED.y1, -8, 0, { inset: 0, seam: false, screws: false, extra: ruler(BED.x0 + 10, BED.x1 - 10, BED.y1 - 2, 0) + lines(Array.from({ length: 9 }, (_, i) => [[BED.x0 + (i + 1) * 47, BED.y0 + 6, 0], [BED.x0 + (i + 1) * 47, BED.y1 - 12, 0]]), "faint") + lines(Array.from({ length: 5 }, (_, i) => [[BED.x0 + 6, BED.y0 + (i + 1) * 50, 0], [BED.x1 - 6, BED.y0 + (i + 1) * 50, 0]]), "faint") });
  for (const y of [BED.y0 - 18, BED.y1 + 12]) {
    block(BED.x0 - 8, y, BED.x1 + 8, y + 6, -8, -2, { inset: 0, screws: false, seam: false, name: "rail", extra: lines([[[BED.x0 - 6, y + 3, -2], [BED.x1 + 6, y + 3, -2]]], "faint") });
  }
};
const reader = (K) => {
  const { block, panes, lines, cyl, turned, FZ, FX, Dots, at, disc, tubeItems } = K;
  block(-74, -92, -14, 92, 24, 74, { inset: 6, seam: 0.72, extra: lines([[[-14, -70, 34], [-14, 70, 34]], [[-14, -70, 38], [-14, 70, 38]], [[-14, -70, 42], [-14, 70, 42]]], "faint") + lines(Array.from({ length: 7 }, (_, i) => [[-62 + i * 6, 92, 34], [-62 + i * 6, 92, 52]]), "lo") });
  block(-74, -92, -14, -74, -20, 24, { inset: 0, screws: false });
  block(-74, 74, -14, 92, -20, 24, { inset: 0, screws: false, extra: Dots([at([-64, 92, -10]), at([-24, 92, -10]), at([-64, 92, 14]), at([-24, 92, 14])], { size: 0.8, tone: "hi" }) });
  block(-58, -60, -30, 60, 74, 78, { lit: true, inset: 3, screws: false, name: "window" });
  turned(FZ(-44, 80, 74), [[0, 7], [3, 7], [3, 5], [11, 5], [12, 4]], { tone: "hi", name: "knob" });
  disc(FX(-14, 58, 70), 0, 3, 4, { tone: "hi", name: "lamp", lit: true });
};
const portal = (K) => {
  // Drawn at x = 0. It travels along the bed.
  const { block, lines, turned, FZ, FY, disc, Dots, at, tubeItems } = K;
  for (const y of [-172, 160]) {
    block(-16, y, 16, y + 12, -2, 10, { inset: 0, screws: false, name: "shoe" });
    block(-9, y, 9, y + 12, 10, 176, { inset: 0, seam: false, screws: false, extra: y > 0 ? lines([[[-5, y + 12, 18], [-5, y + 12, 168]], [[5, y + 12, 18], [5, y + 12, 168]]], "faint") + Dots([24, 60, 96, 132, 164].map((z) => at([0, y + 12, z])), { size: 0.8, tone: "hi" }) : "" });
  }
  block(-11, -172, 11, 172, 176, 196, { inset: 4, seam: 0.5, screws: false, extra: K.lines(Array.from({ length: 30 }, (_, i) => [[11, -160 + i * 11, 190], [11, -160 + i * 11, i % 5 ? 187 : 184]]), "mid") });
  block(-6, -158, 6, 158, 164, 176, { inset: 0, seam: false, screws: false, name: "bar", lit: true, extra: K.Dots(Array.from({ length: 20 }, (_, i) => at([6, -150 + i * 15.8, 170])), { size: 0.7, tone: "hi" }) });
  turned(FY(0, 172, 186), [[0, 9], [4, 9], [4, 6], [10, 6]], { tone: "hi", name: "drive" });
};
// Records, each drawn flat around its own origin, about 58 by 84.
const sheet = (K, w, d, z0, z1, o) => K.block(-w / 2, -d / 2, w / 2, d / 2, z0, z1, { inset: 0, screws: false, seam: false, bevel: 0.2, tone: "hi", ...o });
const RECORDS = {
  chart: (K) => {
    const pts = Array.from({ length: 40 }, (_, i) => [-14 + Math.sin(i * 0.9) * 4 + (i > 22 && i < 31 ? 18 : 0) * Math.sin(((i - 22) / 9) * Math.PI), -34 + i * 1.75]);
    sheet(K, 56, 80, 0, 1.4, { extra: K.lines(Array.from({ length: 9 }, (_, i) => [[-24 + i * 6, -36, 1.4], [-24 + i * 6, 36, 1.4]]), "faint") + K.trace(pts, 1.4, "hi") });
    K.disc(K.FX(-28, 7, -40), 0, 56, 6, { tone: "hi", name: "roll" });
    K.disc(K.FX(28, 7, -40), 0, 3, 2.6, { tone: "mid", name: "spindle" });
  },
  register: (K) => {
    for (const s of [-1, 1]) {
      const y0 = s < 0 ? -42 : 1;
      K.block(-30, y0, 30, y0 + 41, 0, 5, { inset: 0, screws: false, seam: 0.5, tone: "hi", bevel: 0.6, extra: K.lines(Array.from({ length: 8 }, (_, i) => [[-22 + i * 6, y0 + 4, 5], [-22 + i * 6, y0 + (i % 3 ? 36 : 28), 5]]), i0(s)) });
    }
  },
  meter: (K) => {
    K.block(-28, -30, 28, 30, 0, 12, { inset: 3, screws: true });
    K.disc(K.FZ(-4, 0, 12), 0, 3, 17, { tone: "hi", name: "dial", extra: K.Ln(k.radialTicks(-4, 0, 15, 24, 4, 15, [2.5, 5], K.P), { tone: "mid" }) });
    K.disc(K.FZ(-4, 0, 15), 0, 2, 2.6, { tone: "hi", name: "hub", extra: K.line([-4, 0, 17], [4, -10, 17], "hi") });
    K.block(17, -14, 23, 14, 12, 14, { inset: 0, screws: false, seam: false, lit: true, name: "digits" });
  },
  handover: (K) => {
    K.block(-28, -38, 28, 38, 0, 8, { inset: 4, screws: false, seam: 0.5, tone: "hi" });
    K.block(-16, -20, 4, 20, 8, 9, { inset: 2, screws: false, seam: false, bevel: 0.2, name: "label", extra: K.lines([[[-10, -14, 9], [-10, 14, 9]], [[-4, -14, 9], [-4, 8, 9]]], "lo") });
    for (let i = 0; i < 9; i += 1) K.disc(K.FY(-28, -34 + i * 8, 5), 0, 2.4, 5.4, { tone: "mid", name: "ring" });
  },
  lab: (K) => {
    K.block(-30, -40, 30, 40, 0, 2.4, { inset: 0, screws: false, seam: false, tone: "mid" });
    K.block(-24, -36, 26, 36, 2.4, 3.4, { inset: 0, screws: false, seam: false, tone: "hi", bevel: 0.1, extra: K.lines(Array.from({ length: 6 }, (_, i) => [[-14 + i * 7, -30, 3.4], [-14 + i * 7, 30, 3.4]]), "faint") + K.Dots([[-9, -22], [-4, -12], [-6, -2], [4, 6], [12, 14], [-2, 24]].map(([x, y]) => K.at([x, y, 3.4])), { size: 1.2, tone: "hi" }) });
    K.block(-30, -13, -20, 13, 3.4, 8, { inset: 0, screws: false, name: "clip" });
    K.disc(K.FY(-26, -9, 9), 0, 18, 2.4, { tone: "hi", name: "clip-bar" });
  },
  cards: (K) => {
    for (let i = 0; i < 6; i += 1) {
      const s = ((i * 37) % 7) - 3;
      sheet(K, 50, 66, i * 1.9, i * 1.9 + 1.6, { extra: i === 5 ? "" : "" });
    }
    K.block(-25, -33, 25, 33, 11.4, 13, { inset: 0, screws: false, seam: false, tone: "hi", bevel: 0.2, extra: K.barcode({ o: [-20, 26, 13], u: [0, -1, 0], v: [1, 0, 0] }, 0, 30, 0, 11, 7) + K.lines([[[0, -26, 13], [0, 26, 13]], [[7, -26, 13], [7, 14, 13]], [[14, -26, 13], [14, 22, 13]]], "lo") });
  },
};
function i0() { return "lo"; }

export default {
  finishes: ["ink"],
  layers: {
    bench, reader, portal,
    ...Object.fromEntries(Object.entries(RECORDS).map(([n, f]) => [`rec-${n}`, f])),
    "m-tanks": W.tanks(48, -112, { n: 3, r: 16, h: 40 }),
    "m-shed": W.shed(24, 64, { w: 118, d: 56 }),
    "m-hall": W.hall(28, -56, { w: 150, d: 92, lit: true }),
    "m-stacks": (K) => { W.stack(212, -104, { h: 126 })(K); W.stack(244, -104, { h: 112, lit: true })(K); },
    "m-rack": W.rack(200, 400, 18, { h: 24, bays: 5 }),
    "m-tower": W.tower(330, -92, { r: 34, h: 92 }),
    "m-silo": (K) => { W.silo(196, 92, { r: 16, h: 66 })(K); W.silo(240, 92, { r: 16, h: 66 })(K); },
    "m-works": W.shed(284, 62, { w: 96, d: 56, vents: 2 }),
    "m-office": W.office(410, -70, { lit: true }),
    "m-gate": W.office(414, 70, { w: 32, d: 32, h: 22 }),
  },
};
