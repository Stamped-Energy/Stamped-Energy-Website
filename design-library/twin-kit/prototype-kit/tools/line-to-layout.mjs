// Converts a line spec (machines in order, zones in a row, automatic spacing) into a placed
// plant layout the composer can draw. Use it to start a new line, then hand-edit positions.
//   node tools/line-to-layout.mjs <line-spec.json> <out-layout.json> [--id line-a]
import fs from 'node:fs';
import { layout, resolveMachines } from '../composer/lib/line-layout.mjs';
const [src, dst] = process.argv.slice(2);
const id = process.argv.includes('--id') ? process.argv[process.argv.indexOf('--id') + 1] : 'line';
const raw = JSON.parse(fs.readFileSync(src, 'utf8'));
const spec = layout(JSON.parse(JSON.stringify(raw)));
const ms = resolveMachines(spec);
const r1 = (n) => Math.round(n * 100) / 100;
const lane = spec.flowLane?.y ?? 2.45;
const byId = Object.fromEntries(ms.map((m) => [m.id, m]));
const out = {
  $schema: '../schema/plant-layout.schema.json',
  id, name: spec.line?.name ?? id, role: `Line view: ${spec.line?.product ?? ''}`.trim(),
  building: { x: spec.floor.x.map(r1), y: spec.floor.y.map(r1), wallH: spec.floor.walls?.height ?? 0.9 },
  depts: spec.zones.map((z) => ({ id: z.id, label: z.label, x: z.x.map(r1), y: z.y.map(r1) })),
  aisles: [],
  machines: ms.map((m) => ({ id: m.id, code: m.code, name: m.name, type: m.type, dept: m.zone, at: [r1(m.gx + m.w / 2), r1(m.gy + m.d / 2)], params: m.params ?? {}, ...(m.type === 'pallets' ? { buffer: true } : {}) })),
  flows: (spec.connections ?? []).map((c, i) => { const a = byId[c.from], b = byId[c.to]; return { id: `f${i + 1}`, path: [[r1(a.gx + a.w * 0.75), r1(a.gy + a.d + 0.15)], [r1(a.gx + a.w * 0.75), lane], [r1(b.gx + b.w * 0.25), lane], [r1(b.gx + b.w * 0.25), r1(b.gy + b.d + 0.15)]] }; }),
  coverage: {}, assumed: [],
};
fs.writeFileSync(dst, JSON.stringify(out, null, 1) + '\n');
console.log('wrote', dst, out.machines.length, 'machines');
