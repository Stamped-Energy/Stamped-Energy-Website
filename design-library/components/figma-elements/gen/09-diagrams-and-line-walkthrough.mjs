// Board 09: Diagrams and line walkthrough. Run from design/figma-elements: node gen/09-diagrams-and-line-walkthrough.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', '09-diagrams-and-line-walkthrough.svg');
const b04 = fs.readFileSync(path.join(HERE, '..', '04-agency-visual-devices.svg'), 'utf8');
const STAMP_D = b04.match(/id="Stamp-Mark" d="([^"]+)"/)[1];

const INK = '#0B0E11', OR = '#F75440', ACT = '#C2361F', STEEL = '#334155', MUT = '#64748B', HAIR = '#E5E7EB',
  MOB = '#8A94A3', HOB = '#262B31', GRN = '#25774F', W = '#FFFFFF';
const n = v => +(+v).toFixed(2);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function T(x, y, s, o = {}) {
  const { fam = 'DM Sans', w = 400, size = 13, fill = STEEL, anchor, ls = 0, id } = o;
  const pre = /  /.test(s) ? ' xml:space="preserve"' : '';
  return `<text${id ? ` id="${id}"` : ''} x="${n(x)}" y="${n(y)}" font-family="${fam}" font-weight="${w}" font-size="${n(size)}"${ls ? ` letter-spacing="${n(ls)}"` : ''} fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}${pre}>${esc(s)}</text>`;
}
const M = (x, y, s, o = {}) => T(x, y, s, { fam: 'IBM Plex Mono', w: 400, size: 9, fill: MUT, ls: (o.size || 9) * 0.1, ...o });
const H = (x, y, s, o = {}) => T(x, y, s, { fam: 'Inter Tight', w: 600, size: 22, fill: INK, ls: -0.02 * (o.size || 22), ...o });
const L = (x1, y1, x2, y2, sw = 1, st = INK, ex = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${st}" stroke-width="${n(sw)}"${ex}/>`;
const R = (x, y, w, h, o = {}) => { const { fill = 'none', st = INK, sw = 1, ex = '', id, rx } = o; return `<rect${id ? ` id="${id}"` : ''} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${st ? ` stroke="${st}" stroke-width="${n(sw)}"` : ''}${ex}/>`; };
const C = (cx, cy, r, o = {}) => { const { fill = 'none', st = INK, sw = 1, ex = '' } = o; return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${st ? ` stroke="${st}" stroke-width="${n(sw)}"` : ''}${ex}/>`; };
const G = (id, body, tr = '') => `<g id="${id}"${tr ? ` transform="${tr}"` : ''}>${body}</g>`;
const P = (d, o = {}) => { const { fill = 'none', st = INK, sw = 1, ex = '', id } = o; return `<path${id ? ` id="${id}"` : ''} d="${d}" fill="${fill}" stroke="${st}" stroke-width="${n(sw)}"${ex}/>`; };
const arrow = (x, y, dir, col, sz = 7) => { // filled arrowhead pointing dir (r,l,u,d) with tip at x,y
  const h = sz * 0.32;
  const pts = { r: [[x, y], [x - sz, y - h], [x - sz, y + h]], l: [[x, y], [x + sz, y - h], [x + sz, y + h]], d: [[x, y], [x - h, y - sz], [x + h, y - sz]], u: [[x, y], [x - h, y + sz], [x + h, y + sz]] }[dir];
  return `<polygon points="${pts.map(p => p.map(n).join(',')).join(' ')}" fill="${col}"/>`;
};

function cloud(x, y, w, h, chord, sw) {
  const nx = Math.round(w / chord), ny = Math.round(h / chord), sx = w / nx, sy = h / ny, r = n(chord * 0.62);
  let d = `M${n(x)} ${n(y)}`;
  for (let i = 1; i <= nx; i++) d += `A${r} ${r} 0 0 1 ${n(x + i * sx)} ${n(y)}`;
  for (let i = 1; i <= ny; i++) d += `A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + i * sy)}`;
  for (let i = 1; i <= nx; i++) d += `A${r} ${r} 0 0 1 ${n(x + w - i * sx)} ${n(y + h)}`;
  for (let i = 1; i <= ny; i++) d += `A${r} ${r} 0 0 1 ${n(x)} ${n(y + h - i * sy)}`;
  return `<path id="Revision-Cloud" d="${d}Z" fill="none" stroke="${OR}" stroke-width="${n(sw)}" stroke-linejoin="round"/>`;
}
function delta(id, cx, cy, sz, sw, fill, tcol) {
  const h = sz * 0.866;
  return G(id, `<polygon points="${n(cx)},${n(cy - h * 0.62)} ${n(cx + sz / 2)},${n(cy + h * 0.38)} ${n(cx - sz / 2)},${n(cy + h * 0.38)}" fill="${fill}" stroke="${OR}" stroke-width="${n(sw)}"/>` +
    T(cx, cy + h * 0.30, 'B', { fam: 'IBM Plex Mono', w: 500, size: sz * 0.5, fill: tcol, anchor: 'middle' }));
}
function balloon(id, cx, cy, tag, num, ink, bg, r = 13) {
  return G(id, C(cx, cy, r, { fill: bg, st: ink, sw: 1 }) + L(cx - r, cy, cx + r, cy, 1, ink) +
    T(cx, cy - 3.2, tag, { fam: 'IBM Plex Mono', w: 500, size: 7, fill: ink, anchor: 'middle' }) +
    T(cx, cy + 8.4, num, { fam: 'IBM Plex Mono', w: 500, size: 7, fill: ink, anchor: 'middle' }));
}

// ---- equipment, local coords: ground y=0, up is negative. d = {ink,bg,k}; k = 1/scale so strokes stay constant ----
function kit(d) {
  const { ink, bg, k } = d, sw = 1.25 * k, th = 0.75 * k, dash = ` stroke-dasharray="${n(4 * k)} ${n(3 * k)}"`;
  const rect = (x, y, w, h, o = {}) => R(x, y, w, h, { fill: o.fill ?? bg, st: ink, sw: o.sw ?? sw, ex: o.ex || '' });
  const ci = (cx, cy, r, o = {}) => C(cx, cy, r, { fill: o.fill ?? bg, st: ink, sw: o.sw ?? sw, ex: o.ex || '' });
  const ln = (x1, y1, x2, y2, w = sw, ex = '') => L(x1, y1, x2, y2, w, ink, ex);
  const rollerTable = (id, x, len) => {
    let b = rect(x, -56, len, 8);
    [x + 6, x + len / 2 - 3, x + len - 12].forEach(lx => { b += rect(lx, -48, 6, 48); });
    for (let rx = x + 13; rx < x + len - 6; rx += 25) b += ci(rx, -66, 6);
    return G(id, b + ln(x - 10, 0, x + len + 10, 0, sw));
  };
  const furnace = () => {
    let g = rect(-14, -10, 324, 10) + rect(14, -24, 18, 14) + rect(268, -24, 18, 14) + rect(0, -150, 300, 126) + rect(10, -140, 280, 106, { fill: 'none', sw: th });
    [50, 110, 170].forEach(x => { g += rect(x - 7, -160, 14, 10) + ln(x, -172, x, -160, th); });
    g += ln(50, -172, 170, -172, th);
    g += rect(214, -196, 26, 46) + rect(208, -202, 38, 6);
    g += ln(100, -150, 100, -166, th) + ci(100, -168, 2.2, { sw: th });
    g += rect(-10, -112, 10, 78) + rect(-8, -146, 6, 34);
    g += rect(34, -112, 60, 78) + rect(40, -106, 48, 66, { fill: 'none', sw: th }) + ci(82, -82, 4, { sw: th }) + ln(37, -100, 37, -92, sw) + ln(37, -56, 37, -48, sw);
    g += rect(20, -77, 260, 10, { fill: 'none', sw: th, ex: dash }) + ln(12, -60, 288, -60, th, dash);
    g += rect(300, -112, 10, 78);
    return G('Reheat-Furnace-F1', g);
  };
  const mill = () => {
    let g = rect(0, -12, 300, 12) + rect(6, -146, 98, 134) + rect(34, -132, 42, 106, { sw: th });
    g += ci(55, -92, 18) + ci(55, -52, 18);
    g += rect(42, -166, 26, 20) + ln(55, -166, 55, -178, sw) + ci(55, -182, 5);
    g += rect(104, -98, 56, 12) + rect(104, -58, 56, 12);
    g += rect(160, -104, 66, 70) + ln(160, -82, 226, -82, th) + ci(193, -62, 8, { sw: th });
    g += rect(226, -80, 10, 14) + rect(236, -88, 64, 50);
    for (let x = 246; x < 296; x += 8) g += ln(x, -88, x, -38, th);
    return G('Rolling-Mill-Stand', g);
  };
  const spray = (x, len) => {
    let g = rect(x, -108, 6, 60) + rect(x, -108, len, 6);
    for (let sx = x + 30; sx < x + len - 10; sx += 40) {
      g += ln(sx, -102, sx, -90, sw) + `<polygon points="${sx - 4},-90 ${sx + 4},-90 ${sx},-84" fill="${ink}"/>`;
      g += ln(sx, -84, sx - 7, -76, th, dash.replace(/4/g, '2')) + ln(sx, -84, sx + 7, -76, th, dash.replace(/4/g, '2'));
    }
    return G('Spray-Header', g);
  };
  const tank = () => {
    let g = rect(-6, -8, 182, 8) + rect(0, -110, 170, 102) + rect(-6, -116, 182, 6);
    let wv = 'M8 -92'; for (let x = 8; x < 164; x += 16) wv += 'q4 -4 8 0q4 4 8 0';
    g += P(wv, { sw: th, st: ink });
    for (let x = 22; x < 160; x += 30) g += ci(x, -66, 5, { fill: 'none', sw: th, ex: dash });
    g += rect(70, -140, 30, 24) + ln(85, -140, 85, -152, sw) + rect(176, -100, 6, 60, { sw: th });
    return G('Quench-Tank', g);
  };
  const coiler = () => {
    let g = rect(-10, -12, 140, 12) + rect(20, -118, 90, 106);
    g += ci(65, -72, 34) + ci(65, -72, 12, { sw: th }) + ln(65, -88, 65, -56, th) + ln(49, -72, 81, -72, th);
    g += ci(-6, -62, 9) + ci(-6, -82, 9);
    g += rect(-22, -56, 12, 8, { sw: th }) + rect(28, -126, 74, 8, { sw: th });
    return G('Coiler', g);
  };
  return { rect, ci, ln, rollerTable, furnace, mill, spray, tank, coiler, th, sw, dash };
}

// ================= board =================
const parts = [];
let y = 0;
const intro = (Y, kick, title, line) =>
  M(72, Y, kick, { size: 10, fill: OR, ls: 1 }) + H(72, Y + 30, title) + T(72, Y + 54, line, { fill: MUT });
const hr = Y => L(72, Y, 1528, Y, 1, HAIR);

// ---------- D01 ----------
const D01 = 128;
{
  const px = 72, py = D01 + 80, pw = 1456, ph = 440, gy = 342; // ground y in panel coords
  let b = R(0, 0, pw, ph, { fill: INK, st: null });
  const dk = { ink: W, bg: INK, k: 1 }, K = kit(dk);
  const at = (id, s, x) => G(id, s, `translate(${x} ${gy})`);
  b += G('Pass-Line', L(70, gy - 72, 1420, gy - 72, 0.75, MOB, ' stroke-dasharray="10 3 2 3"'));
  b += G('Process-Line-Elevation',
    G('Ground', L(40, gy, 1432, gy, 1.25, W)) +
    at('Charge-Table', K.rollerTable('Charge-Table', 0, 100), 70) +
    at('Furnace', K.furnace(), 190) +
    at('Transfer-Table', K.rollerTable('Transfer-Table', 0, 60), 500) +
    at('Mill', K.mill(), 570) +
    at('Run-Out', K.rollerTable('Run-Out-Table', 0, 190), 880) + at('Spray', K.spray(0, 190), 880) +
    at('Quench', K.tank(), 1076) +
    at('Coiler', K.coiler(), 1300));
  // instrument balloons
  const fx = 190;
  b += G('Instrument-Balloons',
    L(fx + 100, gy - 193, fx + 100, gy - 170, 0.75, W) + balloon('TT-101', fx + 100, gy - 206, 'TT', '101', W, INK) +
    L(fx + 227, gy - 205, fx + 227, gy - 182, 0.75, W) + balloon('PT-103', fx + 227, gy - 218, 'PT', '103', W, INK) +
    L(570 + 55, gy - 207, 570 + 55, gy - 190, 0.75, W) + balloon('ST-201', 570 + 55, gy - 220, 'ST', '201', W, INK) +
    L(1300 + 65, gy - 106, 1300 + 65, gy - 150, 0.75, W) + balloon('ZT-401', 1300 + 65, gy - 163, 'ZT', '401', W, INK));
  // revision cloud on the furnace soak zone + delta B
  const cx0 = fx + 150, cy0 = gy - 176, cw = 124, chh = 84;
  b += G('Redline', cloud(cx0, cy0, cw, chh, 14, 2) + delta('Revision-Delta-B', cx0 - 14, cy0 + 4, 20, 1.5, INK, W));
  // anchored proposal card
  const kx = 800, ky = 14, kw = 300, kh = 200;
  const ax = cx0 + cw, ay = cy0 + 40;
  let c = L(kx, ky + 138, 520, ky + 138, 1, OR) + L(520, ky + 138, ax + 6, ay, 1, OR) + C(ax + 4, ay + 0.5, 2.5, { fill: OR, st: null }) + C(kx, ky + 138, 3, { fill: OR, st: null });
  c += R(kx, ky, kw, kh, { fill: W, st: HAIR, sw: 1 });
  c += M(kx + 20, ky + 28, 'CHG-114  /  FURNACE F1', { size: 10, fill: MUT, ls: 1 });
  c += H(kx + 20, ky + 56, 'Trial a 100 min soak cadence', { size: 16, ls: -0.32 }) + H(kx + 20, ky + 77, 'for one shift.', { size: 16, ls: -0.32 });
  c += L(kx + 20, ky + 94, kx + kw - 20, ky + 94, 1, HAIR);
  c += M(kx + 20, ky + 116, 'WINDOW  90 TO 110 MIN', { size: 10, fill: STEEL, ls: 1 });
  c += C(kx + 24, ky + 136, 3, { fill: GRN, st: null }) + M(kx + 36, ky + 140, 'PHYSICS CHECK PASSED', { size: 10, fill: STEEL, ls: 1 });
  c += G('Button-Approve', R(kx + 20, ky + 154, 100, 30, { fill: OR, st: null, rx: 2 }) + T(kx + 70, ky + 173, 'Approve', { w: 600, size: 13, fill: W, anchor: 'middle' }));
  c += G('Button-Decline', R(kx + 130, ky + 154, 100, 30, { fill: W, st: INK, sw: 1, rx: 2 }) + T(kx + 180, ky + 173, 'Decline', { w: 600, size: 13, fill: INK, anchor: 'middle' }));
  b += G('Anchored-Proposal-Card', c);
  // zone brackets
  const zones = [['CHARGE TABLE', 70, 170], ['REHEAT FURNACE F1', 176, 500], ['TRANSFER', 500, 560], ['ROLLING STAND', 570, 870], ['RUN-OUT TABLE', 880, 1070], ['QUENCH TANK', 1070, 1252], ['COILER', 1278, 1420]];
  let z = '';
  zones.forEach(([t, x1, x2]) => { z += L(x1 + 2, gy + 24, x2 - 2, gy + 24, 0.75, MOB) + L(x1 + 2, gy + 20, x1 + 2, gy + 28, 0.75, MOB) + L(x2 - 2, gy + 20, x2 - 2, gy + 28, 0.75, MOB) + M((x1 + x2) / 2, gy + 44, t, { size: 8, fill: MOB, ls: 0.8, anchor: 'middle' }); });
  b += G('Zone-Brackets', z);
  // telemetry corners
  b += G('Telemetry', M(24, 36, 'LINE 02', { size: 10, fill: MOB, ls: 1 }) + M(pw - 24, 36, 'ZONE TEMP 1180 C', { size: 10, fill: MOB, ls: 1, anchor: 'end' }) +
    M(24, ph - 24, 'SHIFT B', { size: 10, fill: MOB, ls: 1 }) + M(pw - 24, ph - 24, '14:32:05', { size: 10, fill: MOB, ls: 1, anchor: 'end' }));
  parts.push(intro(D01, 'DIAGRAM 01', 'Whole line, with one proposed change', 'Used for: website section, launch film frame.'));
  parts.push(G('D01-Whole-Line-On-Obsidian', b, `translate(${px} ${py})`));
  y = py + ph;
}

// ---------- D02 ----------
const D02 = y + 56 + 28;
parts.push(hr(y + 28));
{
  parts.push(intro(D02, 'DIAGRAM 02', 'From records to action', 'Used for: homepage how-it-works band, sales deck, one-page explainer.'));
  const cy0 = D02 + 90;                      // index row
  const T0 = cy0 + 30;                       // track y
  const colX = i => 96 + i * ((1408) / 6);
  const st = [
    ['Plant records', null, ['Historian, PLC tags, lab,', 'maintenance and shift logs.']],
    ['Physics', null, ['How each process and', 'machine behaves.']],
    ['World model', null, ['A model of your plant, built', 'from its records and physics.']],
    ['Agents find an', 'opportunity', ['Agents work on the model to', 'find what could run better.']],
    ["Tested against the", "plant's physics", ['Every proposal is checked', 'before the line changes.']],
    ['Your team', 'approves', ['Each change is brought to the', 'people who run the line.']],
  ];
  let b = '';
  const bot = T0 + 152;
  // track + return loop
  b += L(108, T0, colX(5) + 6, T0, 1, MUT);
  b += P(`M${colX(5) + 6} ${T0 + 124} V${bot} H${colX(0) + 6} V${T0 + 132}`, { st: MUT, sw: 1, id: 'Return-Line' }) + arrow(colX(0) + 6, T0 + 124, 'u', MUT, 8);
  b += `<rect x="722" y="${bot - 9}" width="156" height="18" fill="#FFFFFF"/>` + M(800, bot + 4, 'EVERY SHIFT', { size: 10, fill: MUT, ls: 1, anchor: 'middle' });
  st.forEach((s, i) => {
    const x = colX(i), last = i === 5;
    let g = M(x, cy0, String(i + 1).padStart(2, '0'), { size: 11, fill: last ? ACT : MUT, ls: 1.1 });
    g += last ? C(x + 6, T0, 8, { fill: W, st: OR, sw: 2 }) : C(x + 6, T0, 5, { fill: W, st: INK, sw: 1 });
    g += H(x, T0 + 40, s[0], { size: 18, ls: -0.36 });
    if (s[1]) g += H(x, T0 + 62, s[1], { size: 18, ls: -0.36 });
    g += T(x, T0 + 90, s[2][0], { fill: STEEL }) + T(x, T0 + 108, s[2][1], { fill: STEEL });
    b += G(`Station-${String(i + 1).padStart(2, '0')}`, g);
  });
  parts.push(G('D02-Records-To-Action', b));
  y = bot + 30;
}

// ---------- D03 ----------
const D03 = y + 28 + 28;
parts.push(hr(y + 28));
{
  parts.push(intro(D03, 'DIAGRAM 03', 'One model, three ways to use it', 'Used for: product overview page, deck architecture slide.'));
  const top = D03 + 128;
  const inputs = ['HISTORIAN', 'PLC AND SCADA TAGS', 'LAB RESULTS', 'MAINTENANCE LOGS', 'SHIFT LOGS', 'PROCESS PHYSICS'];
  const sp = 38, cy = top + (inputs.length - 1) * sp / 2;
  let b = '';
  inputs.forEach((t, i) => {
    const iy = top + i * sp;
    b += M(72, iy + 4, t, { size: 11, fill: STEEL, ls: 1.1 }) + L(262, iy, 450, iy, 0.75, MUT) + C(450, iy, 2, { fill: MUT, st: null });
  });
  b += L(450, top, 450, top + 5 * sp, 0.75, MUT) + L(450, cy, 556, cy, 0.75, MUT) + arrow(560, cy, 'r', MUT, 7);
  // model
  const mx = 560, mw = 340, mh = 124, my = cy - mh / 2;
  let m = R(mx, my, mw, mh, { fill: INK, st: null });
  m += `<path d="${STAMP_D}" fill="${OR}" transform="translate(${mx + 32} ${my + 32}) scale(0.075)"/>`;
  m += H(mx + 28, my + 70, 'World model of your plant', { size: 22, fill: W, ls: -0.44 });
  m += M(mx + 28, my + 98, 'CALIBRATED ON YOUR LINE', { size: 10, fill: MOB, ls: 1 });
  b += G('World-Model-Block', m);
  // outputs
  const ox = 1040, bx = 960, rows = [-80, 0, 80];
  const outs = [['P01', 'Live actions', 'Real-time actions, with quality and maintenance flags.'], ['P02', 'Ask', "Answers from your plant's own data, and drafted reports."], ['P03', 'The plant twin', 'Try process changes, orders and capex first.']];
  b += L(mx + mw, cy, bx, cy, 0.75, MUT) + L(bx, cy + rows[0], bx, cy + rows[2], 0.75, MUT);
  outs.forEach((o, i) => {
    const oy = cy + rows[i];
    b += L(bx, oy, ox - 10, oy, 0.75, MUT) + arrow(ox - 6, oy, 'r', MUT, 7);
    b += G(`Output-${o[0]}`, M(ox, oy - 14, o[0], { size: 11, fill: MUT, ls: 1.1 }) + H(ox + 52, oy - 10, o[1], { size: 20, ls: -0.4 }) + T(ox + 52, oy + 12, o[2], { fill: STEEL }));
  });
  b += M(72, top - 24, 'INPUTS', { size: 9, fill: MUT, ls: 0.9 }) + M(mx, my - 14, 'ONE MODEL', { size: 9, fill: MUT, ls: 0.9 }) + M(ox, cy + rows[0] - 44, 'THREE WAYS TO USE IT', { size: 9, fill: MUT, ls: 0.9 });
  parts.push(G('D03-One-Model-Three-Ways', b));
  y = top + 5 * sp + 40;
}

// ---------- D04 ----------
const D04 = y + 28 + 28;
parts.push(hr(y + 28));
{
  parts.push(intro(D04, 'DIAGRAM 04', 'From the plant to one machine', 'Used for: website scroll sequence, launch film camera move.'));
  const fy = D04 + 84, fh = 250, fw = 440, xs = [72, 580, 1088];
  const dk = { ink: INK, bg: W, k: 1 };
  let b = '';
  xs.forEach((x, i) => { b += R(x, fy, fw, fh, { fill: W, st: HAIR, sw: 1, id: `Frame-${i + 1}` }); });
  // (a) plan
  {
    const x0 = xs[0];
    let g = '';
    const gx = x0 + 24, gy0 = fy + 38, bw = 98, bh = 100;
    g += R(gx, gy0, bw * 4, bh * 2, { fill: W, st: INK, sw: 1.25 });
    for (let c = 1; c < 4; c++) g += L(gx + c * bw, gy0, gx + c * bw, gy0 + 2 * bh, 1, INK);
    g += L(gx, gy0 + bh, gx + 4 * bw, gy0 + bh, 1, INK);
    // equipment blocks in bays
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const bx = gx + c * bw, by = gy0 + r * bh;
      const blocks = [[14, 16, 30, 22], [52, 16, 32, 22], [14, 52, 70, 30]];
      if ((r + c) % 2) blocks.pop();
      blocks.forEach(([ox, oy, w, h]) => { g += R(bx + ox, by + oy, w, h, { st: MUT, sw: 0.75 }); });
      g += M(bx + 8, by + bh - 6, `BAY ${String(r * 4 + c + 1).padStart(2, '0')}`, { size: 7, fill: MUT, ls: 0.7 });
    }
    for (let c = 0; c <= 4; c++) g += C(gx + c * bw, fy + 20, 7, { st: MUT, sw: 0.75 }) + M(gx + c * bw, fy + 22.6, 'ABCDE'[c], { size: 7, fill: MUT, ls: 0, anchor: 'middle' }) + L(gx + c * bw, fy + 27, gx + c * bw, gy0 - 4, 0.75, MUT);
    const bayX = gx + 3 * bw, bayY = gy0;
    g += R(bayX, bayY, bw, bh, { st: OR, sw: 1.5, id: 'Selected-Bay' });
    b += G('Frame-1-Plant-Plan', g);
    // zoom lines to frame 2
    b += G('Zoom-Lines-A-B', L(bayX + bw, bayY, xs[1], fy, 0.75, MUT) + L(bayX + bw, bayY + bh, xs[1], fy + fh, 0.75, MUT));
  }
  // (b) elevation
  let furnaceBox;
  {
    const s = 0.43, x0 = xs[1] + 22, gyb = fy + 204, K = kit({ ink: INK, bg: W, k: 1 / s });
    let g = L(xs[1] + 14, gyb, xs[1] + fw - 14, gyb, 1, INK);
    const pl = (id, body, lx) => G(id, body, `translate(${n(x0 + lx * s)} ${gyb}) scale(${s})`);
    g += pl('Charge-Table', K.rollerTable('Charge-Table', 0, 90), 0);
    g += pl('Furnace', K.furnace(), 110);
    g += pl('Transfer-Table', K.rollerTable('Transfer-Table', 0, 60), 430);
    g += pl('Mill', K.mill(), 500);
    g += pl('Run-Out', K.rollerTable('Run-Out-Table', 0, 110), 810);
    g += G('Pass-Line', L(x0, gyb - 72 * s, x0 + 920 * s, gyb - 72 * s, 0.75, MUT, ' stroke-dasharray="6 2 1.5 2"'));
    const bx1 = x0 + (110 - 22) * s, bx2 = x0 + (110 + 322) * s, by1 = gyb - 214 * s, by2 = gyb + 6 * s;
    g += R(bx1, by1, bx2 - bx1, by2 - by1, { st: OR, sw: 1.5, id: 'Selected-Furnace' });
    furnaceBox = { bx2, by1, by2 };
    b += G('Frame-2-Line-Elevation', g);
    b += G('Zoom-Lines-B-C', L(bx2, by1, xs[2], fy, 0.75, MUT) + L(bx2, by2, xs[2], fy + fh, 0.75, MUT));
  }
  // (c) furnace detail
  {
    const s = 0.95, x0 = xs[2] + 38, gyc = fy + 224, K = kit({ ink: INK, bg: W, k: 1 / s });
    let g = L(xs[2] + 14, gyc, xs[2] + fw - 14, gyc, 1.25, INK);
    g += G('Furnace-F-101', K.furnace(), `translate(${n(x0)} ${gyc}) scale(${s})`);
    const X = lx => x0 + lx * s, Y = ly => gyc + ly * s;
    g += G('Instrument-Balloons',
      L(X(100), Y(-180) , X(100), Y(-196) + 0, 0.75, INK) +
      balloon('TT-101', X(100), Y(-212), 'TT', '101', INK, W) +
      L(X(310), Y(-92), xs[2] + 376 - 13, Y(-92), 0.75, INK) + balloon('TT-102', xs[2] + 376, Y(-92), 'TT', '102', INK, W) +
      L(X(240), Y(-170), xs[2] + 376 - 13, Y(-170), 0.75, INK) + balloon('PT-103', xs[2] + 376, Y(-170), 'PT', '103', INK, W));
    const dx = X(34), dy = Y(-112);
    g += G('Redline', cloud(dx - 14, dy - 12, 60 * s + 28, 78 * s + 24, 12, 2) + delta('Revision-Delta-B', dx - 20, dy - 6, 18, 1.5, W, INK));
    b += G('Frame-3-Furnace-Detail', g);
  }
  // captions + index stamps
  const caps = ['PLANT  /  PLAN', 'LINE 02  /  ELEVATION', 'F-101  /  DETAIL'];
  xs.forEach((x, i) => {
    b += M(x, fy + fh + 26, caps[i], { size: 10, fill: MUT, ls: 1 }) + M(x + fw, fy + fh + 26, `0${i + 1} / 03`, { size: 10, fill: ACT, ls: 1, anchor: 'end' });
  });
  parts.push(G('D04-Line-To-Machine', b));
  y = fy + fh + 26;
}

const Hh = y + 36 + 54;
const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${Hh}" viewBox="0 0 1600 ${Hh}" id="Board-09-Diagrams-And-Line-Walkthrough">`,
  `<rect id="Board-09-Background" x="0" y="0" width="1600" height="${Hh}" fill="#FFFFFF"/>`,
  G('Board-Header-09  /  DIAGRAMS',
    M(72, 64, '09  /  DIAGRAMS', { size: 12, fill: OR, ls: 1.2, id: 'Board-Index' }) +
    H(222, 65, 'Diagrams: how Stamped explains the plant, the model and the change', { size: 22, ls: -0.4, id: 'Board-Title' }) +
    M(1528, 64, 'ASSET KIT', { size: 11, fill: MUT, ls: 1.1, anchor: 'end', id: 'Board-Meta' }) +
    L(72, 86, 1528, 86, 1, HAIR)),
  ...parts,
  G('Board-Footer', L(72, Hh - 54, 1528, Hh - 54, 1, HAIR) +
    M(72, Hh - 36, 'STAMPED BRAND SYSTEM  /  EDITABLE FIGMA ELEMENT BOARD', { size: 10, fill: MUT, ls: 1 }) +
    M(1528, Hh - 36, 'BOARD 09  /  ASSET KIT', { size: 10, fill: MUT, ls: 1, anchor: 'end' })),
  '</svg>'].join('\n');
fs.writeFileSync(OUT, svg);
console.log('wrote', OUT, 'height', Hh);
