// Small works buildings, used by the model printer and the footer. Each takes a floor position.
import { k, G } from "./scene.mjs";

/** Hall with a saw-tooth roof: glazing on the steep side. */
export const hall = (x, y, { w = 150, d = 96, h = 42, teeth = 4, lit = false } = {}) => (K) => {
  const { block, wedge, FY, lines, panes, plan, box } = K;
  box(plan(x - 4, y - 4, x + w + 4, y + d + 4, 2), 0, 3, { tone: "lo", name: "apron" });
  block(x, y, x + w, y + d, 3, h, { inset: 0, screws: false, seam: 0.3, extra: panes("y", x + 6, x + w - 6, y + d, h * 0.45, h * 0.88, teeth * 2) + panes("x", y + 8, y + d - 8, x + w, 6, h * 0.62, 2, 1, "mid") + lines([0.3, 0.5].map((q) => [[x + w, y + 10, 6 + (h * 0.62 - 6) * q], [x + w, y + d - 10, 6 + (h * 0.62 - 6) * q]]), "faint") });
  const t = w / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const x0 = x + i * t;
    const F = FY(x0, y, h);
    const rake = [];
    for (let n = 1; n < 6; n += 1) rake.push([[x0 + t, y + (d * n) / 6, h + 1.5], [x0 + t, y + (d * n) / 6, h + 20.5]]);
    const ribs = [];
    for (let n = 1; n < 8; n += 1) ribs.push([[x0 + 1, y + (d * n) / 8, h + 0.6], [x0 + t - 1, y + (d * n) / 8, h + 21.4]]);
    wedge(F, [[0, 0], [t, 0], [t, 22]], 0, d, { tone: "mid", name: "roof", lit: lit && i === 1, extra: lines(rake, "lo") + lines(ribs, "faint") });
  }
};
/** Long shed with a pitched roof, ridge vents and a loading door. */
export const shed = (x, y, { w = 130, d = 62, h = 30, vents = 3 } = {}) => (K) => {
  const { block, wedge, FX, lines, panes, cyl, plan, box } = K;
  box(plan(x - 4, y - 4, x + w + 4, y + d + 4, 2), 0, 3, { tone: "lo", name: "apron" });
  block(x, y, x + w, y + d, 3, h, { inset: 0, screws: false, seam: 0.35, extra: panes("y", x + 8, x + w - 8, y + d, 7, h * 0.8, 6) + panes("x", y + d * 0.24, y + d * 0.76, x + w, 4, h * 0.74, 1, 1, "mid") });
  const F = FX(x - 2, h, y);
  const ribs = [];
  for (let n = 1; n < 10; n += 1) ribs.push([[x + (w * n) / 10, y + d + 2, h], [x + (w * n) / 10, y + d / 2, h + 17]]);
  wedge(F, [[-2, 0], [d + 2, 0], [d / 2, 17]], 0, w + 4, { tone: "mid", name: "gable", extra: lines(ribs, "faint") });
  for (let i = 0; i < vents; i += 1) {
    const vx = x + (w * (i + 0.5)) / vents;
    cyl(vx, y + d / 2, 3.4, h + 14, 9, { tone: "mid", name: "vent" });
    cyl(vx, y + d / 2, 5.4, h + 23, 2.6, { tone: "hi", name: "vent-cap" });
  }
};
/** Brick chimney with bands and a base. */
export const stack = (x, y, { h = 128, r = 7.5, lit = false } = {}) => (K) => {
  const { turned, FZ, block } = K;
  block(x - r * 1.9, y - r * 1.9, x + r * 1.9, y + r * 1.9, 0, 12, { inset: 2, screws: false, name: "plinth" });
  turned(FZ(x, y, 12), [[0, r * 1.25], [h * 0.9, r * 0.74], [h * 0.9, r * 0.95], [h * 0.94, r * 0.95], [h * 0.94, r * 0.7], [h, r * 0.7]], { tone: "hi", name: "stack" });
  for (const q of [0.3, 0.6]) turned(FZ(x, y, 12 + h * q), [[0, r * (1.32 - q * 0.52)], [2.4, r * (1.31 - q * 0.52)]], { tone: "lo", name: "band", lit: lit && q === 0.6 });
};
/** Storage tanks with a stair and a rail. */
export const tanks = (x, y, { n = 3, r = 18, h = 44 } = {}) => (K) => {
  const { turned, FZ, box, plan, tubeItems, lines, cyl } = K;
  box(plan(x - r - 7, y - r - 7, x + (n - 1) * (r * 2 + 8) + r + 7, y + r + 7, 2), 0, 3, { tone: "lo", name: "bund" });
  for (let i = 0; i < n; i += 1) {
    const cx = x + i * (r * 2 + 8);
    turned(FZ(cx, y, 3), [[0, r], [h * 0.33, r], [h * 0.33, r + 0.8], [h * 0.36, r + 0.8], [h * 0.36, r], [h * 0.7, r], [h * 0.7, r + 0.8], [h * 0.73, r + 0.8], [h * 0.73, r], [h, r], [h + 7, r * 0.12]], { tone: "mid", name: "tank" });
    cyl(cx, y, 2.2, h + 9, 5, { tone: "hi", name: "breather" });
  }
  tubeItems("header", [[x - r, y + r + 3, 8], [x + (n - 1) * (r * 2 + 8) + r, y + r + 3, 8]], 1.8, { tone: "mid" });
};
/** Conical silos on legs. */
export const silo = (x, y, { r = 17, h = 74 } = {}) => (K) => {
  const { turned, FZ, block, cyl } = K;
  block(x - r - 5, y - r - 5, x + r + 5, y + r + 5, 0, 4, { inset: 0, screws: false, tone: "lo" });
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(x + sx * r * 0.72, y + sy * r * 0.72, 1.7, 4, 26, { tone: "mid", name: "leg" });
  turned(FZ(x, y, 10), [[0, 4], [16, r], [24, r], [h * 0.6, r], [h * 0.6, r + 0.8], [h * 0.63, r + 0.8], [h * 0.63, r], [h, r], [h + 10, 4], [h + 13, 4]], { tone: "mid", name: "silo" });
};
/** Hyperbolic cooling tower on raking legs. */
export const tower = (x, y, { r = 33, h = 92 } = {}) => (K) => {
  const { turned, FZ, cyl } = K;
  cyl(x, y, r + 5, 0, 4, { tone: "lo", name: "basin", steps: 48 });
  const prof = [];
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    prof.push([t * h, r * (0.62 + 0.38 * Math.abs((t - 0.74) / 0.74) ** 1.8), 1]);
  }
  turned(FZ(x, y, 4), prof, { tone: "mid", name: "tower", smooth: true });
};
/** Covered conveyor climbing between two points along x. */
export const gallery = (x0, x1, y, z0, z1) => (K) => {
  const { wedge, FY, lines, block } = K;
  const F = FY(x0, y, 0);
  const L = x1 - x0;
  const at = (t) => z0 + (z1 - z0) * t;
  const ribs = [];
  for (let n = 1; n < 9; n += 1) ribs.push([[x0 + (L * n) / 9, y + 12, at(n / 9)], [x0 + (L * n) / 9, y + 12, at(n / 9) + 12]]);
  for (const t of [0.35, 0.72]) block(x0 + L * t - 2, y + 2, x0 + L * t + 2, y + 10, 0, at(t), { inset: 0, screws: false, name: "trestle", seam: false });
  wedge(F, [[0, z0], [L, z1], [L, z1 + 12], [0, z0 + 12]], 0, 12, { tone: "mid", name: "gallery", extra: lines(ribs, "lo") });
};
/** Office block with a flat roof. */
export const office = (x, y, { w = 46, d = 40, h = 46, lit = false } = {}) => (K) => {
  const { block, panes } = K;
  block(x, y, x + w, y + d, 0, h, { seam: false, screws: false, extra: panes("y", x + 4, x + w - 4, y + d, 8, h - 4, 4, 3) + panes("x", y + 4, y + d - 4, x + w, 8, h - 4, 3, 3) });
  block(x + 10, y + 8, x + 24, y + 22, h, h + 8, { inset: 0, screws: false, lit, name: "plant-room" });
};
/** Pipe rack running along x. */
export const rack = (x0, x1, y, { h = 26, bays = 5 } = {}) => (K) => {
  const { block, tubeItems } = K;
  for (let i = 0; i <= bays; i += 1) {
    const x = x0 + ((x1 - x0) * i) / bays;
    block(x - 1.5, y - 9, x + 1.5, y - 6, 0, h, { inset: 0, screws: false, seam: false, name: "post" });
    block(x - 1.5, y + 6, x + 1.5, y + 9, 0, h, { inset: 0, screws: false, seam: false, name: "post" });
    block(x - 1.5, y - 10, x + 1.5, y + 10, h, h + 3, { inset: 0, screws: false, seam: false, name: "beam" });
  }
  [-5.5, 0, 5.5].forEach((o, i) => tubeItems(`rack${i}`, [[x0 - 6, y + o, h + 5.2], [x1 + 6, y + o, h + 5.2]], 2, { tone: "mid", maxLength: 40 }));
};
