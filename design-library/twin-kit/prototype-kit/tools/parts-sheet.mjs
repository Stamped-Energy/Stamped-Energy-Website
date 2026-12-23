// Writes index.html: every part in index.json, sprites drawn in all states, templates with their
// parameters, and the renders. Open it in a browser to pick parts.
//   node tools/parts-sheet.mjs
import fs from 'node:fs';
import path from 'node:path';
const K = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// --inline <out.html>: embed every sprite as a data URI, for publishing the sheet without parts/.
const inlineOut = process.argv.includes('--inline') ? process.argv[process.argv.indexOf('--inline') + 1] : null;
const src = (f) => (inlineOut ? `data:image/svg+xml;base64,${fs.readFileSync(path.join(K, f)).toString('base64')}` : f);
const idx = JSON.parse(fs.readFileSync(path.join(K, 'index.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sprites = idx.parts.filter((p) => p.kind === 'sprite');
const tpls = idx.parts.filter((p) => p.kind !== 'sprite');
const cats = [...new Set(tpls.map((p) => p.category))];
const renders = fs.readdirSync(path.join(K, 'renders')).filter((f) => f.endsWith('.png')).sort();
const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Stamped plant twin SVG kit</title>
<style>@font-face{font-family:'Space Grotesk';src:url('../fonts/SpaceGrotesk-VariableFont_wght.ttf')}@font-face{font-family:'Geist';src:url('../fonts/Geist-VariableFont_wght.ttf')}@font-face{font-family:'Geist Mono';src:url('../fonts/GeistMono-VariableFont_wght.ttf')}
body{margin:0;background:#FAFAF9;color:#202020;font:14px/22px Geist,sans-serif}main{max-width:1320px;margin:0 auto;padding:36px 32px 60px}
h1{font:600 30px/36px 'Space Grotesk';letter-spacing:-.02em;margin:0}h2{font:500 19px 'Space Grotesk';margin:36px 0 10px}p{color:#5F5F5C;max-width:820px}
code,.m{font-family:'Geist Mono',monospace;font-size:12px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.c{background:#fff;border:1px solid #E4E4E2;border-radius:8px;padding:10px 12px}.st{display:flex;gap:4px;align-items:flex-end;height:96px;overflow:hidden}.st img{max-height:92px;max-width:52px;min-width:0;flex:1 1 0;object-fit:contain;object-position:bottom}
.k{color:#8A8A86;font-size:12px}.r{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.r img{width:100%;border:1px solid #E4E4E2;border-radius:6px;background:#fff}a{color:#191C1A}</style></head><body><main>
<h1>Plant twin SVG kit</h1>
<p>Every element of the plant drawing as its own SVG, indexed in <code>index.json</code>. Agents compose a plant from a layout JSON with <code>composer/compose.mjs</code>; see <a href="AGENTS.md">AGENTS.md</a>. ${sprites.length} machine types in ${idx.states ? Object.keys(idx.states).length : 5} states, ${tpls.length} templates. Unit ${idx.unit} px per grid unit at sprite scale. Notional plants only.</p>
<h2>Renders from layout JSON</h2><div class="r">${renders.map((f) => `<figure style="margin:0"><img src="renders/${f}"><figcaption class="m">renders/${f} &#8592; ${f.startsWith('plant-4') ? 'examples/' : 'layouts/'}${f.replace('.png', '.json')}</figcaption></figure>`).join('')}</div>
<h2>Machines: sprites, ${Object.keys(idx.states).join(', ')}</h2><div class="grid">${sprites.map((p) => `<div class="c"><div class="st">${p.states.map((s) => `<img src="${src(p.files[s])}" title="${s}">`).join('')}</div><div class="m" style="margin-top:6px">${p.id}</div><div class="k">footprint ${p.footprint.w} x ${p.footprint.d}, height ${p.height}${Object.keys(p.params).length ? `, params ${esc(JSON.stringify(p.params))}` : ''}</div></div>`).join('')}</div>
${cats.map((c) => `<h2>${c}</h2><div class="grid">${tpls.filter((p) => p.category === c).map((p) => `<div class="c"><div class="m">${p.id}</div><div class="k">${esc(p.description ?? '')}</div><div class="k m" style="margin-top:4px">params: ${(p.params ?? []).join(', ')}</div><div class="k m">${p.file}</div></div>`).join('')}</div>`).join('')}
</main></body></html>`;
fs.writeFileSync(inlineOut ? path.resolve(inlineOut) : path.join(K, 'index.html'), html);
console.log('wrote index.html', sprites.length, 'sprites', tpls.length, 'templates', renders.length, 'renders');
