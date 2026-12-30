// Builds kit/index.json: every part with id, file, category, kind, anchor, ports, footprint,
// allowed states and colour tokens. Machines come from the sprite manifest; parametric parts
// from tools/parts.generated.json (written by make-parts.mjs).
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { C30 } from '../composer/lib/iso.mjs';
const K = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const man = JSON.parse(fs.readFileSync(path.join(K, 'tools', 'machine-manifest.json'), 'utf8'));
const tpl = JSON.parse(fs.readFileSync(path.join(K, 'tools', 'parts.generated.json'), 'utf8'));
const U = man.unit; // pixels per grid unit in the sprite files
const iso = (x, y, z = 0) => [(x - y) * C30 * U, (x + y) * 0.5 * U - z * U];
const r2 = (n) => Math.round(n * 10) / 10;
const machines = {};
for (const c of man.components) {
  const v = c.variant;
  machines[v] ??= { id: `machines/${v}`, category: 'machines', kind: 'sprite', archetype: c.archetype, params: c.params ?? {}, footprint: c.footprint, height: c.height, size: c.size, anchor: c.anchor, states: {}, ports: null };
  machines[v].states[c.state] = `parts/machines/${path.basename(c.file)}`;
  if (!machines[v].ports) {
    const { w, d } = c.footprint; const a = c.anchor;
    const at = (x, y) => { const p = iso(x, y); return { grid: [r2(x), r2(y)], px: [r2(a.x + p[0]), r2(a.y + p[1])] }; };
    machines[v].ports = { in: at(0, d / 2), out: at(w, d / 2), back: at(w / 2, 0), front: at(w / 2, d) };
  }
}
const index = {
  name: 'Stamped plant twin SVG kit',
  version: 1,
  generated: 'tools/build-index.mjs',
  unit: U,
  projection: 'True isometric, 30 degrees. Screen x = (x - y) * cos30 * u, screen y = (x + y) * 0.5 * u - z * u. Grid x runs to the right and down, grid y to the left and down, z up.',
  anchorRule: 'Sprite anchor = the projected back corner (x = 0, y = 0, z = 0) of the footprint, in sprite pixels at unit 32. Place a sprite with its anchor on Pg(gx, gy, 0) and scale by u / 32.',
  portRule: 'Ports are footprint edge midpoints at floor level: in = west face (x = 0), out = east face (x = w), back (y = 0), front (y = d). grid = footprint-local grid units; px = sprite pixels.',
  states: { normal: 'Default clay grey', selected: 'Ink selection', bottleneck: 'Coral, the step that limits the answer', constraint: 'Amber, stale or constrained', dimmed: 'Context, out of focus' },
  tokens: 'tokens.json',
  schemas: { plant: 'schema/plant-layout.schema.json', company: 'schema/company-layout.schema.json', view: 'schema/view.schema.json' },
  composer: 'composer/compose.mjs',
  parts: [
    ...Object.values(machines).sort((a, b) => a.id.localeCompare(b.id)).map((m) => ({ ...m, files: m.states, states: Object.keys(m.states), colourTokens: Object.fromEntries(Object.keys(m.states).map((s) => [s, `palettes.${s}`])) })),
    ...tpl.map((t) => ({ id: t.id, category: t.category, kind: 'template', file: `parts/${t.id}.svg`, params: t.params, description: t.desc, ...(t.footprint ? { footprint: t.footprint } : {}), ...(t.states ? { states: t.states } : {}), anchor: 'Template geometry is absolute; the composer fills {{params}} with projected points.' })),
  ],
};
for (const p of index.parts) if (p.kind === 'sprite') delete p.files; // states listed; files resolved below
for (const p of index.parts) if (p.kind === 'sprite') p.files = machines[p.id.slice(9)].states;
fs.writeFileSync(path.join(K, 'index.json'), JSON.stringify(index, null, 1) + '\n');
console.log('index parts', index.parts.length, 'machines', Object.keys(machines).length);
