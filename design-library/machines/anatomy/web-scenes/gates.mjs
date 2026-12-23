// Four limits on one bench, and the stamp at the end. The website moves the proposals through.
export const GATES = [
  { x: -330, open: [-66, 52] },
  { x: -170, open: [-34, 70] },
  { x: -10, open: [-62, 10] },
  { x: 150, open: [-20, 16] },
];
const HALF = 118;
const T = 9;
const H = 27;
/** One wall of a gate, drawn at x = 0. Low enough to see what waits behind it. */
const wall = (y0, y1, jawAt) => (K) => {
  const { block, lines, turned, FZ, Dots, at } = K;
  const n = Math.floor((y1 - y0 - 8) / 8);
  block(-T, y0, T, y1, 0, H, { inset: 3, screws: false, seam: 0.35, extra: lines(Array.from({ length: n }, (_, i) => [[T, y0 + 6 + i * 8, H - 2], [T, y0 + 6 + i * 8, H - (i % 5 ? 5 : 9)]]), "mid") + Dots([at([T, y0 + 7, 6]), at([T, y1 - 7, 6])], { size: 0.9, tone: "hi" }) });
  block(-T - 3, jawAt - 2.5, T + 3, jawAt + 2.5, 0, H + 6, { inset: 0, screws: false, seam: false, lit: true, name: "jaw" });
  const far = jawAt === y1 ? y0 + 14 : y1 - 14;
  turned(FZ(0, far, H), [[0, 7], [3, 7], [3, 5], [10, 5], [11, 4]], { tone: "hi", name: "setscrew" });
};
export default {
  finishes: ["dark"],
  finishFor: { stamp: ["ink"] },
  layers: {
    bench: (K) => {
      const { block, foot, ruler, lines, disc, FX, Dots, at } = K;
      for (const x of [-500, -160, 160, 440]) for (const y of [-112, 112]) foot(x, y, -48, -26, 10);
      block(-540, -138, 470, 138, -26, -8, { inset: 4 });
      block(-530, -HALF - 4, 280, HALF + 4, -8, 0, { inset: 0, screws: false, seam: false, extra: ruler(-520, 270, HALF + 2, 0, 10, 5) + lines(Array.from({ length: 11 }, (_, i) => [[-526, -100 + i * 20, 0], [276, -100 + i * 20, 0]]), "faint") });
      block(296, -92, 452, 92, -8, 4, { inset: 6, name: "platen" });
      block(312, -70, 436, 70, 4, 6, { inset: 0, screws: false, seam: false, tone: "hi", name: "card", extra: lines([-52, -42, -32].map((y, i) => [[324, y, 6], [324 + 96 - i * 22, y, 6]]), "mid") });
      disc(FX(470, -17, 0), 0, 5, 9, { tone: "hi", name: "knob" });
    },
    ...Object.fromEntries(GATES.flatMap(({ open: [a, b] }, i) => [[`back-${i}`, wall(-HALF, a, a)], [`front-${i}`, wall(b, HALF, b)]])),
    // Hand stamp, drawn standing on z = 0 at the origin.
    stamp: (K) => {
      const { block, turned, FZ } = K;
      block(-34, -34, 34, 34, 0, 8, { inset: 0, screws: false, seam: false, lit: true, name: "rubber" });
      block(-37, -37, 37, 37, 8, 24, { inset: 4, screws: true, name: "mount" });
      turned(FZ(0, 0, 24), [[0, 17], [4, 17], [7, 9, 1], [26, 8, 1], [44, 13, 1], [60, 17, 1], [72, 13, 1], [77, 0]], { tone: "hi", name: "handle", smooth: true });
    },
  },
};
