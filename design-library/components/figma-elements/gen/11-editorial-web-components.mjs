// Board 11: editorial web components. Run: node gen/11-editorial-web-components.mjs  (writes ../11-editorial-web-components.svg)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', '11-editorial-web-components.svg');
const W = 1600, H = 3268;
const INK = '#0B0E11', ORG = '#F75440', ORGT = '#C2361F', STEEL = '#334155', MUT = '#64748B', HAIR = '#E5E7EB', HOBS = '#262B31', MOBS = '#8A94A3', GRN = '#25774F';
const MARK = 'M-45.33 -146.16 L-44.22 -128.04 L-18.12 -105.21 L-0.05 -48.90 L46.61 -129.29 L46.57 -145.02ZM71.30 -135.40 L59.27 -121.80 L61.58 -87.20 L34.54 -34.61 L124.37 -58.46 L135.47 -69.61ZM146.16 -45.33 L128.04 -44.22 L105.21 -18.12 L48.90 -0.05 L129.29 46.61 L145.02 46.57ZM135.40 71.30 L121.80 59.27 L87.20 61.58 L34.61 34.54 L58.46 124.37 L69.61 135.47ZM45.33 146.16 L44.22 128.04 L18.12 105.21 L0.05 48.90 L-46.61 129.29 L-46.57 145.02ZM-71.30 135.40 L-59.27 121.80 L-61.58 87.20 L-34.54 34.61 L-124.37 58.46 L-135.47 69.61ZM-146.16 45.33 L-128.04 44.22 L-105.21 18.12 L-48.90 0.05 L-129.29 -46.61 L-145.02 -46.57ZM-135.40 -71.30 L-121.80 -59.27 L-87.20 -61.58 L-34.61 -34.54 L-58.46 -124.37 L-69.61 -135.47Z';

const out = [];
const add = s => out.push(s);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FAM = { mono: 'IBM Plex Mono', inter: 'Inter Tight', dm: 'DM Sans' };
const g = (id, fn) => { add(`<g id="${id}">`); fn(); add('</g>'); };

function text(x, y, str, o = {}) {
  const f = o.f || 'dm', s = o.s || 13, w = o.w || 400, fill = o.fill || STEEL;
  let ls = o.ls;
  if (ls === undefined) ls = f === 'mono' ? +(s * 0.1).toFixed(2) : f === 'inter' ? +(-(s >= 40 ? 0.03 : 0.02) * s).toFixed(2) : 0;
  const sp = str.includes('  ') ? ' xml:space="preserve"' : '';
  const an = o.anchor ? ` text-anchor="${o.anchor}"` : '';
  const id = o.id ? ` id="${o.id}"` : '';
  add(`<text${id} x="${x}" y="${y}" font-family="${FAM[f]}" font-weight="${w}" font-size="${s}" fill="${fill}"${ls ? ` letter-spacing="${ls}"` : ''}${an}${sp}>${esc(str)}</text>`);
}
const mono = (x, y, str, o = {}) => text(x, y, str, { f: 'mono', s: 10, fill: MUT, ...o });
const label = (x, y, str) => text(x, y, str, { f: 'mono', s: 10, fill: ORG, ls: 1, id: 'Label-' + str.split(' ')[0] });
const cap = (x, y, str, o = {}) => mono(x, y, str, { s: 9, ls: 0.9, ...o });
const line = (x1, y1, x2, y2, stroke = HAIR, sw = 1, extra = '') => add(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"${extra}/>`);
const rect = (x, y, w, h, fill = 'none', stroke = null, sw = 1, extra = '', id = '') => add(`<rect${id ? ` id="${id}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`);
const circle = (cx, cy, r, fill = 'none', stroke = null, sw = 1) => add(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`);
const mark = (x, y, sc, fill, id = 'Stamp-Mark') => add(`<path id="${id}" d="${MARK}" fill="${fill}" transform="translate(${x} ${y}) scale(${sc})"/>`);
const plus = (cx, cy, r, stroke, sw = 1) => { line(cx - r, cy, cx + r, cy, stroke, sw); line(cx, cy - r, cx, cy + r, stroke, sw); };
const notes = (x, y, lines) => lines.forEach((l, i) => cap(x, y + i * 18, l));

add(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" id="Board-11-Editorial-Web-Components">`);
rect(0, 0, W, H, '#FFFFFF', null, 1, '', 'Board-11-Background');
g('Board-Header-11  /  COMPONENTS', () => {
  text(72, 64, '11  /  COMPONENTS', { f: 'mono', s: 12, fill: ORG, ls: 1.2, id: 'Board-Index' });
  text(244, 65, 'Editorial web components: the pieces between the hero and the footer', { f: 'inter', s: 22, w: 600, fill: INK, ls: -0.4, id: 'Board-Title' });
  text(1528, 64, 'ASSET KIT', { f: 'mono', s: 11, fill: MUT, ls: 1.1, anchor: 'end', id: 'Board-Meta' });
  line(72, 86, 1528, 86);
});

// C01 ticker
g('C01-Ticker-Bar', () => {
  label(72, 126, 'C01  /  TICKER');
  const items = ['AI FOR PLANT OPERATIONS', 'NEW: THE PLANT TWIN', 'STAMPED.WORK'];
  const bar = (y, dark, id) => g(id, () => {
    if (dark) rect(72, y, 1456, 28, INK, null, 1, '', id + '-Surface');
    else { rect(72, y, 1456, 28, '#FFFFFF', null, 1, '', id + '-Surface'); line(72, y, 1528, y); line(72, y + 28, 1528, y + 28); }
    let x = 92, i = 0;
    const cw = 5.4 + 0.9;
    for (;;) {
      const it = items[i % 3], wd = it.length * cw;
      if (x + wd > 1528 - 20) break;
      text(x, y + 17.5, it, { f: 'mono', s: 9, ls: 0.9, fill: dark ? (i % 3 === 1 ? '#FFFFFF' : MOBS) : (i % 3 === 1 ? INK : MUT) });
      x += wd + 18;
      if (x + 8 > 1528 - 20) break;
      text(x, y + 17.5, '/', { f: 'mono', s: 9, ls: 0.9, fill: ORG });
      x += 8 + 18; i++;
    }
  });
  bar(142, false, 'Ticker-On-White');
  bar(182, true, 'Ticker-On-Obsidian');
  cap(72, 232, 'LIGHT  /  28 PX');
  cap(1528, 232, 'OBSIDIAN  /  28 PX', { anchor: 'end' });
});

// C02 index system
g('C02-Section-Index-System', () => {
  label(72, 282, 'C02  /  SECTION INDEX STAMP SYSTEM');
  const stamp = (x, y, t, mode, id) => g(id, () => {
    if (mode === 'line') rect(x, y, 70, 24, 'none', INK, 1);
    if (mode === 'org') rect(x, y, 70, 24, ORG);
    if (mode === 'obs') rect(x, y, 70, 24, INK);
    text(x + 35, y + 16, t, { f: 'mono', s: 10, ls: 1, anchor: 'middle', fill: mode === 'line' ? INK : '#FFFFFF' });
  });
  stamp(72, 312, '01  /  09', 'line', 'Stamp-First');
  stamp(158, 312, '04  /  09', 'line', 'Stamp-Mid');
  stamp(244, 312, '09  /  09', 'org', 'Stamp-Current');
  stamp(330, 312, '05  /  09', 'obs', 'Stamp-Inverse');
  cap(72, 352, 'DEFAULT'); cap(158, 352, 'DEFAULT'); cap(244, 352, 'CURRENT'); cap(330, 352, 'INVERSE');
  g('Section-Kicker', () => {
    line(72, 400, 96, 400, INK);
    text(108, 404, 'HOW IT WORKS', { f: 'mono', s: 10, ls: 1, fill: INK });
    text(72, 440, '03  /  09', { f: 'mono', s: 10, ls: 1, fill: ORGT });
    line(140, 436, 164, 436, INK);
    text(176, 440, 'THE PLANT TWIN', { f: 'mono', s: 10, ls: 1, fill: INK });
  });
  cap(72, 470, 'SECTION KICKER  /  24 PX HAIRLINE');
  g('Chapter-Divider', () => {
    line(828, 312, 1528, 312);
    text(828, 428, '03', { f: 'inter', s: 120, w: 600, fill: INK, ls: -3.6, id: 'Chapter-Numeral' });
    line(1030, 344, 1030, 428, HAIR);
    text(1062, 366, 'CHAPTER', { f: 'mono', s: 10, ls: 1, fill: ORG });
    text(1062, 410, 'How it works', { f: 'inter', s: 28, w: 500, fill: INK, ls: -0.56 });
    line(828, 462, 1528, 462);
    cap(828, 486, 'CHAPTER DIVIDER  /  NUMERAL 120 PX, HAIRLINE COLUMN');
  });
});

// C03 corner telemetry
g('C03-Corner-Telemetry-Layer', () => {
  label(72, 548, 'C03  /  CORNER TELEMETRY LAYER');
  const frame = (x, y, dark, id) => g(id, () => {
    const w = 480, h = 270, mc = dark ? MOBS : MUT;
    rect(x, y, w, h, dark ? INK : '#FFFFFF', dark ? HOBS : HAIR, 1, '', id + '-Surface');
    line(x + 40, y + h / 2, x + w - 40, y + h / 2, dark ? HOBS : HAIR);
    line(x + w / 2, y + 56, x + w / 2, y + h - 56, dark ? HOBS : HAIR);
    mark(x + w / 2, y + h / 2, 0.1, dark ? HOBS : HAIR, 'Mark-Ghost');
    [[x + 24, y + 24], [x + w - 24, y + 24], [x + 24, y + h - 24], [x + w - 24, y + h - 24]].forEach(([cx, cy]) => plus(cx, cy, 6, mc, 1));
    text(x + 44, y + 28, 'LINE 02', { f: 'mono', s: 9, ls: 0.9, fill: mc });
    text(x + w - 44, y + 28, 'ZONE TEMP 1180 C', { f: 'mono', s: 9, ls: 0.9, fill: mc, anchor: 'end' });
    text(x + 44, y + h - 21, 'SHIFT B', { f: 'mono', s: 9, ls: 0.9, fill: mc });
    text(x + w - 44, y + h - 21, '14:32:05', { f: 'mono', s: 9, ls: 0.9, fill: mc, anchor: 'end' });
  });
  frame(72, 568, true, 'Telemetry-On-Obsidian');
  frame(600, 568, false, 'Telemetry-On-White');
  cap(72, 862, 'OBSIDIAN  /  480 X 270'); cap(600, 862, 'WHITE  /  480 X 270');
  notes(1128, 588, ['REGISTRATION MARK  12 PX', 'INSET  24 PX', 'READOUTS  MONO 9 PX', 'ONE READOUT PER CORNER', 'LAYER SITS ABOVE PHOTO OR DRAWING']);
});

// C04 hotspots
g('C04-Hotspot-Markers', () => {
  label(72, 922, 'C04  /  HOTSPOT MARKERS');
  const hs = (cx, cy, st, id) => g(id, () => {
    if (st === 'active') circle(cx, cy, 14, 'none', ORG, 1);
    if (st === 'default') { circle(cx, cy, 9, '#FFFFFF', ORG, 1.5); plus(cx, cy, 4, ORG, 1.5); }
    else { circle(cx, cy, 9, ORG); plus(cx, cy, 4, '#FFFFFF', 1.5); }
  });
  hs(140, 988, 'default', 'Hotspot-Default'); hs(310, 988, 'hover', 'Hotspot-Hover'); hs(480, 988, 'active', 'Hotspot-Active');
  cap(140, 1030, 'DEFAULT  /  18 PX', { anchor: 'middle' }); cap(310, 1030, 'HOVER  /  FILLED', { anchor: 'middle' }); cap(480, 1030, 'ACTIVE  /  28 PX', { anchor: 'middle' });
  g('Hotspot-With-Leader', () => {
    g('Furnace-F101-Elevation', () => {
      // ground line + foundation legs
      line(604, 1026, 788, 1026, INK, 1.25);
      [622, 658, 694, 730, 766].forEach(lx => rect(lx - 4, 1016, 8, 10, '#FFFFFF', INK, 1.1));
      // base plate, furnace shell, top crown
      rect(612, 1012, 166, 4, '#FFFFFF', INK, 1.1);
      rect(616, 970, 158, 42, '#FFFFFF', INK, 1.25);
      rect(613, 966, 164, 4, '#FFFFFF', INK, 1.1);
      // structural vertical stiffeners
      [650, 676, 702, 722].forEach(sx => rect(sx - 1.5, 970, 3, 42, '#FFFFFF', INK, 0.9));
      // charging door + hoist pulley
      rect(622, 977, 24, 30, '#FFFFFF', INK, 1.1);
      rect(625, 980, 18, 24, 'none', INK, 0.85);
      line(634, 977, 634, 960, INK, 0.75);
      circle(634, 958, 3, '#FFFFFF', INK, 0.9);
      // three burner ports
      [666, 698, 736].forEach(bx => {
        rect(bx - 5, 982, 10, 12, '#FFFFFF', INK, 0.9);
        circle(bx, 988, 2.5, 'none', INK, 0.85);
      });
      // flue stack + cap
      rect(752, 932, 13, 34, '#FFFFFF', INK, 1.15);
      rect(749, 929, 19, 3, '#FFFFFF', INK, 1.0);
      // internal hearth dashed line + centreline
      line(620, 996, 770, 996, INK, 0.85, ' stroke-dasharray="4 3"');
      line(608, 991, 782, 991, MUT, 0.75, ' stroke-dasharray="10 3 2 3"');
    });
    circle(706, 984, 9, ORG); plus(706, 984, 4, '#FFFFFF', 1.5);
    add(`<polyline points="715,984 800,940 860,940" fill="none" stroke="${INK}" stroke-width="1"/>`);
    rect(860, 928, 164, 24, '#FFFFFF', INK, 1, '', 'Hotspot-Label');
    text(874, 944, 'F-101  /  FURNACE', { f: 'mono', s: 10, ls: 1, fill: INK });
    cap(696, 1050, 'HOTSPOT  +  LEADER  +  LABEL', { anchor: 'middle' });
  });
  notes(1128, 950, ['RING  1.5 PX  #F75440', 'LEADER  1 PX  INK', 'LABEL  MONO 10 PX']);
});

// C05 proposal callout
g('C05-Anchored-Proposal-Callout', () => {
  label(72, 1124, 'C05  /  ANCHORED PROPOSAL CALLOUT');
  const card = (x, y, approved, id) => g(id, () => {
    const ay = y + 100;
    line(x - 44, ay, x, ay, approved ? INK : ORG, 1);
    circle(x - 44, ay, 4, approved ? INK : ORG);
    rect(x, y, 300, 212, '#FFFFFF', HAIR, 1, '', id + '-Surface');
    mono(x + 20, y + 34, 'CHG-114  /  FURNACE F1', { s: 10, ls: 1 });
    text(x + 20, y + 62, 'Trial a 100 min soak cadence', { f: 'inter', s: 15, w: 600, fill: INK, ls: -0.3 });
    text(x + 20, y + 82, 'for one shift.', { f: 'inter', s: 15, w: 600, fill: INK, ls: -0.3 });
    mono(x + 20, y + 112, 'WINDOW  90 TO 110 MIN', { s: 10, ls: 1, fill: STEEL });
    circle(x + 24, y + 130, 4, GRN);
    mono(x + 36, y + 134, 'PHYSICS CHECK PASSED', { s: 10, ls: 1, fill: GRN });
    if (!approved) {
      rect(x + 20, y + 156, 124, 36, ORG, null, 1, ' rx="3"', 'Approve-Button');
      text(x + 82, y + 179, 'Approve', { f: 'dm', s: 14, w: 600, fill: '#FFFFFF', anchor: 'middle' });
      rect(x + 156, y + 156, 100, 36, 'none', INK, 1, ' rx="3"', 'Decline-Button');
      text(x + 206, y + 179, 'Decline', { f: 'dm', s: 14, w: 600, fill: INK, anchor: 'middle' });
    } else {
      line(x + 20, y + 152, x + 280, y + 152, HAIR);
      circle(x + 24, y + 178, 4, GRN);
      mono(x + 36, y + 182, 'APPROVED  /  PLANT HEAD  /  14:32', { s: 10, ls: 1, fill: GRN });
    }
  });
  cap(132, 1166, 'STATE 01  /  WAITING'); cap(576, 1166, 'STATE 02  /  APPROVED');
  card(132, 1184, false, 'Callout-Waiting');
  card(576, 1184, true, 'Callout-Approved');
});

// C06 pillar card
g('C06-Pillar-Card', () => {
  label(1010, 1124, 'C06  /  PILLAR CARD');
  const x = 1010;
  line(x, 1184, 1528, 1184, INK, 1);
  mono(x, 1216, 'P01', { s: 10, ls: 1, fill: INK });
  g('Pillar-Glyph', () => {
    circle(x + 18, 1262, 18, 'none', INK, 1.25);
    add(`<polyline points="${x + 4},1264 ${x + 12},1264 ${x + 16},1252 ${x + 22},1272 ${x + 26},1262 ${x + 32},1262" fill="none" stroke="${INK}" stroke-width="1.25"/>`);
    circle(x + 32, 1262, 2.5, ORG);
  });
  text(x, 1328, 'Live actions', { f: 'inter', s: 26, w: 600, fill: INK, ls: -0.52 });
  text(x, 1358, 'Real-time actions from predictive, physics-based models.', { f: 'dm', s: 14, fill: MUT });
  text(x, 1380, 'Quality and maintenance flags from the same twin.', { f: 'dm', s: 14, fill: MUT });
  mono(x, 1416, 'READ MORE  ->', { s: 10, ls: 1, fill: INK });
});

// C07 problem row
g('C07-Problem-Row', () => {
  label(72, 1476, 'C07  /  PROBLEM ROW');
  line(72, 1496, 1528, 1496, INK, 1);
  text(72, 1566, '02', { f: 'inter', s: 64, w: 600, fill: '#CBD2DA', ls: -1.9, id: 'Row-Index' });
  text(220, 1540, 'Changes are tried on the live line', { f: 'inter', s: 18, w: 600, fill: INK, ls: -0.36 });
  text(220, 1568, 'Process changes are trialled on the running plant, one shift at a time.', { f: 'dm', s: 14, fill: MUT });
  text(900, 1536, 'WITH STAMPED:', { f: 'mono', s: 10, ls: 1, fill: ORGT });
  text(900, 1566, 'every change is tested before the line moves.', { f: 'inter', s: 18, w: 500, fill: INK, ls: -0.36 });
  line(72, 1604, 1528, 1604, HAIR);
  cap(72, 1632, 'INDEX  64 PX  #CBD2DA   /   PROBLEM  18 PX   /   ANSWER  MONO KICKER + 18 PX');
});

// C08 photo CTA cards
g('C08-Photo-CTA-Cards', () => {
  label(72, 1688, 'C08  /  PHOTO CTA CARDS');
  const card = (x, y, photo, title, blurb, id) => g(id, () => {
    rect(x, y, 520, 300, '#1A1F24', null, 1, '', 'Photo-Slot-' + photo.replace('.png', ''));
    mono(x + 20, y + 24, 'PHOTO / ' + photo, { s: 9, ls: 0.9, fill: MOBS });
    text(x + 24, y + 186, title, { f: 'inter', s: 24, w: 600, fill: '#FFFFFF', ls: -0.48 });
    text(x + 24, y + 216, blurb, { f: 'dm', s: 14, fill: '#FFFFFF' });
    line(x + 24, y + 252, x + 496, y + 252, MOBS, 1);
    mono(x + 496, y + 280, '->', { s: 14, ls: 0, fill: '#FFFFFF', anchor: 'end' });
    mono(x + 24, y + 280, 'EXPLORE', { s: 9, ls: 0.9, fill: MOBS });
  });
  card(72, 1708, 'macro-machined-steel.png', 'How it works', 'From plant records to a change your team can approve.', 'CTA-Card-How-It-Works');
  card(616, 1708, 'floor-warm-stone-light.png', 'The plant twin', 'A living model of the whole plant, tried before it changes.', 'CTA-Card-Plant-Twin');
  notes(1184, 1728, ['CARD  520 X 300', 'TITLE  INTER TIGHT 600 24 PX', 'LINE  DM SANS 14 PX', 'ARROW  MONO, BOTTOM RIGHT', 'HAIRLINE BAR  1 PX']);
});

// C09 writing card
g('C09-Writing-Insight-Card', () => {
  label(72, 2052, 'C09  /  WRITING AND INSIGHT');
  g('Insight-Card', () => {
    const x = 72, y = 2072;
    rect(x, y, 340, 330, '#FFFFFF', HAIR, 1, '', 'Insight-Card-Surface');
    rect(x, y, 340, 150, '#1A1F24', null, 1, '', 'Photo-Slot-macro-machined-steel');
    mono(x + 16, y + 136, 'PHOTO / macro-machined-steel.png', { s: 9, ls: 0.9, fill: MOBS });
    mono(x + 20, y + 184, 'NOTE  /  21 DEC 2026', { s: 10, ls: 1 });
    text(x + 20, y + 214, 'Why every change is tested', { f: 'inter', s: 18, w: 600, fill: INK, ls: -0.36 });
    text(x + 20, y + 238, 'before the line moves', { f: 'inter', s: 18, w: 600, fill: INK, ls: -0.36 });
    mono(x + 20, y + 300, 'READ  ->', { s: 10, ls: 1, fill: INK });
  });
  g('Insight-List', () => {
    cap(480, 2090, 'LIST VERSION');
    const rows = [['21 DEC 2026', 'Why every change is tested before the line moves'], ['14 DEC 2026', 'What a plant twin is, and what it is not'], ['07 DEC 2026', 'How the AI proposes and the physics decides'], ['30 NOV 2026', 'Reading a proposal: window, check, approval']];
    line(480, 2108, 1528, 2108, INK);
    rows.forEach((r, i) => {
      const y = 2108 + i * 72;
      mono(480, y + 42, r[0], { s: 10, ls: 1 });
      text(660, y + 43, r[1], { f: 'inter', s: 18, w: 500, fill: INK, ls: -0.36 });
      mono(1528, y + 42, '->', { s: 14, ls: 0, fill: INK, anchor: 'end' });
      line(480, y + 72, 1528, y + 72, HAIR);
    });
  });
});

// C10 reading block
g('C10-Reading-Block', () => {
  label(72, 2466, 'C10  /  READING BLOCK');
  text(72, 2580, '100', { f: 'inter', s: 96, w: 600, fill: INK, ls: -2.88, id: 'Reading-Value' });
  mono(264, 2580, 'MIN', { s: 16, ls: 1.6, fill: MUT });
  const cells = [['ASSET', 'F-101'], ['SIGNAL', 'SOAK TIME'], ['WINDOW', '90 TO 110'], ['STATUS', 'PROPOSED']];
  line(72, 2620, 772, 2620, INK);
  cells.forEach((c, i) => {
    const x = 72 + i * 176;
    cap(x, 2644, c[0]);
    mono(x, 2666, c[1], { s: 12, ls: 1.2, fill: INK });
  });
  line(72, 2688, 772, 2688, HAIR);
  notes(900, 2540, ['ONE FIGURE PER VIEW', 'VALUE  INTER TIGHT 600 96 PX', 'UNIT  MONO, BESIDE THE VALUE', 'STRIP  MONO 9 / 12 PX']);
});

// C11 buttons
g('C11-Buttons-And-Links', () => {
  label(72, 2744, 'C11  /  BUTTONS AND LINKS');
  const btn = (x, y, w, fill, stroke, tc, id) => g(id, () => {
    rect(x, y, w, 44, fill, stroke, 1, ' rx="3"', id + '-Surface');
    text(x + w / 2, y + 27, 'Request walkthrough', { f: 'dm', s: 14, w: 600, fill: tc, anchor: 'middle' });
  });
  const y0 = 2788;
  cap(72, 2776, 'PRIMARY'); btn(72, y0 + 20, 200, ORG, null, '#FFFFFF', 'Button-Primary');
  cap(312, 2776, 'SECONDARY'); btn(312, y0 + 20, 200, 'none', INK, INK, 'Button-Secondary');
  cap(552, 2776, 'ON OBSIDIAN'); rect(552, y0, 260, 84, INK, null, 1, '', 'Panel-Obsidian'); btn(572, y0 + 20, 220, '#FFFFFF', null, INK, 'Button-On-Obsidian');
  cap(852, 2776, 'ON ORANGE'); rect(852, y0, 260, 84, ORG, null, 1, '', 'Panel-Orange'); btn(872, y0 + 20, 220, '#FFFFFF', null, INK, 'Button-On-Orange');
  cap(1152, 2776, 'TEXT LINK');
  g('Text-Link', () => {
    text(1152, y0 + 47, 'How it works', { f: 'dm', s: 14, w: 600, fill: INK });
    line(1152, y0 + 54, 1241, y0 + 54, INK);
    mono(1254, y0 + 47, '->', { s: 14, ls: 0, fill: ORGT });
  });
  text(72, 2908, 'White on #F75440 is 3.3:1. Keep button labels 14px 600 or larger; consider #D9381E behind small text.', { f: 'dm', s: 12, fill: MUT });
});

// C12 FAQ
g('C12-FAQ-Row', () => {
  label(72, 2962, 'C12  /  FAQ ROW');
  const X1 = 72, X2 = 972;
  const icon = (cy, open) => { line(X2 - 20, cy, X2 - 8, cy, INK, 1.25); if (!open) line(X2 - 14, cy - 6, X2 - 14, cy + 6, INK, 1.25); };
  line(X1, 2982, X2, 2982, INK);
  text(X1, 3018, 'Does Stamped change my line on its own?', { f: 'inter', s: 18, w: 500, fill: INK, ls: -0.36 }); icon(3012, true);
  text(X1, 3046, "No. The AI proposes, your plant's own physics decides, and your team approves each change.", { f: 'dm', s: 14, fill: STEEL });
  line(X1, 3070, X2, 3070, HAIR);
  text(X1, 3106, 'What data does Stamped need?', { f: 'inter', s: 18, w: 500, fill: INK, ls: -0.36 }); icon(3100, false);
  line(X1, 3128, X2, 3128, HAIR);
  text(X1, 3164, 'How is a change tested?', { f: 'inter', s: 18, w: 500, fill: INK, ls: -0.36 }); icon(3158, false);
  line(X1, 3186, X2, 3186, HAIR);
  notes(1100, 3002, ['QUESTION  INTER TIGHT 500 18 PX', 'ANSWER  DM SANS 14 PX', 'ROW  HAIRLINE, NO BOX']);
});

const FY = 3214;
g('Board-Footer', () => {
  line(72, FY, 1528, FY);
  text(72, FY + 20, 'STAMPED BRAND SYSTEM  /  EDITABLE FIGMA ELEMENT BOARD', { f: 'mono', s: 10, fill: MUT, ls: 1 });
  text(1528, FY + 20, 'BOARD 11  /  ASSET KIT', { f: 'mono', s: 10, fill: MUT, ls: 1, anchor: 'end' });
});
add('</svg>');
let svg = out.join('\n');
const total = FY + 54;
svg = svg.replace(`height="${H}" viewBox="0 0 ${W} ${H}"`, `height="${total}" viewBox="0 0 ${W} ${total}"`).replace(`width="${W}" height="${H}"`, `width="${W}" height="${total}"`);
fs.writeFileSync(OUT, svg);
console.log('wrote', OUT, total);
