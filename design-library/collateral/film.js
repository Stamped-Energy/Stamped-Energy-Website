// Moves a film from marks in the HTML. Every frame depends only on the time, so export and playback match.
//   <section class="scene" data-seconds="4">     how long the shot lasts; shots cut, they never fade into each other
//   data-in="0.4"      appears at 0.4 s: fades and rises 24 px over 0.6 s
//   data-words="0.2"   words appear one by one, 0.06 s apart
//   data-type="0.5"    typed, 18 letters a second
//   data-count="0.3"   the number in the text runs up over 1.2 s; add data-from="64" to start elsewhere
//   data-wipe="0.6"    uncovered from left to right over 1.4 s: use it for charts and lines
//   data-push          moves slowly closer for the whole shot: use it for one machine, once or twice in a film
//   data-out="3.2"     leaves again, over 0.3 s
// In the browser: space plays or stops, left and right change shot, the address ending ?t=6 opens at six seconds.
(() => {
  const RISE = .6, WORD = .5, GAP = .06, CPS = 18, WIPE = 1.4, COUNT = 1.2, ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - 2 ** (-10 * x), scenes = [], still = location.search.includes("all"); let total = 0;
  const num = (e, k) => parseFloat(e.dataset[k]) || 0;
  function ready() {
    document.querySelectorAll(".scene").forEach(el => {
      const s = { el, from: total, secs: num(el, "seconds") || 4, moves: [] }; total += s.secs; scenes.push(s); const add = (e, end, f) => { s.moves.push(f); if (end > s.secs - .4) { el.dataset.late = "1"; console.error(`Shot ${scenes.length}: "${e.textContent.trim().slice(0, 40) || e.tagName}" finishes at ${end.toFixed(1)} s but the shot is ${s.secs} s long; leave at least 0.4 s`); } };
      el.querySelectorAll("[data-words]").forEach(e => { const at = num(e, "words"), words = []; const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 1) walk(c); else if (c.nodeType === 3 && c.data.trim()) { const f = document.createDocumentFragment(); for (const w of c.data.split(/(\s+)/)) { if (!w.trim()) f.append(w); else { const b = document.createElement("span"); b.className = "w"; b.textContent = w; words.push(b); f.append(b); } } c.replaceWith(f); } }); }; walk(e); add(e, at + words.length * GAP + WORD, t => words.forEach((w, i) => { const p = ease((t - at - i * GAP) / WORD); w.style.opacity = p; w.style.transform = `translateY(${(1 - p) * .25}em)`; })); });
      el.querySelectorAll("[data-type]").forEach(e => { const at = num(e, "type"), s = e.textContent; e.style.whiteSpace = "pre-wrap"; const a = document.createElement("span"), b = document.createElement("span"); b.style.opacity = 0; e.replaceChildren(a, b); add(e, at + s.length / CPS, t => { const n = Math.max(0, Math.min(s.length, Math.floor((t - at) * CPS))); a.textContent = s.slice(0, n); b.textContent = s.slice(n); }); });
      el.querySelectorAll("[data-count]").forEach(e => { const at = num(e, "count"), s = e.textContent, m = s.match(/[\d,]+(\.\d+)?/); if (!m) return; const to = +m[0].replace(/,/g, ""), from = num(e, "from"), d = (m[1] || ".").length - 1; e.style.fontVariantNumeric = "tabular-nums"; add(e, at + COUNT, t => { const v = from + (to - from) * ease((t - at) / COUNT); e.textContent = s.replace(m[0], v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })); }); });
      el.querySelectorAll("[data-wipe]").forEach(e => { const at = num(e, "wipe"); add(e, at + WIPE, t => { const p = ease((t - at) / WIPE * .8) ; e.style.clipPath = p >= 1 ? "none" : `inset(-20px ${(1 - p) * 100}% -20px -20px)`; }); });
      el.querySelectorAll("[data-push]").forEach(e => add(e, 0, t => { e.style.transform = `scale(${1 + .05 * Math.min(1, t / s.secs)})`; }));
      el.querySelectorAll("[data-in],[data-out]").forEach(e => { const a = e.dataset.in === undefined ? -9 : num(e, "in"), z = e.dataset.out === undefined ? 1e9 : num(e, "out"); add(e, a + RISE, t => { const p = ease((t - a) / RISE), q = z > 1e8 ? 0 : Math.max(0, Math.min(1, (t - z) / .3)); e.style.opacity = p * (1 - q); if (e.dataset.push === undefined) e.style.transform = `translateY(${(1 - p) * 24}px)`; }); });
    });
  }
  const seek = t => { const s = scenes.find(s => t < s.from + s.secs - 1e-6) || scenes.at(-1); scenes.forEach(x => x.el.style.display = x === s ? "" : "none"); s.moves.forEach(f => f(Math.min(t - s.from, s.secs))); return s; };
  window.filmSeek = t => { seek(t); return new Promise(r => requestAnimationFrame(() => r(scenes.find(s => s.el.style.display !== "none").el.outerHTML.replace(/src="[^"]*"/g, "")))); };
  window.filmSettle = i => scenes.forEach((s, k) => { if (i === undefined || i === k) s.moves.forEach(f => f(s.secs)); });
  document.addEventListener("DOMContentLoaded", async () => {
    await window.stampedReady; ready(); window.stampedFilm = true; if (still) return filmSettle();
    const bar = document.createElement("div"); bar.className = "playbar"; document.body.append(bar); let t = +(new URLSearchParams(location.search).get("t") || 0), on = !location.search.includes("t="), last = performance.now();
    const fit = () => { const e = scenes[0].el, w = e.dataset.format ? parseFloat(getComputedStyle(e).width) : 1920, h = e.dataset.format ? parseFloat(getComputedStyle(e).height) : 1080; document.body.style.zoom = Math.min(innerWidth / w, innerHeight / h); };
    addEventListener("resize", fit); fit(); addEventListener("keydown", e => { if (e.key === " ") { on = !on; e.preventDefault(); } const i = scenes.findIndex(s => t < s.from + s.secs); if (e.key === "ArrowRight") t = scenes[Math.min(scenes.length - 1, i + 1)].from; if (e.key === "ArrowLeft") t = scenes[Math.max(0, i - 1)].from; });
    (function tick(now) { if (on) t += Math.max(0, now - last) / 1000; last = now; if (t >= total) t = 0; seek(t); bar.style.width = t / total * 100 + "%"; requestAnimationFrame(tick); })(last);
  });
})();
