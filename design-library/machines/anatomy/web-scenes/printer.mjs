// The model printer: a portal travels along the plant's records and leaves a working miniature of the plant behind it.
// Buildings are also rendered in the hot finish, for the light that passes over the finished model.
import { k, G } from "./scene.mjs";
import * as W from "./works.mjs";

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
export default {
  finishes: ["hot", "ink"],
  finishFor: { portal: ["ink"] },
  layers: {
    portal,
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
