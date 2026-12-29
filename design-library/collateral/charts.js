/* Stamped charts. Every mark is computed from the numbers you pass in, so nobody draws a chart by hand.

   <st-chart type="bars" source="illustrative" data='{"unit":"%","rows":[{"label":"Before","value":2.8},{"label":"After","value":1.3,"focus":true}]}'></st-chart>

   The chart fills its box, takes its text size from CSS, and draws text at that real size.
   source is required: "measured", "published" or "illustrative".
   Bad data shows a red error in the page and fails the check. All types are listed in README.md. */
(() => {
  const C = { ink: "#0B0E11", ink2: "#3F4246", ink3: "#5C6168", mark: "#9BA0A6", soft: "#D6D8DC", rule: "#D6D8DC", sunken: "#EEEFF1", white: "#FFFFFF", hot: "#F75440", hotText: "#C2361F", tint: "#FFF2F0", line: "#FBB4AB" };
  const FONT = '"DM Sans", system-ui, sans-serif';
  const ctx = document.createElement("canvas").getContext("2d");
  const f = n => +n.toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const nums = (a, what) => need(Array.isArray(a) && a.length && a.every(Number.isFinite), `${what} must be a list of numbers`);
  const fmt = (v, unit = "") => (unit === "₹" ? "₹" + v.toLocaleString("en-IN") : v.toLocaleString("en-IN") + (/^[%°]/.test(unit) ? unit : unit ? " " + unit : ""));

  class Pen {
    constructor(w, h, t) { Object.assign(this, { w, h, t, out: [] }); }
    width(s, size = this.t, weight = 400) { ctx.font = `${weight} ${size}px ${FONT}`; return ctx.measureText(s).width; }
    line(x1, y1, x2, y2, c = C.rule, sw = 1, dash) { this.out.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`); }
    rect(x, y, w, h, fill = C.soft, o = {}) { this.out.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1.5}"` : ""}${o.r ? ` rx="${o.r}"` : ""}/>`); }
    dot(x, y, r, fill = C.ink) { this.out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}" stroke="${C.white}" stroke-width="${f(r * .35)}"/>`); }
    path(d, c = C.ink, sw = 2) { this.out.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`); }
    text(s, x, y, o = {}) {   // y is the baseline; text is pulled back inside the box if it would run out
      const size = o.size || this.t, w = this.width(s, size, o.weight || 400), a = o.anchor || "start";
      let left = a === "start" ? x : a === "end" ? x - w : x - w / 2;
      left = Math.max(0, Math.min(this.w - w, left));
      this.out.push(`<text x="${f(left)}" y="${f(y)}" font-size="${size}" font-weight="${o.weight || 400}" fill="${o.fill || C.ink2}">${esc(s)}</text>`);
      return [left, left + w];
    }
    pair(a, xa, b, xb, y) {   // two labels under two marks: keeps them apart whatever the values are
      const wa = this.width(a, this.t, 500), wb = this.width(b, this.t, 500), gap = this.t;
      let la = Math.max(0, Math.min(this.w - wa, xa - wa / 2)), lb = Math.max(0, Math.min(this.w - wb, xb - wb / 2));
      const aFirst = xa <= xb, need = aFirst ? la + wa + gap - lb : lb + wb + gap - la;
      if (need > 0) { if (aFirst) { la -= need / 2; lb += need / 2; } else { la += need / 2; lb -= need / 2; } }
      if (la < 0) { lb -= la; la = 0; } if (lb < 0) { la -= lb; lb = 0; }
      if (la + wa > this.w) { lb -= la + wa - this.w; la = this.w - wa; } if (lb + wb > this.w) { la -= lb + wb - this.w; lb = this.w - wb; }
      this.text(a, la, y, { weight: 500, fill: C.ink }); this.text(b, lb, y, { weight: 500, fill: C.hotText });
    }
  }
  const smooth = p => {   // monotone cubic: passes through every point and never overshoots
    const n = p.length, m = [], s = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
    for (let i = 0; i < n; i++) m[i] = i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]);
    return `M${f(p[0][0])} ${f(p[0][1])}` + p.slice(1).map((q, i) => { const h = (q[0] - p[i][0]) / 3; return `C${f(p[i][0] + h)} ${f(p[i][1] + m[i] * h)} ${f(q[0] - h)} ${f(q[1] - m[i + 1] * h)} ${f(q[0])} ${f(q[1])}`; }).join("");
  };
  const at = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return pts.at(-1)[1]; };

  const draw = {
    // {unit, rows:[{label, value, focus?, text?}]}  always from zero
    bars(p, d) {
      nums(d.rows?.map(r => r.value), "rows[].value"); need(d.rows.every(r => r.value >= 0), "bars start at zero, so values cannot be negative");
      const max = d.max || Math.max(...d.rows.map(r => r.value)), rowH = p.h / d.rows.length, t = p.t;
      const label = r => r.text || fmt(r.value, d.unit), side = Math.max(...d.rows.map(r => p.width(label(r), t, 500))) + t * .7;
      const bar = Math.min(rowH - t * 2.1, Math.max(t * 2.4, rowH * .5)); need(bar >= 4, "box too short for this many bars");
      d.rows.forEach((r, i) => {
        const y = i * rowH + (rowH - bar - t * 1.5) / 2, w = (p.w - side) * r.value / max;
        p.text(r.label, d.gap ?? t * .5, y + t * .9, { fill: r.focus ? C.hotText : C.ink2, weight: r.focus ? 500 : 400 });
        p.rect(0, y + t * 1.5, w, bar, r.focus ? C.hot : C.ink);
        p.text(label(r), w + t * .5, y + t * 1.5 + bar / 2 + t * .35, { weight: 500, fill: r.focus ? C.hotText : C.ink });
      });
      p.line(.5, 0, .5, p.h, C.ink, 1);
    },
    // {total:100, cols?, marked:40}  every square is one thing you can name in the caption
    grid(p, d) {
      const n = d.total || 100; need(Number.isInteger(d.marked) && d.marked >= 0 && d.marked <= n, "marked must be a whole number inside total");
      let best = [0, 1]; for (let c = 1; c <= n; c++) { if (n % c) continue; const s = Math.min(p.w / c, p.h / (n / c)); if (s > best[0]) best = [s, c]; }
      const cols = d.cols || best[1], rows = Math.ceil(n / cols), cell = Math.min(p.w / cols, p.h / rows), g = cell * .2, y0 = p.h - rows * cell + g;   // sits on the caption below it
      for (let i = 0; i < n; i++) p.rect(i % cols * cell, y0 + Math.floor(i / cols) * cell, cell - g, cell - g, i >= n - d.marked ? C.hot : C.ink);
    },
    // {unit, band:[lo,hi], now, proposed, points:[[x,y],...], bandLabel?}
    response(p, d) {
      need(d.points?.length > 2 && d.band?.length === 2, "needs points and band"); nums([d.now, d.proposed, ...d.band], "now, proposed and band");
      need(d.proposed >= d.band[0] && d.proposed <= d.band[1], "the proposed value must sit inside the signed band");
      const t = p.t, xs = d.points.map(q => q[0]), ys = d.points.map(q => q[1]), [x0, x1] = [Math.min(...xs), Math.max(...xs)], [y0, y1] = [Math.min(...ys), Math.max(...ys)];
      const top = t * 1.9, bot = p.h - t * 2.2, X = v => (v - x0) / (x1 - x0) * p.w, Y = v => bot - t - (v - y0) / (y1 - y0) * (bot - top - t * 1.6);
      p.rect(X(d.band[0]), top, X(d.band[1]) - X(d.band[0]), bot - top, C.white, { stroke: C.rule, sw: 1 });
      p.text(d.bandLabel || "Signed band", (X(d.band[0]) + X(d.band[1])) / 2, t, { anchor: "middle", fill: C.ink3 });
      const px = d.points.map(([a, b]) => [X(a), Y(b)]); p.path(smooth(px), C.ink, 2.5); p.line(0, bot, p.w, bot, C.ink, 1);
      for (const [v, c] of [[d.now, C.ink], [d.proposed, C.hot]]) { p.line(X(v), Y(at(d.points, v)), X(v), bot, c, 2, "3 4"); p.dot(X(v), Y(at(d.points, v)), t * .36, c); }
      p.pair(`Now ${fmt(d.now, d.unit)}`, X(d.now), `Proposed ${fmt(d.proposed, d.unit)}`, X(d.proposed), p.h - t * .5);
    },
    // {limit, limitLabel, values:[...], min?, flagged:n, footer?:[left,right]}  last n lots are flagged
    drift(p, d) {
      nums(d.values, "values"); nums([d.limit], "limit");
      const t = p.t, n = d.values.length, k = d.flagged || 0, top = t * 1.8, strip = t * .9, sy = p.h - t * 2.2 - strip, bot = sy - t * .7;
      const lo = d.min ?? Math.min(...d.values), hi = Math.max(d.limit, ...d.values), step = p.w / n, X = i => step * (i + .42), Y = v => bot - (v - lo) / (hi - lo) * (bot - top);
      p.line(0, Y(d.limit), p.w, Y(d.limit), C.hot, 1.5, "6 5"); p.text(d.limitLabel || "Limit", 0, Math.max(t, Y(d.limit) - t * .5), { fill: C.ink2 });
      p.path("M" + d.values.map((v, i) => `${f(X(i))} ${f(Y(v))}`).join("L"), C.ink, 2);
      d.values.forEach((v, i) => { const hot = i >= n - k; p.dot(X(i), Y(v), t * .28, hot ? C.hot : C.ink); p.rect(i * step, sy, step * .84, strip, hot ? C.hot : C.soft); });
      const [a, b] = d.footer || ["Passing lots", "Drift flagged"]; p.text(a, 0, p.h - t * .4, { fill: C.ink2 }); p.text(b, p.w, p.h - t * .4, { anchor: "end", fill: C.hotText, weight: 500 });
    },
    // {from, to, ticks:[[value,label]], lines:[{name, jobs:[{from,to,label?,kind:"job|stop|moved"}]}]}
    gantt(p, d) {
      need(d.lines?.length && d.to > d.from, "needs lines, from and to"); const t = p.t, left = Math.max(...d.lines.map(l => p.width(l.name, t, 500))) + t, foot = d.ticks ? t * 1.7 : 0, rowH = (p.h - foot) / d.lines.length, X = v => left + (v - d.from) / (d.to - d.from) * (p.w - left);
      (d.ticks || []).forEach(([v, s]) => { p.line(X(v), 0, X(v), p.h - foot, C.rule, 1); p.text(s, X(v), p.h - t * .3, { anchor: "middle", fill: C.ink3 }); });
      d.lines.forEach((l, i) => {
        const y = i * rowH + rowH * .14, h = rowH * .72; p.text(l.name, 0, y + h / 2 + t * .35, { weight: 500, fill: C.ink });
        for (const j of l.jobs) {
          need(j.to > j.from && j.from >= d.from && j.to <= d.to, `job on ${l.name} is outside the axis`); const x = X(j.from), w = X(j.to) - x - 3;
          if (j.kind === "stop") p.rect(x, y, w, h, C.ink); else if (j.kind === "moved") p.rect(x + 1, y + 1, w - 2, h - 2, C.tint, { stroke: C.hot, sw: 2 }); else p.rect(x, y, w, h, C.soft);
          if (j.label) { need(p.width(j.label, t, 500) + t * .6 <= w, `"${j.label}" does not fit its job`); p.text(j.label, x + w / 2, y + h / 2 + t * .35, { anchor: "middle", weight: 500, fill: j.kind === "stop" ? C.white : j.kind === "moved" ? C.hotText : C.ink }); }
        }
      });
    },
    // {limit, limitLabel, values:[...], planned?:n, watch?:n, footer?}  bars from zero; last n are forecast outlines, the watch before them are orange
    wear(p, d) {
      nums(d.values, "values"); nums([d.limit], "limit"); const t = p.t, n = d.values.length, pl = d.planned || 0, wa = d.watch || 0, bot = p.h - t * 1.8, top = t * 1.8, hi = Math.max(d.limit, ...d.values), step = p.w / n, Y = v => bot - v / hi * (bot - top);
      d.values.forEach((v, i) => { const x = i * step, w = step * .72; if (i >= n - pl) p.rect(x + 1, Y(v) + 1, w - 2, bot - Y(v) - 1, C.tint, { stroke: C.hot, sw: 2 }); else p.rect(x, Y(v), w, bot - Y(v), i >= n - pl - wa ? C.hot : C.mark); });
      p.line(0, bot, p.w, bot, C.ink, 1); p.line(0, Y(d.limit), p.w, Y(d.limit), C.ink, 1.5, "6 5"); p.text(d.limitLabel || "Watch limit", 0, Y(d.limit) - t * .5, { fill: C.ink2 });
      const [a, b] = d.footer || ["Healthy run", "Planned fix"]; p.text(a, 0, p.h - t * .3); p.text(b, p.w, p.h - t * .3, { anchor: "end", fill: C.hotText, weight: 500 });
    },
    // {limits:[{name, stops}], safe:11, bestLabel?}  one line per proposal; one safe proposal is the best
    verify(p, d) {
      need(d.limits?.length && d.safe > 1, "needs limits, and more than one safe proposal"); const t = p.t, total = d.limits.reduce((a, l) => a + l.stops, 0) + d.safe, cols = d.limits.length + 2, top = t * 2, bot = p.h - t * 2, X = i => p.w * (i + 1) / cols - (i === cols - 1 ? 2 : 0);
      const roomy = p.w / cols > p.width("1 to sign", t, 500) + t * .6, ends = []; d.limits.forEach((l, i) => ends.push(...Array(l.stops).fill(i))); ends.push(...Array(d.safe).fill(cols - 2));
      let s = 7; const order = ends.map(e => [(s = (s * 73 + 41) % 1009), e]).sort((a, b) => a[0] - b[0]).map(q => q[1]);   // fixed shuffle, same picture every time
      const safeRows = order.flatMap((e, i) => e === cols - 2 ? [i] : []), best = safeRows.reduce((a, b) => Math.abs(b - total / 2) < Math.abs(a - total / 2) ? b : a), gap = (bot - top) / total;
      d.limits.forEach((l, i) => { p.line(X(i), top - 4, X(i), bot + 4, C.ink, 1.5, "5 5"); p.text(l.name, X(i), t, { anchor: "middle", weight: 500, fill: C.ink }); p.text(roomy ? `${l.stops} stop` : l.stops, X(i), p.h - t * .3, { anchor: "middle", fill: C.ink3 }); });
      p.line(X(cols - 2), top - 4, X(cols - 2), bot + 4, C.ink, 2); p.text("Safe", X(cols - 2), t, { anchor: "middle", weight: 500, fill: C.ink }); p.text(roomy ? `${d.safe} safe` : d.safe, X(cols - 2), p.h - t * .3, { anchor: "middle", weight: 500, fill: C.ink });
      order.forEach((e, i) => { if (i === best) return; const y = top + gap * (i + .5), safe = e === cols - 2, r = Math.min(4, gap * .32); p.line(0, y, X(e), y, safe ? C.ink3 : C.mark, safe ? 1.8 : 1.2); if (safe) p.rect(X(e) - r, y - r, r * 2, r * 2, C.ink); else { p.line(X(e) - r, y - r, X(e) + r, y + r, C.ink2, 1.4); p.line(X(e) - r, y + r, X(e) + r, y - r, C.ink2, 1.4); } });
      const y = top + gap * (best + .5); p.line(0, y, p.w, y, C.hot, 4); p.dot(p.w - t * .4, y, t * .38, C.hot);
      p.text(d.bestLabel || "Best", p.w, t, { anchor: "end", weight: 500, fill: C.hotText }); p.text(roomy ? "1 to sign" : 1, p.w, p.h - t * .3, { anchor: "end", weight: 500, fill: C.hotText });
    },
    // {min, max, lo, hi, now, proposed, unit}  one setting against its signed limits
    band(p, d) {
      nums([d.min, d.max, d.lo, d.hi, d.now, d.proposed], "min, max, lo, hi, now and proposed"); need(d.proposed >= d.lo && d.proposed <= d.hi, "the proposed value must sit inside the signed limits");
      const t = p.t, X = v => (v - d.min) / (d.max - d.min) * p.w, y = p.h - t * 2.7, h = t * .5;
      p.text(`Low ${fmt(d.lo, d.unit)}`, X(d.lo), t, { anchor: "middle", fill: C.ink3 }); p.text(`High ${fmt(d.hi, d.unit)}`, X(d.hi), t, { anchor: "middle", fill: C.ink3 });
      p.rect(0, y, p.w, h, C.sunken); p.rect(X(d.lo), y, X(d.hi) - X(d.lo), h, C.soft); for (const v of [d.lo, d.hi]) p.line(X(v), t * 1.5, X(v), y + h + 5, C.ink3, 2);
      const [a, b] = [X(d.now), X(d.proposed)].sort((q, r) => q - r); p.rect(a, y, b - a, h, C.hot); p.rect(X(d.now) - 4, y - 6, 8, h + 12, C.ink); p.rect(X(d.proposed) - 4, y - 6, 8, h + 12, C.hot);
      p.pair(`Now ${fmt(d.now, d.unit)}`, X(d.now), `Proposed ${fmt(d.proposed, d.unit)}`, X(d.proposed), p.h - t * .4);
    },
    // {unit, x:[labels], series:[{name, values, focus?}], from?, event?:{at:index, label}, limit?:{value, label}}
    trend(p, d) {
      need(d.series?.length && d.x?.length > 1, "needs x and series"); d.series.forEach(s => { nums(s.values, s.name); need(s.values.length === d.x.length, `${s.name}: one value for each x label`); });
      const t = p.t, side = Math.max(...d.series.map(s => p.width(s.name, t, 500))) + t, all = [...d.series.flatMap(s => s.values), ...(d.limit ? [d.limit.value] : [])], hi = Math.max(...all), lo = d.from ?? 0, left = Math.max(p.width(fmt(hi, d.unit)), p.width(fmt(lo, d.unit))) + t * .7, top = d.event ? t * 2 : t, bot = p.h - t * 2, X = i => left + (p.w - left - side) * i / (d.x.length - 1), Y = v => bot - (v - lo) / (hi - lo) * (bot - top);
      for (const v of [lo, (lo + hi) / 2, hi]) { p.line(left, Y(v), p.w - side, Y(v), v === lo ? C.ink : C.rule, 1); p.text(fmt(+v.toFixed(1), d.unit), left - t * .6, Y(v) + t * .35, { anchor: "end", fill: C.ink3 }); }
      if (d.limit) { p.line(left, Y(d.limit.value), p.w - side, Y(d.limit.value), C.hot, 1.5, "6 5"); p.text(d.limit.label, left + t * .5, Y(d.limit.value) - t * .5, { weight: 500, fill: C.hotText }); }
      if (d.event) { p.line(X(d.event.at), t * 1.4, X(d.event.at), bot, C.ink, 1.5, "4 4"); p.text(d.event.label, X(d.event.at), t, { anchor: "middle", weight: 500, fill: C.ink }); }
      let end = -1; const each = Math.max(1, Math.ceil(d.x.length / 8)); d.x.forEach((s, i) => { if (i % each) return; const w = p.width(s); if (X(i) - w / 2 > end) { p.text(s, X(i), p.h - t * .4, { anchor: "middle", fill: C.ink3 }); end = X(i) + w / 2 + t * .6; } });
      d.series.forEach(s => { p.path("M" + s.values.map((v, i) => `${f(X(i))} ${f(Y(v))}`).join("L"), s.focus ? C.hot : C.mark, s.focus ? 4 : 2.5); p.dot(X(s.values.length - 1), Y(s.values.at(-1)), t * .3, s.focus ? C.hot : C.mark); p.text(s.name, X(s.values.length - 1) + t * .7, Y(s.values.at(-1)) + t * .35, { weight: 500, fill: s.focus ? C.hotText : C.ink2 }); });
    },
    // {unit, parts:[{label, value, focus?}]}  widths are true shares of the whole
    share(p, d) {
      nums(d.parts?.map(q => q.value), "parts[].value"); const t = p.t, sum = d.parts.reduce((a, q) => a + q.value, 0), bar = p.h - t * 3.4; let x = 0; need(bar > 4, "box too short");
      d.parts.forEach((q, i) => { const w = p.w * q.value / sum, v = fmt(q.value, d.unit); need(Math.max(p.width(q.label), p.width(v, t, 500)) <= w - 6, `"${q.label}" is wider than its share; merge small parts or use bars`); p.rect(x, 0, w - 4, bar, q.focus ? C.hot : [C.ink, C.ink3, C.mark, C.soft][Math.min(i, 3)]); p.text(v, x, bar + t * 1.4, { weight: 500, fill: q.focus ? C.hotText : C.ink }); p.text(q.label, x, bar + t * 2.8, { fill: C.ink2 }); x += w; });
    },
    // {unit:"Week", count:12, rows:[{label, from, to, focus?}], gates?:[{at, label}]}  weeks are counted from 1
    plan(p, d) {
      need(d.count && d.rows?.length, "needs count and rows"); const t = p.t, left = Math.max(...d.rows.map(r => p.width(r.label, t, 500))) + t * 1.6, top = t * 2, foot = d.gates ? t * 2 : 0, cw = (p.w - left) / d.count, rowH = (p.h - top - foot) / d.rows.length;
      p.text(d.unit || "Week", 0, t, { fill: C.ink3 }); const each = cw < t * 1.6 ? 2 : 1;
      for (let i = 0; i <= d.count; i++) p.line(left + i * cw, t * 1.5, left + i * cw, p.h - foot, C.rule, 1);
      for (let i = 0; i < d.count; i += each) p.text(String(i + 1), left + (i + .5) * cw, t, { anchor: "middle", fill: C.ink3 });
      d.rows.forEach((r, i) => { need(r.from >= 1 && r.to <= d.count && r.to >= r.from, `${r.label} runs outside the plan`); const y = top + i * rowH, h = Math.min(rowH * .56, t * 2.6); p.line(0, y, p.w, y, C.rule, 1); p.text(r.label, 0, y + rowH / 2 + t * .35, { weight: 500, fill: C.ink }); p.rect(left + (r.from - 1) * cw + 2, y + (rowH - h) / 2, (r.to - r.from + 1) * cw - 4, h, r.focus ? C.hot : C.ink); });
      p.line(0, p.h - foot, p.w, p.h - foot, C.ink, 1);
      (d.gates || []).forEach(g => { const x = left + g.at * cw; p.line(x, t * 1.5, x, p.h - foot + t * .5, C.ink, 2); p.text(g.label, x, p.h - t * .3, { anchor: "middle", weight: 500, fill: C.ink }); });
    },
  };

  const KEYS = { bars: "unit rows max gap", grid: "total cols marked", response: "unit band now proposed points bandLabel", drift: "unit limit limitLabel values min flagged footer", gantt: "from to ticks lines", wear: "unit limit limitLabel values planned watch footer", verify: "limits safe bestLabel", band: "unit min max lo hi now proposed", trend: "unit x series from event limit", share: "unit parts", plan: "unit count rows gates" };
  class StChart extends HTMLElement {
    render() {
      const type = this.getAttribute("type"), w = this.clientWidth, h = this.clientHeight, t = parseFloat(getComputedStyle(this).fontSize);
      try {
        need(draw[type], `unknown chart type "${type}"`); const src = this.getAttribute("source"); need(["measured", "published", "illustrative"].includes(src) || (src === "planned" && type === "plan"), 'source must be "measured", "published" or "illustrative", or "planned" for a plan');
        need(w > 40 && h > 40, `box is ${w} by ${h}px; give the chart a height`);
        const d = JSON.parse(this.getAttribute("data")), p = new Pen(w, h, t); for (const k of Object.keys(d)) need(KEYS[type].split(" ").includes(k), `"${k}" is not an option of ${type}; use ${KEYS[type]}`); draw[type](p, d);
        this.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family='${FONT}' style="font-variant-numeric:tabular-nums;overflow:visible" role="img" aria-label="${esc(this.getAttribute("alt") || type + " chart")}">${p.out.join("")}</svg>`;
        this.removeAttribute("error");
      } catch (e) { this.setAttribute("error", e.message); this.innerHTML = `<div style="border:3px solid #F75440;color:#C2361F;padding:12px">Chart error: ${esc(e.message)}</div>`; }
    }
  }
  customElements.define("st-chart", StChart);
  window.stampedReady = Promise.all(["400 16px DM Sans", "500 16px DM Sans", "500 16px Hanken Grotesk", "400 16px Azeret Mono"].map(x => document.fonts.load(x))).then(() => new Promise(r => { const go = () => { document.querySelectorAll("st-chart").forEach(c => c.render()); r(true); }; document.readyState === "loading" ? addEventListener("DOMContentLoaded", go) : go(); }));
})();
