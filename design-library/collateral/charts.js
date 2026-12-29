/* Stamped charts. Every mark is computed from the numbers you pass in, so nobody draws a chart by hand.

   <st-chart type="bars" source="illustrative" data='{"unit":"%","rows":[{"label":"Before","value":2.8},{"label":"After","value":1.3,"focus":true}]}'></st-chart>

   The chart fills its box, takes its text size from CSS, and draws text at that real size.
   source is required: "measured", "published" or "illustrative".
   Bad data shows a red error in the page and fails the check. All types are listed in README.md. */
(() => {
  const C = { ink: "#0B0E11", ink2: "#3F4246", ink3: "#5C6168", mark: "#9BA0A6", soft: "#D6D8DC", rule: "#D6D8DC", sunken: "#EEEFF1", plate: "#F6F6F7", white: "#FFFFFF", hot: "#F75440", hotText: "#C2361F", tint: "#FFF2F0", line: "#FBB4AB" };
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
  const round = (lo, hi, whole) => { const raw = (hi - lo) / 3, m = 10 ** Math.floor(Math.log10(raw)), step = Math.max(whole ? 1 : 0, [1, 2, ...(whole && m < 10 ? [] : [2.5]), 5, 10].map(k => k * m).find(k => k >= raw)), a = Math.floor(lo / step + 1e-9) * step, out = []; for (let v = a; out.length < 2 || out.at(-1) < hi - 1e-9; v += step) out.push(+v.toFixed(6)); return out; };
  const at = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return pts.at(-1)[1]; };

  const cross = (p, x, y, r) => p.path(`M${f(x - r)} ${f(y - r)}L${f(x + r)} ${f(y + r)}M${f(x + r)} ${f(y - r)}L${f(x - r)} ${f(y + r)}`, C.hot, r * .55);

  const draw = {
    // {unit, rows:[{label, value, focus?, text?}], max?, gap?}  always from zero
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
      const px = d.points.map(([a, b]) => [X(a), Y(b)]); (d.dots || []).forEach(q => p.dot(X(q[0]), Y(q[1]), t * .24, C.mark)); p.path(smooth(px), C.ink, 2.5); p.line(0, bot, p.w, bot, C.ink, 1);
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
    // {from, to, ticks:[[value,label]], lines:[{name, jobs:[{from,to,label?,kind:"job|run|stop|moved|focus"}]}]}
    gantt(p, d) {
      need(d.lines?.length && d.to > d.from, "needs lines, from and to"); const t = p.t, left = Math.max(...d.lines.map(l => p.width(l.name, t, 500))) + t, foot = d.ticks ? t * 1.7 : 0, rowH = (p.h - foot) / d.lines.length, X = v => left + (v - d.from) / (d.to - d.from) * (p.w - left);
      (d.ticks || []).forEach(([v, s]) => { p.line(X(v), 0, X(v), p.h - foot, C.rule, 1); p.text(s, X(v), p.h - t * .3, { anchor: "middle", fill: C.ink3 }); });
      d.lines.forEach((l, i) => {
        const y = i * rowH + rowH * .14, h = rowH * .72; p.text(l.name, 0, y + h / 2 + t * .35, { weight: 500, fill: C.ink });
        for (const j of l.jobs) {
          need(j.to > j.from && j.from >= d.from && j.to <= d.to, `job on ${l.name} is outside the axis`); const x = X(j.from), w = X(j.to) - x - 3;
          if (j.kind === "stop" || j.kind === "run") p.rect(x, y, w, h, C.ink); else if (j.kind === "focus") p.rect(x, y, w, h, C.hot); else if (j.kind === "moved") p.rect(x + 1, y + 1, w - 2, h - 2, C.tint, { stroke: C.hot, sw: 2 }); else p.rect(x, y, w, h, C.soft);
          if (j.label) { need(p.width(j.label, t, 500) + t * .6 <= w, `"${j.label}" does not fit its job`); p.text(j.label, x + w / 2, y + h / 2 + t * .35, { anchor: "middle", weight: 500, fill: j.kind === "stop" || j.kind === "run" || j.kind === "focus" ? C.white : j.kind === "moved" ? C.hotText : C.ink }); }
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
      const t = p.t, side = Math.max(...d.series.map(s => p.width(s.name, t, 500))) + t, all = [...d.series.flatMap(s => s.values), ...(d.limit ? [d.limit.value] : [])], ticks = round(d.from ?? 0, Math.max(...all), all.every(Number.isInteger)), lo = ticks[0], hi = ticks.at(-1), left = Math.max(...ticks.map(v => p.width(fmt(v, d.unit)))) + t * .7, top = d.event ? t * 2 : t, bot = p.h - t * 2, X = i => left + (p.w - left - side) * i / (d.x.length - 1), Y = v => bot - (v - lo) / (hi - lo) * (bot - top);
      for (const v of ticks) { p.line(left, Y(v), p.w - side, Y(v), v === lo ? C.ink : C.rule, 1); p.text(fmt(v, d.unit), left - t * .6, Y(v) + t * .35, { anchor: "end", fill: C.ink3 }); }
      if (d.limit) { p.line(left, Y(d.limit.value), p.w - side, Y(d.limit.value), C.hot, 1.5, "6 5"); p.text(d.limit.label + ", " + fmt(d.limit.value, d.unit), left + t * .5, Y(d.limit.value) - t * .5, { weight: 500, fill: C.hotText }); }
      if (d.event) { p.line(X(d.event.at), t * 1.4, X(d.event.at), bot, C.ink, 1.5, "4 4"); p.text(d.event.label, X(d.event.at), t, { anchor: "middle", weight: 500, fill: C.ink }); }
      let end = -1; const each = Math.max(1, Math.ceil(d.x.length / 8)); d.x.forEach((s, i) => { if (i % each) return; const w = p.width(s); const c = Math.max(X(i), w / 2); if (c - w / 2 > end) { p.text(s, c, p.h - t * .4, { anchor: "middle", fill: C.ink3 }); end = c + w / 2 + t * .6; } });
      d.series.forEach(s => { p.path("M" + s.values.map((v, i) => `${f(X(i))} ${f(Y(v))}`).join("L"), s.focus ? C.hot : C.mark, s.focus ? 4 : 2.5); p.dot(X(s.values.length - 1), Y(s.values.at(-1)), t * .3, s.focus ? C.hot : C.mark); p.text(s.name, X(s.values.length - 1) + t * .7, Y(s.values.at(-1)) + t * .35, { weight: 500, fill: s.focus ? C.hotText : C.ink2 }); });
    },
    // {unit, band, points:[[measured, predicted]], name}  how far wrong the model is, on lots it has not seen
    predicted(p, d) {
      nums(d.points?.flat(), "points"); nums([d.band], "band"); const t = p.t, all = d.points.flat(), k = round(Math.min(...all), Math.max(...all)), lo = k[0], hi = k.at(-1), left = Math.max(...k.map(v => p.width(fmt(v)))) + t * .7, top = t * 1.9, bot = p.h - t * 3, X = v => left + (v - lo) / (hi - lo) * (p.w - left - t), Y = v => bot - (v - lo) / (hi - lo) * (bot - top), b = d.band, out = d.points.filter(q => Math.abs(q[0] - q[1]) > b).length;
      p.out.push('<path d="M' + [[lo, lo], [lo, lo + b], [hi - b, hi], [hi, hi], [hi, hi - b], [lo + b, lo]].map(q => f(X(q[0])) + " " + f(Y(q[1]))).join("L") + 'Z" fill="' + C.sunken + '"/>'); k.forEach((v, i) => { p.line(left, Y(v), p.w - t, Y(v), v === lo ? C.ink : C.rule, 1); p.text(fmt(v), left - t * .6, Y(v) + t * .35, { anchor: "end", fill: C.ink3 }); p.text(fmt(v), X(v), bot + t * 1.3, { anchor: i ? "middle" : "start", fill: C.ink3 }); });
      p.line(X(lo), Y(lo), X(hi), Y(hi), C.ink, 1.5); d.points.forEach(q => { const miss = Math.abs(q[0] - q[1]) > b; p.dot(X(q[0]), Y(q[1]), t * (miss ? .36 : .28), miss ? C.hot : C.ink); });
      const un = d.unit ? ", " + d.unit : ""; p.text("Model said" + un, 0, t, { weight: 500, fill: C.ink }); p.text((d.name || "Lab measured") + un, p.w - t, p.h - t * .4, { anchor: "end", weight: 500, fill: C.ink }); const s = d.points.length - out + " of " + d.points.length + " lots inside \u00b1" + fmt(b, d.unit); p.text(s, p.w - t, t, { anchor: "end", weight: 500, fill: C.ink });
    },
    // {unit, left, right, pairs:[[before, after]]}  each line is two matched lots; the ones that got worse are orange
    pairs(p, d) {
      nums(d.pairs?.flat(), "pairs"); const t = p.t, all = d.pairs.flat(), k = round(Math.min(...all), Math.max(...all)), lo = k[0], hi = k.at(-1), lab = Math.max(...k.map(v => p.width(fmt(v, d.unit)))) + t, top = t * 2.2, bot = p.h - t * 1.2, xa = lab, xb = p.w - Math.min(p.w * .38, p.width("12 of 12 pairs", t, 500) + t) - t, Y = v => bot - (v - lo) / (hi - lo) * (bot - top), worse = d.pairs.filter(q => q[1] > q[0]).length, better = d.pairs.filter(q => q[1] < q[0]).length;
      k.forEach(v => { p.line(xa, Y(v), xb, Y(v), v === lo ? C.ink : C.rule, 1); p.text(fmt(v, d.unit), xa - t * .7, Y(v) + t * .35, { anchor: "end", fill: C.ink3 }); }); p.text(d.left || "Before", xa, t, { weight: 500, fill: C.ink }); p.text(d.right || "After", xb, t, { anchor: "end", weight: 500, fill: C.ink });
      const ia = xa + t, ib = xb - t; [...d.pairs].sort((a, b) => (a[1] > a[0]) - (b[1] > b[0])).forEach(([a, b]) => { const c = b > a ? C.hot : C.ink; p.line(ia, Y(a), ib, Y(b), c, b > a ? 3 : 1.5); p.dot(ia, Y(a), t * .26, c); p.dot(ib, Y(b), t * .26, c); });
      const x = xb + t; p.text(better + " of " + d.pairs.length + " pairs", x, top + t * 1.4, { size: t, weight: 500, fill: C.ink }); p.text("got better", x, top + t * 3, { size: t, weight: 500, fill: C.ink }); if (worse) p.text(worse + " got worse", x, top + t * 5, { weight: 500, fill: C.hotText });
    },
    // {levels:[{name, items:[{id, label, from?, hot?, note?}]}]}  where one thing went, or what one change can lead to
    tree(p, d) {
      need(d.levels?.length > 1, "needs at least two levels"); const t = p.t, top = t * 2.2, n = d.levels.length, wide = l => Math.max(p.width(l.name || "", t, 500), ...l.items.map(q => Math.max(p.width(q.label, t, 500), p.width(q.note || "", t)))) + t * 1.4, ws = d.levels.map(wide), gap = (p.w - ws.reduce((a, b) => a + b, 0)) / (n - 1), at = {}; need(gap > t * 1.5, "the labels are too long for this width"); let x = 0;
      const back = [], front = []; d.levels.forEach((l, i) => { p.text(l.name || "", x, t, { fill: C.ink3 }); const step = (p.h - top) / l.items.length; l.items.forEach((q, j) => { const h = t * (q.note ? 3.3 : 2), y = top + step * (j + .5); at[q.id || q.label] = [x + ws[i], y]; (q.hot ? front : back).push(() => 0); const src = q.from && at[q.from]; if (q.from) need(src, 'no item "' + q.from + '" before "' + q.label + '"'); if (src) (q.hot ? front : back).push(() => { const m = src[0] + gap * .5; p.path("M" + f(src[0]) + " " + f(src[1]) + "H" + f(m) + "V" + f(y) + "H" + f(at[q.id || q.label][0] - ws[i]), q.hot ? C.hot : C.mark, q.hot ? 4 : 2); }); const bx = x; front.push(() => { p.rect(bx, y - h / 2, ws[i], h, q.hot ? C.tint : C.white, { stroke: q.hot ? C.hot : C.soft, sw: 2 }); p.text(q.label, bx + t * .7, y + (q.note ? -t * .3 : t * .35), { weight: 500, fill: q.hot ? C.hotText : C.ink }); if (q.note) p.text(q.note, bx + t * .7, y + t * 1.05, { fill: C.ink2 }); }); need(h < step * 1.02, "too many boxes for this height"); }); x += ws[i] + gap; }); back.forEach(g => g()); front.forEach(g => g());
    },
    // {unit, steps:[{label, value}], stop, stopLabel}  what one part has cost by each step, and where it was lost
    ladder(p, d) {
      nums(d.steps?.map(q => q.value), "values"); const t = p.t, n = d.steps.length, sum = d.steps.reduce((a, q) => a + q.value, 0), top = t * 2.4, bot = p.h - t * 1.9, cw = p.w / n, Y = v => bot - v / sum * (bot - top), k = d.stop ?? n - 1; let run = 0;
      d.steps.forEach((q, i) => { need(p.width(q.label) < cw, '"' + q.label + '" is too long for its step'); const x = i * cw, w = cw - 4; p.rect(x, Y(run), w, bot - Y(run), i > k ? C.white : C.soft, i > k ? { stroke: C.soft } : {}); p.rect(x, Y(run + q.value), w, Y(run) - Y(run + q.value), i > k ? C.white : i === k ? C.hot : C.ink, i > k ? { stroke: C.mark } : {}); run += q.value; p.text(i > k ? "+" + fmt(q.value, d.unit) : fmt(run, d.unit), x + w / 2, Y(run) - t * .5, { anchor: "middle", weight: 500, fill: i > k ? C.ink3 : i === k ? C.hotText : C.ink }); p.text(q.label, x + w / 2, p.h - t * .4, { anchor: "middle", fill: i > k ? C.ink3 : i === k ? C.hotText : C.ink2, weight: i === k ? 500 : 400 }); if (i === k && d.stopLabel) p.text(d.stopLabel, x + w / 2, Math.max(t, Y(run) - t * 2), { anchor: "middle", weight: 500, fill: C.hotText }); }); p.line(0, bot, p.w, bot, C.ink, 1);
    },
    // {shape:"gear|casting", points:[[x, y, hot?]], label?, at?:[x, y]}  where on the part the rejects sit; x and y run 0 to 1
    part(p, d) {
      nums(d.points?.flatMap(q => q.slice(0, 2)), "points"); need(["gear", "casting"].includes(d.shape), "shape is gear or casting"); const t = p.t, W = d.shape === "gear" ? p.h : Math.min(p.w * (d.label ? .72 : 1), p.h * 1.7), H = d.shape === "gear" ? p.h : W / 1.7, ox = d.label ? 0 : (p.w - W) / 2, oy = (p.h - H) / 2, X = v => ox + v * W, Y = v => oy + v * H, ring = (x, y, r, fill = C.white) => p.out.push('<circle cx="' + f(X(x)) + '" cy="' + f(Y(y)) + '" r="' + f(r * H) + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="2"/>');
      if (d.shape === "gear") { const n = 32, P = []; for (let i = 0; i < n; i++) for (const [q, r] of [[-.32, .43], [-.16, .49], [.16, .49], [.32, .43]]) { const a = (i + q) / n * Math.PI * 2; P.push(f(X(.5 + Math.cos(a) * r)) + " " + f(Y(.5 + Math.sin(a) * r))); } p.out.push('<path d="M' + P.join("L") + 'Z" fill="' + C.plate + '" stroke="' + C.ink + '" stroke-width="2" stroke-linejoin="round"/>'); ring(.5, .5, .33); ring(.5, .5, .19, C.plate); ring(.5, .5, .11); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .52; ring(.5 + Math.cos(a) * .26, .5 + Math.sin(a) * .26, .035); } }
      else { p.rect(X(.04), Y(.1), W * .92, H * .8, C.plate, { stroke: C.ink, sw: 2, r: f(H * .06) }); p.rect(X(.12), Y(.22), W * .5, H * .56, C.sunken, { stroke: C.ink, sw: 2, r: f(H * .04) }); for (const [x, y] of [[.08, .16], [.92, .16], [.08, .84], [.92, .84], [.5, .16], [.66, .84]]) ring(x, y, .03); ring(.78, .5, .17); ring(.78, .5, .1, C.plate); for (const x of [.24, .36, .5]) p.line(X(x), Y(.22), X(x), Y(.78), C.mark, 2); p.rect(X(.4), Y(.9), W * .12, H * .1, C.white, { stroke: C.ink, sw: 2 }); p.text("Gate", X(.38), Y(.99), { anchor: "end", fill: C.ink3 }); }
      d.points.forEach(q => q[2] ? cross(p, X(q[0]), Y(q[1]), t * .28) : p.dot(X(q[0]), Y(q[1]), t * .26, C.ink3)); if (d.label && d.at) { const lx = ox + W + t, ly = Y(d.at[1]); p.line(X(d.at[0]), ly, lx - t * .4, ly, C.hot, 2.5); let y = ly + t * .1; for (const s of String(d.label).split("|")) { p.text(s, lx, y + t * .3, { weight: 500, fill: C.hotText }); y += t * 1.3; } }
    },
    // {unit, places:[names], rows:[{label, values:[counts], total}], totalName}  what waits where, in each case
    queue(p, d) {
      nums(d.rows?.flatMap(q => q.values), "values"); const t = p.t, left = Math.max(...d.rows.map(q => p.width(q.label, t, 500))) + t * 1.4, right = Math.max(p.width(d.totalName || "Sent"), ...d.rows.map(q => p.width(String(q.total), t * 2, 500))) + t, top = t * 2, rh = (p.h - top) / d.rows.length, cw = (p.w - left - right) / d.places.length, most = Math.max(...d.rows.flatMap(q => q.values)), cols = 5, s = Math.min((cw - t) / cols, (rh - t) / Math.ceil(most / cols)); d.places.forEach((q, i) => p.text(q, left + i * cw, t, { fill: C.ink3 })); p.text(d.totalName || "Sent", p.w, t, { anchor: "end", fill: C.ink3 });
      d.rows.forEach((q, j) => { const y = top + j * rh; p.line(0, y, p.w, y, C.rule, 1); p.text(q.label, 0, y + rh / 2 + t * .35, { weight: 500, fill: C.ink }); q.values.forEach((v, i) => { const big = v === Math.max(...q.values) && v > 6, rows = Math.ceil(v / cols); for (let k = 0; k < v; k++) p.rect(left + i * cw + (k % cols) * s, y + (rh - rows * s) / 2 + Math.floor(k / cols) * s, s * .84, s * .84, big ? C.hot : C.ink); }); p.text(String(q.total), p.w, y + rh / 2 + t * .7, { size: t * 2, anchor: "end", weight: 500, fill: C.ink }); });
    },
    // {unit, left, right, from?, rows:[{label, a, b, focus?}]}  the same things at two moments
    slope(p, d) {
      nums(d.rows?.flatMap(r => [r.a, r.b]), "rows a and b"); const t = p.t, all = d.rows.flatMap(r => [r.a, r.b]), hi = Math.max(...all), lo = d.from ?? Math.min(...all), side = Math.max(...d.rows.map(r => p.width(r.label + "  " + fmt(r.a, d.unit), t, 500))) + t, right = Math.max(...d.rows.map(r => p.width(fmt(r.b, d.unit), t, 500))) + t, top = t * 3, Y = v => p.h - t * .8 - (v - lo) / (hi - lo) * (p.h - top - t * .8), xa = side, xb = p.w - right;
      p.text(d.left || "Before", xa, t, { anchor: "end", fill: C.ink3 }); p.text(d.right || "After", xb, t, { fill: C.ink3 }); p.line(xa, t * 1.6, xa, p.h, C.rule, 1); p.line(xb, t * 1.6, xb, p.h, C.rule, 1);
      const place = k => { let last = -1e9; return new Map([...d.rows].sort((m, n) => n[k] - m[k]).map(r => { const y = Math.max(Y(r[k]), last + t * 1.3); last = y; return [r, y]; })); }, la = place("a"), lb = place("b");
      for (const r of d.rows) { const c = r.focus ? C.hot : C.mark; p.line(xa, Y(r.a), xb, Y(r.b), c, r.focus ? 5 : 2.5); p.dot(xa, Y(r.a), t * .3, c); p.dot(xb, Y(r.b), t * .3, c); p.text(r.label + "  " + fmt(r.a, d.unit), xa - t * .7, la.get(r) + t * .35, { anchor: "end", weight: r.focus ? 500 : 400, fill: r.focus ? C.hotText : C.ink2 }); p.text(fmt(r.b, d.unit), xb + t * .7, lb.get(r) + t * .35, { weight: 500, fill: r.focus ? C.hotText : C.ink2 }); }
    },
    // {unit, from?, aName, bName, rows:[{label, a, b, focus?}]}  the gap between two values, one row each
    gap(p, d) {
      nums(d.rows?.flatMap(r => [r.a, r.b]), "rows a and b"); const t = p.t, left = Math.max(...d.rows.map(r => p.width(r.label, t, 500))) + t * 1.5, all = d.rows.flatMap(r => [r.a, r.b]), hi = Math.max(...all), lo = d.from ?? 0, pad = p.width(fmt(hi, d.unit), t, 500) + t, X = v => left + pad + (v - lo) / (hi - lo) * (p.w - left - pad * 2), top = t * 2, rowH = (p.h - top) / d.rows.length;
      p.dot(t * .4, t * .65, t * .35, C.ink); p.text(d.aName || "Now", t * 1.1, t); const x2 = t * 2.8 + p.width(d.aName || "Now"); p.dot(x2, t * .65, t * .35, C.mark); p.text(d.bName || "Best run", x2 + t * .7, t);
      d.rows.forEach((r, i) => { const y = top + rowH * (i + .5), [m, n] = [Math.min(r.a, r.b), Math.max(r.a, r.b)]; p.line(0, top + rowH * i, p.w, top + rowH * i, C.rule, 1); p.text(r.label, 0, y + t * .35, { weight: 500, fill: C.ink }); p.line(X(m), y, X(n), y, r.focus ? C.hot : C.soft, t * .3); p.dot(X(r.a), y, t * .42, r.focus ? C.hot : C.ink); p.dot(X(r.b), y, t * .42, C.mark); p.text(fmt(m, d.unit), X(m) - t * .8, y + t * .35, { anchor: "end", fill: C.ink2 }); p.text(fmt(n, d.unit), X(n) + t * .8, y + t * .35, { fill: C.ink2 }); });
    },
    // {unit, cols:[labels], rows:[{label, values:[...]}], worst?:"high|low", focus?:[[row,col]]}  a table you read by shade; the worst cell is orange, or the cells in focus, counted from 0
    heat(p, d) {
      nums(d.rows?.flatMap(r => r.values), "values"); const t = p.t, left = Math.max(...d.rows.map(r => p.width(r.label, t, 500))) + t * 1.2, top = t * 1.8, cw = (p.w - left) / d.cols.length, rh = (p.h - top) / d.rows.length, all = d.rows.flatMap(r => r.values), hi = Math.max(...all), lo = Math.min(...all), worst = d.worst === "low" ? lo : hi, shade = [C.plate, C.sunken, C.soft, C.mark];
      d.cols.forEach((c, i) => p.text(c, left + cw * (i + .5), t, { anchor: "middle", fill: C.ink3 }));
      d.rows.forEach((r, j) => { need(r.values.length === d.cols.length, r.label + ": one value for each column"); p.text(r.label, 0, top + rh * (j + .5) + t * .35, { weight: 500, fill: C.ink }); r.values.forEach((v, i) => { const sorted = [...new Set(all)].sort((a, b) => d.worst === "low" ? b - a : a - b), q = Math.min(3, Math.floor(sorted.indexOf(v) / sorted.length * 4)), hot = d.focus ? d.focus.some(([a, b]) => a === j && b === i) : v === worst; p.rect(left + cw * i + 2, top + rh * j + 2, cw - 4, rh - 4, hot ? C.hot : shade[q]); p.text(fmt(v, d.unit), left + cw * (i + .5), top + rh * (j + .5) + t * .35, { anchor: "middle", weight: 500, fill: C.ink }); }); });
    },
    // {unit, rows:[{label, value}], top?:n}  largest first; a bracket adds up the top few
    pareto(p, d) {
      nums(d.rows?.map(r => r.value), "values"); const t = p.t, rows = [...d.rows].sort((a, b) => b.value - a.value), sum = rows.reduce((a, r) => a + r.value, 0), k = d.top || 2, bot = p.h - t * 1.9, top = t * 3.6, cw = p.w / rows.length, max = rows[0].value;
      rows.forEach((r, i) => { const h = r.value / max * (bot - top), x = i * cw; p.rect(x, bot - h, cw * .8, h, i < k ? C.hot : C.ink); need(p.width(r.label) < cw * .98, '"' + r.label + '" is too long for its bar'); p.text(r.label, x + cw * .4, p.h - t * .4, { anchor: "middle", fill: C.ink2 }); p.text(fmt(r.value, d.unit), x + cw * .4, bot - h - t * .5, { anchor: "middle", weight: 500, fill: i < k ? C.hotText : C.ink }); });
      p.line(0, bot, p.w, bot, C.ink, 1); const e = k * cw - cw * .2; p.path("M1 " + f(t * 2.1) + "V" + f(t * 1.5) + "H" + f(e) + "V" + f(t * 2.1), C.hot, 2.5); p.text(Math.round(rows.slice(0, k).reduce((a, r) => a + r.value, 0) / sum * 100) + "% of the total", 0, t, { weight: 500, fill: C.hotText });
    },
    // {x, y, unit?:[x unit, y unit], points:[[x,y,hot?]], box?:[x1,x2,y1,y2], boxLabel?}  each dot is one run; the box is where good runs sit
    scatter(p, d) {
      nums(d.points?.flatMap(q => q.slice(0, 2)), "points"); need(d.x && d.y, "name both axes with x and y"); const t = p.t, tx = round(Math.min(...d.points.map(q => q[0])), Math.max(...d.points.map(q => q[0]))), ty = round(Math.min(...d.points.map(q => q[1])), Math.max(...d.points.map(q => q[1]))), [ux, uy] = d.unit || ["", ""], top = t * 2, bot = p.h - t * 3.2, left = Math.max(...ty.map(v => p.width(fmt(v, uy)))) + t * .7, X = v => left + (v - tx[0]) / (tx.at(-1) - tx[0]) * (p.w - left - t), Y = v => bot - (v - ty[0]) / (ty.at(-1) - ty[0]) * (bot - top);
      ty.forEach(v => { p.line(left, Y(v), p.w, Y(v), v === ty[0] ? C.ink : C.rule, 1); p.text(fmt(v, uy), left - t * .6, Y(v) + t * .35, { anchor: "end", fill: C.ink3 }); }); tx.forEach((v, i) => p.text(fmt(v, ux), X(v), bot + t * 1.4, { anchor: i ? "middle" : "start", fill: C.ink3 }));
      p.text(d.y, 0, t, { fill: C.ink2, weight: 500 }); const bad = d.points.some(q => q[2]), gw = bad ? p.width("Good run") + p.width("Reject") + t * 4 : 0; if (bad) { const s = p.w - gw; p.dot(s, t * .65, t * .3, C.ink); p.text("Good run", s + t * .6, t); const u = s + t * 2 + p.width("Good run"); cross(p, u, t * .65, t * .26); p.text("Reject", u + t * .7, t, { fill: C.hotText }); } p.text(d.x, p.w, p.h - t * .4, { anchor: "end", fill: C.ink2, weight: 500 });
      if (d.box) { const [a, b, c, e] = d.box; p.rect(X(a), Y(e), X(b) - X(a), Y(c) - Y(e), C.sunken, { stroke: C.ink, sw: 2 }); if (d.boxLabel) p.text(d.boxLabel, X(a) + t * .4, Y(e) - t * .5, { weight: 500, fill: C.ink }); }
      d.points.forEach(q => q[2] ? cross(p, X(q[0]), Y(q[1]), t * .26) : p.dot(X(q[0]), Y(q[1]), t * .3, C.ink));
    },
    // {unit, start, bins:[counts], step, lo?, hi?, x?, focus?:"low|high"}  how readings spread between limits; bins outside are orange, or only one side with focus
    spread(p, d) {
      nums(d.bins, "bins"); const t = p.t, n = d.bins.length, cw = p.w / n, top = t * 2, bot = p.h - t * 1.8, hi = Math.max(...d.bins), X = v => (v - d.start) / d.step * cw;
      d.bins.forEach((v, i) => { const a = d.start + i * d.step, out = (d.focus !== "high" && d.lo != null && a < d.lo - 1e-9) || (d.focus !== "low" && d.hi != null && a >= d.hi - 1e-9); p.rect(i * cw + 1, bot - v / hi * (bot - top), cw - 3, v / hi * (bot - top), out ? C.hot : C.ink); }); p.line(0, bot, p.w, bot, C.ink, 1);
      for (const [v, s] of [[d.lo, "Low"], [d.hi, "High"]]) if (v != null) { p.line(X(v), t * 1.4, X(v), bot, C.ink, 2, "6 5"); p.text(s + " limit " + fmt(v, d.unit), X(v), t, { anchor: X(v) < p.w * .2 ? "start" : X(v) > p.w * .8 ? "end" : "middle", weight: 500, fill: C.ink }); }
      p.text(fmt(d.start, d.unit), 0, p.h - t * .4, { fill: C.ink3 }); p.text(fmt(d.start + n * d.step, d.unit), p.w, p.h - t * .4, { anchor: "end", fill: C.ink3 }); if (d.x) p.text(d.x, p.w / 2, p.h - t * .4, { anchor: "middle", fill: C.ink3 });
    },
    // {unit, rows:[{label, value, total?, focus?}]}  how one total becomes another; losses go down, totals stand on the floor
    bridge(p, d) {
      nums(d.rows?.map(r => r.value), "values"); const t = p.t, n = d.rows.length, cw = p.w / n, top = t * 1.8, bot = p.h - t * 1.9; let run = 0; const at = d.rows.map(r => { const a = r.total ? 0 : run; run = r.total ? r.value : run + r.value; return [a, run]; }), hi = Math.max(...at.flat()), Y = v => bot - v / hi * (bot - top);
      d.rows.forEach((r, i) => { const [a, b] = at[i], x = i * cw, w = cw * .72, y = Math.min(Y(a), Y(b)); if (r.total && i) need(Math.abs(at[i - 1][1] - r.value) < 1e-6 * hi + .05, '"' + r.label + '" is ' + r.value + " but the steps add up to " + +at[i - 1][1].toFixed(2)); p.rect(x, y, w, Math.max(2, Math.abs(Y(a) - Y(b))), r.total ? C.ink : r.focus || (r.value < 0 && !d.rows.some(q => q.focus)) ? C.hot : C.mark); p.text((r.total || r.value < 0 ? "" : "+") + fmt(r.value, d.unit).replace("-", "\u2212"), x + w / 2, y - t * .5, { anchor: "middle", weight: 500, fill: r.focus || (!r.total && r.value < 0 && !d.rows.some(q => q.focus)) ? C.hotText : C.ink }); need(p.width(r.label) < cw, '"' + r.label + '" is too long for its bar'); p.text(r.label, x + w / 2, p.h - t * .4, { anchor: "middle", fill: C.ink2 }); if (i < n - 1) p.line(x + w, Y(b), x + cw, Y(b), C.ink3, 1); }); p.line(0, bot, p.w, bot, C.ink, 1);
    },
    // {unit, months:[labels], values:[running total], label?}  money out, then back; marks where it crosses zero
    payback(p, d) {
      nums(d.values, "values"); need(d.values.length === d.months.length, "one value for each month"); const t = p.t, hi = Math.max(...d.values, 0), lo = Math.min(...d.values, 0), top = t * 1.4, bot = p.h - t * 1.9, cw = p.w / d.values.length, Y = v => bot - (v - lo) / (hi - lo) * (bot - top), k = d.values.findIndex(v => v >= 0);
      d.values.forEach((v, i) => { p.rect(i * cw, Math.min(Y(v), Y(0)), cw * .78, Math.max(2, Math.abs(Y(v) - Y(0))), v < 0 ? C.mark : i === k ? C.hot : C.ink); p.text(d.months[i], i * cw + cw * .39, p.h - t * .4, { anchor: "middle", fill: i === k ? C.hotText : C.ink3, weight: i === k ? 500 : 400 }); }); p.line(0, Y(0), p.w, Y(0), C.ink, 1.5);
      if (k >= 0) p.text(d.label || "Paid back", k * cw + cw * .39, Y(d.values[k]) - t * .6, { anchor: "middle", weight: 500, fill: C.hotText }); p.text(fmt(d.values[0], d.unit).replace("-", "\u2212"), 0, Y(0) - t * .5, { weight: 500, fill: C.ink2 }); p.text(fmt(d.values.at(-1), d.unit), p.w - cw * .22, Y(d.values.at(-1)) - t * .5, { anchor: "end", weight: 500, fill: C.ink });
    },
    // {from, to, ticks:[[v,label]], mark?:[from,to], rows:[{label, bars:[[from,to,hot?,label?]] | line:[...] | values:[[at,text,hot?]]}]}  many records on one clock; mark shades the moment that matters
    clock(p, d) {
      const t = p.t, left = Math.max(...d.rows.map(r => p.width(r.label, t, 500))) + t * 1.4, top = t * 1.9, rh = (p.h - top) / d.rows.length, X = v => left + (v - d.from) / (d.to - d.from) * (p.w - left); if (d.mark) p.rect(X(d.mark[0]), t * 1.4, X(d.mark[1]) - X(d.mark[0]), p.h - t * 1.4, C.tint);
      (d.ticks || []).forEach(([v, s]) => { p.line(X(v), t * 1.4, X(v), p.h, C.rule, 1); p.text(s, X(v), t, { anchor: v === d.to ? "end" : v === d.from ? "start" : "middle", fill: C.ink3 }); });
      const inMark = v => d.mark && v >= d.mark[0] && v <= d.mark[1];
      d.rows.forEach((r, i) => { const y = top + rh * i, m = y + rh / 2, h = rh * .5; p.line(0, y, p.w, y, C.rule, 1); p.text(r.label, 0, m + t * .35, { weight: 500, fill: C.ink });
        (r.bars || []).forEach(([a, b, hot, s]) => { p.rect(X(a), m - h / 2, X(b) - X(a), h, hot ? C.hot : C.ink); if (s) p.text(s, X(b) + t * .5, m + t * .35, { weight: 500, fill: hot ? C.hotText : C.ink }); }); if (r.line) { const lo = Math.min(...r.line), hi = Math.max(...r.line), st = (d.to - d.from) / (r.line.length - 1), P = r.line.map((v, k) => [X(d.from + k * st), m + h / 2 - (v - lo) / (hi - lo || 1) * h]); p.path("M" + P.map(q => f(q[0]) + " " + f(q[1])).join("L"), C.ink, 2.5); }
        (r.values || []).forEach(([v, s, hot]) => p.text(s, X(v), m + t * .35, { anchor: "middle", weight: inMark(v) ? 500 : 400, fill: hot ? C.hotText : C.ink2 })); });
    },
    // {unit, parts:[names], rows:[{label, values:[...]}], focus?:index}  each bar is a whole, split the same way
    stack(p, d) {
      nums(d.rows?.flatMap(r => r.values), "values"); const t = p.t, left = Math.max(...d.rows.map(r => p.width(r.label, t, 500))) + t * 1.2, top = t * 2.8, rh = (p.h - top) / d.rows.length, hi = Math.max(...d.rows.map(r => r.values.reduce((a, b) => a + b, 0))), tone = i => i === d.focus ? C.hot : [C.ink, C.ink3, C.mark, C.soft, C.sunken][i > d.focus ? i - 1 : i]; let lx = left; d.parts.forEach((s, i) => { p.rect(lx, t * .3, t * .75, t * .75, tone(i)); p.text(s, lx + t * 1.1, t, { fill: i === d.focus ? C.hotText : C.ink2, weight: i === d.focus ? 500 : 400 }); lx += p.width(s) + t * 2.2; }); need(lx < p.w + t * 2, "too many parts for this width");
      d.rows.forEach((r, j) => { let x = left; const y = top + rh * j, h = rh * .66; p.text(r.label, 0, y + h / 2 + t * .35, { weight: 500, fill: C.ink }); r.values.forEach((v, i) => { const w = v / hi * (p.w - left), c = tone(i); p.rect(x, y, w - 2, h, c); const s = fmt(v, d.unit); if (p.width(s, t, 500) >= w - t * .5) p.text(s, x + (w - 2) / 2, y - t * .35, { anchor: "middle", weight: 500, fill: i === d.focus ? C.hotText : C.ink2 }); else p.text(s, x + t * .4, y + h / 2 + t * .35, { weight: 500, fill: [C.ink, C.ink3].includes(c) ? C.white : C.ink }); x += w; }); });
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

  const KEYS = { bars: "unit rows max gap", grid: "total cols marked", response: "unit band now proposed points bandLabel dots", drift: "limit limitLabel values min flagged footer", gantt: "from to ticks lines", wear: "limit limitLabel values planned watch footer", verify: "limits safe bestLabel", band: "unit min max lo hi now proposed", trend: "unit x series from event limit", plan: "unit count rows gates", slope: "unit left right from rows", gap: "unit from aName bName rows", heat: "unit cols rows worst focus", pareto: "unit rows top", scatter: "x y unit points box boxLabel", spread: "unit start step bins lo hi x focus", bridge: "unit rows", payback: "unit months values label", predicted: "unit band points name", pairs: "unit left right pairs", tree: "levels", ladder: "unit steps stop stopLabel", part: "shape points label at", queue: "places rows totalName", clock: "from to ticks rows mark", stack: "unit parts rows focus" };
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
  window.stampedDraw = () => document.querySelectorAll("st-chart").forEach(c => c.render());
  window.stampedReady = Promise.all(["400 16px DM Sans", "500 16px DM Sans", "500 16px Hanken Grotesk", "400 16px Azeret Mono"].map(x => document.fonts.load(x))).then(() => new Promise(r => { const go = () => { stampedDraw(); r(true); }; document.readyState === "loading" ? addEventListener("DOMContentLoaded", go) : go(); }));
})();
