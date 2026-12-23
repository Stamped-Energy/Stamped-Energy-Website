// Exports every machine archetype in every state as a standalone, tightly cropped SVG with a
// transparent background, plus components/manifest.json and a contact sheet PNG.
// Usage: node export-components.mjs
// SVGs contain no text, so they do not depend on fonts.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { ARCHETYPES } from './src/archetypes.js';
import { projector, local, poly, f, C30, S30 } from './src/iso.js';
import { T, mix, palette } from './src/tokens.js';

const root = path.dirname(new URL(import.meta.url).pathname);
const outDir = path.join(root, 'components');
const svgDir = path.join(outDir, 'svg');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(svgDir, { recursive: true });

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

const exe = process.env.CHROME ?? `${process.env.HOME}/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome`;
const browser = await chromium.launch({ executablePath: exe });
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
    fs.writeFileSync(path.join(svgDir, file), svg);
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
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

// Contact sheet: rows are variants, columns are states, each cell bottom-aligned on its anchor.
const cellW = 300, cellH = 300, labelW = 210, headH = 120;
const GROUPS = 2, perGroup = Math.ceil(VARIANTS.length / GROUPS), groupW = labelW + STATES.length * cellW + 40;
const fontsUrl = (n) => 'file://' + path.join(root, 'fonts', n);
let cells = '';
VARIANTS.forEach((v, idx) => {
  const A = ARCHETYPES[v.type];
  const g = Math.floor(idx / perGroup), r = idx % perGroup, gx = g * groupW;
  cells += `<div class="rowlabel" style="left:${40 + gx}px;top:${headH + r * cellH}px"><b>${v.id}</b><span>${A.label}${v.params.cargo && v.params.cargo !== 'boxes' ? ', ' + v.params.cargo : ''}${v.params.variant ? ', ' + v.params.variant : ''}</span></div>`;
  STATES.forEach((st, c) => {
    const m = manifest.components.find((x) => x.variant === v.id && x.state === st);
    const svg = fs.readFileSync(path.join(outDir, m.file), 'utf8');
    const left = gx + labelW + c * cellW + (cellW - m.size.width) / 2;
    const top = headH + r * cellH + (cellH - m.size.height) / 2;
    cells += `<div class="cell" style="left:${left}px;top:${top}px;width:${m.size.width}px;height:${m.size.height}px">${svg}</div>`;
  });
});
const sheetW = GROUPS * groupW, sheetH = headH + perGroup * cellH + 40;
const heads = Array.from({ length: GROUPS }, (_, g) => STATES.map((st, c) => `<div class="colhead" style="left:${g * groupW + labelW + c * cellW}px">${st}</div>`).join('')).join('');
const grid = Array.from({ length: perGroup }, (_, r) => `<div class="rule" style="top:${headH + r * cellH}px"></div>`).join('');
const html = `<!doctype html><html><head><style>
@font-face{font-family:'Space Grotesk';src:url('${fontsUrl('SpaceGrotesk-VariableFont_wght.ttf')}');font-weight:300 700}
@font-face{font-family:'Geist';src:url('${fontsUrl('Geist-VariableFont_wght.ttf')}');font-weight:100 900}
@font-face{font-family:'Geist Mono';src:url('${fontsUrl('GeistMono-VariableFont_wght.ttf')}');font-weight:100 900}
body{margin:0;background:${T.paper};width:${sheetW}px;height:${sheetH}px;position:relative;font-family:'Geist';color:${T.ink}}
h1{position:absolute;left:40px;top:28px;margin:0;font:600 28px 'Space Grotesk'}
.sub{position:absolute;left:40px;top:66px;font-size:14px;color:${mix(T.white, T.ink, 0.6)}}
.colhead{position:absolute;top:92px;width:${cellW}px;text-align:center;font:500 13px 'Geist Mono';color:${mix(T.white, T.ink, 0.6)}}
.rowlabel{position:absolute;width:${labelW - 50}px;height:${cellH}px;display:flex;flex-direction:column;justify-content:center;gap:4px}
.rowlabel b{font:500 13px 'Geist Mono'}.rowlabel span{font-size:13px;color:${mix(T.white, T.ink, 0.65)}}
.rule{position:absolute;left:40px;right:40px;height:1px;background:${mix(T.white, T.ink, 0.08)}}
.cell{position:absolute}.cell svg{display:block}
</style></head><body><h1>Living Digital Twin, machine components</h1><div class="sub">${manifest.components.length} SVGs, ${VARIANTS.length} variants of ${Object.keys(ARCHETYPES).length} archetypes by ${STATES.length} states. Unit ${UNIT} px per grid square. Transparent background, no text.</div>${heads}${grid}${cells}</body></html>`;
const sheetHtml = path.join(outDir, 'contact-sheet.html');
fs.writeFileSync(sheetHtml, html);
const sp = await browser.newPage({ viewport: { width: sheetW, height: sheetH }, deviceScaleFactor: 1 });
await sp.goto('file://' + sheetHtml);
await sp.evaluate(() => document.fonts.ready);
await sp.screenshot({ path: path.join(outDir, 'contact-sheet.png') });
fs.rmSync(sheetHtml);
await browser.close();
console.log(`${manifest.components.length} components written to ${outDir}`);
