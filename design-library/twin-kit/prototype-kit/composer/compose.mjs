#!/usr/bin/env node
// Stamped plant twin composer. Builds a plant, company or line SVG from a layout JSON and the kit.
// Deterministic: the same layout, view and kit always give the same SVG.
//
//   node composer/compose.mjs layouts/plant-2.json --out renders/plant-2.svg
//   node composer/compose.mjs layouts/company.json --view examples/view-company.json --w 1600 --h 1000
//
// Parts come from index.json: machine sprites (one SVG per type and state) and parametric
// templates (floor, zones, coverage, building, flows, roads, vehicles, markers, labels).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARCHETYPES } from './lib/archetypes.mjs';
import { projector, C30, f } from './lib/iso.mjs';
import { T, mix, palette } from './lib/tokens.mjs';
import { paintOrder } from './lib/paint-order.mjs';

export const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INDEX = JSON.parse(fs.readFileSync(path.join(KIT, 'index.json'), 'utf8'));
const PART = Object.fromEntries(INDEX.parts.map((p) => [p.id, p]));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = { head: "'Space Grotesk', sans-serif", label: "'Geist', sans-serif", mono: "'Geist Mono', monospace" };
export const INK = (t) => mix(T.white, T.ink, t);
const RANK = { modelled: 0, stale: 1, history: 2, missing: 3 };

// Templates: the body of each part file, with {{param}} slots.
const TPL = {};
function tpl(id, vals) {
  if (!TPL[id]) {
    const src = fs.readFileSync(path.join(KIT, PART[id].file), 'utf8');
    TPL[id] = src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<!--[\s\S]*?-->/g, '').trim().replace(/\n/g, '');
  }
  return TPL[id].replace(/\{\{(\w+)\}\}/g, (_, k) => (vals[k] ?? ''));
}
const pts = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');
const ab = (a, b) => ({ a: `x1="${f(a[0])}" y1="${f(a[1])}"`, b: `x2="${f(b[0])}" y2="${f(b[1])}"` });
function boxPts(Pg, x, y, z, w, d, h) {
  const t = z + h;
  return {
    top: pts([Pg(x, y, t), Pg(x + w, y, t), Pg(x + w, y + d, t), Pg(x, y + d, t)]),
    right: pts([Pg(x + w, y, z), Pg(x + w, y + d, z), Pg(x + w, y + d, t), Pg(x + w, y, t)]),
    left: pts([Pg(x, y + d, z), Pg(x + w, y + d, z), Pg(x + w, y + d, t), Pg(x, y + d, t)]),
  };
}

// Machine sprites, embedded once per render as <image> defs.
const SPRITE = {};
function sprite(variant, state) {
  const key = `${variant}--${state}`;
  if (SPRITE[key]) return SPRITE[key];
  const p = PART[`machines/${variant}`];
  if (!p) throw new Error(`No machine part machines/${variant}. See index.json for the list.`);
  const file = p.files[state] ?? p.files.normal;
  SPRITE[key] = { size: p.size, anchor: p.anchor, uri: 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(KIT, file)).toString('base64') };
  return SPRITE[key];
}
const variantOf = (m) => (m.type === 'pallets' ? (m.params?.cargo === 'billets' ? 'pallets-billets' : m.params?.cargo === 'plates' ? 'pallets-plates' : 'pallets') : m.type);
let RENDERS = 0;

// Layout loading
export const loadLayout = (name) => JSON.parse(fs.readFileSync(name.endsWith('.json') ? path.resolve(name) : path.join(KIT, 'layouts', name + '.json'), 'utf8'));
export const loadSpec = loadLayout;

// A scene is plants placed on one floor plane, plus roads, transfers and trucks.
export function scene(plants, extra = {}) {
  const ps = plants.map(({ spec, at = [0, 0] }) => {
    const [dx, dy] = at;
    const sh = (p) => [p[0] + dx, p[1] + dy];
    const machines = spec.machines.map((m) => {
      const A = ARCHETYPES[m.type];
      if (!A) throw new Error(`Unknown machine type ${m.type} (${spec.id}.${m.id})`);
      const [w, d] = A.footprint(m.params ?? {});
      const h = A.height(m.params ?? {});
      const [cx, cy] = sh(m.at);
      return { ...m, gid: `${spec.id}.${m.id}`, plant: spec.id, w, d, h, cx, cy, gx: cx - w / 2, gy: cy - d / 2, cov: spec.coverage?.[m.id] ?? 'modelled', assumed: spec.assumed?.includes(m.id) };
    });
    return {
      ...spec, dx, dy, machines,
      bx: spec.building.x.map((v) => v + dx), by: spec.building.y.map((v) => v + dy),
      depts: spec.depts.map((z) => ({ ...z, gid: `${spec.id}.${z.id}`, x: z.x.map((v) => v + dx), y: z.y.map((v) => v + dy) })),
      aisles: (spec.aisles ?? []).map((a) => ({ x: a.x.map((v) => v + dx), y: a.y.map((v) => v + dy) })),
      flows: (spec.flows ?? []).map((fl) => ({ ...fl, gid: `${spec.id}.${fl.id}`, path: fl.path.map(sh) })),
      columns: spec.columns ? { x: spec.columns.x.map((v) => v + dx), y: spec.columns.y.map((v) => v + dy) } : null,
    };
  });
  return { plants: ps, roads: extra.roads ?? [], transfers: extra.transfers ?? [], trucks: extra.trucks ?? [] };
}
export function companyScene(name = 'company') {
  const c = loadLayout(name);
  const specs = Object.fromEntries(c.sites.map((s) => [s.plant, loadLayout(s.layout ?? s.plant.replace(/^p/, 'plant-'))]));
  return { ...scene(c.sites.map((s) => ({ spec: specs[s.plant], at: s.at })), c), company: c };
}
export const plantScene = (n) => scene([{ spec: loadLayout(typeof n === 'number' ? 'plant-' + n : n) }]);
export const layoutScene = (layout) => (layout.sites ? { ...scene(layout.sites.map((s) => ({ spec: loadLayout(s.layout ?? s.plant.replace(/^p/, 'plant-')), at: s.at })), layout), company: layout } : scene([{ spec: layout }]));

// Department coverage: process steps (not buffers or support) by coverage kind, plus the weakest.
export function deptCoverage(sc) {
  const out = {};
  for (const p of sc.plants) for (const z of p.depts) {
    const ms = z.kind === 'support' ? [] : p.machines.filter((m) => m.dept === z.id && !m.buffer && !m.support);
    const c = { modelled: 0, stale: 0, history: 0, missing: 0, total: ms.length };
    for (const m of ms) c[m.cov]++;
    c.worst = ms.reduce((w, m) => (RANK[m.cov] > RANK[w] ? m.cov : w), 'modelled');
    out[z.gid] = c;
  }
  return out;
}

// render(scene, view) -> { svg, W, H, u, Pg, anchors, cov }. View options: see schema/view.schema.json.
export function render(sc, o = {}) {
  const W = o.w ?? 1000, H = o.h ?? 760, pad = o.pad ?? 24, padT = o.padTop ?? pad;
  const P1 = projector(1, 0, 0);
  const ms = sc.plants.flatMap((p) => p.machines);
  const fit = o.fit ?? (() => { const xs = sc.plants.flatMap((p) => p.bx), ys = sc.plants.flatMap((p) => p.by); return { x: [Math.min(...xs) - (o.fitPad ?? 2), Math.max(...xs) + (o.fitPad ?? 2)], y: [Math.min(...ys) - (o.fitPad ?? 2), Math.max(...ys) + (o.fitPad ?? 2)] }; })();
  const cps = [P1(fit.x[0], fit.y[0], o.fitH ?? 5), P1(fit.x[1], fit.y[0], o.fitH ?? 5), P1(fit.x[1], fit.y[1]), P1(fit.x[0], fit.y[1]), P1(fit.x[1], fit.y[1], -1), P1(fit.x[0], fit.y[0], -1)];
  const minX = Math.min(...cps.map((p) => p[0])), maxX = Math.max(...cps.map((p) => p[0]));
  const minY = Math.min(...cps.map((p) => p[1])), maxY = Math.max(...cps.map((p) => p[1]));
  const u = Math.min((W - 2 * pad) / (maxX - minX), (H - pad - padT) / (maxY - minY)) * (o.zoom ?? 1);
  const ox = W / 2 - ((minX + maxX) / 2) * u + (o.shift?.[0] ?? 0);
  const oy = padT + (H - pad - padT) / 2 - ((minY + maxY) / 2) * u + (o.shift?.[1] ?? 0);
  const Pg = projector(u, ox, oy);
  const sw = u > 14 ? 1 : 0.8;
  const cov = deptCoverage(sc);
  const dimPlant = (id) => (o.dimPlants ?? []).includes(id);
  const dimDept = (gid) => (o.dimDepts ?? []).includes(gid);
  const stateOf = (m) => o.state?.[m.gid] ?? (dimPlant(m.plant) || dimDept(`${m.plant}.${m.dept}`) || (o.dimAllBut && !o.dimAllBut.includes(m.gid)) ? 'dimmed' : 'normal');
  const ring = (ax, ay, bx, by) => pts([Pg(ax, ay), Pg(bx, ay), Pg(bx, by), Pg(ax, by)]);
  const step = Math.max(0.3, 4.2 / u);
  const pattern = (k, ax, ay, bx, by, ink) => {
    let s = '';
    if (k === 'history' || k === 'missing') for (let t = ax + step; t < bx; t += step) s += tpl('coverage/hatch-line', { ...ab(Pg(t, ay), Pg(t, by)), stroke: ink });
    if (k === 'missing') for (let t = ay + step; t < by; t += step) s += tpl('coverage/hatch-line', { ...ab(Pg(ax, t), Pg(bx, t)), stroke: ink });
    if (k === 'stale') for (let a = ax + step * 0.8; a < bx; a += step * 1.05) for (let b = ay + step * 0.8; b < by; b += step * 1.05) { const q = Pg(a, b); s += tpl('coverage/stale-dot', { cx: f(q[0]), cy: f(q[1]), r: u > 14 ? 1.05 : 0.8, fill: ink }); }
    return s;
  };
  const boxT = (id, x, y, z, w, d, h, s = sw) => tpl(id, { ...boxPts(Pg, x, y, z, w, d, h), sw: s });
  let out = '';

  // Roads between sites.
  for (const r of sc.roads) for (let i = 0; i < r.path.length - 1; i++) {
    const [a, b] = [r.path[i], r.path[i + 1]], wd = 2.2;
    out += tpl('roads/surface', { ring: ring(Math.min(a[0], b[0]) - wd / 2, Math.min(a[1], b[1]) - wd / 2, Math.max(a[0], b[0]) + wd / 2, Math.max(a[1], b[1]) + wd / 2) });
  }
  for (const r of sc.roads) for (let i = 0; i < r.path.length - 1; i++) out += tpl('roads/centre-line', ab(Pg(...r.path[i]), Pg(...r.path[i + 1])));

  // Plants: slab, floor grid, aisles, departments, coverage, walls, docks.
  for (const p of sc.plants) {
    const [x0, x1] = p.bx, [y0, y1] = p.by, th = 0.4;
    out += `<g opacity="${dimPlant(p.id) ? 0.5 : 1}">`;
    out += tpl('floor/slab', { left: pts([Pg(x0, y1, 0), Pg(x1, y1, 0), Pg(x1, y1, -th), Pg(x0, y1, -th)]), right: pts([Pg(x1, y0, 0), Pg(x1, y1, 0), Pg(x1, y1, -th), Pg(x1, y0, -th)]), top: ring(x0, y0, x1, y1), sw });
    if (o.grid !== false && u > 9) {
      for (let x = Math.ceil(x0) + 1; x < x1; x++) out += tpl('floor/grid-line', ab(Pg(x, y0), Pg(x, y1)));
      for (let y = Math.ceil(y0) + 1; y < y1; y++) out += tpl('floor/grid-line', ab(Pg(x0, y), Pg(x1, y)));
    }
    for (const a of p.aisles) {
      out += tpl('floor/aisle-fill', { ring: ring(a.x[0], a.y[0], a.x[1], a.y[1]) });
      out += tpl('floor/aisle-edge', ab(Pg(a.x[0], a.y[0]), Pg(a.x[1], a.y[0]))) + tpl('floor/aisle-edge', ab(Pg(a.x[0], a.y[1]), Pg(a.x[1], a.y[1])));
      if (a.y[1] - a.y[0] > a.x[1] - a.x[0]) out += tpl('floor/aisle-edge', ab(Pg(a.x[0], a.y[0]), Pg(a.x[0], a.y[1]))) + tpl('floor/aisle-edge', ab(Pg(a.x[1], a.y[0]), Pg(a.x[1], a.y[1])));
    }
    for (const z of p.depts) {
      const hl = o.deptOutline?.[z.gid];
      out += `<g${o.tag ? ` class="z" data-dept="${p.id}/${z.id}"` : ''} opacity="${dimDept(z.gid) ? 0.4 : 1}">`;
      if (o.deptCoverage) { const c = cov[z.gid]; if (c && c.total && c.worst !== 'modelled') out += tpl(c.worst === 'missing' ? 'coverage/missing-fill' : 'coverage/history-fill', { ring: ring(z.x[0], z.y[0], z.x[1], z.y[1]) }) + pattern(c.worst, z.x[0], z.y[0], z.x[1], z.y[1], INK(c.worst === 'missing' ? 0.3 : 0.24)); }
      out += tpl(hl ? 'zones/highlight' : z.kind === 'support' ? 'zones/support' : z.kind === 'buffer' ? 'zones/buffer' : 'zones/department', { ring: ring(z.x[0], z.y[0], z.x[1], z.y[1]) });
      if (z.room) out += boxT('building/room-wall', z.x[0], z.y[0] - 0.12, 0, z.x[1] - z.x[0], 0.12, 0.6, 0.7) + boxT('building/room-wall', z.x[0] - 0.12, z.y[0], 0, 0.12, z.y[1] - z.y[0], 0.6, 0.7);
      out += `</g>`;
    }
    if (o.showCoverage !== false && !o.deptCoverage) for (const m of p.machines) {
      if (m.cov === 'modelled' || m.buffer) continue;
      if (o.tag) out += `<g class="z" data-dept="${p.id}/${m.dept}">`;
      const q = 0.35, ax = m.gx - q, bx = m.gx + m.w + q, ay = m.gy - q, by = m.gy + m.d + q;
      const ink = INK(m.cov === 'missing' ? 0.34 : 0.26);
      out += tpl('coverage/machine-outline', { ring: ring(ax, ay, bx, by), fill: m.cov === 'missing' ? INK(0.035) : T.white, stroke: ink, dash: m.cov === 'missing' ? '' : 'stroke-dasharray="2 2"' }) + pattern(m.cov, ax, ay, bx, by, ink);
      if (o.tag) out += `</g>`;
    }
    for (const m of p.machines) if (m.assumed && o.showCoverage !== false) { const q = 0.2; out += tpl('coverage/assumed-outline', { ring: ring(m.gx - q, m.gy - q, m.gx + m.w + q, m.gy + m.d + q) }); }
    if (o.walls !== false) { const wh = p.building.wallH ?? 0.9; out += boxT('building/wall', x0, y0 - 0.25, 0, x1 - x0, 0.25, wh) + boxT('building/wall', x0 - 0.25, y0 - 0.25, 0, 0.25, y1 - y0 + 0.25, wh); }
    for (const d of p.docks ?? []) {
      if (d.side === 'left') { for (let y = d.at[0] + p.dy; y < d.at[1] + p.dy - 0.5; y += 2.4) out += tpl('building/dock-in', { quad: pts([Pg(x0, y + 0.3, 0), Pg(x0, y + 2.1, 0), Pg(x0, y + 2.1, 0.75), Pg(x0, y + 0.3, 0.75)]) }); }
      else { for (let y = d.at[0] + p.dy; y < d.at[1] + p.dy - 0.5; y += 2.4) out += tpl('building/dock-out', { quad: pts([Pg(x1 - 0.05, y + 0.3, 0), Pg(x1 - 0.05, y + 2.1, 0), Pg(x1 + 0.9, y + 2.1, 0), Pg(x1 + 0.9, y + 0.3, 0)]) }); }
    }
    out += `</g>`;
  }

  // Floor markers around machines: question bottleneck, most often limiting, both, selection, constraint.
  for (const mk of o.markers ?? []) {
    const m = ms.find((x) => x.gid === mk.gid); if (!m) continue;
    const q = mk.pad ?? 0.55, q2 = q + (mk.gap ?? 0.75);
    out += tpl(`markers/${mk.kind}`, { ring: ring(m.gx - q, m.gy - q, m.gx + m.w + q, m.gy + m.d + q), outer: ring(m.gx - q2, m.gy - q2, m.gx + m.w + q2, m.gy + m.d + q2) });
  }

  // Flows inside plants and transfers between them.
  const flowCol = { bottleneck: T.coral, constraint: T.amber, route: T.ink, dim: INK(0.25), ghost: INK(0.4), normal: T.green };
  const drawFlow = (fl, base) => {
    const st = o.flowState?.[fl.gid ?? fl.id] ?? (fl.kind === 'sample' ? 'ghost' : (o.flowDefault ?? 'normal'));
    if (st === 'none') return '';
    const col = flowCol[st] ?? T.green;
    const wdt = (base ?? (fl.kind === 'transfer' ? 2 : fl.cell ? 1.1 : 1.5)) * (st === 'route' || st === 'bottleneck' ? 1.35 : 1) * (u < 7 ? 0.85 : 1);
    const sp = fl.path.map((q) => Pg(q[0], q[1]));
    const s = Math.max(2.4, Math.min(5, u * 0.22)) * (fl.kind === 'transfer' ? 1.2 : 1);
    const L = Math.hypot(sp.at(-1)[0] - sp.at(-2)[0], sp.at(-1)[1] - sp.at(-2)[1]); const k = Math.max(0, 1 - (s * 2.2) / L);
    const end = [sp.at(-2)[0] + (sp.at(-1)[0] - sp.at(-2)[0]) * k, sp.at(-2)[1] + (sp.at(-1)[1] - sp.at(-2)[1]) * k];
    const pa = sp.at(-2), pb = sp.at(-1), dx = pb[0] - pa[0], dy = pb[1] - pa[1], LL = Math.hypot(dx, dy) || 1, ux = dx / LL, uy = dy / LL, a1 = s * 2.6, b1 = s * 1.25;
    const arrow = pts([pb, [pb[0] - ux * a1 - uy * b1, pb[1] - uy * a1 + ux * b1], [pb[0] - ux * a1 + uy * b1, pb[1] - uy * a1 - ux * b1]]);
    return tpl('flows/flow', { points: pts([...sp.slice(0, -1), end]), color: col, width: f(wdt), dash: st === 'ghost' ? 'stroke-dasharray="4 3"' : '', sx: f(sp[0][0]), sy: f(sp[0][1]), r: f(wdt + 0.6), arrow });
  };
  for (const p of sc.plants) { out += `<g${o.tag ? ` class="fl" data-plant="${p.id}"` : ''} opacity="${dimPlant(p.id) ? 0.45 : 1}">`; for (const fl of p.flows) out += drawFlow(fl); out += `</g>`; }
  for (const t of sc.transfers) out += drawFlow({ ...t, kind: 'transfer' }, 2.4);

  // Columns, machines and trucks, painted back to front.
  const items = ms.map((m) => ({ ...m, kind: 'm' }));
  if (o.columns !== false && u > 6) for (const p of sc.plants) if (p.columns) for (const cx of p.columns.x) for (const cy of p.columns.y) {
    const c = 0.45; const it = { kind: 'c', gx: cx - c / 2, gy: cy - c / 2, w: c, d: c, cx, cy, plant: p.id };
    if (ms.some((m) => it.gx < m.gx + m.w && it.gx + c > m.gx && it.gy < m.gy + m.d && it.gy + c > m.gy)) continue;
    if (cx <= p.bx[0] || cy <= p.by[0]) continue;
    items.push(it);
  }
  for (const t of sc.trucks) { const [w, d] = t.dir === 'x' ? [6.8, 1.9] : [1.9, 6.8]; items.push({ kind: 't', dir: t.dir, gx: t.at[0] - w / 2, gy: t.at[1] - d / 2, w, d, cx: t.at[0], cy: t.at[1] }); }
  const k = u / INDEX.unit;
  const rid = 'r' + (++RENDERS); const defs = {};
  for (const it of paintOrder(items)) {
    if (it.kind === 'c') { out += `<g opacity="${dimPlant(it.plant) ? 0.4 : 1}">${boxT('building/column', it.gx, it.gy, 0, it.w, it.d, 0.9, 0.6)}</g>`; continue; }
    if (it.kind === 't') {
      if (it.dir === 'x') out += boxT('vehicles/truck-body', it.gx, it.gy, 0.15, 5.2, 1.9, 1.8, 0.7) + boxT('vehicles/truck-cab', it.gx + 5.4, it.gy + 0.1, 0.15, 1.4, 1.7, 1.45, 0.7);
      else out += boxT('vehicles/truck-body', it.gx, it.gy + 1.6, 0.15, 1.9, 5.2, 1.8, 0.7) + boxT('vehicles/truck-cab', it.gx + 0.1, it.gy, 0.15, 1.7, 1.4, 1.45, 0.7);
      continue;
    }
    let st = stateOf(it);
    if (o.selected === it.gid) st = 'selected';
    const c = sprite(variantOf(it), st);
    const [px, py] = Pg(it.gx, it.gy, 0);
    const did = `${rid}-${variantOf(it)}-${st}`;
    if (!defs[did]) defs[did] = `<image id="${did}" href="${c.uri}" width="${f(c.size.width * k)}" height="${f(c.size.height * k)}"/>`;
    const useEl = `<use href="#${did}" x="${f(px - c.anchor.x * k)}" y="${f(py - c.anchor.y * k)}"/>`;
    out += o.tag ? `<g class="m" data-gid="${it.gid}" data-dept="${it.plant}/${it.dept}"><g class="b">${useEl}</g></g>` : useEl;
  }

  // Department lettering on the floor. Fitted to the zone length; wraps to two lines rather than
  // running into the next zone. Each run's box is reserved so machine labels avoid it.
  const placed = [...(o.reserved ?? [])];
  if (o.deptLabels !== false) for (const p of sc.plants) {
    if (dimPlant(p.id) && o.hideDimLabels) continue;
    for (const z of p.depts) {
      if ((o.hideDeptLabels ?? []).includes(z.gid)) continue;
      const room = (z.x[1] - z.x[0] - 0.8) * u;
      let fs = Math.max(o.minDeptFont ?? 9, Math.min(o.maxDeptFont ?? 15, u * 0.62));
      let lines = [z.label];
      if (o.fitDeptLabels && z.label.length * fs * 0.56 > room) {
        const fitOne = room / (z.label.length * 0.56);
        if (fitOne >= (o.minFitFont ?? 10)) fs = fitOne;
        else { const ws = z.label.split(' '); let best = null; for (let i = 1; i < ws.length; i++) { const l = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')]; const m = Math.max(...l.map((t) => t.length)); if (!best || m < best.m) best = { l, m }; } if (best) { lines = best.l; fs = Math.max(o.minFitFont ?? 10, Math.min(fs, room / (best.m * 0.56))); } else fs = Math.max(8, fitOne); }
      }
      const dop = dimDept(z.gid) || dimPlant(p.id) ? 0.45 : 1;
      lines.forEach((t, i) => {
        const wy = z.y[1] - 0.45 + (o.letterOffset ?? 0) - (lines.length - 1 - i) * (fs * 1.15) / u;
        const [ex, ey] = Pg(z.x[0] + 0.35, wy);
        out += tpl('zones/lettering', { matrix: `${f(C30)},0.5,${f(-C30)},0.5,${f(ex)},${f(ey)}`, size: f(fs), fill: INK(z.kind ? 0.5 : 0.68), opacity: dop, text: esc(t) });
        if (o.reserveLettering !== false) {
          const len = t.length * fs * 0.56, e2 = [ex + C30 * len, ey + 0.5 * len], up = [C30 * fs * 0.8, -0.5 * fs * 0.8];
          const xs = [ex, e2[0], ex + up[0], e2[0] + up[0]], ys = [ey, e2[1], ey + up[1], e2[1] + up[1]];
          // A slanted run is long and thin; reserve it as a few small boxes along its length.
          const n = Math.max(1, Math.ceil(len / 40));
          for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n; const bx0 = ex + C30 * len * a, by0 = ey + 0.5 * len * a, bx1 = ex + C30 * len * b, by1 = ey + 0.5 * len * b; const qx = [bx0, bx1, bx0 + up[0], bx1 + up[0]], qy = [by0, by1, by0 + up[1], by1 + up[1]]; placed.push({ x: Math.min(...qx), y: Math.min(...qy), w: Math.max(...qx) - Math.min(...qx), h: Math.max(...qy) - Math.min(...qy), lettering: true }); }
          void xs; void ys;
        }
      });
      const c = cov[z.gid];
      if (o.deptCounts !== false && c?.total && !z.kind) {
        const n = c.total - c.missing - c.history;
        const [sx, sy] = Pg(z.x[0] + 0.35 + fs / u * 1.25, z.y[1] - 0.45);
        out += `<text opacity="${dop}" transform="matrix(${f(C30)},0.5,${f(-C30)},0.5,${f(sx)},${f(sy)})" font-family="${FONT.mono}" font-size="${f(fs * 0.66)}" fill="${INK(0.52)}">${n} of ${c.total} modelled${c.stale ? `, ${c.stale} stale` : ''}</text>`;
      }
    }
  }
  // Column grid references along the back walls.
  if (o.gridRefs && u > 9) for (const p of sc.plants) if (p.columns) {
    p.columns.x.forEach((x, i) => { const q = Pg(x, p.by[0] - 1.1, 1.2); out += tpl('floor/grid-ref', { x: f(q[0]), y: f(q[1]), text: i + 1 }); });
    p.columns.y.forEach((y, i) => { const q = Pg(p.bx[0] - 1.1, y, 1.2); out += tpl('floor/grid-ref', { x: f(q[0]), y: f(q[1]), text: String.fromCharCode(65 + i) }); });
  }

  // Machine labels: code (and name when asked), above the back-top corner, avoiding overlaps.
  const anchors = {};
  for (const m of ms) anchors[m.gid] = { top: Pg(m.cx, m.cy, m.h), backTop: Pg(m.gx, m.gy, m.h), front: Pg(m.gx + m.w, m.gy + m.d, 0), u };
  const labelIds = o.labels === 'all' ? ms.filter((m) => !m.buffer).map((m) => m.gid) : (o.labels ?? []);
  const ls = o.labelSize ?? 11;
  for (const gid of labelIds) {
    const m = ms.find((x) => x.gid === gid); if (!m) continue;
    const [tx, ty] = Pg(m.gx, m.gy, m.h);
    const name = o.labelNames ? m.name : '';
    const tag = o.labelTag?.[gid] ?? '';
    const w = m.code.length * ls * 0.62 + (name ? name.length * ls * 0.53 + 5 : 0) + (tag ? tag.length * ls * 0.55 + 8 : 0), h = ls + 2;
    const cands = [[tx - 2, ty - 6], [tx - w + 6, ty - 6], [tx - 2, ty - 20], [tx - w + 6, ty - 20], [tx + 8, ty + 6], [tx - 2, ty - 34], [tx - w + 6, ty - 34], [tx - 2, ty - 48]];
    const hit = (r) => placed.some((q) => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h + 2 && r.y + r.h + 2 > q.y) || r.x < 4 || r.x + r.w > W - 4 || r.y < 4;
    const pick = cands.find((c) => !hit({ x: c[0], y: c[1] - h, w, h }));
    if (!pick) continue;
    placed.push({ x: pick[0], y: pick[1] - h, w, h });
    const op = stateOf(m) === 'dimmed' ? 0.5 : 1;
    if (pick[1] < ty - 12) out += tpl('labels/leader', { ...ab([tx, ty - 2], [tx, pick[1] + 2]), opacity: op });
    const rest = (name ? `<tspan dx="4">${esc(name)}</tspan>` : '') + (tag ? `<tspan dx="6" font-family="${FONT.mono}" font-size="${f(ls * 0.85)}" fill="${INK(0.5)}">${esc(tag)}</tspan>` : '');
    out += tpl('labels/machine', { x: f(pick[0]), y: f(pick[1]), size: ls, opacity: op, code: esc(m.code), codeSize: f(ls * 0.92), rest });
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT.label}"><defs>${Object.values(defs).join('')}</defs>${out}</svg>`;
  return { svg, W, H, u, Pg, anchors, cov };
}

// CLI
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const a = process.argv.slice(2);
  if (!a.length || a.includes('--help')) { console.log('usage: compose.mjs <layout.json> [--view view.json] [--w 1400] [--h 900] [--out file.svg]'); process.exit(0); }
  const opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
  const layout = loadLayout(a[0]);
  const view = opt('--view') ? JSON.parse(fs.readFileSync(opt('--view'), 'utf8')) : (layout.view ?? {});
  const r = render(layoutScene(layout), { labels: 'all', gridRefs: true, ...view, w: +opt('--w', view.w ?? 1400), h: +opt('--h', view.h ?? 900) });
  const outF = opt('--out');
  if (outF) { fs.mkdirSync(path.dirname(path.resolve(outF)), { recursive: true }); fs.writeFileSync(outF, r.svg); console.error(`wrote ${outF} (${r.svg.length} bytes)`); } else process.stdout.write(r.svg);
}
