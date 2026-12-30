// Writes the parametric SVG parts (floors, zones, coverage, building, flows, roads, vehicles,
// markers, labels) and tokens.json. Each part is a small SVG whose {{placeholders}} the composer
// fills with projected geometry. Edit a part file to restyle every plant that uses it.
// Re-running this script overwrites the parametric parts; machines are separate sprites.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { T, mix, palette } from '../composer/lib/tokens.mjs';
const K = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INK = (t) => mix(T.white, T.ink, t);
const N = palette('normal'), DIM = palette('dimmed');

const tokens = {
  note: 'Stamped twin colour tokens. Colour carries state only: green flow, coral bottleneck or decide, amber stale or constraint, ink selection. Clay greys are white mixed toward ink.',
  base: { paper: T.paper, white: T.white, ink: T.ink, coral: T.coral, green: T.green, amber: T.amber },
  ink: Object.fromEntries([0.03, 0.035, 0.04, 0.045, 0.14, 0.2, 0.24, 0.25, 0.26, 0.3, 0.32, 0.34, 0.35, 0.4, 0.42, 0.45, 0.5, 0.52, 0.55, 0.62, 0.68, 0.8].map((t) => [`ink-${Math.round(t * 1000)}`, INK(t)])),
  palettes: Object.fromEntries(['normal', 'selected', 'bottleneck', 'constraint', 'dimmed'].map((s) => [s, palette(s === 'selected' ? 'normal' : s)])),
  flow: { normal: T.green, bottleneck: T.coral, constraint: T.amber, route: T.ink, dim: INK(0.25), ghost: INK(0.4) },
  fonts: { head: "'Space Grotesk', sans-serif", label: "'Geist', sans-serif", mono: "'Geist Mono', monospace" },
};
fs.writeFileSync(path.join(K, 'tokens.json'), JSON.stringify(tokens, null, 1) + '\n');

const P = [];
const part = (id, category, params, body, meta = {}) => P.push({ id, category, params, body, ...meta });
const poly = (pts, fill, stroke, sw, extra = '') => `<polygon points="{{${pts}}}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`;
const boxBody = (pal, sw = '{{sw}}') => poly('left', pal.left, pal.stroke, sw) + '\n' + poly('right', pal.right, pal.stroke, sw) + '\n' + poly('top', pal.top, pal.stroke, sw);

// Floor and bays
part('floor/slab', 'floor', ['top', 'left', 'right', 'sw'], poly('left', N.left, N.stroke, '{{sw}}') + '\n' + poly('right', N.right, N.stroke, '{{sw}}') + '\n' + poly('top', T.white, N.stroke, '{{sw}}'), { desc: 'Building floor slab: top face and the two visible edges. Geometry from building.x and building.y.' });
part('floor/grid-line', 'floor', ['a', 'b'], `<line {{a}} {{b}} stroke="${INK(0.04)}" stroke-width="0.5" stroke-linecap="round"/>`, { desc: 'One metre grid line on the floor (drawn when the scale allows).' });
part('floor/aisle-fill', 'floor', ['ring'], poly('ring', INK(0.03), 'none', 0), { desc: 'Aisle surface.' });
part('floor/aisle-edge', 'floor', ['a', 'b'], `<line {{a}} {{b}} stroke="${INK(0.2)}" stroke-width="0.7" stroke-linecap="round" stroke-dasharray="6 4"/>`, { desc: 'Painted aisle edge line.' });
part('floor/grid-ref', 'labels', ['x', 'y', 'text'], `<text x="{{x}}" y="{{y}}" text-anchor="middle" font-family="${tokens.fonts.mono}" font-size="10" fill="${INK(0.45)}">{{text}}</text>`, { desc: 'Column grid reference (1, 2, 3 along x; A, B, C along y).' });

// Building
part('building/wall', 'building', ['top', 'left', 'right', 'sw'], boxBody(N), { desc: 'Low back wall segment (box). Two per building: along the back x edge and the back y edge.' });
part('building/column', 'building', ['top', 'left', 'right', 'sw'], boxBody(DIM), { desc: 'Structural column on the bay grid. Skipped where a machine stands.' });
part('building/room-wall', 'building', ['top', 'left', 'right', 'sw'], boxBody(DIM), { desc: 'Partition wall for an enclosed room (zone with room: true).' });
part('building/dock-in', 'building', ['quad'], poly('quad', INK(0.42), INK(0.5), 0.6), { desc: 'Dock door on the left (receiving) wall, one per 2.4 grid units.' });
part('building/dock-out', 'building', ['quad'], poly('quad', INK(0.14), INK(0.45), 0.6), { desc: 'Dock leveller on the right (dispatch) side, one per 2.4 grid units.' });

// Zones and departments
part('zones/department', 'zones', ['ring'], poly('ring', 'none', INK(0.45), 1, 'stroke-dasharray="6 4"'), { desc: 'Process department outline.' });
part('zones/buffer', 'zones', ['ring'], poly('ring', 'none', INK(0.32), 1, 'stroke-dasharray="3 3"'), { desc: 'Buffer or store zone outline (WIP, raw stores, dispatch lanes).' });
part('zones/support', 'zones', ['ring'], poly('ring', 'none', INK(0.32), 1, 'stroke-dasharray="1.5 3"'), { desc: 'Support zone outline (maintenance, tool room, utilities). Not on any route.' });
part('zones/highlight', 'zones', ['ring'], poly('ring', 'rgba(25,28,26,0.03)', T.ink, 1.5, 'stroke-dasharray="7 4"'), { desc: 'Selected department (ink).' });
part('zones/lettering', 'labels', ['matrix', 'size', 'fill', 'opacity', 'text'], `<text opacity="{{opacity}}" transform="matrix({{matrix}})" font-family="${tokens.fonts.head}" font-weight="500" font-size="{{size}}" fill="{{fill}}">{{text}}</text>`, { desc: 'Department name painted on the floor along the near edge. Fill is ink-680 for process zones, ink-500 for buffers and support.' });

// Coverage (drawn on the floor under machines or across a department)
part('coverage/history-fill', 'coverage', ['ring'], poly('ring', T.white, 'none', 0), { desc: 'Backing for a recorded-history-only area.' });
part('coverage/missing-fill', 'coverage', ['ring'], poly('ring', INK(0.04), 'none', 0), { desc: 'Backing for a not-modelled area.' });
part('coverage/hatch-line', 'coverage', ['a', 'b', 'stroke'], `<line {{a}} {{b}} stroke="{{stroke}}" stroke-width="0.7" stroke-linecap="round" />`, { desc: 'Hatch stroke. One direction = recorded history only; both directions = not modelled.' });
part('coverage/stale-dot', 'coverage', ['cx', 'cy', 'r', 'fill'], `<circle cx="{{cx}}" cy="{{cy}}" r="{{r}}" fill="{{fill}}"/>`, { desc: 'Dot screen for stale calibration.' });
part('coverage/machine-outline', 'coverage', ['ring', 'fill', 'stroke', 'dash'], poly('ring', '{{fill}}', '{{stroke}}', 0.8, '{{dash}}'), { desc: 'Outline around one machine whose coverage is not modelled (dashed for stale or history, solid for missing).' });
part('coverage/assumed-outline', 'coverage', ['ring'], poly('ring', 'none', INK(0.55), 1, 'stroke-dasharray="3 3"'), { desc: 'Machine whose values are assumed, not fitted.' });

// Flows and roads
part('flows/flow', 'flows', ['points', 'color', 'width', 'dash', 'sx', 'sy', 'r', 'arrow'], `<polyline points="{{points}}" fill="none" stroke="{{color}}" stroke-width="{{width}}" stroke-linejoin="round" stroke-linecap="round" {{dash}}/><circle cx="{{sx}}" cy="{{sy}}" r="{{r}}" fill="{{color}}"/><polygon points="{{arrow}}" fill="{{color}}" stroke="{{color}}" stroke-width="0.8" stroke-linejoin="round" />`, { desc: 'Material flow: polyline from a start dot to an arrowhead. Colour from tokens.flow by state (normal green, bottleneck coral, route ink, dim, ghost dashed).', states: Object.keys(tokens.flow) });
part('roads/surface', 'roads', ['ring'], poly('ring', INK(0.045), 'none', 0), { desc: 'Road surface between plants, one rectangle per segment.' });
part('roads/centre-line', 'roads', ['a', 'b'], `<line {{a}} {{b}} stroke="${INK(0.2)}" stroke-width="0.8" stroke-linecap="round" stroke-dasharray="5 5"/>`, { desc: 'Dashed road centre line.' });

// Vehicles
part('vehicles/truck-body', 'vehicles', ['top', 'left', 'right', 'sw'], boxBody(N), { desc: 'Truck load box (5.2 x 1.9 x 1.8). Paired with truck-cab.', footprint: { w: 6.8, d: 1.9 } });
part('vehicles/truck-cab', 'vehicles', ['top', 'left', 'right', 'sw'], boxBody(N), { desc: 'Truck cab (1.4 x 1.7 x 1.45).' });

// Markers on the floor around a machine footprint
part('markers/question-bottleneck', 'markers', ['ring', 'outer'], poly('ring', 'rgba(247,84,64,0.07)', T.coral, 1.6), { desc: 'Bottleneck for the current question: solid coral ring. Pair with a coral chip naming the question.' });
part('markers/most-often', 'markers', ['ring', 'outer'], poly('outer', 'none', T.ink, 1.3, 'stroke-dasharray="5 3"'), { desc: 'Limits output most often across past runs and studies: dashed ink ring, set wider than the question ring so both can show.' });
part('markers/both', 'markers', ['ring', 'outer'], poly('ring', 'rgba(247,84,64,0.07)', T.coral, 1.6) + poly('outer', 'none', T.ink, 1.3, 'stroke-dasharray="5 3"'), { desc: 'The same step limits this question and most often: both rings, concentric.' });
part('markers/selection', 'markers', ['ring', 'outer'], poly('ring', 'none', T.ink, 1.2), { desc: 'Selected machine: thin solid ink ring.' });
part('markers/constraint', 'markers', ['ring', 'outer'], poly('ring', 'rgba(224,165,38,0.08)', T.amber, 1.4), { desc: 'Stale or constraint step: amber ring.' });

// Machine label
part('labels/machine', 'labels', ['x', 'y', 'size', 'opacity', 'code', 'codeSize', 'rest'], `<text x="{{x}}" y="{{y}}" opacity="{{opacity}}" font-family="${tokens.fonts.label}" font-size="{{size}}" fill="${INK(0.8)}"><tspan font-family="${tokens.fonts.mono}" font-size="{{codeSize}}" fill="${INK(0.62)}">{{code}}</tspan>{{rest}}</text>`, { desc: 'Machine code (mono) with optional name and tag, placed above the back-top corner; the composer avoids collisions with other labels and with floor lettering.' });
part('labels/leader', 'labels', ['a', 'b', 'opacity'], `<line {{a}} {{b}} stroke="${INK(0.35)}" stroke-width="0.8" stroke-linecap="round" opacity="{{opacity}}"/>`, { desc: 'Short leader from a machine to a raised label.' });

for (const p of P) {
  const file = path.join(K, 'parts', p.id + '.svg');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" data-part="${p.id}" data-kind="template" data-params="${p.params.join(' ')}">\n<!-- ${p.desc} -->\n${p.body}\n</svg>\n`);
}
fs.writeFileSync(path.join(K, 'tools', 'parts.generated.json'), JSON.stringify(P.map(({ body, ...r }) => r), null, 1));
console.log('parts', P.length);
