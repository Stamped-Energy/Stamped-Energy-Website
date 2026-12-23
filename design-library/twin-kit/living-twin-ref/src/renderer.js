// Renders a Living Digital Twin view from a layout spec. Pure function: spec in, SVG string out.
// Works in the browser (index.html) and in Node.
import { T, mix, palette } from './tokens.js';
import { projector, local, poly, line, f, C30 } from './iso.js';
import { ARCHETYPES } from './archetypes.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = {
  head: "'DM Sans', sans-serif",
  label: "'DM Sans', sans-serif",
  mono: "'Spline Sans Mono', monospace",
};
const STATE_COLOUR = {
  bottleneck: T.cobalt,
  constraint: T.cobalt,
  proposed: T.coral,
  fault: T.red,
  stop: T.red,
  improved: T.green,
  normal: T.ink,
};

// Auto layout: machines without "at" are placed left to right in spec order, grouped by
// their "zone". Zones without "x" wrap their machines. A floor without "x" wraps the zones.
// Agents can write a spec with no coordinates at all and still get a clean line.
export function layout(spec) {
  const L = { gap: 1.1, zoneGap: 0.8, zonePad: 0.6, depth: [-2.4, 2.9], rowPitch: 9, ...(spec.layout ?? {}) };
  const zones = (spec.zones ?? []).map((z) => ({ row: 0, ...z }));
  const machines = spec.machines.map((m) => ({ ...m }));
  const rowCfg = (r) => ({ dir: 1, x0: 0, ...((L.rows ?? [])[r] ?? {}) });
  const rowIds = [...new Set(zones.map((z) => z.row))].sort((a, b) => a - b);
  for (const r of rowIds) {
    const cfg = rowCfg(r);
    const yr = cfg.y ?? r * L.rowPitch;
    let zs = zones.filter((z) => z.row === r);
    if (cfg.dir === -1) zs = [...zs].reverse();
    let x = cfg.x0;
    for (const z of zs) {
      if (z.x0 != null) x = z.x0;
      let ms = machines.filter((m) => m.zone === z.id && !m.near);
      if (cfg.dir === -1) ms = [...ms].reverse();
      const z0 = x;
      x += L.zonePad;
      if (z.grid) {
        // Grid zone: machines in rows of z.grid.cols, back to front, off the flow lane.
        const cols = z.grid.cols ?? 4, gx = z.grid.gapX ?? L.gap, gy = z.grid.gapY ?? 1.4;
        const fp = ms.map((m) => ARCHETYPES[m.type].footprint(m.params));
        const cw = Math.max(...fp.map((q) => q[0])), cd = Math.max(...fp.map((q) => q[1]));
        const nRows = Math.ceil(ms.length / cols);
        const yStart = yr + (z.grid.y0 ?? 0);
        ms.forEach((m, i) => {
          const ci = i % cols, ri = Math.floor(i / cols);
          if (!m.at) m.at = [x + ci * (cw + gx) + cw / 2, yStart + ri * (cd + gy)];
          m.row = r; m.offLane = true;
        });
        x += Math.min(cols, ms.length) * (cw + gx) - gx + L.zonePad;
        const depth = z.depth ?? L.depth;
        if (!z.x) z.x = [z0, x];
        if (!z.y) z.y = [yr + depth[0] + (z.grid.y0 ?? 0), yStart + (nRows - 1) * (cd + gy) + cd / 2 + (z.grid.frontPad ?? 2.0)];
        x = z.x[1] + L.zoneGap;
        continue;
      }
      ms.forEach((m, i) => {
        const A = ARCHETYPES[m.type];
        if (!A) throw new Error(`Unknown archetype "${m.type}" on ${m.id}`);
        const [w] = A.footprint(m.params);
        if (!m.at) m.at = [x + w / 2 + (m.dx ?? 0), yr + (m.dy ?? 0)];
        m.row = r;
        x = Math.max(x, m.at[0] + w / 2) + (i < ms.length - 1 ? (m.gapAfter ?? L.gap) : 0);
      });
      x += L.zonePad;
      const depth = z.depth ?? L.depth;
      if (!z.x) z.x = [z0, x];
      if (!z.y) z.y = [yr + depth[0], yr + depth[1]];
      x = z.x[1] + L.zoneGap;
    }
  }
  // Machines placed relative to another one ("near": { machine, dx, dy }), e.g. data sources.
  for (const m of machines) {
    if (!m.near) continue;
    const t = machines.find((o) => o.id === m.near.machine);
    m.at = [t.at[0] + (m.near.dx ?? 0), t.at[1] + (m.near.dy ?? 4)];
    m.row = t.row; m.offLane = true;
  }
  for (const m of machines) if (m.row == null) m.row = zones.find((z) => z.id === m.zone)?.row ?? 0;
  const frontOf = (m) => { const [, d] = ARCHETYPES[m.type].footprint(m.params); return m.at[1] + d / 2; };
  const floor = { grid: 1, ...(spec.floor ?? {}) };
  if (!floor.x) floor.x = [Math.min(...zones.map((z) => z.x[0])) - 0.8, Math.max(...zones.map((z) => z.x[1])) + 0.8];
  if (!floor.y) floor.y = [Math.min(...zones.map((z) => z.y[0])) - 0.8, Math.max(...zones.map((z) => z.y[1] + (z.sublabel ? 2.5 : 1.6)), ...machines.map((m) => frontOf(m) + 1.0))];
  return { ...spec, zones, machines, floor, layoutResolved: L };
}

export function resolveMachines(spec) {
  return spec.machines.map((m) => {
    const A = ARCHETYPES[m.type];
    if (!A) throw new Error(`Unknown archetype "${m.type}" on ${m.id}`);
    const [w, d] = A.footprint(m.params);
    const h = A.height(m.params);
    const [cx, cy] = m.at;
    return { ...m, A, w, d, h, cx, cy, gx: cx - w / 2, gy: cy - d / 2 };
  });
}

export function renderTwin(rawSpec, viewName = 'normal', opts = {}) {
  const spec = layout(rawSpec);
  const view = { ...(spec.views?.[viewName] ?? {}), ...(opts.override ?? {}) };
  const W = spec.canvas.width, H = spec.canvas.height;
  const machines = resolveMachines(spec);
  const byId = Object.fromEntries(machines.map((m) => [m.id, m]));
  const selected = view.selected ?? null;

  // Fit the floor into the frame.
  const fl = spec.floor;
  const fit = spec.canvas.fit;
  const P1 = projector(1, 0, 0);
  const corners = [
    P1(fl.x[0], fl.y[0]), P1(fl.x[1], fl.y[0]), P1(fl.x[1], fl.y[1]), P1(fl.x[0], fl.y[1]),
  ];
  if (spec.canvas.fitMachines) {
    // Include machine tops (and room for their labels) so tall equipment never leaves the frame.
    for (const m of machines) corners.push(P1(m.gx, m.gy, m.h + 1.4), P1(m.gx + m.w, m.gy, m.h + 1.4), P1(m.gx, m.gy + m.d, m.h + 1.4));
  }
  const minX = Math.min(...corners.map((p) => p[0])), maxX = Math.max(...corners.map((p) => p[0]));
  const minY = Math.min(...corners.map((p) => p[1])), maxY = Math.max(...corners.map((p) => p[1]));
  const u = Math.min(fit.w / (maxX - minX), fit.h / (maxY - minY));
  const ox = fit.x + (fit.w - (maxX - minX) * u) / 2 - minX * u;
  const oy = fit.y + (fit.h - (maxY - minY) * u) / 2 - minY * u;
  const Pg = projector(u, ox, oy);
  const sw = spec.canvas.stroke ?? 1;

  const stateOf = (id) => {
    if (view.states?.[id]) return view.states[id];
    if (selected && view.dimOthers && id !== selected && !(view.keep ?? []).includes(id)) return 'dimmed';
    return 'normal';
  };

  let out = '';

  // Floor slab: white plate with a thin edge, faint grid.
  const floorPal = palette('normal');
  const fctx = { Pg, P: Pg, pal: floorPal, u, sw };
  const [x0, x1] = fl.x, [y0, y1] = fl.y, th = 0.35;
  out += poly([Pg(x0, y1, 0), Pg(x1, y1, 0), Pg(x1, y1, -th), Pg(x0, y1, -th)], floorPal.left, floorPal.stroke, sw);
  out += poly([Pg(x1, y0, 0), Pg(x1, y1, 0), Pg(x1, y1, -th), Pg(x1, y0, -th)], floorPal.right, floorPal.stroke, sw);
  out += poly([Pg(x0, y0), Pg(x1, y0), Pg(x1, y1), Pg(x0, y1)], T.white, floorPal.stroke, sw);
  const g = fl.grid ?? 1;
  const gridC = mix(T.white, T.ink, 0.06);
  for (let x = Math.ceil(x0 / g) * g; x <= x1; x += g) if (x > x0 && x < x1) out += line(Pg(x, y0), Pg(x, y1), gridC, 0.6);
  for (let y = Math.ceil(y0 / g) * g; y <= y1; y += g) if (y > y0 && y < y1) out += line(Pg(x0, y), Pg(x1, y), gridC, 0.6);

  // Low back walls give the floor a building edge.
  if (fl.walls) {
    const wh = fl.walls.height ?? 0.9, wt = 0.25;
    const wctx = { ...fctx };
    const { box } = ISO;
    out += box(wctx, x0, y0 - wt, 0, x1 - x0, wt, wh);
    out += box(wctx, x0 - wt, y0 - wt, 0, wt, y1 - y0 + wt, wh);
  }

  // Zones: dashed outlines with floor lettering along the near edge.
  const zoneStroke = mix(T.white, T.ink, 0.42);
  for (const z of spec.zones) {
    const dim = selected && view.dimOthers && !machines.some((m) => m.id === selected && m.zone === z.id);
    const op = dim ? 0.45 : 1;
    out += `<g opacity="${op}">`;
    out += poly([Pg(z.x[0], z.y[0]), Pg(z.x[1], z.y[0]), Pg(z.x[1], z.y[1]), Pg(z.x[0], z.y[1])], 'none', zoneStroke, 1, 'stroke-dasharray="5 4"');
    const [ex, ey] = Pg(z.x[0] + 0.1, z.y[1] + 0.95);
    const fs = u * 0.62;
    out += `<text transform="matrix(${f(C30)},0.5,${f(-C30)},0.5,${f(ex)},${f(ey)})" font-family="${FONT.head}" font-weight="500" font-size="${f(fs)}" fill="${mix(T.white, T.ink, 0.62)}" letter-spacing="0.2">${esc(z.label)}${z.assumed && !spec.assumedAll ? `<tspan font-family="${FONT.mono}" font-weight="400" font-size="${f(fs * 0.62)}" dx="${f(fs * 0.5)}">assumed</tspan>` : ''}</text>`;
    if (z.sublabel) {
      const [sx, sy] = Pg(z.x[0] + 0.1, z.y[1] + 0.95 + fs / u * 1.05);
      out += `<text transform="matrix(${f(C30)},0.5,${f(-C30)},0.5,${f(sx)},${f(sy)})" font-family="${FONT.label}" font-size="${f(fs * 0.58)}" fill="${mix(T.white, T.ink, 0.55)}">${esc(z.sublabel)}</text>`;
    }
    out += `</g>`;
  }

  // Flow connections. Arrows into a machine's back (-x) face would be hidden by the machine,
  // so flow runs in a lane on the floor in front of the line: down from the source's front
  // face, along the lane, and up into the target's front face. Every segment stays visible.
  const zoneById = Object.fromEntries(spec.zones.map((z) => [z.id, z]));
  const rowY = (r) => { const z = spec.zones.find((q) => q.row === r); return z ? z.y[0] - (z.depth ?? spec.layoutResolved.depth)[0] : 0; };
  const laneOf = (r) => {
    const ms = machines.filter((m) => m.row === r && !m.offLane);
    const front = spec.flowLane?.y != null ? rowY(r) + spec.flowLane.y : ms.length ? Math.max(...ms.map((m) => m.gy + m.d)) + 0.7 : rowY(r) + 2.4;
    return front;
  };
  const rowSpan = (r) => { const zs = spec.zones.filter((z) => z.row === r); return [Math.min(...zs.map((z) => z.x[0])), Math.max(...zs.map((z) => z.x[1]))]; };
  const inset = spec.flowLane?.inset ?? 0.55;
  const conns = spec.connections.map((cn) => ({ ...cn, key: `${cn.from}>${cn.to}` }));
  const arrowUp = (tip, col, ah = 0.42, aw = 0.17) => poly([Pg(...tip), Pg(tip[0] - aw, tip[1] + ah), Pg(tip[0] + aw, tip[1] + ah)], col, col, 1);
  for (const cn of conns) {
    const a = byId[cn.from], b = byId[cn.to];
    if (!a || !b) throw new Error(`Connection ${cn.key} names an unknown machine`);
    const touchesSel = selected && (cn.from === selected || cn.to === selected);
    const keepLink = (view.keep ?? []).includes(cn.from) && (view.keep ?? []).concat(selected).includes(cn.to);
    const dimmed = selected && view.dimOthers && !touchesSel && !keepLink;
    if (cn.kind === 'data') {
      // Data link: dashed ink line on the floor from a data source to the machine it informs.
      const col = dimmed ? mix(T.white, T.ink, 0.25) : mix(T.white, T.ink, 0.62);
      const xt = Math.min(Math.max(a.cx, b.gx + 0.35), b.gx + b.w - 0.35);
      const yb = b.gy + b.d + 0.12, ya = a.gy - 0.05;
      const ym = cn.elbowY ?? (ya + yb) / 2;
      const path = Math.abs(xt - a.cx) < 0.01 ? [[xt, ya], [xt, yb + 0.36]] : [[a.cx, ya], [a.cx, ym], [xt, ym], [xt, yb + 0.36]];
      out += `<g class="data-link" data-from="${esc(cn.from)}" data-to="${esc(cn.to)}"><polyline points="${path.map(([x, y]) => Pg(x, y)).map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="none" stroke="${col}" stroke-width="1.1" stroke-dasharray="4 3" stroke-linejoin="round"/>`;
      out += arrowUp([xt, yb], col, 0.36, 0.14) + `</g>`;
      continue;
    }
    const st = view.connections?.[cn.key] ?? 'normal';
    const col = dimmed ? mix(T.white, T.ink, 0.28) : (STATE_COLOUR[st] ?? T.ink);
    const rev = a.row === b.row ? b.cx < a.cx : (rowCfgOf(spec, a.row).dir === -1);
    const xa = rev ? a.gx + Math.min(inset, a.w / 3) : a.gx + a.w - Math.min(inset, a.w / 3);
    const ya = a.gy + a.d + 0.12, yb = b.gy + b.d + 0.12;
    const laneA = laneOf(a.row), laneB = laneOf(b.row);
    let xb, path;
    if (a.row === b.row) {
      xb = rev ? b.gx + b.w - Math.min(inset, b.w / 3) : b.gx + Math.min(inset, b.w / 3);
      path = [[xa, ya], [xa, laneA], [xb, laneA], [xb, yb]];
    } else {
      const [sa0, sa1] = rowSpan(a.row), [sb0, sb1] = rowSpan(b.row);
      const right = rowCfgOf(spec, a.row).dir !== -1;
      const xTurn = cn.turnX ?? (right ? Math.max(sa1, sb1) + 0.9 : Math.min(sa0, sb0) - 0.9);
      const revB = rowCfgOf(spec, b.row).dir === -1;
      xb = revB ? b.gx + b.w - Math.min(inset, b.w / 3) : b.gx + Math.min(inset, b.w / 3);
      path = [[xa, ya], [xa, laneA], [xTurn, laneA], [xTurn, laneB], [xb, laneB], [xb, yb]];
    }
    const ah = 0.42;
    const tip = path[path.length - 1];
    const sp = [...path.slice(0, -1), [tip[0], tip[1] + ah - 0.02]].map(([x, y]) => Pg(x, y));
    out += `<g class="flow" data-from="${esc(cn.from)}" data-to="${esc(cn.to)}">`;
    out += `<polyline points="${sp.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${dimmed ? 1.1 : 1.5}" stroke-linejoin="round" stroke-linecap="round"/>`;
    out += `<circle cx="${f(sp[0][0])}" cy="${f(sp[0][1])}" r="2.2" fill="${col}"/>`;
    out += arrowUp(tip, col);
    out += `</g>`;
  }

  // Assumed equipment: a dashed footprint outline on the floor, plus an "assumed" tag on the label.
  const isAssumed = (m) => spec.assumedAll || m.assumed || zoneById[m.zone]?.assumed;
  const tagAssumed = (m) => !spec.assumedAll && isAssumed(m);
  for (const m of machines) {
    if (!isAssumed(m)) continue;
    const p = 0.28;
    out += poly([Pg(m.gx - p, m.gy - p), Pg(m.gx + m.w + p, m.gy - p), Pg(m.gx + m.w + p, m.gy + m.d + p), Pg(m.gx - p, m.gy + m.d + p)], 'none', mix(T.white, T.ink, 0.55), 1, 'stroke-dasharray="3 3"');
  }

  // Floor marks: a machine's internal sections (e.g. furnace zones) lettered on the floor in front.
  for (const m of machines) {
    if (!m.marks || !m.A.marks) continue;
    const st = stateOf(m.id);
    for (const [lx, text] of m.A.marks(m.params)) {
      const fs = u * 0.36;
      const [ex, ey] = Pg(m.gx + lx - text.length * 0.1, m.gy + m.d + 0.62);
      out += `<text transform="matrix(${f(C30)},0.5,${f(-C30)},0.5,${f(ex)},${f(ey)})" font-family="${FONT.mono}" font-size="${f(fs)}" fill="${mix(T.white, T.ink, st === 'dimmed' ? 0.3 : 0.55)}">${esc(text)}</text>`;
    }
  }

  // Selection brackets on the floor go under the machine.
  for (const m of machines) {
    if (m.id !== selected) continue;
    const pad = 0.55, L = 0.9;
    const ax = m.gx - pad, bx = m.gx + m.w + pad, ay = m.gy - pad, by = m.gy + m.d + pad;
    const br = (x, y, sx, sy) => `<polyline points="${[Pg(x + sx * L, y), Pg(x, y), Pg(x, y + sy * L)].map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="none" stroke="${T.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += poly([Pg(ax, ay), Pg(bx, ay), Pg(bx, by), Pg(ax, by)], mix(T.white, T.ink, 0.07), 'none', 0);
    out += br(ax, ay, 1, 1) + br(bx, ay, -1, 1) + br(bx, by, -1, -1) + br(ax, by, 1, -1);
  }

  // Queues: work waiting at a machine (used to show a bottleneck). Parts are staged in rows on
  // the floor in front of the machine, between its in and out flow stubs, so none are hidden.
  const queueItems = [];
  for (const q of view.queues ?? []) {
    const m = byId[q.machine];
    const r = 0.13, step = 0.34;
    const cols = q.columns ?? Math.ceil(q.count / 2), rows = Math.ceil(q.count / cols);
    const x0 = m.cx - ((cols - 1) * step) / 2, y0 = m.gy + m.d + 0.42;
    const st = view.states?.[m.id] ?? 'normal';
    for (let k = 0; k < q.count; k++) {
      const i = k % cols, j = Math.floor(k / cols);
      const cx = x0 + i * step, cy = y0 + j * step;
      queueItems.push({ depth: cx + cy + 100, draw: () => ISO.cyl({ Pg, P: Pg, pal: palette(st), u, sw }, cx, cy, 0, r, 0.32) });
    }
  }

  // Machines and queue items, painter's order (back to front).
  const order = [...paintOrder(machines).map((m) => ({ m })), ...queueItems.sort((p, q) => p.depth - q.depth)];
  for (const it of order) {
    if (it.draw) { out += it.draw(); continue; }
    const m = it.m;
    const st = stateOf(m.id);
    const pal = palette(st);
    if (m.id === selected) pal.stroke = mix(T.white, T.ink, 0.85);
    const ctx = local({ Pg, pal, u, sw }, m.gx, m.gy);
    const op = 1;
    out += `<g id="${esc(m.id)}" class="machine" data-machine-id="${esc(m.id)}" data-type="${esc(m.type)}" data-state="${st}${m.id === selected ? ' selected' : ''}" opacity="${op}" style="cursor:pointer">`;
    out += m.A.draw(ctx, m.params);
    out += `</g>`;
  }

  // Machine labels. Try a few spots around the machine's back-top corner and keep the first one
  // that clears every other machine's silhouette and every label already placed.
  const hulls = Object.fromEntries(machines.map((m) => [m.id, [
    Pg(m.gx, m.gy, m.h), Pg(m.gx + m.w, m.gy, m.h), Pg(m.gx + m.w, m.gy, 0),
    Pg(m.gx + m.w, m.gy + m.d, 0), Pg(m.gx, m.gy + m.d, 0), Pg(m.gx, m.gy + m.d, m.h),
  ]]));
  const inHull = (pt, hull) => {
    let sign = 0;
    for (let i = 0; i < hull.length; i++) {
      const [x1, y1] = hull[i], [x2, y2] = hull[(i + 1) % hull.length];
      const cr = (x2 - x1) * (pt[1] - y1) - (y2 - y1) * (pt[0] - x1);
      if (cr !== 0) { if (sign === 0) sign = Math.sign(cr); else if (Math.sign(cr) !== sign) return false; }
    }
    return true;
  };
  const placed = [{ x: W - 560, y: 50, w: 500, h: 240 }, { x: 50, y: H - 180, w: 260, h: 150 }];
  const hitsRect = (r, ownId) => {
    for (const p of placed) if (r.x < p.x + p.w + 8 && r.x + r.w + 8 > p.x && r.y < p.y + p.h + 4 && r.y + r.h + 4 > p.y) return true;
    for (const m of machines) {
      if (m.id === ownId) continue;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 2; j++) {
        if (inHull([r.x - 4 + (r.w + 8) * i / 8, r.y - 3 + (r.h + 6) * j / 2], hulls[m.id])) return true;
      }
    }
    return false;
  };
  const textW = (m) => ((m.code ?? '').length * 6.7 + 6 + m.name.length * 6.5 + (tagAssumed(m) ? 58 : 0));
  const hitCount = (r, ownId) => {
    let n = 0;
    for (const p of placed) if (r.x < p.x + p.w + 8 && r.x + r.w + 8 > p.x && r.y < p.y + p.h + 4 && r.y + r.h + 4 > p.y) n += 50;
    for (const m of machines) {
      if (m.id === ownId) continue;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 2; j++) if (inHull([r.x - 4 + (r.w + 8) * i / 8, r.y - 3 + (r.h + 6) * j / 2], hulls[m.id])) n++;
    }
    if (r.x < 20 || r.x + r.w > W - 20 || r.y < 20) n += 100;
    return n;
  };
  for (const m of machines) {
    const st = stateOf(m.id);
    const hidden = (view.callouts ?? []).some((c) => c.machine === m.id);
    if (hidden || m.label === false) continue;
    const w = textW(m), h = 14;
    const [tx, ty] = Pg(m.gx, m.gy, m.h);
    const [rx] = Pg(m.gx + m.w, m.gy, m.h);
    const cands = [
      [tx - 4, ty - 12], [tx - w + 8, ty - 12], [(tx + rx) / 2 - w / 2, ty - 12],
      [tx - 4, ty - 32], [tx - w + 8, ty - 32], [tx - 4, ty - 52], [tx - w + 8, ty - 52],
      [tx - 4, ty - 72], [tx - w + 8, ty - 72], [tx - 4, ty - 92], [tx - w + 8, ty - 92],
    ];
    if (m.labelOffset) cands.unshift([tx - 4 + m.labelOffset[0], ty - 12 + m.labelOffset[1]]);
    if (m.labelPosition === 'front') {
      const [bx, by] = Pg(m.gx + m.w, m.gy + m.d, 0);
      cands.unshift([bx - w / 2, by + 24], [bx - w + 10, by + 22]);
    }
    let pick = null, lead = false;
    for (const c of cands) {
      if (!hitsRect({ x: c[0], y: c[1] - h + 3, w, h }, m.id) && hitCount({ x: c[0], y: c[1] - h + 3, w, h }, m.id) === 0) { pick = c; break; }
    }
    if (!pick) pick = cands.map((c) => [c, hitCount({ x: c[0], y: c[1] - h + 3, w, h }, m.id)]).sort((a, b) => a[1] - b[1])[0][0];
    lead = pick[1] < ty - 20 && m.labelPosition !== 'front';
    placed.push({ x: pick[0], y: pick[1] - h + 3, w, h });
    const op = st === 'dimmed' ? 0.4 : 1;
    if (lead) out += line([tx, ty - 4], [tx, pick[1] + 5], mix(T.white, T.ink, 0.35), 1, `opacity="${op}"`);
    out += `<text x="${f(pick[0])}" y="${f(pick[1])}" opacity="${op}" font-family="${FONT.label}" font-size="12.5" fill="${mix(T.white, T.ink, 0.8)}"><tspan font-family="${FONT.mono}" font-size="11" fill="${mix(T.white, T.ink, 0.5)}">${esc(m.code ?? '')}</tspan><tspan dx="6">${esc(m.name)}</tspan>${tagAssumed(m) ? `<tspan dx="7" font-family="${FONT.mono}" font-size="10.5" fill="${mix(T.white, T.ink, 0.5)}">assumed</tspan>` : ''}</text>`;
  }

  // Callouts.
  for (const c of view.callouts ?? []) out += callout(c, byId[c.machine], Pg, view);

  // Chrome: title block and legend.
  out += header(spec, view, W);
  out += legend(spec, W, H, { assumed: machines.some(isAssumed), data: conns.some((c) => c.kind === 'data') });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT.label}"><rect width="${W}" height="${H}" fill="${T.paper}"/>${out}</svg>`;
}

import * as ISO from './iso.js';

function rowCfgOf(spec, r) {
  return { dir: 1, ...((spec.layoutResolved?.rows ?? [])[r] ?? {}) };
}

// Back-to-front order for non-overlapping boxes: A goes before B when A lies wholly behind B
// along x (and is not wholly in front along y), or wholly behind along y (and not in front along x).
export function paintOrder(ms) {
  const before = (a, b) =>
    (a.gx + a.w <= b.gx + 1e-6 && a.gy < b.gy + b.d) || (a.gy + a.d <= b.gy + 1e-6 && a.gx < b.gx + b.w);
  const left = [...ms].sort((a, b) => a.cx + a.cy - (b.cx + b.cy));
  const out = [];
  while (left.length) {
    const i = left.findIndex((m) => !left.some((o) => o !== m && before(o, m)));
    out.push(...left.splice(i < 0 ? 0 : i, 1));
  }
  return out;
}

function callout(c, m, Pg, view) {
  const st = view.states?.[m.id] ?? (view.selected === m.id ? 'selected' : 'normal');
  const col = STATE_COLOUR[st] ?? T.ink;
  // anchor "top" (default) leads up from the machine top; "front" leads down from its front edge.
  const front = c.anchor === 'front';
  const [ax, ay] = front ? Pg(m.cx, m.gy + m.d + 0.15, 0) : Pg(m.cx, m.cy, m.h);
  const [dx, dy] = c.offset ?? [40, -120];
  const w = c.width ?? 264;
  const rowH = 22;
  const rows = c.rows ?? [];
  const h = 64 + rows.length * rowH + 30;
  const x = ax + dx, y = ay + dy;
  // leader: from machine top to nearest card edge, one elbow.
  const cardEdgeX = dx >= 0 ? x : x + w;
  const ay0 = front ? ay + 6 : ay - 6;
  const ly = front ? Math.max(Math.min(ay + 22, y + h - 12), y + 24) : Math.min(Math.max(ay - 22, y + 24), y + h - 12);
  let s = `<g class="callout">`;
  s += `<circle cx="${f(ax)}" cy="${f(ay0)}" r="3" fill="${col}"/>`;
  s += `<polyline points="${f(ax)},${f(ay0)} ${f(ax)},${f(ly)} ${f(cardEdgeX)},${f(ly)}" fill="none" stroke="${col}" stroke-width="1.2"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="6" fill="${T.white}" stroke="${col}" stroke-width="${st === 'normal' ? 1 : 1.4}"/>`;
  s += `<text x="${f(x + 16)}" y="${f(y + 26)}" font-family="${FONT.mono}" font-size="11" fill="${mix(T.white, T.ink, 0.55)}">${esc(m.code ?? '')}</text>`;
  if (c.tag) {
    const tagW = c.tag.length * 6.6 + 18;
    const proposedTag = st === 'proposed';
    const tagFill = proposedTag ? T.accentTint : (STATE_COLOUR[st] ?? T.ink);
    const tagInk = proposedTag ? T.accentText : T.white;
    s += `<rect x="${f(x + w - 16 - tagW)}" y="${f(y + 13)}" width="${f(tagW)}" height="19" rx="3" fill="${tagFill}" ${proposedTag ? `stroke="${T.coral}" stroke-width="1"` : ''}/>`;
    s += `<text x="${f(x + w - 16 - tagW / 2)}" y="${f(y + 26.5)}" text-anchor="middle" font-family="${FONT.label}" font-weight="600" font-size="11" fill="${tagInk}">${esc(c.tag)}</text>`;
  }
  s += `<text x="${f(x + 16)}" y="${f(y + 52)}" font-family="${FONT.head}" font-weight="600" font-size="17" fill="${T.ink}">${esc(c.title ?? m.name)}</text>`;
  rows.forEach(([k, v], i) => {
    const ry = y + 64 + i * rowH + 15;
    s += `<line x1="${f(x + 16)}" y1="${f(ry - 15)}" x2="${f(x + w - 16)}" y2="${f(ry - 15)}" stroke="${mix(T.white, T.ink, 0.1)}" stroke-width="1"/>`;
    s += `<text x="${f(x + 16)}" y="${f(ry)}" font-family="${FONT.label}" font-size="12.5" fill="${mix(T.white, T.ink, 0.7)}">${esc(k)}</text>`;
    s += `<text x="${f(x + w - 16)}" y="${f(ry)}" text-anchor="end" font-family="${FONT.mono}" font-size="12.5" fill="${T.ink}">${esc(v)}</text>`;
  });
  const fy = y + 64 + rows.length * rowH + 18;
  s += `<text x="${f(x + 16)}" y="${f(fy)}" font-family="${FONT.label}" font-size="11" fill="${mix(T.white, T.ink, 0.5)}">${esc(c.footnote ?? (rows.length ? 'Example data' : 'Example scenario'))}</text>`;
  if (c.action) s += `<text x="${f(x + w - 16)}" y="${f(fy)}" text-anchor="end" font-family="${FONT.label}" font-weight="600" font-size="11.5" fill="${T.ink}">${esc(c.action)}</text>`;
  s += `</g>`;
  return s;
}

function header(spec, view, W) {
  const L = spec.line;
  const x = W - 72;
  let s = `<g class="header" text-anchor="end">`;
  s += `<text x="${x}" y="84" font-family="${FONT.label}" font-size="13" fill="${mix(T.white, T.ink, 0.6)}">Living Digital Twin</text>`;
  s += `<text x="${x}" y="122" font-family="${FONT.head}" font-weight="400" font-size="34" fill="${T.ink}">${esc(L.title ?? `${L.name}, ${L.product}`)}</text>`;
  s += `<text x="${x}" y="150" font-family="${FONT.label}" font-size="15" fill="${mix(T.white, T.ink, 0.7)}">${esc(L.subtitle)}</text>`;
  // KPI row, right aligned
  let kx = x;
  const parts = [...(L.kpis ?? [])].reverse();
  for (const k of parts) {
    s += `<text x="${kx}" y="196" font-family="${FONT.mono}" font-size="20" fill="${T.ink}">${esc(k.value)}</text>`;
    s += `<text x="${kx}" y="216" font-family="${FONT.label}" font-size="12" fill="${mix(T.white, T.ink, 0.6)}">${esc(k.label)}</text>`;
    kx -= 112;
  }
  const y0 = (L.kpis ?? []).length ? 250 : 182;
  const mode = view.scenario ? `Scenario: ${view.scenario}` : view.caption ?? '';
  if (mode) s += `<text x="${x}" y="${y0}" font-family="${FONT.label}" font-size="13" fill="${T.ink}">${esc(mode)}</text>`;
  const notes = [].concat(L.note ?? 'All values are example data');
  notes.forEach((n, i) => { s += `<text x="${x}" y="${(mode ? y0 + 20 : y0) + i * 17}" font-family="${FONT.label}" font-size="12" fill="${mix(T.white, T.ink, 0.5)}">${esc(n)}</text>`; });
  s += `</g>`;
  return s;
}

function legend(spec, W, H, has = {}) {
  const items = [
    ['flow', T.ink, 'Normal flow'],
    ['swatch', T.cobalt, 'Constraint'],
    ['bracket', T.ink, 'Selected'],
  ];
  if (has.assumed) items.push(['assumed', T.ink, 'Assumed equipment']);
  if (has.data) items.push(['data', T.ink, 'Data source link']);
  const x = 72, y = H - 66 - items.length * 28 + 28;
  let s = `<g class="legend">`;
  items.forEach(([kind, col, label], i) => {
    const yy = y + i * 28;
    if (kind === 'flow') {
      s += `<line x1="${x}" y1="${yy}" x2="${x + 20}" y2="${yy}" stroke="${col}" stroke-width="1.6"/><polygon points="${x + 26},${yy} ${x + 18},${yy - 4} ${x + 18},${yy + 4}" fill="${col}"/>`;
    } else if (kind === 'swatch') {
      s += `<rect x="${x + 4}" y="${yy - 7}" width="18" height="14" rx="2" fill="${mix(T.white, col, 0.3)}" stroke="${mix(col, T.ink, 0.3)}" stroke-width="1"/>`;
    } else if (kind === 'assumed') {
      s += `<rect x="${x + 4}" y="${yy - 7}" width="18" height="14" rx="1" fill="none" stroke="${mix(T.white, T.ink, 0.55)}" stroke-width="1" stroke-dasharray="3 2"/>`;
    } else if (kind === 'data') {
      s += `<line x1="${x}" y1="${yy}" x2="${x + 20}" y2="${yy}" stroke="${mix(T.white, T.ink, 0.62)}" stroke-width="1.2" stroke-dasharray="4 3"/><polygon points="${x + 26},${yy} ${x + 19},${yy - 3.5} ${x + 19},${yy + 3.5}" fill="${mix(T.white, T.ink, 0.62)}"/>`;
    } else {
      s += `<polyline points="${x + 4},${yy - 2} ${x + 4},${yy - 7} ${x + 9},${yy - 7}" fill="none" stroke="${col}" stroke-width="1.5"/><polyline points="${x + 22},${yy + 2} ${x + 22},${yy + 7} ${x + 17},${yy + 7}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
    }
    s += `<text x="${x + 40}" y="${yy + 4.5}" font-family="${FONT.label}" font-size="13" fill="${mix(T.white, T.ink, 0.78)}">${label}</text>`;
  });
  s += `</g>`;
  return s;
}
