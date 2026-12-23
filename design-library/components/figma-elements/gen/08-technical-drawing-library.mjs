// Board 08: Technical drawing library. Run: node gen/08-technical-drawing-library.mjs (from design/figma-elements)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const INK = '#0B0E11', OR = '#F75440', ACT = '#C2361F', STEEL = '#334155', MUT = '#64748B', HAIR = '#E5E7EB';
const OBS_HAIR = '#262B31', OBS_MUT = '#8A94A3';
const SANS = 'Inter Tight', BODY = 'DM Sans', MONO = 'IBM Plex Mono';
const n = v => +(+v).toFixed(2);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function T(x, y, s, o = {}) {
  const { fam = MONO, w = 400, size = 9, fill = MUT, anchor, ls = 0, rot, id } = o;
  const pre = /  /.test(s) ? ' xml:space="preserve"' : '';
  return `<text${id ? ` id="${id}"` : ''} x="${n(x)}" y="${n(y)}" font-family="${fam}" font-weight="${w}" font-size="${n(size)}"${ls ? ` letter-spacing="${n(ls)}"` : ''} fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}${rot !== undefined ? ` transform="rotate(${rot} ${n(x)} ${n(y)})"` : ''}${pre}>${esc(s)}</text>`;
}
const G = (id, body, tr = '') => `<g id="${id}"${tr ? ` transform="${tr}"` : ''}>${body}</g>`;

// ---------- drawing context (colours + primitives) ----------
function ctx(ink, bg, dimc, dimt) {
  const SW = 1.25;
  const c = { ink, bg, dimc, dimt };
  c.l = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.st || ink}" stroke-width="${o.sw ?? SW}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  c.r = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${o.fill ?? bg}" stroke="${o.st || ink}" stroke-width="${o.sw ?? SW}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  c.ci = (cx, cy, r, o = {}) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${o.fill ?? bg}" stroke="${o.st || ink}" stroke-width="${o.sw ?? SW}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  c.pl = (pts, o = {}) => `<${o.open ? 'polyline' : 'polygon'} points="${pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" fill="${o.open ? 'none' : (o.fill ?? bg)}" stroke="${o.st || ink}" stroke-width="${o.sw ?? SW}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  c.pa = (d, o = {}) => `<path d="${d}" fill="${o.fill ?? 'none'}" stroke="${o.st || ink}" stroke-width="${o.sw ?? SW}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  c.hid = (x1, y1, x2, y2) => c.l(x1, y1, x2, y2, { sw: 1, dash: '4 3' });
  c.hr = (x, y, w, h) => c.r(x, y, w, h, { fill: 'none', sw: 1, dash: '4 3' });
  c.cl = (x1, y1, x2, y2) => c.l(x1, y1, x2, y2, { sw: 0.75, dash: '10 3 2 3' });
  c.thin = (x1, y1, x2, y2) => c.l(x1, y1, x2, y2, { sw: 0.75 });
  // dimension lines
  const A = 5, H = 1.7;
  c.dimH = (x1, x2, y, label, y0 = 0) => {
    const tw = label.length * 5.6 + 8, mid = (x1 + x2) / 2;
    let g = c.l(x1, y0 + 2, x1, y + 3, { st: dimc, sw: 0.75 }) + c.l(x2, y0 + 2, x2, y + 3, { st: dimc, sw: 0.75 });
    g += c.l(x1, y, mid - tw / 2, y, { st: dimc, sw: 0.75 }) + c.l(mid + tw / 2, y, x2, y, { st: dimc, sw: 0.75 });
    g += `<polygon points="${n(x1)},${n(y)} ${n(x1 + A)},${n(y - H)} ${n(x1 + A)},${n(y + H)}" fill="${dimc}"/><polygon points="${n(x2)},${n(y)} ${n(x2 - A)},${n(y - H)} ${n(x2 - A)},${n(y + H)}" fill="${dimc}"/>`;
    g += T(mid, y + 3.2, label, { size: 9, fill: dimt, anchor: 'middle' });
    return G('Dimension-Overall', g);
  };
  c.dimV = (x, y1, y2, label, x0) => {
    const tw = label.length * 5.6 + 8, mid = (y1 + y2) / 2, dir = x >= x0 ? 1 : -1;
    let g = c.l(x0 + 2 * dir, y1, x + 3 * dir, y1, { st: dimc, sw: 0.75 }) + c.l(x0 + 2 * dir, y2, x + 3 * dir, y2, { st: dimc, sw: 0.75 });
    g += c.l(x, y1, x, mid - tw / 2, { st: dimc, sw: 0.75 }) + c.l(x, mid + tw / 2, x, y2, { st: dimc, sw: 0.75 });
    g += `<polygon points="${n(x)},${n(y1)} ${n(x - H)},${n(y1 + A)} ${n(x + H)},${n(y1 + A)}" fill="${dimc}"/><polygon points="${n(x)},${n(y2)} ${n(x - H)},${n(y2 - A)} ${n(x + H)},${n(y2 - A)}" fill="${dimc}"/>`;
    g += T(x + 3.2, mid, label, { size: 9, fill: dimt, anchor: 'middle', rot: -90 });
    return G('Dimension-Overall', g);
  };
  // ISA balloon with leader to (tx,ty)
  c.bal = (cx, cy, tag, num, tx, ty) => {
    const R = 12, dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    let g = c.l(cx + ux * R, cy + uy * R, tx, ty, { sw: 0.75 });
    g += `<circle cx="${n(tx)}" cy="${n(ty)}" r="1.4" fill="${ink}"/>`;
    g += c.ci(cx, cy, R, { sw: 1 }) + c.l(cx - R, cy, cx + R, cy, { sw: 1 });
    g += T(cx, cy - 3, tag, { size: 7.5, w: 500, fill: ink, anchor: 'middle' }) + T(cx, cy + 8.6, num, { size: 7.5, w: 500, fill: ink, anchor: 'middle' });
    return G(`Balloon-${tag}-${num}`, g);
  };
  // link (rounded-ish bar) between two points
  c.link = (x1, y1, x2, y2, w) => {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), px = -dy / d * w / 2, py = dx / d * w / 2;
    return c.pl([[x1 + px, y1 + py], [x2 + px, y2 + py], [x2 - px, y2 - py], [x1 - px, y1 - py]]);
  };
  return c;
}

// ---------- equipment ----------
// each returns { obj, hid, cen, dim, bal } strings, local coords: ground y=0, centre x=0

function furnace(c, o = {}) {
  const { l, r, ci, pl, hr, cl, thin } = c;
  let obj = l(-136, 0, 136, 0);
  [-112, -56, 0, 56, 112].forEach(x => obj += r(x - 6, -16, 12, 16));
  obj += r(-126, -22, 252, 6) + r(-120, -84, 240, 62) + r(-124, -90, 248, 6);
  [-70, -30, 10, 40].forEach(x => obj += r(x - 2, -84, 4, 62));
  // door with lifting gear
  obj += r(-112, -74, 38, 46) + r(-107, -69, 28, 36, { sw: 1 }) + r(-100, -52, 14, 3, { sw: 1 });
  obj += l(-93, -74, -93, -98, { sw: 0.75 }) + ci(-93, -102, 4.5) + r(-112, -90, 38, 0.01, { sw: 0 });
  // burners
  [-46, 4, 60].forEach(x => obj += r(x - 8, -66, 16, 18) + ci(x, -57, 4.2, { sw: 1 }) + r(x - 3, -72, 6, 6, { sw: 1 }));
  // flue stack
  obj += r(86, -150, 20, 60) + r(82, -154, 28, 4) + r(80, -96, 32, 6);
  const hid = c.hr(-114, -58, 36, 12) + c.hr(-64, -58, 36, 12) + c.hr(-14, -58, 36, 12) + c.hid(-114, -46, 114, -46);
  const cen = cl(-132, -53, 132, -53);
  const dim = c.dimH(-126, 126, 24, '4 200');
  const bal = c.bal(24, -114, 'TT', '101', 24, -90) + c.bal(136, -124, 'AT', '102', 106, -124);
  return { obj, hid, cen, dim, bal };
}

function quench(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  let obj = l(-136, 0, 136, 0);
  // gantry
  obj += r(-124, -156, 10, 156) + r(114, -156, 10, 156) + r(-132, -6, 26, 6) + r(106, -6, 26, 6);
  obj += r(-124, -166, 248, 10);
  obj += r(-18, -150, 36, 12) + ci(-9, -144, 3, { sw: 1 }) + ci(9, -144, 3, { sw: 1 }); // trolley
  // tank
  obj += r(-84, -14, 12, 14) + r(72, -14, 12, 14);
  obj += r(-96, -80, 192, 66) + r(-102, -86, 204, 6);
  // liquid
  let wv = 'M-92 -66'; for (let x = -92; x < 88; x += 12) wv += 'q3 -3 6 0q3 3 6 0';
  obj += pa(wv, { sw: 0.75 });
  // raised basket and hoist rope
  obj += l(-6, -138, -6, -112, { sw: 0.75 }) + l(6, -138, 6, -112, { sw: 0.75 });
  obj += l(-6, -112, -30, -100, { sw: 0.75 }) + l(6, -112, 30, -100, { sw: 0.75 });
  obj += r(-34, -102, 68, 16);
  [-22, -10, 2, 14, 26].forEach(x => obj += l(x, -102, x, -86, { sw: 0.75 }));
  obj += pl([[-34, -86], [34, -86], [34, -100], [-34, -100]], { open: true, sw: 0 });
  // side nozzle
  obj += r(96, -52, 14, 14) + r(110, -56, 5, 22);
  const hid = c.hr(-34, -62, 68, 30) + c.hid(0, -86, 0, -62);
  const cen = cl(0, -176, 0, -62);
  const dim = c.dimH(-96, 96, 24, '3 100');
  const bal = c.bal(-62, -134, 'LT', '201', -62, -80) + c.bal(62, -134, 'TT', '202', 62, -80);
  return { obj, hid, cen, dim, bal };
}

function mill(c) {
  const { l, r, ci, pl, hr, cl, thin } = c;
  let obj = l(-92, 0, 164, 0);
  obj += r(-84, -14, 238, 14); // foundation bedplate
  obj += r(-78, -22, 150, 8);
  // housings
  obj += r(-64, -148, 24, 126) + r(40, -148, 24, 126) + r(-64, -150, 128, 12);
  // roll chocks
  [[-124, -96], [-96, -78], [-78, -60], [-60, -32]].forEach(([a, b]) => { obj += r(-60, a + 2, 16, b - a - 4, { sw: 1 }) + r(44, a + 2, 16, b - a - 4, { sw: 1 }); });
  // rolls
  obj += r(-40, -124, 80, 28) + r(-40, -96, 80, 18) + r(-40, -78, 80, 18) + r(-40, -60, 80, 28);
  // necks beyond housings on non-drive side
  [-110, -87, -69, -46].forEach(y => obj += r(-76, y - 3, 12, 6, { sw: 1 }));
  // screwdown
  obj += r(-16, -170, 32, 20) + l(-16, -160, 16, -160, { sw: 1 });
  // spindles
  [-87, -69].forEach(y => {
    obj += r(64, y - 4, 10, 8, { sw: 1 }) + r(74, y - 2.5, 40, 5) + r(114, y - 4, 10, 8, { sw: 1 });
  });
  // pinion stand / gearbox + motor stub
  obj += r(124, -118, 32, 84) + r(130, -108, 20, 64, { sw: 1 });
  obj += r(124, -32, 40, 18);
  const hid = c.hid(-40, -78, 40, -78);
  const cen = cl(-84, -78, 160, -78) + cl(0, -176, 0, -20);
  const dim = c.dimH(-76, 164, 24, '5 800');
  const bal = c.bal(-100, -140, 'VT', '301', -64, -130) + c.bal(150, -150, 'ST', '302', 140, -118);
  return { obj, hid, cen, dim, bal };
}

function press(c) {
  const { l, r, ci, pl, hr, cl } = c;
  let obj = l(-136, 0, 136, 0);
  obj += r(-120, -22, 240, 22) + r(-92, -42, 184, 20);
  // columns
  obj += r(-108, -130, 14, 88) + r(94, -130, 14, 88);
  [-108, 94].forEach(x => obj += r(x - 3, -136, 20, 6, { sw: 1 }));
  // crosshead
  obj += r(-120, -150, 240, 20);
  // cylinder
  obj += r(-30, -182, 60, 32) + r(-22, -190, 44, 8) + r(-8, -196, 16, 6);
  // slide and guides
  obj += r(-100, -92, 200, 14) + r(-116, -98, 18, 26, { sw: 1 }) + r(98, -98, 18, 26, { sw: 1 });
  // ram
  obj += r(-16, -130, 32, 38);
  // dies
  obj += r(-50, -78, 100, 12) + r(-52, -54, 104, 12);
  // hydraulic stub
  obj += r(30, -174, 28, 8) + r(58, -178, 5, 16);
  const hid = c.hr(-16, -180, 32, 50) + c.hid(-16, -150, 16, -150);
  const cen = cl(0, -204, 0, -22);
  const dim = c.dimH(-120, 120, 24, '2 400');
  const bal = c.bal(-72, -166, 'ZT', '402', -108, -120) + c.bal(98, -200, 'PT', '401', 63, -172);
  return { obj, hid, cen, dim, bal, top: -214 };
}

function cnc(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  let obj = l(-136, 0, 136, 0);
  [-114, 14, 90].forEach(x => obj += r(x, -10, 16, 10, { sw: 1 }));
  obj += r(-128, -142, 176, 132) + r(-128, -150, 176, 8);
  // window
  obj += r(-108, -128, 130, 88, { fill: c.bg }) + r(-102, -122, 118, 76, { sw: 0.75 });
  // door handle and rail
  obj += r(-116, -92, 4, 24, { sw: 1 }) + l(-128, -34, 48, -34, { sw: 0.75 });
  // interior: column, spindle head, tool, table, workpiece
  obj += r(-50, -122, 50, 14, { sw: 1 }) + r(-40, -108, 30, 24) + r(-32, -84, 14, 12) + l(-26, -72, -26, -54, { sw: 1 }) + pl([[-28, -72], [-24, -72], [-25, -54], [-27, -54]], { sw: 0.75 });
  obj += r(-96, -52, 108, 8) + r(-86, -46, 88, 6, { sw: 1 }) + r(-62, -68, 40, 16) + l(-62, -62, -22, -62, { sw: 0.75 });
  // beacon on roof
  obj += r(-100, -166, 14, 16) + r(-98, -172, 10, 6, { sw: 1 });
  // control cabinet
  obj += r(54, -154, 64, 142) + r(60, -140, 52, 38, { sw: 1 }) + r(64, -134, 44, 26, { sw: 0.75 });
  [-92, -86, -80].forEach(y => obj += l(64, y, 108, y, { sw: 0.75 }));
  obj += ci(70, -62, 3, { sw: 1 }) + ci(82, -62, 3, { sw: 1 }) + ci(94, -62, 3, { sw: 1 });
  [-44, -38, -32, -26, -20].forEach(y => obj += l(64, y, 108, y, { sw: 0.75 }));
  const cen = cl(-26, -150, -26, -36);
  const dim = c.dimH(-128, 118, 24, '2 900');
  const bal = c.bal(-56, -190, 'VT', '501', -26, -150) + c.bal(146, -118, 'ST', '502', 118, -100);
  return { obj, hid: '', cen, dim, bal, top: -190 };
}

function pump(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  let obj = l(-146, 0, 146, 0);
  obj += r(-136, -10, 272, 10) + r(-126, -18, 252, 8);
  // motor
  obj += r(-120, -30, 20, 12, { sw: 1 }) + r(-62, -30, 20, 12, { sw: 1 });
  obj += r(-122, -86, 82, 56) + r(-134, -80, 12, 44);
  for (let x = -112; x <= -50; x += 8) obj += l(x, -84, x, -32, { sw: 0.75 });
  obj += r(-96, -102, 28, 16) + r(-90, -108, 16, 6, { sw: 1 });
  // shaft + coupling guard
  obj += r(-40, -62, 12, 8, { sw: 1 }) + pl([[-42, -76], [-6, -76], [-6, -36], [-42, -36]]) + l(-42, -48, -6, -48, { sw: 0.75 });
  // bearing housing and pedestal
  obj += r(-6, -68, 20, 36) + r(0, -32, 10, 14);
  // volute casing
  obj += r(22, -26, 44, 8, { sw: 1 }) + ci(46, -60, 30) + ci(46, -60, 15, { sw: 1 });
  // discharge nozzle (up) and suction nozzle (right)
  obj += r(36, -122, 20, 40) + r(30, -130, 32, 8) + ci(40, -126, 1.4, { fill: c.ink, sw: 0 }) + ci(52, -126, 1.4, { fill: c.ink, sw: 0 });
  obj += r(74, -72, 22, 24) + r(96, -80, 8, 40);
  const hid = c.hid(-40, -58, -8, -58) + c.hid(6, -58, 24, -58);
  const cen = cl(-140, -58, 112, -58) + cl(46, -140, 46, -26);
  const dim = c.dimH(-136, 136, 24, '2 200');
  const bal = c.bal(86, -152, 'PT', '601', 56, -128) + c.bal(-80, -140, 'VT', '602', -80, -86);
  return { obj, hid, cen, dim, bal, top: -152 };
}

function hx(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  let obj = l(-136, 0, 136, 0);
  // saddles
  [[-70, -44], [30, 56]].forEach(([a, b]) => { obj += r(a - 8, -8, b - a + 16, 8) + pl([[a, -32], [b, -32], [b - 6, -8], [a + 6, -8]]); });
  // nozzles first (behind shell)
  obj += r(-50, -104, 20, 28) + r(-56, -110, 32, 6);           // shell inlet (top)
  obj += r(0, -34, 20, 26) + r(-6, -8, 32, 6);                  // shell outlet (bottom)
  obj += r(-108, -100, 16, 24) + r(-112, -106, 24, 6);          // channel nozzle
  // shell, flanges, channel, bonnet
  obj += r(-86, -76, 156, 46);
  obj += r(-112, -76, 26, 46) + r(-92, -82, 8, 58);
  obj += r(-120, -80, 8, 54);
  obj += r(70, -82, 8, 58);
  obj += pa('M78 -76 A22 23 0 0 1 78 -30', { fill: c.bg });
  obj += r(80, -22, 0.01, 0.01, { sw: 0 });
  // support lugs / lifting lug
  obj += r(-6, -80, 8, 4, { sw: 1 });
  const hid = c.hid(-84, -66, 70, -66) + c.hid(-84, -53, 70, -53) + c.hid(-84, -40, 70, -40) + l(-40, -76, -40, -30, { sw: 1, dash: '4 3' }) + l(10, -76, 10, -30, { sw: 1, dash: '4 3' });
  const cen = cl(-128, -53, 108, -53);
  const dim = c.dimH(-120, 100, 24, '4 800');
  const bal = c.bal(-100, -138, 'TT', '701', -100, -106) + c.bal(-40, -140, 'PT', '702', -40, -110);
  return { obj, hid, cen, dim, bal, top: -152 };
}

function column(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  let obj = l(-120, 0, 120, 0);
  obj += r(-26, -5, 52, 5) + r(-18, -26, 36, 21);
  // shell + heads
  obj += pa('M-19 -150 A19 9 0 0 1 19 -150 L19 -26 A19 9 0 0 1 -19 -26 Z', { fill: c.bg });
  obj += r(-19, -150, 38, 124, { fill: 'none' });
  // overhead nozzle
  obj += r(-5, -170, 10, 12) + r(-9, -174, 18, 4);
  // left nozzles: reflux, feed, reboiler return
  [[-128, 'a'], [-86, 'b'], [-36, 'c']].forEach(([y]) => { obj += r(-38, y - 5, 19, 10) + r(-42, y - 9, 4, 18); });
  // right: manway
  obj += r(19, -98, 10, 18) + r(29, -102, 4, 26);
  // ladder along right side
  obj += l(24, -122, 24, 0, { sw: 1 }) + l(32, -122, 32, 0, { sw: 1 });
  // handled below with rungs
  for (let y = -6; y > -122; y -= 8) obj += l(24, y, 32, y, { sw: 0.75 });
  // platforms and handrails
  [-64, -122].forEach(y => { obj += r(19, y, 36, 3); obj += l(55, y, 55, y - 20, { sw: 1 }) + l(36, y - 20, 55, y - 20, { sw: 1 }) + l(36, y - 10, 55, y - 10, { sw: 0.75 }); });
  const hid = [-136, -124, -112, -100, -88, -76, -64, -52, -40].map(y => l(-19, y, 19, y, { sw: 1, dash: '4 3' }) + l(-19 + (y % 24 === 0 ? 8 : 24), y, -19 + (y % 24 === 0 ? 8 : 24), y + 6, { sw: 0.75, dash: '4 3' })).join('');
  const cen = cl(0, -184, 0, -26);
  const dim = c.dimV(80, 0, -170, 'H 24 000', 0);
  const bal = c.bal(-80, -108, 'TT', '801', -19, -102) + c.bal(-80, -62, 'LT', '802', -19, -56);
  return { obj, hid, cen, dim, bal, top: -184 };
}

function kiln(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  const th = 3.5, tn = Math.tan(th * Math.PI / 180), ya = x => -64 + x * tn;
  let obj = l(-142, 0, 166, 0);
  // two stepped concrete support piers + trunnion rollers tangent to riding rings
  [-56, 56].forEach(xt => {
    const yt = ya(xt), cy = yt + 31, top = cy + 9;
    obj += r(xt - 36, -6, 72, 6); // foundation pad
    obj += pl([[xt - 30, -6], [xt + 30, -6], [xt + 22, top], [xt - 22, top]]); // concrete pier
    obj += r(xt - 24, top - 4, 48, 4, { sw: 1 }); // steel sole plate
    // twin trunnion rollers + pillow blocks
    [-16, 16].forEach(dx => {
      obj += ci(xt + dx, cy, 8) + ci(xt + dx, cy, 2.5, { sw: 1 });
      obj += r(xt + dx - 5, cy + 4, 10, top - 4 - (cy + 4), { sw: 0.9 });
    });
  });
  // drive station plinth, gearbox, pinion and finned drive motor
  obj += r(-46, -5, 66, 5); // drive plinth
  obj += ci(1, -24, 6, { sw: 1 }) + ci(1, -24, 2, { sw: 0.75 }); // drive pinion
  obj += r(-11, -22, 24, 17) + r(-7, -18, 16, 9, { sw: 0.75 }); // helical reducer
  obj += r(-42, -19, 26, 14) + r(-16, -15, 5, 6, { sw: 1 }); // motor + coupling
  [-38, -34, -30, -26, -22].forEach(x => obj += l(x, -19, x, -5, { sw: 0.75 })); // cooling fins
  // rotating kiln drum, shell welds, riding rings (tyres) and central girth gear
  let rot = r(-96, -82, 192, 36);
  [-74, -40, -16, 18, 44, 76].forEach(x => rot += l(x, -82, x, -46, { sw: 0.75 }));
  [-56, 56].forEach(xt => {
    rot += r(xt - 7, -90, 14, 52) + l(xt - 3, -90, xt - 3, -38, { sw: 0.75 }) + l(xt + 3, -90, xt + 3, -38, { sw: 0.75 });
  });
  rot += r(-6, -93, 14, 58, { sw: 1.1 }); // girth gear
  for (let y = -89; y <= -39; y += 5) rot += l(-6, y, 8, y, { sw: 0.65 }); // gear teeth
  obj += G('Drum-Rotating-Group', rot, `rotate(${th} 0 -64)`);
  // feed-end smoke chamber, legs, preheater feed chute & flanged exhaust duct
  obj += r(-124, -104, 28, 72) + r(-122, -32, 6, 32) + r(-104, -32, 6, 32);
  obj += pl([[-136, -142], [-108, -142], [-115, -122], [-129, -122]]) + r(-127, -122, 10, 18); // feed hopper
  obj += r(-110, -148, 12, 44) + r(-114, -152, 20, 4); // flanged exhaust riser
  // firing hood, clinker cooler throat & burner lance
  obj += r(94, -84, 34, 66) + r(104, -68, 12, 10, { sw: 0.9 }); // firing hood + sight port
  obj += pl([[96, -18], [126, -18], [120, 0], [102, 0]]); // clinker cooler chute
  obj += r(128, -59, 28, 8) + r(126, -65, 4, 20) + r(150, -68, 6, 26, { sw: 0.9 }); // burner lance + manifold
  const hid = G('Refractory-Lining', `<g transform="rotate(${th} 0 -64)">${c.hid(-94, -77, 94, -77) + c.hid(-94, -51, 94, -51)}</g>`) + c.hid(-124, -82, -96, -78) + c.hid(96, -55, 124, -55);
  const cen = G('Axis', `<g transform="rotate(${th} 0 -64)">${cl(-126, -64, 134, -64)}</g>`);
  const dim = c.dimH(-136, 156, 24, '38 000');
  const bal = c.bal(-22, -142, 'TT', '901', -22, -90) + c.bal(136, -116, 'FT', '902', 138, -59);
  return { obj, hid, cen, dim, bal };
}

function tower(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  let obj = l(-136, 0, 136, 0);
  // basin and casing
  obj += r(-96, -26, 192, 26) + r(-100, -30, 200, 4);
  obj += r(-80, -124, 160, 94);
  [-80, -27, 26, 76].forEach(x => obj += r(x - 3, -124, 6, 94, { sw: 1 }));
  // louvres
  let lv = '';
  for (let y = -40; y >= -92; y -= 7) for (let x = -72; x < 72; x += 16) { if (Math.abs(x + 8 - (-27)) < 6 || Math.abs(x + 8 - 26) < 6) continue; lv += `M${x} ${y}L${x + 13} ${y - 4}`; }
  obj += pa(lv, { sw: 0.75 });
  // deck and fan stack
  obj += r(-86, -132, 172, 8) + pl([[-50, -132], [-36, -166], [36, -166], [50, -132]]) + r(-40, -172, 80, 6);
  // fan hub, blades, drive shaft and motor
  obj += r(-5, -156, 10, 12) + r(54, -158, 28, 26) + r(40, -148, 14, 6, { sw: 1 });
  // inlet / outlet pipes
  obj += r(-116, -112, 36, 9) + r(-118, -118, 5, 21) + r(96, -18, 28, 10) + r(124, -22, 5, 18);
  const hid = c.hid(-34, -150, 34, -150) + c.hr(-72, -118, 144, 14) + c.hid(0, -144, 0, -104);
  const cen = cl(0, -190, 0, -30);
  const dim = c.dimH(-100, 100, 24, '6 400');
  const bal = c.bal(-110, -146, 'TT', '1001', -98, -112) + c.bal(112, -160, 'VT', '1002', 78, -148);
  return { obj, hid, cen, dim, bal, top: -190 };
}

function conveyor(c) {
  const { l, r, ci, pl, hr, cl, thin, pa } = c;
  const th = 13, rad = th * Math.PI / 180, cs = Math.cos(rad), sn = Math.sin(rad), tx = -114, ty = -30, LEN = 212;
  const w = (x, y) => [tx + x * cs + y * sn, ty - x * sn + y * cs];
  let obj = l(-142, 0, 150, 0);
  // structural steel trestle bents with concrete anchor pads and X-bracing
  [36, 108, 178].forEach(x => {
    const [X, Y] = w(x, 26);
    const midY = Y * 0.52;
    obj += r(X - 13, -5, 26, 5); // concrete pad
    obj += l(X - 7, Y, X - 7, -5, { sw: 1.25 }) + l(X + 7, Y, X + 7, -5, { sw: 1.25 });
    obj += l(X - 7, midY, X + 7, midY, { sw: 0.9 }); // horizontal tie
    obj += l(X - 7, -5, X + 7, midY, { sw: 0.75 }) + l(X + 7, -5, X - 7, midY, { sw: 0.75 });
    obj += l(X - 7, midY, X + 7, Y, { sw: 0.75 }) + l(X + 7, midY, X - 7, Y, { sw: 0.75 });
  });
  let g = '';
  // Pratt steel gallery truss (stringers + bottom chord + posts + diagonals)
  g += l(-4, 8, LEN + 4, 8, { sw: 1.25 }) + l(-4, 26, LEN + 4, 26, { sw: 1.25 });
  for (let x = -4; x <= LEN + 4; x += 18) {
    g += l(x, 8, x, 26, { sw: 0.85 });
    if (x + 18 <= LEN + 4) g += l(x, 26, x + 18, 8, { sw: 0.75 });
  }
  // top carrying belt and return belt runs
  g += l(0, -10.5, LEN, -10.5, { sw: 1.35 }); // carrying belt
  g += l(0, 10.5, LEN, 10.5, { sw: 1.0 }); // return belt
  // carrying idler stands mounted on top stringer
  for (let x = 28; x <= 192; x += 20) {
    g += l(x, 8, x, -7.5, { sw: 0.85 }) + ci(x, -8, 2.4, { sw: 0.9 });
  }
  // return idler rollers below return belt
  [44, 92, 140, 184].forEach(x => {
    g += ci(x, 13.2, 2.4, { sw: 0.9 }) + l(x, 15.6, x, 20, { sw: 0.75 });
  });
  // tail pulley + screw take-up frame
  g += r(-19, -5, 19, 10, { sw: 0.9 }) + ci(0, 0, 10.5) + ci(0, 0, 3, { sw: 1 });
  // head pulley + bearing housing + shaft-mounted gearmotor
  g += ci(LEN, 0, 11.5) + ci(LEN, 0, 6.5, { sw: 0.9 }) + ci(LEN, 0, 2.5, { sw: 1 });
  g += r(LEN - 10, -29, 24, 15) + l(LEN - 5, -29, LEN - 5, -14, { sw: 0.75 }) + l(LEN, -29, LEN, -14, { sw: 0.75 }) + l(LEN + 5, -29, LEN + 5, -14, { sw: 0.75 });
  // head discharge hood & chute
  g += pl([[LEN - 2, -16], [LEN + 22, -16], [LEN + 28, 16], [LEN + 12, 16], [LEN + 10, 8], [LEN - 2, 8]]);
  // skirted feed hopper at tail
  g += pl([[10, -54], [58, -54], [48, -24], [20, -24]]) + r(16, -24, 38, 13.5);
  // material burden profile riding on carrying belt
  g += pa('M54 -10.5 L62 -19.5 L194 -19.5 L206 -10.5', { sw: 0.95 });
  for (let x = 68; x <= 188; x += 12) g += l(x, -19.5, x - 5, -10.5, { sw: 0.65 });
  obj += G('Belt-Group', g, `translate(${tx} ${ty}) rotate(${-th})`);
  const hid = '';
  const cen = G('Axis', `<g transform="translate(${tx} ${ty}) rotate(${-th})">${cl(-24, 0, LEN + 36, 0)}</g>`);
  const [bx, by] = w(104, -19.5), [mx, my] = w(LEN + 2, -29);
  const dim = c.dimH(-136, 142, 24, '12 500');
  const bal = c.bal(bx - 10, -132, 'WT', '1102', bx, by) + c.bal(mx + 6, -132, 'ST', '1101', mx, my);
  return { obj, hid, cen, dim, bal, top: -144 };
}

function robot(c) {
  const { l, r, ci, pl, hr, cl, thin, pa, link } = c;
  let obj = l(-100, 0, 160, 0);
  obj += r(-38, -8, 76, 8) + [-30, 30].map(x => r(x - 3, -12, 6, 4, { sw: 1 })).join('');
  obj += r(-17, -52, 34, 44);
  obj += r(-25, -78, 50, 26) + l(-25, -64, 25, -64, { sw: 0.75 });
  // lower arm, elbow, forearm
  obj += link(12, -94, 26, -158, 22);
  obj += ci(12, -94, 15) + ci(12, -94, 5, { sw: 1 });
  obj += ci(26, -158, 13) + ci(26, -158, 4.5, { sw: 1 });
  obj += link(26, -158, 104, -148, 18);
  obj += r(94, -160, 18, 24) + ci(103, -148, 5, { sw: 1 });
  // wrist and tool
  obj += r(112, -154, 18, 12) + r(130, -160, 4, 24) + r(134, -156, 12, 16) + r(146, -158, 14, 4, { sw: 1 }) + r(146, -142, 14, 4, { sw: 1 });
  const hid = '';
  const cen = cl(0, -130, 0, 0) + cl(-14, -94, 40, -94);
  const dim = c.dimH(-38, 160, 24, '1 850');
  const bal = c.bal(-56, -138, 'ZT', '1201', -3, -78) + c.bal(60, -190, 'TT', '1202', 15, -110);
  return { obj, hid, cen, dim, bal, top: -208 };
}

// ---------- compose a drawing group ----------
function drawing(id, c, fn, opt = {}) {
  const d = fn(c);
  let g = G('Object-Lines', d.obj);
  if (d.hid) g += G('Hidden-Lines', d.hid);
  g += G('Centrelines', d.cen);
  if (opt.dim !== false) g += d.dim;
  if (opt.bal !== false) g += G('Instrument-Balloons', opt.balFn ? opt.balFn(d.bal) : d.bal);
  return g;
}

// ---------- furniture helpers ----------
function triTag(id, cx, cy, sz, st, sw, letter, fill, lcol, mono = MONO) {
  const h = sz * 0.866;
  return G(id, `<polygon points="${n(cx)},${n(cy - h * 0.62)} ${n(cx + sz / 2)},${n(cy + h * 0.38)} ${n(cx - sz / 2)},${n(cy + h * 0.38)}" fill="${fill}" stroke="${st}" stroke-width="${n(sw)}"/>` + T(cx, cy + h * 0.30, letter, { w: 500, size: sz * 0.5, fill: lcol, anchor: 'middle' }));
}
function cloud(x, y, w, h, chord, sw, col = OR) {
  const nx = Math.round(w / chord), ny = Math.round(h / chord), sx = w / nx, sy = h / ny, r = n(chord * 0.62);
  let d = `M${n(x)} ${n(y)}`;
  for (let i = 1; i <= nx; i++) d += `A${r} ${r} 0 0 1 ${n(x + i * sx)} ${n(y)}`;
  for (let i = 1; i <= ny; i++) d += `A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + i * sy)}`;
  for (let i = 1; i <= nx; i++) d += `A${r} ${r} 0 0 1 ${n(x + w - i * sx)} ${n(y + h)}`;
  for (let i = 1; i <= ny; i++) d += `A${r} ${r} 0 0 1 ${n(x)} ${n(y + h - i * sy)}`;
  return `<path id="Revision-Cloud" d="${d}Z" fill="none" stroke="${col}" stroke-width="${n(sw)}" stroke-linejoin="round"/>`;
}
const LN = (x1, y1, x2, y2, sw = 1, st = INK, dash) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${st}" stroke-width="${n(sw)}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const RC = (x, y, w, h, fill = 'none', st = INK, sw = 1.25) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`;
const plus = (x, y, col = INK, a = 4) => `<path d="M${n(x - a)} ${n(y)}H${n(x + a)}M${n(x)} ${n(y - a)}V${n(y + a)}" fill="none" stroke="${col}" stroke-width="0.75"/>`;
const arrow = (x1, y1, x2, y2, col = INK, sw = 1, len = 6, hw = 2.2) => {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  const bx = x2 - ux * len, by = y2 - uy * len;
  return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(bx)}" y2="${n(by)}" stroke="${col}" stroke-width="${sw}"/><polygon points="${n(x2)},${n(y2)} ${n(bx - uy * hw)},${n(by + ux * hw)} ${n(bx + uy * hw)},${n(by - ux * hw)}" fill="${col}"/>`;
};
const STAMP = 'M-45.33 -146.16 L-44.22 -128.04 L-18.12 -105.21 L-0.05 -48.90 L46.61 -129.29 L46.57 -145.02ZM71.30 -135.40 L59.27 -121.80 L61.58 -87.20 L34.54 -34.61 L124.37 -58.46 L135.47 -69.61ZM146.16 -45.33 L128.04 -44.22 L105.21 -18.12 L48.90 -0.05 L129.29 46.61 L145.02 46.57ZM135.40 71.30 L121.80 59.27 L87.20 61.58 L34.61 34.54 L58.46 124.37 L69.61 135.47ZM45.33 146.16 L44.22 128.04 L18.12 105.21 L0.05 48.90 L-46.61 129.29 L-46.57 145.02ZM-71.30 135.40 L-59.27 121.80 L-61.58 87.20 L-34.54 34.61 L-124.37 58.46 L-135.47 69.61ZM-146.16 45.33 L-128.04 44.22 L-105.21 18.12 L-48.90 0.05 L-129.29 -46.61 L-145.02 -46.57ZM-135.40 -71.30 L-121.80 -59.27 L-87.20 -61.58 L-34.61 -34.54 L-58.46 -124.37 L-69.61 -135.47Z';

// ---------- build ----------
const W = 1600, X0 = 72, X1 = 1528, COLW = 364, ROWH = 316, LIBY = 112;
const DATA = [
  ['F-101', 'REHEAT FURNACE', 'STEEL / HEAT TREATMENT', furnace, 0, 'furnace'],
  ['T-101', 'QUENCH TANK WITH HOIST', 'STEEL / HEAT TREATMENT', quench, 0, 'quench-tank'],
  ['RM-101', 'ROLLING MILL STAND', 'STEEL / HOT ROLLING', mill, -34, 'rolling-mill-stand'],
  ['HP-101', 'HYDRAULIC PRESS', 'AUTOMOTIVE / FORMING', press, 0, 'hydraulic-press'],
  ['M-101', 'CNC MACHINING CENTRE', 'AUTOMOTIVE / MACHINING', cnc, -20, 'cnc-machining-centre'],
  ['P-101', 'CENTRIFUGAL PUMP', 'CHEMICALS / UTILITIES', pump, 0, 'centrifugal-pump'],
  ['E-101', 'SHELL-AND-TUBE EXCHANGER', 'CHEMICALS / HEAT TRANSFER', hx, 8, 'shell-and-tube-exchanger'],
  ['C-101', 'DISTILLATION COLUMN', 'CHEMICALS / SEPARATION', column, -8, 'distillation-column'],
  ['K-101', 'ROTARY KILN', 'CEMENT / PYROPROCESSING', kiln, -10, 'rotary-kiln'],
  ['CT-101', 'INDUCED-DRAFT COOLING TOWER', 'CEMENT / UTILITIES', tower, 0, 'cooling-tower'],
  ['CV-101', 'BELT CONVEYOR', 'CEMENT / MATERIAL HANDLING', conveyor, 0, 'belt-conveyor'],
  ['R-101', 'SIX-AXIS ROBOT', 'AUTOMOTIVE / ASSEMBLY', robot, -30, 'six-axis-robot'],
];
const parts = [];
const idx = (i) => String(i + 1).padStart(2, '0') + ' / 12';

// header
parts.push(G('Board-Header-08  /  DRAWINGS',
  `<text id="Board-Index" x="72" y="64" font-family="IBM Plex Mono" font-weight="400" font-size="12" fill="#F75440" letter-spacing="1.2" xml:space="preserve">08  /  DRAWINGS</text>` +
  `<text id="Board-Title" x="222" y="65" font-family="Inter Tight" font-weight="600" font-size="22" fill="#0B0E11" letter-spacing="-0.4">Technical drawing library: plant equipment in the Stamped line style</text>` +
  `<text id="Board-Meta" x="1528" y="64" font-family="IBM Plex Mono" font-weight="400" font-size="11" fill="#64748B" letter-spacing="1.1" text-anchor="end">ASSET KIT</text>` +
  LN(72, 86, 1528, 86, 1, HAIR)));

// library grid
{
  let g = '';
  for (let j = 0; j <= 3; j++) g += LN(X0, LIBY + j * ROWH, X1, LIBY + j * ROWH, 1, HAIR);
  for (let i = 1; i <= 3; i++) g += LN(X0 + i * COLW, LIBY, X0 + i * COLW, LIBY + 3 * ROWH, 1, HAIR);
  let pm = '';
  for (let j = 0; j <= 3; j++) for (let i = 0; i <= 4; i++) pm += plus(X0 + i * COLW, LIBY + j * ROWH);
  parts.push(G('Library-Grid', g) + G('Registration-Marks', pm));
  let cells = '';
  DATA.forEach((d, k) => {
    const col = k % 4, row = Math.floor(k / 4), x0 = X0 + col * COLW, y0 = LIBY + row * ROWH;
    const c = ctx(INK, '#FFFFFF', MUT, STEEL);
    const dr = drawing(d[5], c, d[3]);
    let cell = G(`Drawing-${d[5]}`, dr, `translate(${n(x0 + COLW / 2 + d[4])} ${n(y0 + 226)})`);
    cell += G('Label-Row', T(x0 + 24, y0 + 280, idx(k), { size: 10, fill: ACT, w: 500, ls: 1 }) + T(x0 + 84, y0 + 280, `${d[0]}  /  ${d[1]}`, { size: 10, fill: INK, w: 400, ls: 1 }) + T(x0 + 84, y0 + 296, d[2], { size: 8.5, fill: MUT, ls: 0.85 }));
    cells += G(`Cell-${String(k + 1).padStart(2, '0')}-${d[5]}`, cell);
  });
  parts.push(G('Equipment-Library', cells));
}

// furniture strip
const FY = LIBY + 3 * ROWH + 40; // 1064
{
  let g = T(72, FY + 10, 'DRAWING FURNITURE', { size: 10, fill: ACT, w: 500, ls: 1 });
  g += T(72, FY + 40, 'Parts for sheets, decks and the website', { fam: SANS, w: 600, size: 20, fill: INK, ls: -0.4 });
  const CY = FY + 62, CH = 156;
  let grid = '';
  for (let j = 0; j <= 2; j++) grid += LN(X0, CY + j * CH, X1, CY + j * CH, 1, HAIR);
  for (let i = 1; i <= 3; i++) grid += LN(X0 + i * COLW, CY, X0 + i * COLW, CY + 2 * CH, 1, HAIR);
  let pm = '';
  for (let j = 0; j <= 2; j++) for (let i = 0; i <= 4; i++) pm += plus(X0 + i * COLW, CY + j * CH);
  g += G('Furniture-Grid', grid) + G('Registration-Marks', pm);
  const cell = (k, label, body) => {
    const col = k % 4, row = Math.floor(k / 4), x0 = X0 + col * COLW, y0 = CY + row * CH;
    return G(`Furniture-${k + 1}-${label.replace(/[^A-Za-z]+/g, '-')}`, T(x0 + 24, y0 + 26, `F${k + 1}  /  ${label}`, { size: 9, fill: MUT, ls: 0.9 }) + body(x0, y0));
  };
  // F1 title block
  g += cell(0, 'TITLE BLOCK', (x0, y0) => {
    const bx = x0 + 32, by = y0 + 48, w = 300, rh = 34, cw = w / 3;
    let b = RC(bx, by, w, rh * 2, '#FFFFFF') + LN(bx, by + rh, bx + w, by + rh, 1.25) + LN(bx + cw, by, bx + cw, by + 2 * rh, 1.25) + LN(bx + 2 * cw, by, bx + 2 * cw, by + 2 * rh, 1.25);
    [['DWG NO', 'STP-0114'], ['REV', 'B'], ['SCALE', 'NTS'], ['CHECKED', 'PHYSICS'], ['APPROVED', 'PLANT HEAD'], ['DATE', '21 DEC 2026']].forEach((q, i) => {
      const cx = bx + (i % 3) * cw + 8, cy = by + Math.floor(i / 3) * rh;
      b += T(cx, cy + 12, q[0], { size: 7, fill: MUT, ls: 0.7 }) + T(cx, cy + rh - 8, q[1], { size: 10, w: 500, fill: INK });
    });
    return G('Title-Block', b);
  });
  // F2 sheet border corner with zone refs
  g += cell(1, 'SHEET BORDER AND ZONES', (x0, y0) => {
    const ox = x0 + 32, oy = y0 + 44, m = 20, L = 270, H = 100;
    let b = LN(ox, oy + H, ox, oy, 0.75) + LN(ox, oy, ox + L, oy, 0.75);
    b += LN(ox + m, oy + H, ox + m, oy + m, 1.25) + LN(ox + m, oy + m, ox + L, oy + m, 1.25);
    for (let i = 1; i <= 4; i++) { const x = ox + m + i * 60; b += LN(x, oy, x, oy + m, 0.75); }
    for (let j = 1; j <= 1; j++) { const y = oy + m + j * 40; b += LN(ox, y, ox + m, y, 0.75); }
    for (let i = 0; i < 4; i++) b += T(ox + m + 30 + i * 60, oy + 14, String(i + 1), { size: 8, fill: MUT, anchor: 'middle' });
    ['A', 'B'].forEach((q, j) => b += T(ox + 10, oy + m + 26 + j * 40, q, { size: 8, fill: MUT, anchor: 'middle' }));
    b += T(ox + m + 14, oy + H - 8, 'ZONE B2', { size: 8, fill: INK, w: 500, ls: 0.8 });
    return G('Sheet-Border-Corner', b);
  });
  // F3 revision cloud
  g += cell(2, 'REDLINE', (x0, y0) => {
    const bx = x0 + 34, by = y0 + 46;
    const c = ctx(INK, '#FFFFFF', MUT, STEEL);
    let b = c.r(bx, by + 8, 116, 44) + c.hid(bx, by + 30, bx + 116, by + 30) + c.thin(bx + 20, by + 8, bx + 20, by + 52) + T(bx + 60, by + 25, '120 MIN', { size: 9, fill: INK, w: 500, anchor: 'middle' });
    b += cloud(bx - 10, by - 4, 136, 66, 12, 2);
    b += triTag('Revision-Delta-B', bx + 150, by + 8, 20, OR, 1.5, 'B', '#FFFFFF', INK);
    b += LN(bx + 130, by + 60, bx + 130, by + 78, 1, OR) + LN(bx + 130, by + 78, bx + 20, by + 78, 1, OR);
    b += T(bx, by + 96, 'PROPOSED: SOAK 100 MIN (WAS 120)', { size: 9, w: 500, fill: ACT, ls: 0.45, id: 'Redline-Annotation' });
    return G('Revision-Cloud-Group', b);
  });
  // F4 instrument balloons
  g += cell(3, 'INSTRUMENT BALLOONS', (x0, y0) => {
    const c = ctx(INK, '#FFFFFF', MUT, STEEL);
    const items = [['TT', '101', 'TEMP'], ['PT', '102', 'PRESS'], ['FT', '103', 'FLOW'], ['LT', '104', 'LEVEL'], ['VT', '105', 'VIBRATION'], ['AT', '106', 'ANALYSIS']];
    let b = '';
    items.forEach((q, i) => {
      const cx = x0 + 44 + i * 56, cy = y0 + 62;
      b += G(`Balloon-${q[0]}-${q[1]}`, c.ci(cx, cy, 12, { sw: 1 }) + c.l(cx - 12, cy, cx + 12, cy, { sw: 1 }) + T(cx, cy - 3, q[0], { size: 7.5, w: 500, fill: INK, anchor: 'middle' }) + T(cx, cy + 8.6, q[1], { size: 7.5, w: 500, fill: INK, anchor: 'middle' }));
      b += T(cx, cy + 30, q[2], { size: 6.5, fill: MUT, anchor: 'middle', ls: 0.3 });
    });
    b += c.bal(x0 + 56, y0 + 118, 'TT', '107', x0 + 100, y0 + 134).replace(/Balloon-TT-107/, 'Balloon-With-Leader');
    b += T(x0 + 124, y0 + 122, 'FIELD INSTRUMENT, LEADER', { size: 7, fill: MUT, ls: 0.6 }) + T(x0 + 124, y0 + 134, 'TO THE OBJECT', { size: 7, fill: MUT, ls: 0.6 });
    return G('Balloon-Set', b);
  });
  // F5 section marker
  g += cell(4, 'SECTION CUT MARKER', (x0, y0) => {
    const px = x0 + 52, py = y0 + 54;
    let b = RC(px, py, 150, 66, '#FFFFFF') + LN(px + 30, py, px + 30, py + 66, 1, INK, '4 3') + RC(px + 18, py + 18, 114, 30, 'none', INK, 1);
    const cx = px + 90;
    b += LN(cx, py - 20, cx, py + 86, 0.75, INK, '10 3 2 3');
    b += LN(cx, py - 20, cx, py - 12, 3) + LN(cx, py + 78, cx, py + 86, 3);
    b += arrow(cx, py - 20, cx - 22, py - 20, INK, 1.25, 7, 2.6) + arrow(cx, py + 86, cx - 22, py + 86, INK, 1.25, 7, 2.6);
    b += T(cx + 8, py - 16, 'A', { size: 12, w: 500, fill: INK }) + T(cx + 8, py + 90, 'A', { size: 12, w: 500, fill: INK });
    b += T(x0 + 252, py + 36, 'SECTION A-A', { size: 9, fill: INK, w: 500, ls: 0.9 }) + T(x0 + 252, py + 52, 'VIEW DIRECTION', { size: 7, fill: MUT, ls: 0.7 }) + T(x0 + 252, py + 63, 'AS ARROWED', { size: 7, fill: MUT, ls: 0.7 });
    return G('Section-Marker', b);
  });
  // F6 line types
  g += cell(5, 'LINE TYPES', (x0, y0) => {
    const rows = [['OBJECT LINE  1.25', 1.25, null, INK], ['HIDDEN LINE  1.00', 1, '4 3', INK], ['CENTRELINE  0.75', 0.75, '10 3 2 3', INK], ['DIMENSION LINE  0.75', 0.75, null, MUT]];
    let b = '';
    rows.forEach((q, i) => {
      const y = y0 + 54 + i * 26;
      b += LN(x0 + 32, y, x0 + 160, y, q[1], q[3], q[2]) + T(x0 + 178, y + 3.2, q[0], { size: 9, fill: INK, ls: 0.4 });
    });
    const y = y0 + 54 + 3 * 26;
    b += `<polygon points="${x0 + 32},${y} ${x0 + 37},${y - 1.7} ${x0 + 37},${y + 1.7}" fill="${MUT}"/><polygon points="${x0 + 160},${y} ${x0 + 155},${y - 1.7} ${x0 + 155},${y + 1.7}" fill="${MUT}"/>`;
    return G('Line-Types', b);
  });
  // F7 flow arrows
  g += cell(6, 'FLOW ARROWS', (x0, y0) => {
    let b = '';
    const rows = ['PROCESS FLOW', 'RECYCLE', 'AIR OR GAS', 'LIQUID, DOWNWARD'];
    const y1 = y0 + 54;
    b += arrow(x0 + 32, y1, x0 + 160, y1, INK, 1.25, 9, 3.2) + T(x0 + 178, y1 + 3.2, rows[0], { size: 9, fill: INK, ls: 0.4 });
    const y2 = y0 + 80;
    b += LN(x0 + 32, y2, x0 + 120, y2, 1, INK, '4 3') + arrow(x0 + 120, y2, x0 + 160, y2, INK, 1, 9, 3.2) + T(x0 + 178, y2 + 3.2, rows[1], { size: 9, fill: INK, ls: 0.4 });
    const y3 = y0 + 106;
    b += `<polygon points="${x0 + 32},${y3 - 4} ${x0 + 140},${y3 - 4} ${x0 + 140},${y3 - 8} ${x0 + 160},${y3} ${x0 + 140},${y3 + 8} ${x0 + 140},${y3 + 4} ${x0 + 32},${y3 + 4}" fill="#FFFFFF" stroke="${INK}" stroke-width="1"/>` + T(x0 + 178, y3 + 3.2, rows[2], { size: 9, fill: INK, ls: 0.4 });
    const y4 = y0 + 132;
    b += LN(x0 + 32, y4 - 8, x0 + 110, y4 - 8, 1.25) + arrow(x0 + 110, y4 - 8, x0 + 110, y4 + 8, INK, 1.25, 8, 3) + T(x0 + 178, y4 + 3.2, rows[3], { size: 9, fill: INK, ls: 0.4 });
    return G('Flow-Arrows', b);
  });
  // F8 legend
  g += cell(7, 'LEGEND', (x0, y0) => {
    let b = LN(x0 + 32, y0 + 54, x0 + 80, y0 + 54, 1.25, INK) + T(x0 + 96, y0 + 57.5, 'INK: EXISTING', { size: 10, fill: INK, w: 500, ls: 0.6 });
    b += LN(x0 + 32, y0 + 80, x0 + 80, y0 + 80, 2, OR) + T(x0 + 96, y0 + 83.5, 'REDLINE: PROPOSED CHANGE', { size: 10, fill: INK, w: 500, ls: 0.6 });
    b += LN(x0 + 32, y0 + 98, x0 + 332, y0 + 98, 1, HAIR);
    b += T(x0 + 32, y0 + 118, 'NOTES: 1. DIMENSIONS IN MM.', { size: 8, fill: MUT, ls: 0.6 }) + T(x0 + 32, y0 + 132, '2. REDLINE IS A PROPOSAL UNTIL APPROVED.', { size: 8, fill: MUT, ls: 0.6 });
    return G('Legend', b);
  });
  parts.push(G('Drawing-Furniture', g));
}

// obsidian strip
const OY = FY + 62 + 2 * 156 + 40; // top
const OH = 260;
let H;
{
  const ox = X0, ow = X1 - X0;
  let g = `<rect id="Obsidian-Surface" x="${ox}" y="${OY}" width="${ow}" height="${OH}" fill="#0B0E11"/>`;
  g += T(ox + 24, OY + 28, 'ON OBSIDIAN', { size: 9, fill: OBS_MUT, ls: 0.9 });
  const cw = (ow - 280) / 3; // drawing columns
  for (let i = 1; i <= 3; i++) g += LN(ox + 280 + i * 0 + (i - 1) * cw, OY + 16, ox + 280 + (i - 1) * cw, OY + OH - 16, 1, OBS_HAIR);
  const defs = [['F-101', 'REHEAT FURNACE', furnace, 0, 0.78], ['P-101', 'CENTRIFUGAL PUMP', pump, 0, 0.9], ['R-101', 'SIX-AXIS ROBOT', robot, -28, 0.78]];
  defs.forEach((d, i) => {
    const colx = ox + 280 + i * cw, cx = colx + cw / 2 + d[3] * d[4];
    const c = ctx('#FFFFFF', '#0B0E11', OBS_MUT, OBS_MUT);
    let dr = drawing(d[1], c, d[2], { balFn: s => s });
    let cell = G(`Drawing-${d[1].toLowerCase().replace(/ /g, '-')}-On-Obsidian`, dr, `translate(${n(cx)} ${n(OY + 204)}) scale(${d[4]})`);
    if (i === 0) {
      const sc = d[4];
      // redline cloud around the door and first burner
      let rl = cloud(-122, -112, 96, 96, 12, 2 / sc);
      rl += triTag('Revision-Delta-B', -22, -112, 20, OR, 1.5 / sc, 'B', '#0B0E11', '#FFFFFF');
      rl += LN(-90, -112, -90, -158, 1 / sc, OR);
      rl += T(-122, -164, 'PROPOSED: SOAK 100 MIN (WAS 120)', { size: 9 / sc, w: 500, fill: OR, ls: 0.45 / sc, id: 'Redline-Annotation' });
      cell += G('Redline-On-Obsidian', rl, `translate(${n(cx)} ${n(OY + 204)}) scale(${sc})`);
    }
    cell += T(colx + 28, OY + OH - 20, `${d[0]}  /  ${d[1]}`, { size: 9, fill: OBS_MUT, ls: 0.9 });
    g += cell;
  });
  g += T(ox + 24, OY + OH - 56, 'On obsidian: white object lines,', { fam: BODY, size: 13, fill: OBS_MUT }) + T(ox + 24, OY + OH - 38, 'hairline #262B31, orange only for', { fam: BODY, size: 13, fill: OBS_MUT }) + T(ox + 24, OY + OH - 20, 'the redline.', { fam: BODY, size: 13, fill: OBS_MUT });
  parts.push(G('Obsidian-Strip', g));
  H = OY + OH + 74;
}

// footer
parts.push(G('Board-Footer', LN(72, H - 54, 1528, H - 54, 1, HAIR) +
  `<text x="72" y="${H - 36}" font-family="IBM Plex Mono" font-weight="400" font-size="10" fill="#64748B" letter-spacing="1" xml:space="preserve">STAMPED BRAND SYSTEM  /  EDITABLE FIGMA ELEMENT BOARD</text>` +
  `<text x="1528" y="${H - 36}" font-family="IBM Plex Mono" font-weight="400" font-size="10" fill="#64748B" letter-spacing="1" text-anchor="end" xml:space="preserve">BOARD 08  /  ASSET KIT</text>`));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" id="Board-08-Technical-Drawing-Library">\n<rect id="Board-08-Background" x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>\n${parts.join('\n')}\n</svg>\n`;
const here = path.dirname(fileURLToPath(import.meta.url));
fs.writeFileSync(path.join(here, '..', '08-technical-drawing-library.svg'), svg);
console.log('written', svg.length, 'H=' + H, 'emdash:', /\u2014/.test(svg));
