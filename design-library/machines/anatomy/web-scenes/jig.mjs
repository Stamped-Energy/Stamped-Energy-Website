// The alignment jig on the Platform page: six records on six clocks slide until one moment lines up.
const PITCH = 48, Y0 = -144;
export const STRIPS = ["Machine signals", "Production orders", "Energy meter", "Lab results", "Load cards", "Shift register"];
const Z = 7;
const L = 250;
const at0 = (i) => Y0 + i * PITCH;
/** Everything on a strip is drawn with the shared moment at x = 0. */
const face = {
  0: (K, y) => K.trace(Array.from({ length: 150 }, (_, i) => { const x = -L + 130 + i * 2.42; return [x, y + 28 + Math.sin(i * 0.5) * 3 + Math.sin(i * 1.7) * 1.5 - 13 * Math.exp(-(((x - 4) / 16) ** 2))]; }), Z, "hi"),
  1: (K, y) => [[-98, 34], [-58, 50], [-2, 42], [46, 66], [118, 50], [174, 40]].map(([x, w], i) => K.lines([[[x, y + 14, Z], [x + w, y + 14, Z]], [[x + w, y + 14, Z], [x + w, y + 34, Z]], [[x + w, y + 34, Z], [x, y + 34, Z]], [[x, y + 34, Z], [x, y + 14, Z]]], "mid") + K.words(String(3305 + i), x + 6, y + 29, Z, 11)).join(""),
  2: (K, y) => { const s = [24, 26, 22, 27, 23, 14, 13, 25, 22, 26, 23, 25]; const p = []; s.forEach((v, i) => { const x = -120 + i * 30 - 30; p.push([Math.max(-120, x + 0), y + v + 6], [x + 30, y + v + 6]); }); return K.trace(p, Z, "hi"); },
  3: (K, y) => K.Dots([-104, -68, -36, 0, 34, 72, 110, 152, 196].map((x, i) => K.at([x, y + (i === 3 ? 14 : 27 + ((i * 5) % 7) - 3), Z])), { size: 2.2, tone: "hi" }) + K.lines([[[-120, y + 20, Z], [230, y + 20, Z]]], "faint"),
  4: (K, y) => [-112, -56, 0, 56, 112, 168].map((x, i) => K.barcode({ o: [x, y + 14, Z], u: [1, 0, 0], v: [0, 1, 0] }, 0, 34, 0, 20, i * 7 + 3)).join(""),
  5: (K, y) => K.lines([-116, -70, 0, 62, 116, 176].flatMap((x, i) => [[[x, y + 16, Z], [x + 34, y + 16, Z]], [[x, y + 23, Z], [x + 26 + (i % 3) * 6, y + 23, Z]], [[x, y + 30, Z], [x + 18 + (i % 2) * 14, y + 30, Z]]]), "lo"),
};
const strip = (i) => (K) => {
  const y = at0(i);
  K.block(-L, y + 5, L, y + PITCH - 5, 1.5, Z, { inset: 0, screws: false, seam: false, tone: "hi", bevel: 0.4, extra: K.words(STRIPS[i], -L + 8, y + 29, Z, 13) + K.lines(Array.from({ length: 19 }, (_, n) => [[-120 + n * (17 + i * 0.9), y + PITCH - 6, Z], [-120 + n * (17 + i * 0.9), y + PITCH - (n % 4 ? 9 : 12), Z]]).filter(([a]) => a[0] < L - 4), "mid") + face[i](K, y) });
};
export default {
  finishes: ["ink"],
  layers: {
    base: (K) => {
      const { block, foot, ruler, disc, FX, FY, Dots, at, turned, FZ } = K;
      for (const x of [-250, 290]) for (const y of [-140, 146]) foot(x, y, -40, -20, 10);
      block(-300, -172, 330, 172, -20, -4, { inset: 4 });
      block(-288, -152, 318, 152, -4, 0, { inset: 0, screws: false, seam: false, extra: Dots([[-282, -146], [312, -146], [-282, 146], [312, 146]].map(([x, y]) => at([x, y, 0])), { size: 1, tone: "hi" }) });
      for (let i = 0; i <= 6; i += 1) block(-288, Y0 + i * PITCH - 2, 318, Y0 + i * PITCH + 2, 0, 5, { inset: 0, screws: false, seam: false, name: "rail" });
      for (const y of [-100, 0, 100]) { disc(FX(330, -12, y), 0, 4, 9, { tone: "hi", name: "knob" }); disc(FX(334, -12, y), 0, 11, 6.5, { tone: "hi", name: "grip" }); }
    },
    ...Object.fromEntries(STRIPS.map((_, i) => [`strip-${i}`, strip(i)])),
    cursor: (K) => {
      const { block, lines, turned, FZ } = K;
      for (const y of [-182, 156]) block(-11, y, 11, y + 24, 0, 24, { inset: 3, screws: false, name: "shoe" });
      block(-1.4, -158, 1.4, 156, 9, 11, { inset: 0, screws: false, seam: false, lit: true, name: "line" });
      turned(FZ(0, 168, 24), [[0, 8], [3, 8], [3, 6], [12, 6], [13, 5]], { tone: "hi", name: "knob" });
    },
  },
};
