// Checks a layout before you draw it: ids, machine types, departments, bounds, overlaps.
//   node tools/validate.mjs layouts/plant-4.json
import fs from 'node:fs';
import { ARCHETYPES } from '../composer/lib/archetypes.mjs';
const file = process.argv[2];
const L = JSON.parse(fs.readFileSync(file, 'utf8'));
const errs = [], warns = [];
if (L.sites) {
  for (const s of L.sites) { const f = new URL(`../layouts/${s.layout ?? s.plant.replace(/^p/, 'plant-')}.json`, import.meta.url); if (!fs.existsSync(f)) errs.push(`site ${s.plant}: no layout file ${f.pathname}`); }
} else {
  const ids = new Set(), depts = new Set(L.depts.map((z) => z.id));
  const [bx, by] = [L.building.x, L.building.y];
  const inside = (x, y) => x >= bx[0] && x <= bx[1] && y >= by[0] && y <= by[1];
  for (const z of L.depts) { if (z.x[0] >= z.x[1] || z.y[0] >= z.y[1]) errs.push(`dept ${z.id}: range must run from low to high`); if (!inside(z.x[0], z.y[0]) || !inside(z.x[1], z.y[1])) errs.push(`dept ${z.id}: outside the building`); }
  const boxes = [];
  for (const m of L.machines) {
    if (ids.has(m.id)) errs.push(`machine ${m.id}: duplicate id`); ids.add(m.id);
    const A = ARCHETYPES[m.type];
    if (!A) { errs.push(`machine ${m.id}: unknown type "${m.type}". Types: ${Object.keys(ARCHETYPES).join(', ')}`); continue; }
    if (m.dept && !depts.has(m.dept)) errs.push(`machine ${m.id}: dept "${m.dept}" not defined`);
    const [w, d] = A.footprint(m.params ?? {});
    const b = { id: m.id, x0: m.at[0] - w / 2, x1: m.at[0] + w / 2, y0: m.at[1] - d / 2, y1: m.at[1] + d / 2 };
    if (!inside(b.x0, b.y0) || !inside(b.x1, b.y1)) errs.push(`machine ${m.id}: footprint ${w} x ${d} at ${m.at} runs outside the building`);
    const z = L.depts.find((q) => q.id === m.dept);
    if (z && (b.x0 < z.x[0] - 0.01 || b.x1 > z.x[1] + 0.01 || b.y0 < z.y[0] - 0.01 || b.y1 > z.y[1] + 0.01)) warns.push(`machine ${m.id}: footprint pokes out of dept ${z.id}`);
    for (const o of boxes) if (b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0) errs.push(`machine ${m.id}: overlaps ${o.id}`);
    boxes.push(b);
  }
  for (const k of Object.keys(L.coverage ?? {})) if (!ids.has(k)) errs.push(`coverage: no machine ${k}`);
  for (const k of L.assumed ?? []) if (!ids.has(k)) errs.push(`assumed: no machine ${k}`);
  const fids = new Set(); for (const f of L.flows ?? []) { if (fids.has(f.id)) errs.push(`flow ${f.id}: duplicate id`); fids.add(f.id); for (let i = 1; i < f.path.length; i++) { const [a, b] = [f.path[i - 1], f.path[i]]; if (a[0] !== b[0] && a[1] !== b[1]) warns.push(`flow ${f.id}: segment ${i} is diagonal; flows read best as straight runs`); } }
}
for (const w of warns) console.log('warn ', w);
for (const e of errs) console.log('error', e);
console.log(errs.length ? `${errs.length} error(s)` : 'ok', file);
process.exit(errs.length ? 1 : 0);
