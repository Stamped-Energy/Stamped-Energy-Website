// Layered website scenes built with the anatomy kit. A scene is a set of layers that share one camera and one
// origin, so the website can move each layer along a floor axis and it stays in perspective.
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import * as A from "../kit/audit.mjs";
import { makeKit } from "./parts.mjs";

export { k, G };
/** Screen pixels per floor unit along each axis is fixed by this camera. See lib/plant/solid.ts. */
export const CAM = { origin: [2600, 1800], scale: 1.6, azimuth: 45, elevation: 30 };

/** Draws one layer: `make(K)` adds solids, they are sorted by depth, and the SVG body comes back. */
export function layer(make) {
  const R = A.recorder(CAM);
  const K = kitFor(R);
  make(K);
  A.settle(R, CAM);
  return R.items.map((i) => `<g data-section="${i.section}">${i.svg}</g>`).join("");
}

function kitFor(R) {
  const K = makeKit(CAM, R);
  const { box, cyl, turned, wedge, Ln, Dots, at, FX, FY, FZ } = K;
  const P = CAM;
  const plan = (x0, y0, x1, y1, r = 1.5) => ({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r });

  /** Machined block with a seam, an inset line on top and screws at the corners. */
  function block(x0, y0, x1, y1, z0, z1, o = {}) {
    const p = plan(x0, y0, x1, y1, o.r ?? 1.5);
    const small = Math.min(p.w, p.d);
    const inset = o.inset ?? (small > 14 ? 3 : 0);
    const screws = o.screws ?? small > 26;
    box(p, z0, z1, {
      tone: o.tone ?? "mid",
      name: o.name ?? "block",
      lit: o.lit,
      bevel: o.bevel ?? 0.7,
      inner: (o.seam === false || z1 - z0 < 5 ? "" : Ln(k.sideSeam(p, z0 + (z1 - z0) * (o.seam ?? 0.5), P, 3), { tone: "faint" })) + (o.inner ?? ""),
      extra: (inset ? Ln(k.planOutline(k.insetPlan(p, inset), z1, P, 3), { tone: "faint" }) : "") + (screws ? Dots(k.corners(p, inset + 4).map(([x, y]) => at([x, y, z1])), { size: 0.75, tone: "hi" }) : "") + (o.extra ?? ""),
    });
    return p;
  }
  const line = (a, b, tone = "lo") => Ln(k.segment(a, b, P), { tone, free: true });
  const lines = (list, tone = "lo") => Ln(list.map(([a, b]) => k.segment(a, b, P)).join(""), { tone, free: true });
  /** A trace on a level sheet: `pts` are [x, y] on the floor. */
  const trace = (pts, z, tone = "hi") => Ln(k.pathOf(pts.map(([x, y]) => at([x, y, z]))), { tone, free: true });
  /** Foot, a levelling screw under a base. */
  const foot = (x, y, z0, z1, r = 7) => {
    turned(FZ(x, y, z0), [[0, r], [2, r], [3, r * 0.6], [z1 - z0, r * 0.6]], { tone: "mid", name: "foot" });
  };
  /** Ruler along x on the top of something. */
  const ruler = (x0, x1, y, z, stepBy = 10, every = 5) => {
    const out = [];
    for (let i = 0, x = x0; x <= x1 + 0.01; x += stepBy, i += 1) out.push([[x, y, z], [x, y - (i % every ? 4 : 8), z]]);
    return lines(out, "mid");
  };
  /** Window grid on the +y (left) or +x (right) face. */
  const panes = (face, a0, a1, fixed, z0, z1, n, rows = 1, tone = "lo") => {
    const out = [];
    const pt = (a, z) => (face === "y" ? [a, fixed, z] : [fixed, a, z]);
    const w = (a1 - a0) / n;
    const h = (z1 - z0) / rows;
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < rows; j += 1) {
        const [l, r, b, t] = [a0 + i * w + w * 0.16, a0 + (i + 1) * w - w * 0.16, z0 + j * h + h * 0.14, z0 + (j + 1) * h - h * 0.14];
        out.push([pt(l, b), pt(r, b)], [pt(r, b), pt(r, t)], [pt(r, t), pt(l, t)], [pt(l, t), pt(l, b)]);
      }
    return lines(out, tone);
  };
  /** Words engraved on a level face, reading along x. */
  const words = (text, x, y, z, size = 11, { tone = "hi", anchor = "start", along = "x" } = {}) => k.faceTextSvg(k.topMatrix([x, y], z, P, along), text, { size, tone, anchor });
  return { ...K, words, plan, block, line, lines, trace, foot, ruler, panes, P };
}
