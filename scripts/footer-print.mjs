// Draws the footer plant: node scripts/footer-print.mjs
// The plant is a small model in metres, seen through one camera and lit from the right,
// so every edge is straight and every shadow falls the same way. Flat colours only:
// white, the footer's orange, two tints of it and one deeper shade.
import { writeFileSync } from "node:fs";

const W = 2880, HT = 1090, F = 2400, CX = 1440, HOR = 560, EYE = 40;
const ORANGE = "#f75440", MID = "#fa8e81", LIGHT = "#fcc4bc", WHITE = "#fff", SHADE = "#d9412d", HAZE = "#f86a58", HAZE2 = "#f97c6c";
const A = (38 * Math.PI) / 180;
const U = [Math.cos(A), Math.sin(A)], V = [-Math.sin(A), Math.cos(A)];
const SUN = [-0.95, -0.12]; // where a shadow falls, per metre of height

let out = [];
let edge = 3;
/** Turns a round shape to face the camera, wherever it stands. */
const face = (X, Y) => -Math.atan2(X, Y);
const r1 = (n) => Math.round(n * 10) / 10;
const P = ([x, y, z]) => [CX + (F * x) / y, HOR + (F * (EYE - z)) / y];
const scale = ([, y]) => F / y;
const pts = (a) => a.map((p) => P(p).map(r1).join(" ")).join("L");
const emit = (box, s) => out.push({ box, s });
const bounds = (a, pad = 0) => { const q = a.map(P); return [Math.min(...q.map((p) => p[0])) - pad, Math.max(...q.map((p) => p[0])) + pad]; };

const poly = (a, fill, stroke = ORANGE, sw = edge) =>
  emit(bounds(a), `<path d="M${pts(a)}Z" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${r1(sw)}"` : ""}/>`);
const line = (a, color, w, cap = "butt") =>
  emit(bounds(a, w), `<path d="M${pts(a)}" fill="none" stroke="${color}" stroke-width="${r1(w)}"${cap === "round" ? ' stroke-linecap="round"' : ""}/>`);
/** A member w metres thick, cut clear of whatever is behind it. */
const bar = (a, w, color = WHITE, cut = true) => {
  const px = Math.max(2.4, w * scale(a[0]));
  if (cut) line(a, ORANGE, px + edge * 1.6);
  line(a, color, px);
};
/** A round pipe: light body with a lit side. */
const pipe = (a, r) => {
  const px = Math.max(4, 2 * r * scale(a[0]));
  line(a, ORANGE, px + edge * 2, "round"); line(a, LIGHT, px, "round");
  const q = a.map(P).map(([x, y]) => [x + px * 0.14, y - px * 0.14]);
  emit(bounds(a, px), `<path d="M${q.map((p) => p.map(r1).join(" ")).join("L")}" fill="none" stroke="#fff" stroke-width="${r1(px * 0.6)}" stroke-linecap="round"/>`);
};

/** Local axes at a place on the ground: u runs right and away, v runs left and away. */
const at = (X, Y) => (u, v, z = 0) => [X + u * U[0] + v * V[0], Y + u * U[1] + v * V[1], z];
const hull = (a) => {
  const p = [...a].sort((m, n) => m[0] - n[0] || m[1] - n[1]);
  const c = (o, m, n) => (m[0] - o[0]) * (n[1] - o[1]) - (m[1] - o[1]) * (n[0] - o[0]);
  const half = (q) => { const h = []; for (const x of q) { while (h.length > 1 && c(h.at(-2), h.at(-1), x) <= 0) h.pop(); h.push(x); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
};
const cast = (foot, z0, z1) => {
  const f = foot.flatMap(([x, y]) => [[x + SUN[0] * z0, y + SUN[1] * z0], [x + SUN[0] * z1, y + SUN[1] * z1]]);
  poly(hull(f).map(([x, y]) => [x, y, 0]), SHADE, null);
};

const box = (g, u, v, w, d, h, z = 0, o = {}) => {
  const c = (a, b, t) => g(u + a * w, v + b * d, z + t * h);
  poly([c(0, 0, 0), c(0, 1, 0), c(0, 1, 1), c(0, 0, 1)], o.side ?? SHADE, o.sideLine ?? ORANGE);
  poly([c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1)], o.front ?? WHITE);
  if (z + h < EYE) poly([c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)], o.top ?? WHITE);
};
const boxShadow = (g, u, v, w, d, h, z = 0) => cast([g(u, v), g(u + w, v), g(u + w, v + d), g(u, v + d)], z, z + h);
const ring = (X, Y, r, z, a0, a1, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => { const t = face(X, Y) + a0 + ((a1 - a0) * i) / n; return [X + r * Math.sin(t), Y - r * Math.cos(t), z]; });
const rad = (d) => (d * Math.PI) / 180;
const roundShadow = (X, Y, r, z) => cast(ring(X, Y, r, 0, 0, 2 * Math.PI, 28), 0, z);

const TONES = [[-90, 90, WHITE], [-90, -22, LIGHT], [-90, -44, MID], [-90, -68, SHADE]];
/** Any turned shape: profile is [radius, height] from the bottom up. */
const turned = (X, Y, profile, { tones = TONES, rings = [], open = false, lid = WHITE } = {}) => {
  for (const [a0, a1, fill] of tones) {
    const left = profile.map(([r, z]) => ring(X, Y, r, z, rad(a0), rad(a0), 1)[0]);
    const right = profile.map(([r, z]) => ring(X, Y, r, z, rad(a1), rad(a1), 1)[0]);
    const [rb, zb] = profile[0], [rt, zt] = profile.at(-1);
    const shape = [...left, ...ring(X, Y, rt, zt, rad(a0), rad(a1)), ...right.reverse(), ...ring(X, Y, rb, zb, rad(a1), rad(a0))];
    poly(shape, fill, a1 === 90 ? ORANGE : null);
  }
  for (const z of rings) {
    const i = profile.findIndex(([, h], k) => k && h >= z), [r0, z0] = profile[i - 1], [r2, z2] = profile[i];
    line(ring(X, Y, r0 + ((r2 - r0) * (z - z0)) / (z2 - z0 || 1), z, rad(-90), rad(90)), ORANGE, edge * 0.7);
  }
  const [rt, zt] = profile.at(-1);
  if (rt > 0.4 && (open || zt < EYE)) poly(ring(X, Y, rt, zt, 0, 2 * Math.PI, 36), open ? SHADE : lid, ORANGE, edge * 0.8);
};
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const truss = (a, b, h, n, w = 0.45) => {
  const up = (p) => [p[0], p[1], p[2] + h];
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n);
    bar(i % 2 ? [up(p), q] : [p, up(q)], w * 0.6, WHITE, false);
    bar([p, up(p)], w * 0.6, WHITE, false);
  }
  bar([b, up(b)], w * 0.6, WHITE, false); bar([a, b], w, WHITE, false); bar([up(a), up(b)], w, WHITE, false);
};
const lattice = (g, u, v, s, z0, z1, n, w = 0.4) => {
  for (const [a, b] of [[[u, v + s], [u, v]], [[u, v], [u + s, v]]]) {
    for (let i = 0; i < n; i++) {
      const lo = z0 + ((z1 - z0) * i) / n, hi = z0 + ((z1 - z0) * (i + 1)) / n;
      bar([g(...a, lo), g(...b, hi)], w * 0.55, WHITE, false); bar([g(...b, lo), g(...a, hi)], w * 0.55, WHITE, false);
      bar([g(...a, hi), g(...b, hi)], w * 0.55, WHITE, false);
    }
  }
  for (const c of [[u, v + s], [u, v], [u + s, v]]) bar([g(...c, z0), g(...c, z1)], w, WHITE, false);
};
const chimney = (X, Y, r, h, bands = 0) => {
  const R = (z) => r * (1 - 0.42 * (z / h));
  turned(X, Y, [[r, 0], [R(h), h]], { lid: ORANGE });
  for (let i = 0; i < bands; i++) {
    const z1 = h - 3 - i * 11, z0 = z1 - 5.5;
    poly([...ring(X, Y, R(z1) + 0.05, z1, rad(-90), rad(90)), ...ring(X, Y, R(z0) + 0.05, z0, rad(90), rad(-90))], ORANGE, null);
    poly([...ring(X, Y, R(z1) + 0.05, z1, rad(-90), rad(-30)), ...ring(X, Y, R(z0) + 0.05, z0, rad(-30), rad(-90))], SHADE, null);
  }
  poly([...ring(X, Y, R(h) + 0.5, h, rad(-90), rad(90)), ...ring(X, Y, R(h) + 0.5, h - 1.6, rad(90), rad(-90))], WHITE);
};
const flat = (g, u0, v0, u1, v1, fill) => poly([g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)], fill, null);

function scene() {
  out = [];
  // ---- distance: two flat bands and a quiet skyline
  const far = (Y, fill, list) => list.forEach(([x, w, h]) => poly([[x, Y, 0], [x + w, Y, 0], [x + w, Y, h], [x, Y, h]], fill, null));
  const town = (Y, fill, seed, h0) => {
    let n = seed; const rnd = () => ((n = (n * 16807) % 2147483647) / 2147483647);
    for (let x = -0.66 * Y; x < 0.66 * Y; ) {
      const w = (0.018 + rnd() * 0.045) * Y, h = h0 * (0.45 + rnd() * 0.55), kind = rnd();
      if (kind < 0.16) far(Y, fill, [[x, w * 0.1, h * 2.3], [x + w * 0.22, w * 0.1, h * 1.8]]);
      else if (kind < 0.42) poly([[x, Y, 0], [x, Y, h * 0.8], [x + w / 2, Y, h * 1.1], [x + w, Y, h * 0.8], [x + w, Y, 0]], fill, null);
      else far(Y, fill, [[x, w, h]]);
      x += w * (0.9 + rnd() * 0.5);
    }
    poly([[-0.7 * Y, Y, h0 * 0.42], [0.7 * Y, Y, h0 * 0.42], [0.7 * Y, Y * 0.62, 0], [-0.7 * Y, Y * 0.62, 0]], fill, null);
  };
  town(2300, HAZE, 77, 74); town(1500, HAZE2, 4021, 40);
  poly([[-1100, 930, 0], [1100, 930, 0], [400, 160, 0], [-400, 160, 0]], ORANGE, null);

  // ---- places
  const shed = at(-46, 236), L = 112, B = 25, N = 4, EAVE = 17, RIDGE = 24;
  const plant = at(0, 430);

  // ---- ground: road and rails run with the shed
  const road = at(-30, 214);
  flat(road, -260, -10, 420, 1, HAZE2);
  for (let u = -60; u < 330; u += 14) flat(road, u, -4.5, u + 6, -3.5, WHITE);
  for (const v of [-34, -46]) {
    const t = at(-30, 214);
    for (let u = -30; u < 330; u += 2.6) flat(t, u, v - 0.6, u + 0.8, v + 3, HAZE2);
    for (const k of [0, 2.2]) line([t(-60, v + k), t(330, v + k)], WHITE, 3.4);
  }

  // ---- shadows first, so nothing near is cut by them
  cast([shed(0, 0), shed(L, 0), shed(L, B * N), shed(0, B * N)], 0, RIDGE - 2);
  const silos = [0, 1, 2, 3].map((i) => { const p = at(118, 330)(i * 17, 0); return [p[0], p[1]]; });
  silos.forEach(([x, y]) => roundShadow(x, y, 7.6, 42));
  const stoves = [0, 1, 2].map((i) => { const p = at(-118, 415)(i * 17, 0); return [p[0], p[1]]; });
  const towers = [[196, 560], [262, 540]];
  towers.forEach(([x, y]) => roundShadow(x, y, 24, 40));

  // ---- cooling towers
  for (const [x, y] of towers) {
    for (let i = -6; i <= 6; i++) { const a = rad(i * 14); bar([[x + 25 * Math.sin(a), y - 25 * Math.cos(a), 0], [x + 24 * Math.sin(a + 0.12), y - 24 * Math.cos(a + 0.12), 6]], 0.7, WHITE, false); }
    const prof = Array.from({ length: 15 }, (_, i) => { const z = 6 + (i / 14) * 72; return [14.6 * Math.sqrt(1 + ((z - 60) / 40) ** 2), z]; });
    turned(x, y, prof);
    for (const d of [-8, 10, 28, 46, 64]) line(prof.map(([r, z]) => ring(x, y, r, z, rad(d), rad(d), 1)[0]), LIGHT, 2.2);
    const [rt, zt] = prof.at(-1);
    line(ring(x, y, rt, zt - 1.6, rad(-90), rad(90)), ORANGE, edge);
  }
  // ---- back row on the left
  chimney(-212, 520, 4.4, 88); chimney(-92, 540, 4.4, 78);
  const mill = at(-250, 430); boxShadow(mill, 0, 0, 74, 34, 18); box(mill, 0, 0, 74, 34, 18);
  for (let u = 5; u < 70; u += 8) poly([mill(u, 0, 9), mill(u + 5, 0, 9), mill(u + 5, 0, 13), mill(u, 0, 13)], ORANGE, null);

  for (const [x, y] of [[-176, 356], [-147, 350]]) {
    roundShadow(x, y, 12, 15);
    turned(x, y, [[12, 0], [12, 14], [0.5, 17.5]], { rings: [4.7, 9.4, 14] });
  }

  // ---- hot stoves, tall chimney, blast furnace
  chimney(-62, 440, 5.6, 104, 4);
  stoves.reverse().forEach(([x, y]) => {
    const dome = [0, 0.2, 0.4, 0.6, 0.78, 0.9, 0.97, 1].map((t) => [7 * Math.sqrt(1 - t * t), 46 + 7 * t]);
    turned(x, y, [[7, 0], [7, 46], ...dome.slice(1)], { rings: [12, 24, 36, 46] });
  });
  const main = stoves.map(([x, y]) => [x + 5, y - 9, 27]); pipe([main[2], main[0], [-52, 404, 27], [-30, 412, 27]], 1.7);

  const fx = 2, fy = 425, fg = at(fx, fy);
  lattice(fg, -13, 13, 0.01, 0, 58, 1, 0.9);
  for (const [u, v] of [[-13, 13], [13, 13]]) bar([fg(u, v, 0), fg(u, v, 64)], 1.1);
  turned(fx, fy, [[9.5, 0], [9.5, 13], [11.5, 22], [11, 27], [6.6, 54], [6.6, 58]], { rings: [13, 22, 32, 40, 48] });
  for (const z of [22, 40, 58]) { // working platforms, with rails
    const c = [fg(-14, -14, z), fg(14, -14, z), fg(14, 14, z), fg(-14, 14, z)];
    bar([c[3], c[0], c[1]], 1.1);
    const top = c.map((p) => [p[0], p[1], p[2] + 3]); bar([top[3], top[0], top[1]], 0.35, WHITE, false);
    for (let i = 0; i <= 6; i++) for (const [a, b] of [[c[3], c[0]], [c[0], c[1]]]) { const p = lerp(a, b, i / 6); bar([p, [p[0], p[1], p[2] + 3]], 0.3, WHITE, false); }
  }
  for (const [u, v] of [[-13.5, -13.5], [13.5, -13.5]]) bar([fg(u, v, 0), fg(u, v, 66)], 1.3);
  const crown = [fx, fy - 4, 86];
  pipe([[fx - 5, fy - 4, 57], [fx - 9, fy - 4, 74], crown], 1.5); pipe([[fx + 5, fy - 4, 57], [fx + 9, fy - 4, 74], crown], 1.5);
  const top = at(fx - 1, fy - 10); box(top, -4, 0, 9, 6, 6, 85);
  for (const u of [-2.6, 0.4, 3.4]) bar([top(u, 1, 91), top(u, 1, 95)], 0.7);
  const dc = [-34, fy - 8];
  pipe([crown, [dc[0], dc[1], 47], [dc[0], dc[1], 38]], 2.3);
  turned(dc[0], dc[1], [[1.4, 8], [7, 17], [7, 31], [2.4, 40]], { rings: [17, 24, 31] });
  for (const s of [-6, 6]) bar([[dc[0] + s, dc[1] - 3, 0], [dc[0] + s, dc[1] - 3, 19]], 0.9);
  const s0 = [66, fy - 14, 4], s1 = [fx + 6, fy - 14, 74]; // skip bridge
  truss(s0, s1, 6.5, 13, 1); 
  chimney(104, 470, 4.6, 92, 4);

  // ---- silos with their elevator and top gallery
  silos.slice().reverse().forEach(([x, y]) => turned(x, y, [[7.8, 0], [7.8, 42], [1.4, 48]], { rings: [8.4, 16.8, 25.2, 33.6, 42] }));
  const sg = at(118, 330);
  for (let i = 0; i < 4; i++) bar([sg(i * 17, -2, 46), sg(i * 17, -2, 51)], 0.8);
  poly([sg(-14, -3, 51), sg(56, -3, 51), sg(56, -3, 56), sg(-14, -3, 56)], WHITE);
  for (let u = -10; u < 54; u += 5) poly([sg(u, -3, 52.6), sg(u + 2.6, -3, 52.6), sg(u + 2.6, -3, 54.6), sg(u, -3, 54.6)], ORANGE, null);
  const el = at(104, 316); lattice(el, 0, 0, 6.5, 0, 50, 8, 0.7); box(el, -1, -1, 9, 9, 10, 50);
  const ch = at(70, 384), c0 = ch(24, 6, 5), c1 = el(0, 0, 47);
  for (const t of [0.3, 0.62]) { const p = lerp(c0, c1, t); bar([[p[0] - 2, p[1], 0], p, [p[0] + 2, p[1], 0]], 0.7); }
  poly([c0, c1, [c1[0], c1[1], c1[2] + 5], [c0[0], c0[1], c0[2] + 5]], WHITE);
  line([lerp(c0, [c0[0], c0[1], c0[2] + 5], 0.5), lerp(c1, [c1[0], c1[1], c1[2] + 5], 0.5)], ORANGE, 2.4);

  // ---- charging house and its windows
  boxShadow(ch, 0, 0, 30, 20, 34); box(ch, 0, 0, 30, 20, 34);
  for (const z of [10, 19, 27]) for (const u of [5, 13, 21]) poly([ch(u, 0, z), ch(u + 4, 0, z), ch(u + 4, 0, z + 4), ch(u, 0, z + 4)], ORANGE, null);

  // ---- the big shed: four bays, far to near
  for (let k = N - 1; k >= 0; k--) {
    const v = k * B, m = v + B / 2;
    poly([shed(0, v), shed(0, v + B), shed(0, v + B, EAVE), shed(0, m, RIDGE), shed(0, v, EAVE)], SHADE, null);
    poly([shed(0, m, RIDGE), shed(L, m, RIDGE), shed(L, v + B, EAVE), shed(0, v + B, EAVE)], MID);
    poly([shed(-1.5, v - 1, EAVE - 0.5), shed(L + 1.5, v - 1, EAVE - 0.5), shed(L + 1.5, m, RIDGE), shed(-1.5, m, RIDGE)], WHITE);
    for (let u = 8; u < L; u += 8) line([shed(u, v, EAVE), shed(u, m, RIDGE)], LIGHT, 2);
    box(shed, 6, m - 2.6, L - 12, 5.2, 3.6, RIDGE - 0.9);
    for (let u = 8; u < L - 8; u += 2.6) line([shed(u, m - 2.6, RIDGE), shed(u, m - 2.6, RIDGE + 1.9)], ORANGE, 2);
    // the dark gable keeps its outline, a door and a row of lights
    line([shed(0, v + B, EAVE), shed(0, m, RIDGE), shed(0, v, EAVE)], WHITE, 5);
    for (let i = 0; i < 6; i++) poly([shed(0, v + 3 + i * 3.3, 11.5), shed(0, v + 5.2 + i * 3.3, 11.5), shed(0, v + 5.2 + i * 3.3, 14.5), shed(0, v + 3 + i * 3.3, 14.5)], MID, null);
    if (k) line([shed(0, v, 0), shed(0, v, EAVE)], MID, 2.4);
    poly([shed(0, m - 4, 0), shed(0, m + 4, 0), shed(0, m + 4, 8), shed(0, m - 4, 8)], SHADE, MID, 2.4);
  }
  poly([shed(0, 0), shed(L, 0), shed(L, 0, EAVE - 1), shed(0, 0, EAVE - 1)], WHITE);
  for (let u = 14; u < L; u += 14) line([shed(u, 0, 0), shed(u, 0, EAVE - 1)], LIGHT, 2.4);
  poly([shed(3, 0, 10.6), shed(L - 3, 0, 10.6), shed(L - 3, 0, 13.6), shed(3, 0, 13.6)], ORANGE, null);
  for (let u = 5.6; u < L - 4; u += 2.6) line([shed(u, 0, 10.6), shed(u, 0, 13.6)], LIGHT, 2);
  for (const u of [18, 32]) poly([shed(u, 0), shed(u + 8, 0), shed(u + 8, 0, 8), shed(u, 0, 8)], ORANGE, null);
  for (const z of [2, 4, 6]) line([shed(32, 0, z), shed(40, 0, z)], MID, 2);
  // loading canopy
  const cu0 = 54, cu1 = 104, cv = -13;
  flat(shed, cu0 - 7, cv, cu1, 0, SHADE);
  poly([shed(cu0, 0, 0), shed(cu1, 0, 0), shed(cu1, 0, 7), shed(cu0, 0, 7)], SHADE, null);
  for (let i = 0; i < 5; i++) box(shed, cu0 + 5 + i * 9.4, -5, 5.4, 4, i % 2 ? 2.4 : 4);
  for (let i = 0; i <= 4; i++) bar([shed(cu0 + 1 + i * 12, cv + 1, 0), shed(cu0 + 1 + i * 12, cv + 1, 7)], 0.55);
  poly([shed(cu0, cv, 7), shed(cu1, cv, 7), shed(cu1, 0, 9), shed(cu0, 0, 9)], WHITE);
  poly([shed(cu0, cv, 6.2), shed(cu1, cv, 6.2), shed(cu1, cv, 7), shed(cu0, cv, 7)], WHITE);

  // ---- pipe bridge into the shed, on the left
  const pb = at(-46, 236), bv = 42, z = 10;
  const from = pb(-150, bv), to = pb(-1, bv);
  for (const u of [-34, -68, -102]) { cast([pb(u, bv), pb(u + 3, bv), pb(u + 3, bv + 3), pb(u, bv + 3)], 0, z); lattice(pb, u, bv, 3, 0, z, 2, 0.55); }
  truss([...from.slice(0, 2), z], [...to.slice(0, 2), z], 4, 30, 0.7);
  pipe([[from[0], from[1], z + 5.6], [to[0], to[1], z + 5.6]], 1);

  // ---- lorries on the road
  const lorry = (u, v) => {
    boxShadow(road, u, v, 18, 3, 3.6);
    for (const k of [1.6, 4, 12.6, 15.8]) poly(Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * 2 * Math.PI; return road(u + k + 0.95 * Math.cos(t), v - 0.1, 0.95 + 0.95 * Math.sin(t)); }), SHADE, null);
    box(road, u, v, 13.4, 3, 3.6, 1.3); box(road, u + 14.2, v, 3.6, 3, 2.9, 1.1);
    poly([road(u + 15.4, v, 2.5), road(u + 17.2, v, 2.5), road(u + 17.2, v, 3.6), road(u + 15.4, v, 3.6)], SHADE, null);
  };
  lorry(96, -8.4); lorry(4, -8.4);

  // ---- yard: billets in tidy stacks
  const stack = (g, u, v, n, rows, len) => {
    boxShadow(g, u, v, len, n * 1.7, rows * 1.5);
    for (let r = 0; r < rows; r++) for (let i = n - 1; i >= 0; i--) box(g, u, v + i * 1.7, len, 1.55, 1.4, r * 1.5, { side: MID });
  };
  // ---- gantry crane over the rails and the yard
  const g = at(92, 214), H = 23, span = 46;
  const leg = (u, v) => { bar([g(u - 5, v, 0), g(u - 1.4, v, H)], 1.5); bar([g(u + 5, v, 0), g(u + 1.4, v, H)], 1.5); bar([g(u - 3.6, v, 8), g(u + 3.6, v, 8)], 0.8); bar([g(u - 6.5, v, 0.6), g(u + 6.5, v, 0.6)], 1.3); };
  cast([g(-6.5, 0), g(6.5, 0), g(6.5, 1), g(-6.5, 1)], 0, 2); cast([g(-6.5, span), g(6.5, span), g(6.5, span + 1), g(-6.5, span + 1)], 0, 2);
  leg(0, span);
  // coils on a rail wagon
  const wg = at(-30, 214);
  for (const u of [58, 80]) {
    boxShadow(wg, u, -46, 19, 3, 3.4); box(wg, u, -46.6, 19, 3.6, 1.1, 1.2);
    for (const k of [2.4, 7, 12, 16.6]) bar([wg(u + k, -46.6, 0.1), wg(u + k, -46.6, 1.1)], 1.1, SHADE, false);
    for (let i = 0; i < 4; i++) box(wg, u + 1.4 + i * 4.3, -46.2, 3.4, 2.8, 2.6, 2.3);
  }

  stack(road, 108, -66, 5, 3, 16); stack(road, 130, -66, 5, 2, 16);
  // girder runs across v, its lit face towards the right
  const beam = (u, z0, z1, a, b, fill) => poly([g(u, a, z0), g(u, b, z0), g(u, b, z1), g(u, a, z1)], fill);
  beam(-1.6, H, H + 4, -9, span + 9, WHITE);
  poly([g(-1.6, -9, H + 4), g(1.6, -9, H + 4), g(1.6, span + 9, H + 4), g(-1.6, span + 9, H + 4)], WHITE);
  poly([g(-1.6, -9, H), g(1.6, -9, H), g(1.6, -9, H + 4), g(-1.6, -9, H + 4)], WHITE);
  for (let v = -5; v < span + 8; v += 4) line([g(-1.6, v, H + 0.6), g(-1.6, v, H + 3.4)], MID, 2.4);
  box(g, -2.4, 17, 4.8, 6, 3, H + 4);
  for (const v of [16.5, 23.5]) bar([g(-1.8, v, H), g(-1.8, v, 10.4)], 0.3);
  poly([g(-1.8, 13.5, 8), g(-1.8, 26.5, 8), g(-1.8, 26.5, 10.4), g(-1.8, 13.5, 10.4)], WHITE);
  leg(0, 0);
}

function write(file, [x0, y0, w, h], stroke) {
  edge = stroke; scene();
  const body = out.filter(({ box }) => box[1] > x0 && box[0] < x0 + w).map(({ s }) => s).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${w} ${h}" width="${w}" height="${h}" stroke-linejoin="round">${body}</svg>\n`;
  writeFileSync(new URL(`../public/brand/v2/${file}`, import.meta.url), svg);
  console.log(file, `${Math.round(svg.length / 1024)} KB`);
}
write("footer-print.svg", [0, 26, W, 1064], 3);
write("footer-print-phone.svg", [660, 26, 1252, 1064], 4);
