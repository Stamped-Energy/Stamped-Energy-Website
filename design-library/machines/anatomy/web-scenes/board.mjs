// The planning board: the week runs left to right, one lane for each stage of the plant. Jobs are drawn by the website.
export const DAY = 96;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LANES = ["Heat", "Press", "Treat", "Check"];
const X0 = -300, X1 = 300, PITCH = 52, Y0 = -112;

const tray = (names, y0, full) => (K) => {
  const { block, foot, lines, ruler, words, turned, FZ, FX, disc, Dots, at } = K;
  const y1 = y0 + names.length * PITCH + (full ? 34 : 8);
  for (const x of [X0 - 60, X1]) for (const y of [y0 + 10, y1 - 10]) foot(x, y, -34, -18, 9);
  block(X0 - 84, y0 - 8, X1 + 18, y1, -18, 0, { inset: 0, screws: false, extra: Dots([[X0 - 78, y0 - 2], [X1 + 12, y0 - 2], [X0 - 78, y1 - 6], [X1 + 12, y1 - 6]].map(([x, y]) => at([x, y, 0])), { size: 1, tone: "hi" }) });
  names.forEach((n, i) => {
    const y = y0 + i * PITCH;
    block(X0 - 76, y + 4, X0 - 10, y + PITCH - 6, 0, 7, { inset: 3, screws: false, seam: false, name: "plate", extra: words(n, X0 - 68, y + 31, 7, 15) });
    for (const r of [y + 3, y + PITCH - 7]) block(X0, r, X1 + 8, r + 3, 0, 5, { inset: 0, screws: false, seam: false, name: "rail" });
    lines([]);
    block(X0, y + 10, X1 + 8, y + PITCH - 11, 0, 1.2, { inset: 0, screws: false, seam: false, tone: "lo", bevel: 0, name: "lane", extra: lines(Array.from({ length: DAYS.length * 4 - 1 }, (_, n) => [[X0 + (n + 1) * (DAY / 4), y + (n % 4 === 3 ? 10 : 16), 1.2], [X0 + (n + 1) * (DAY / 4), y + PITCH - (n % 4 === 3 ? 11 : 17), 1.2]]), "faint") });
  });
  if (full) {
    const y = y0 + names.length * PITCH;
    block(X0, y + 1, X1 + 8, y + 27, 0, 3, { inset: 0, screws: false, seam: false, name: "days", extra: DAYS.map((d, i) => words(d, X0 + i * DAY + 8, y + 21, 3, 14)).join("") + lines(Array.from({ length: DAYS.length + 1 }, (_, i) => [[X0 + i * DAY, y + 1, 3], [X0 + i * DAY, y + 27, 3]]), "mid") + ruler(X0, X0 + DAYS.length * DAY, y + 9, 3, DAY / 8, 8) });
    disc(FX(X1 + 18, -9, y - 60), 0, 5, 9, { tone: "hi", name: "knob" });
    disc(FX(X1 + 23, -9, y - 60), 0, 12, 6.5, { tone: "hi", name: "grip" });
  }
};
export default {
  finishes: ["ink"],
  layers: {
    base: tray(LANES, Y0, true),
    second: tray(LANES.map((n) => `${n} 2`), Y0 - 4 * PITCH - 26, false),
    marker: (K) => {
      const { block, lines } = K;
      for (const y of [Y0 - 14, Y0 + 4 * PITCH + 30]) block(-5, y, 5, y + 8, -10, 62, { inset: 0, screws: false, seam: false, name: "post" });
      block(-4, Y0 - 14, 4, Y0 + 4 * PITCH + 38, 62, 70, { inset: 0, screws: false, seam: false, lit: true, name: "bar" });
    },
  },
};
