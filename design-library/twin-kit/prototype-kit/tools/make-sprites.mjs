// Draws every machine sprite in parts/machines from the archetypes in composer/lib, in all five
// states, and writes tools/machine-manifest.json. Run it after adding or changing an archetype,
// then run tools/build-index.mjs. Needs Playwright (Chromium measures each drawing's bounds).
//   node tools/make-sprites.mjs [variant ...]      (no names = all)
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { ARCHETYPES } from '../composer/lib/archetypes.mjs';
import { projector, local, poly, f, C30, S30 } from '../composer/lib/iso.mjs';
import { T, mix, palette } from '../composer/lib/tokens.mjs';
const K = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svgDir = path.join(K, 'parts', 'machines');
const only = process.argv.slice(2).length ? process.argv.slice(2) : null;
const UNIT = 32;        // px per grid unit in every component SVG
const STROKE = 1;       // edge width in px, same as the line view at unit ~30
const PAD = 2;          // px of padding around the measured bounds, so edges are not clipped
const STATES = ['normal', 'selected', 'bottleneck', 'constraint', 'dimmed'];
// One variant per archetype with default params, plus extra cargo/variant options.
const EXTRA = {
  pallets: [
    { id: 'pallets', params: { count: 1, cargo: 'boxes' } },
    { id: 'pallets-billets', params: { count: 1, cargo: 'billets' } },
    { id: 'pallets-plates', params: { count: 1, cargo: 'plates' } },
  ],
  conveyor: [{ id: 'conveyor', params: { length: 4 } }],
  'injection-moulder': [
    { id: 'injection-moulder', params: {} },
    { id: 'injection-moulder-diecast', params: { variant: 'diecast' } },
  ],
  'tank-line': [{ id: 'tank-line', params: { count: 4 } }],
  'melt-furnace': [{ id: 'melt-furnace', params: { count: 2 } }],
};
const VARIANTS = Object.keys(ARCHETYPES).flatMap((type) =>
  (EXTRA[type] ?? [{ id: type, params: {} }]).map((v) => ({ ...v, type })));

// Draws one machine with its footprint origin (grid 0,0,0) at screen (0,0).
function drawComponent(v, state) {
  const A = ARCHETYPES[v.type];
  const [w, d] = A.footprint(v.params);
  const h = A.height(v.params);
  const Pg = projector(UNIT, 0, 0);
  const pal = palette(state === 'selected' ? 'normal' : state);
  if (state === 'selected') pal.stroke = mix(T.white, T.ink, 0.85);
  let s = '';
  if (state === 'selected') {
    // Same selection treatment as the line view: a faint floor plate and ink corner brackets.
    const pad = 0.55, L = 0.9;
    const ax = -pad, bx = w + pad, ay = -pad, by = d + pad;
    s += poly([Pg(ax, ay), Pg(bx, ay), Pg(bx, by), Pg(ax, by)], mix(T.white, T.ink, 0.07), 'none', 0);
    const br = (x, y, sx, sy) => `<polyline points="${[Pg(x + sx * L, y), Pg(x, y), Pg(x, y + sy * L)].map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="none" stroke="${T.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += br(ax, ay, 1, 1) + br(bx, ay, -1, 1) + br(bx, by, -1, -1) + br(ax, by, 1, -1);
  }
  s += A.draw(local({ Pg, pal, u: UNIT, sw: STROKE }, 0, 0), v.params);
  return { s, w, d, h };
}

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage();
await page.setContent('<!doctype html><svg id="m" xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>');

const manifest = {
  version: 1,
  description: 'Stamped Living Digital Twin machine components. One SVG per archetype variant and state, transparent background, no text.',
  unit: UNIT,
  stroke: STROKE,
  projection: {
    type: 'isometric-30',
    note: 'Grid point (x, y, z) maps to screen (origin.x + (x - y) * cos30 * unit, origin.y + (x + y) * 0.5 * unit - z * unit). x runs along the line (down right), y across it (down left), z up.',
    cos30: Number(C30.toFixed(6)),
    sin30: S30,
  },
  placement: 'To place a component with its footprint origin at grid (gx, gy): compute the screen point P of (gx, gy, 0) with the same unit, then draw the SVG at (P.x - anchor.x, P.y - anchor.y). Scale unit and anchor together if you use another unit. Draw back to front by increasing gx + w/2 + gy + d/2.',
  states: STATES,
  components: [],
};

for (const v of VARIANTS) {
  for (const state of STATES) {
    const { s, w, d, h } = drawComponent(v, state);
    const bb = await page.evaluate((inner) => {
      const svg = document.getElementById('m');
      svg.innerHTML = `<g>${inner}</g>`;
      const b = svg.firstChild.getBBox();
      return { x: b.x, y: b.y, width: b.width, height: b.height };
    }, s);
    const x0 = Math.floor(bb.x - PAD), y0 = Math.floor(bb.y - PAD);
    const W = Math.ceil(bb.x + bb.width + PAD) - x0, H = Math.ceil(bb.y + bb.height + PAD) - y0;
    const file = `${v.id}--${state}.svg`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-component="${v.id}" data-state="${state}"><g transform="translate(${-x0},${-y0})">${s}</g></svg>\n`;
    if (!only || only.includes(v.id)) fs.writeFileSync(path.join(svgDir, file), svg);
    manifest.components.push({
      id: `${v.id}--${state}`,
      archetype: v.type,
      variant: v.id,
      params: v.params,
      state,
      file: `svg/${file}`,
      size: { width: W, height: H },
      anchor: { x: -x0, y: -y0 },
      footprint: { w, d },
      height: h,
    });
  }
}
await browser.close();
fs.writeFileSync(path.join(K, 'tools', 'machine-manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log(`${manifest.components.length} sprites measured${only ? `, written: ${only.join(', ')}` : ''}`);
