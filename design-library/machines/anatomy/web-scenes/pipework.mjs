// Pipe rack for the Platform plant: runs in the aisle between the two rows of machines, with a branch to each.
// Shares floor coordinates with PROCESS in lib/plant/anatomy.ts.
const Y = 215, X0 = -120, X1 = 1010;
const LINES = [
  { y: Y - 26, r: 8, name: "steam", from: 330, to: X1, up: [430, 900], down: [620] },
  { y: Y, r: 6.5, name: "warm", from: X0, to: 700, up: [-60], down: [560] },
  { y: Y + 24, r: 6.5, name: "cold", from: X0, to: X1, up: [], down: [20, 480, 960] },
];
const Z = 34;
const run = (only) => (K) => {
  const { block, tubeItems, disc, FX, FY, roundLoop, turned, FZ, Dots, at, lines } = K;
  if (!only) {
    for (let x = X0 + 20; x <= X1 - 10; x += 156) {
      block(x - 5, Y - 46, x + 5, Y - 38, 0, Z - 12, { inset: 0, screws: false, seam: false, name: "post" });
      block(x - 5, Y + 36, x + 5, Y + 44, 0, Z - 12, { inset: 0, screws: false, seam: false, name: "post" });
      block(x - 6, Y - 48, x + 6, Y + 46, Z - 12, Z - 8, { inset: 0, screws: false, seam: false, name: "beam" });
      for (const y of [Y - 42, Y + 40]) block(x - 11, y - 8, x + 11, y + 8, 0, 3, { inset: 0, screws: true, seam: false, name: "foot" });
    }
  }
  for (const l of LINES) {
    const lit = {};
    tubeItems(l.name, [[l.from, l.y, Z], [l.to, l.y, Z]], l.r, { tone: "hi", maxLength: 46 });
    for (const x of [l.from - 4, l.to]) disc(FX(x, Z, l.y), 0, 4, l.r + 4, { tone: "hi", name: "blind" });
    for (let x = l.from + 60; x < l.to - 20; x += 188) disc(FX(x, Z, l.y), 0, 5, l.r + 4, { tone: "hi", name: "flange" });
    for (const [xs, end, dir] of [[l.up, 118, -1], [l.down, 322, 1]]) {
      for (const x of xs) {
        const top = Z + 22;
        disc(FZ(x, l.y, Z), l.r - 1, l.r + 4, l.r + 2, { tone: "hi", name: "tee" });
        const pts = [[x, l.y, Z + l.r + 3], [x, l.y, top - 7], [x, l.y + dir * 2, top - 2], [x, l.y + dir * 7, top], [x, end - dir * 7, top], [x, end - dir * 2, top - 2], [x, end, top - 7], [x, end, 4]];
        tubeItems(`${l.name}${x}`, pts, l.r * 0.8, { tone: "hi", maxLength: 30 });
        disc(FY(x, l.y + dir * 44, top), -3, 3, l.r + 3, { tone: "hi", name: "flange" });
        disc(FZ(x, end, 0), 0, 4, l.r + 5, { tone: "mid", name: "sole" });
        // Hand valve on the branch.
        disc(FZ(x, l.y + dir * 58, top), l.r * 0.6, 20, 1.6, { tone: "hi", name: "stem" });
        disc(FZ(x, l.y + dir * 58, top), 20, 22, 8, { tone: "hi", name: "wheel", extra: K.lines([[[x - 7, l.y + dir * 58, top + 22], [x + 7, l.y + dir * 58, top + 22]], [[x, l.y + dir * 58 - 7, top + 22], [x, l.y + dir * 58 + 7, top + 22]]], "lo") });
      }
    }
  }
};
export default { finishes: ["ink", "hot"], layers: { rack: run(false) } };
