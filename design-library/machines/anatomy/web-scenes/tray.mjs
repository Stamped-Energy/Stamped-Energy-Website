// The agents' bench: one plate on which the website arranges forty-eight blocks in four ways.
export default {
  finishes: ["ink"],
  layers: {
    base: (K) => {
      const { block, foot, ruler, lines, disc, FX, FY, Dots, at, turned, FZ } = K;
      for (const x of [-200, 200]) for (const y of [-138, 138]) foot(x, y, -38, -20, 10);
      block(-232, -164, 232, 164, -20, -6, { inset: 4 });
      block(-216, -148, 216, 148, -6, 0, { inset: 0, seam: false, screws: false, extra: ruler(-208, 208, 146, 0, 8, 5) + lines(Array.from({ length: 12 }, (_, i) => [[-208 + (i + 1) * 32, -140, 0], [-208 + (i + 1) * 32, 132, 0]]), "faint") + lines(Array.from({ length: 8 }, (_, i) => [[-208, -140 + (i + 1) * 30, 0], [208, -140 + (i + 1) * 30, 0]]), "faint") + Dots([[-210, -142], [210, -142], [-210, 142], [210, 142]].map(([x, y]) => at([x, y, 0])), { size: 1, tone: "hi" }) });
      for (const y of [-90, 90]) { disc(FX(232, -13, y), 0, 4, 9, { tone: "hi", name: "knob" }); disc(FX(236, -13, y), 0, 11, 6.5, { tone: "hi", name: "grip" }); }
      for (const x of [-150, 150]) disc(FY(x, 164, -13), 0, 3, 5, { tone: "mid", name: "plug" });
    },
  },
};
