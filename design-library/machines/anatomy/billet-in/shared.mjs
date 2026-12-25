// Shared helpers for the two goods-handling figures (billet-in and dispatch).
// makeKit(P, R) binds the helpers to one camera and one audit recorder. Every item is stamped with the
// current section (sec("name")) so the build can wrap it in <g data-section>.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/tube.mjs";
import * as A from "../../kit/audit.mjs";

export const DEG = Math.PI / 180;

export function makeKit(P, R) {
  const V = G.viewOf(P);
  const KS = G.scaleOf(P);
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const Ln = (d, style) => k.lineSvg(d, style);
  const Dots = (points, style) => k.dotsSvg(points, style);
  const rec = R.solid;
  let SEC = "base";
  const sec = (name) => {
    const old = SEC;
    SEC = name;
    return old;
  };
  const FX = (x, z, y = 0) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const FY = (x, y, z) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const FZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);

  function put(ref, svg, shapes = [], { bias = 0, name } = {}) {
    R.put({ at: ref, bias, svg, shapes, name: R.nameFor(name ?? "part"), section: SEC });
  }

  function box(plan, z0, z1, { tone = "mid", name = "box", owner, steps = 3, bevel = 0.5, extra = "", inner = "", bias = 0, lit = false, ground = false } = {}) {
    const id = R.nameFor(name);
    put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, inner, lit }) + extra, [rec(A.slab(plan, z0, z1 - z0, { name: id, owner, ...(ground ? { ground: true } : {}) }, steps))], { bias, name: id });
  }
  function cyl(cx, cy, r, z0, h, { tone = "mid", name = "cyl", owner, steps = 24, bevel = 0, extra = "", bias = 0 } = {}) {
    const id = R.nameFor(name);
    put([cx, cy, z0 + h / 2], S(k.cylinder(cx, cy, r, z0, h, P, steps, bevel), { tone }) + extra, [rec(A.cylinder(cx, cy, r, z0, h, { name: id, owner }))], { bias, name: id });
  }
  function turned(F, profile, { tone = "mid", name = "turned", owner, extra = "", inner = "", smooth, bias = 0, lit = false, steps } = {}) {
    const id = R.nameFor(name);
    const paths = G.solidOf(profile, F, P, { ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) });
    const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
    put(G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone, lit, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [rec(A.solid(F, profile, { name: id, owner }))], { bias, name: id });
  }
  function disc(F, s0, s1, r, { tone = "mid", name = "disc", owner, extra = "", bias = 0, lit = false } = {}) {
    const id = R.nameFor(name);
    put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.disc(s0, s1, r, F, P, {}), { tone, lit }) + extra, [rec(A.disc(F, s0, s1, r, { name: id, owner }))], { bias, name: id });
  }
  // a convex (y,z)/(x,z) polygon extruded along a frame axis: ramps, cheeks, gussets
  function wedge(F, polygon, s0, s1, { tone = "mid", name = "wedge", owner, extra = "", inner = "", bias = 0, lit = false } = {}) {
    const id = R.nameFor(name);
    const cx = polygon.reduce((a, p) => a + p[0], 0) / polygon.length;
    const cy = polygon.reduce((a, p) => a + p[1], 0) / polygon.length;
    const mid = G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.add3(G.mul3(F.u, cx), G.mul3(F.v, cy)));
    put(mid, S(G.prismOf(F, polygon, s0, s1, P), { tone, inner, lit }) + extra, [rec(A.prism(F, polygon, s0, s1, { name: id, owner }))], { bias, name: id });
  }
  function tubeItems(name, route, r, { tone = "mid", maxLength = 14, spacing, closed = false, gaps = [], owner, ends = [true, true], rims, limp = false, caps = true, bias = 0, touch } = {}) {
    R.route(name, route, r, { owner: owner ?? name, gaps, closed, ends, rims, limp, touch });
    tubePieces(route, r, P, { maxLength, ...(spacing ? { spacing } : {}), closed, gaps, caps }).forEach((part, index) => put(part.mid, tubeSvg(part, { tone }), [A.tube(part.points, part.radii)], { bias, name: `${name}:${index}` }));
  }

  // rule lines that stand for printed text or a barcode
  function rules(face, u0, u1, v0, v1, n, { tone = "lo", ragged = [1, 0.8, 0.9, 0.6, 0.95, 0.7] } = {}) {
    // face = { o:[x,y,z], u:[ux,uy,uz], v:[...] } ; lines from u0..u1*ragged at v steps
    const out = [];
    for (let i = 0; i < n; i++) {
      const v = v0 + ((v1 - v0) * (i + 0.5)) / n;
      const e = u0 + (u1 - u0) * ragged[i % ragged.length];
      const a = G.add3(G.add3(face.o, G.mul3(face.u, u0)), G.mul3(face.v, v));
      const b = G.add3(G.add3(face.o, G.mul3(face.u, e)), G.mul3(face.v, v));
      out.push(k.segment(a, b, P));
    }
    return Ln(out.join(""), { tone, free: true });
  }
  function barcode(face, u0, u1, v0, v1, seed = 1) {
    const out = [];
    let u = u0;
    let s = seed;
    while (u < u1) {
      s = (s * 9301 + 49297) % 233280;
      const step = 0.5 + (s / 233280) * 1.0;
      const a = G.add3(G.add3(face.o, G.mul3(face.u, u)), G.mul3(face.v, v0));
      const b = G.add3(G.add3(face.o, G.mul3(face.u, u)), G.mul3(face.v, v1));
      out.push(k.segment(a, b, P));
      u += step;
    }
    return Ln(out.join(""), { tone: "hi", free: true });
  }

  // closed rounded polygon (in 3D) for strapping loops
  function roundLoop(points, rad, per = 6) {
    const n = points.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const p0 = points[(i + n - 1) % n];
      const p1 = points[i];
      const p2 = points[(i + 1) % n];
      const a = G.sub3(p0, p1);
      const b = G.sub3(p2, p1);
      const la = G.len3(a);
      const lb = G.len3(b);
      const t = Math.min(rad, 0.45 * la, 0.45 * lb);
      const s = G.add3(p1, G.mul3(a, t / la));
      const e = G.add3(p1, G.mul3(b, t / lb));
      for (let j = 0; j <= per; j++) {
        const u = j / per;
        const w0 = (1 - u) * (1 - u);
        const w1 = 2 * u * (1 - u);
        const w2 = u * u;
        out.push([0, 1, 2].map((c) => w0 * s[c] + w1 * p1[c] + w2 * e[c]));
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------------------------
  // PALLET (steel stringer pallet: 3 runners along x, deck plate). returns the deck top z.
  // ---------------------------------------------------------------------------------------------
  function steelPallet({ cx, cy, z0, w = 128, d = 92, name = "pallet" }) {
    const x0 = cx - w / 2;
    const y0 = cy - d / 2;
    const ry = [-(d / 2 - 6), 0, d / 2 - 6];
    for (const o of ry) {
      const plan = { x: x0, y: cy + o - 6, w, d: 12, r: 1.5 };
      box(plan, z0, z0 + 10, {
        tone: "mid",
        name: `${name}.runner`,
        owner: name,
        steps: 3,
        bevel: 0.5,
        inner: Ln(k.sideSeam(plan, z0 + 5, P, 3), { tone: "faint" }),
        extra: Dots([at([x0 + w - 4, cy + o - 6, z0 + 5]), at([x0 + w - 4, cy + o + 6, z0 + 5]), at([x0 + w - 4, cy + o, z0 + 10])], { size: 0.4, tone: "hi" }),
      });
    }
    const deck = { x: x0, y: y0, w, d, r: 2 };
    const holes = [];
    for (let i = 0; i < 7; i++) for (const row of [-1, 1]) holes.push(at([x0 + 14 + i * ((w - 28) / 6), cy + row * (d / 2 - 9), z0 + 12.5]));
    box(deck, z0 + 10, z0 + 12.5, {
      tone: "mid",
      name: `${name}.deck`,
      owner: name,
      steps: 3,
      bevel: 0.7,
      inner: Ln(k.sideSeam(deck, z0 + 11.2, P, 3), { tone: "faint" }),
      extra: Ln(k.planOutline(k.insetPlan(deck, 3), z0 + 12.5, P, 3), { tone: "faint" }) + Dots(holes, { size: 0.55, tone: "lo" }) + Dots(k.corners(deck, 3.2).map(([x, y]) => at([x, y, z0 + 12.5])), { size: 0.5, tone: "hi" }),
    });
    return z0 + 12.5;
  }

  // ---------------------------------------------------------------------------------------------
  // FLOOR SCALE: frame, four shear-beam load cells, checker-plate pan, optional ramp.
  // lit: index of the cell drawn as the lit sensor ([sx, sy] signs), or null.
  // ---------------------------------------------------------------------------------------------
  function floorScale({ cx, cy, w = 214, d = 124, deckW = 128, deckD = 124, rampLen = 56, rampW = 84, name = "scale", litCell = null, litSection = "sensor", cellSection = "scale", light = false }) {
    const zf = 6;
    const zc = 18;
    const zd0 = 12;
    const zd = 29;
    const frame = { x: cx - w / 2, y: cy - d / 2, w, d, r: 2 };
    box(frame, 0, zf, {
      tone: "lo",
      name: `${name}.frame`,
      owner: name,
      steps: 3,
      bevel: 0.8,
      inner: Ln(k.sideSeam(frame, 3, P, 3), { tone: "faint" }),
      extra: Ln(k.planOutline(k.insetPlan(frame, 4), zf, P, 3), { tone: "faint" }) + Dots(k.corners(frame, 6).map(([x, y]) => at([x, y, zf])), { size: 0.7, tone: "hi" }),
    });
    const cellInfo = [];
    for (const sy of [-1, 1])
      for (const sx of [-1, 1]) {
        const lit = litCell && litCell[0] === sx && litCell[1] === sy;
        const len = 40;
        const wid = 20;
        const edge = cx + sx * (w / 2 - 1); // outer end of the cell
        const inner = cx + sx * (deckW / 2 + 2); // inner end, 2 clear of the pan
        const x0 = Math.min(edge, inner);
        const yc = cy + sy * (d / 2 - 14);
        const plan = { x: x0, y: yc - wid / 2, w: Math.abs(edge - inner), d: wid, r: 1.4 };
        const outerX = edge;
        const sectionSaved = sec(lit ? litSection : cellSection);
        const pre = lit ? "sensor" : `${name}.cell`;
        box(plan, zf, zc, {
          tone: "hi",
          lit,
          name: lit ? "sensor.loadcell" : `${name}.cell`,
          owner: name,
          steps: 3,
          bevel: 0.9,
          bias: lit ? 0.2 : 0,
          inner: Ln(k.sideSeam(plan, zf + 3, P, 3), { tone: "faint" }) + Ln(k.sideSeam(plan, zc - 3.5, P, 3), { tone: "faint" }),
          extra: Ln(k.planOutline(k.insetPlan(plan, 2.4), zc, P, 2), { tone: "faint" }),
        });
        // loading stud and the pan's corner tab sitting on it
        const sxi = cx + sx * (deckW / 2 + 10);
        cyl(sxi, yc, 4.6, zc, 4, { tone: "hi", name: `${pre}-stud`, owner: name, steps: 18, extra: Ln(k.sideArc(sxi, yc, 4.6, zc + 2, P, 12), { tone: "faint" }) });
        const tabX0 = sx > 0 ? cx + deckW / 2 : cx - deckW / 2 - 18;
        const tab = { x: tabX0, y: yc - 10, w: 18, d: 20, r: 1.2 };
        box(tab, zc + 4, zc + 7, { tone: "mid", name: `${name}.pan-tab`, owner: name, steps: 2, bevel: 0.4, extra: Dots([at([sxi, yc - 6.5, zc + 7]), at([sxi, yc + 6.5, zc + 7])], { size: 0.5, tone: "hi" }) });
        let gr = [3.6, 2.4, 3.0];
        if (lit) {
          // strain-gauge housing on top of the beam, beyond the pan
          const hx0 = sx > 0 ? outerX - 24 : outerX + 8;
          const hp = { x: hx0, y: yc - 6.5, w: 16, d: 13, r: 1.4 };
          box(hp, zc, zc + 7, {
            tone: "hi",
            name: "sensor.housing",
            owner: name,
            steps: 3,
            bevel: 0.7,
            bias: 0.2,
            inner: Ln(k.sideSeam(hp, zc + 4.5, P, 3), { tone: "faint" }),
            extra: Ln(k.planOutline(k.insetPlan(hp, 2), zc + 7, P, 3), { tone: "faint" }) + Dots(k.corners(hp, 2.3).map(([x, y]) => at([x, y, zc + 7])), { size: 0.55, tone: "mid" }),
          });
          gr = [4.6, 3.1, 3.8];
        } else if (!light) {
          const cover = { x: sx > 0 ? outerX - 24 : outerX + 11, y: yc - 6, w: 13, d: 12, r: 0.8 };
          box(cover, zc, zc + 1.2, { tone: "mid", name: `${pre}-cover`, owner: name, steps: 2, bevel: 0.2, extra: Dots(k.corners(cover, 1.4).map(([x, y]) => at([x, y, zc + 1.2])), { size: 0.4, tone: "hi" }) });
        }
        const boltX = outerX - sx * 4;
        for (const by of light && !lit ? [] : [yc - 7.2, yc + 7.2]) {
          cyl(boltX, by, 2.2, zc, 1.0, { tone: "lo", name: `${pre}-washer`, owner: name, steps: 14 });
          cyl(boltX, by, 1.5, zc + 1.0, 2.0, { tone: "hi", name: `${pre}-bolt`, owner: name, steps: 6, extra: Ln(k.ring(boltX, by, 0.65, zc + 3, P, 8), { tone: "lo" }) });
        }
        // cable gland on the outer end face
        const gz = (zf + zc) / 2;
        let glandEnd = outerX;
        if (sx > 0) {
          const Fg = G.frameAlong([outerX, yc, gz], [1, 0, 0]);
          disc(Fg, 0, 1.4, gr[0], { tone: "hi", name: `${pre}-gland-nut`, owner: name });
          disc(Fg, 1.4, 6, gr[1], { tone: "mid", name: `${pre}-gland`, owner: name });
          disc(Fg, 6, 8.4, gr[2], { tone: "hi", name: `${pre}-gland-cap`, owner: name, extra: Ln(G.circleOf(Fg, 8.4, gr[2] * 0.5, P, 14), { tone: "faint" }) });
          glandEnd = outerX + 8.4;
        }
        sec(sectionSaved);
        cellInfo.push({ sx, sy, lit, outerX, yc, z: gz, glandEnd, rim: gr[2] });
      }
    // pan with skirt
    const deck = { x: cx - deckW / 2, y: cy - deckD / 2, w: deckW, d: deckD, r: 2 };
    const ticks = [];
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 7; j++) {
        const x = deck.x + 9 + i * ((deckW - 18) / 11);
        const y = deck.y + 9 + j * ((deckD - 18) / 6);
        const a = (i + j) % 2 ? 1 : -1;
        ticks.push(k.segment([x - 2.2, y - 2.2 * a, zd], [x + 2.2, y + 2.2 * a, zd], P));
      }
    box(deck, zd0, zd, {
      tone: "mid",
      name: `${name}.pan`,
      owner: name,
      steps: 3,
      bevel: 1,
      inner: Ln(k.sideSeam(deck, zd0 + 3, P, 3), { tone: "faint" }),
      extra: Ln(k.planOutline(k.insetPlan(deck, 3.4), zd, P, 3), { tone: "faint" }) + Ln(ticks.join(""), { tone: "lo", free: true }) + Dots(k.corners(deck, 6).map(([x, y]) => at([x, y, zd])), { size: 0.7, tone: "hi" }),
    });
    // ramp on the +y side
    if (rampLen) {
      const F = G.frameOf([cx, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
      const y0 = cy + deckD / 2;
      const poly = [[y0, zd], [y0, 0], [y0 + rampLen, 0]];
      let rl = [];
      for (let i = 1; i < 7; i++) {
        const y = y0 + (i * rampLen) / 7;
        const z = zd * (1 - (y - y0) / rampLen);
        rl.push(k.segment([cx - rampW / 2, y, z], [cx + rampW / 2, y, z], P));
      }
      wedge(F, poly, -rampW / 2, rampW / 2, { tone: "mid", name: `${name}.ramp`, owner: name, extra: Ln(rl.join(""), { tone: "lo" }) });
    }
    return { deckTop: zd, frameTop: zf, cells: cellInfo, deck, frame };
  }

  // ---------------------------------------------------------------------------------------------
  // INDICATOR on a pillar stand. Display faces +x. Returns the column base on the -y side for cabling.
  // ---------------------------------------------------------------------------------------------
  function indicator({ x, y, h = 78, name = "indicator" }) {
    sec("controls");
    box({ x: x - 12, y: y - 12, w: 24, d: 24, r: 2 }, 0, 2.4, { tone: "mid", name: `${name}.base`, owner: name, steps: 3, bevel: 0.5, extra: Dots(k.corners({ x: x - 12, y: y - 12, w: 24, d: 24 }, 3).map(([px, py]) => at([px, py, 2.4])), { size: 0.55, tone: "hi" }) });
    cyl(x, y, 6.2, 2.4, 2.4, { tone: "mid", name: `${name}.flange`, owner: name, steps: 16 });
    box({ x: x - 3.8, y: y - 3.8, w: 7.6, d: 7.6, r: 1 }, 4.8, h, { tone: "mid", name: `${name}.column`, owner: name, steps: 2, bevel: 0.4, inner: Ln(k.sideSeam({ x: x - 3.8, y: y - 3.8, w: 7.6, d: 7.6, r: 1 }, 18, P, 2), { tone: "faint" }) });
    // head
    const head = { x: x - 7.5, y: y - 17, w: 15, d: 34, r: 1.6 };
    box(head, h, h + 34, { tone: "mid", name: `${name}.head`, owner: name, steps: 3, bevel: 0.8, inner: Ln(k.sideSeam(head, h + 17, P, 3), { tone: "faint" }) });
    const fx = x + 7.5;
    // display recess and keys on the +x face
    const recess = { x: fx, y: y - 13, w: 0.9, d: 26, r: 0.4 };
    const seg = [];
    for (let i = 0; i < 5; i++) {
      const u = 6 + i * 4.6;
      seg.push(k.segment([fx + 0.9, y - 17 + u, h + 21], [fx + 0.9, y - 17 + u + 2.6, h + 21], P));
      seg.push(k.segment([fx + 0.9, y - 17 + u, h + 21], [fx + 0.9, y - 17 + u, h + 26], P));
    }
    box(recess, h + 17, h + 30, { tone: "lo", name: `${name}.display`, owner: name, steps: 2, bevel: 0.2, extra: Ln(seg.join(""), { tone: "hi", free: true }) });
    for (let i = 0; i < 6; i++) {
      const u = 6 + i * 4.4;
      box({ x: fx, y: y - 17 + u - 1.5, w: 1.1, d: 3.4, r: 0.5 }, h + 6, h + 9.5, { tone: "hi", name: `${name}.key`, owner: name, steps: 2, bevel: 0.2 });
    }
    return { colBase: [x, y - 3.8, 6], headTop: h + 34 };
  }

  function junctionBox({ x, y, z0, w = 24, d = 18, h = 16, name = "jb" }) {
    const plan = { x: x - w / 2, y: y - d / 2, w, d, r: 1.6 };
    cyl(x, y, 4, 1.6, z0 - 1.6, { tone: "mid", name: `${name}.post`, owner: name, steps: 16, extra: Ln(k.sideArc(x, y, 4, 10, P, 12), { tone: "faint" }) });
    cyl(x, y, 8, 0, 1.6, { tone: "lo", name: `${name}.foot`, owner: name, steps: 18, extra: Dots([at([x + 6.4, y, 1.6]), at([x - 3.2, y + 5.5, 1.6])], { size: 0.45, tone: "hi" }) });
    box(plan, z0, z0 + h, {
      tone: "hi",
      name: `${name}.box`,
      owner: name,
      steps: 3,
      bevel: 0.7,
      inner: Ln(k.sideSeam(plan, z0 + h - 4, P, 3), { tone: "faint" }),
      extra: Ln(k.planOutline(k.insetPlan(plan, 2), z0 + h, P, 3), { tone: "faint" }) + Dots(k.corners(plan, 2.4).map(([px, py]) => at([px, py, z0 + h])), { size: 0.55, tone: "mid" }),
    });
    return { plan, top: z0 + h, zMid: z0 + h * 0.5 };
  }

  return { V, KS, at, S, Ln, Dots, rec, sec, FX, FY, FZ, put, box, cyl, turned, disc, wedge, tubeItems, rules, barcode, roundLoop, steelPallet, floorScale, indicator, junctionBox };
}

// Render the recorded items, each inside its section group.
export function renderBody(R, back = []) {
  return [...(back.length ? [`<g data-section="base">${back.join("")}</g>`] : []), ...R.items.map((item) => `<g class="it" data-section="${item.section}" data-name="${item.name}">${item.svg}</g>`)];
}
