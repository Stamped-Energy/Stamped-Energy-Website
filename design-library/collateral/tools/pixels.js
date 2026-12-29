// Runs inside the page on a finished picture of one page: finds the biggest empty area and any blue or green.
async (src, deck) => {
  const im = new Image(); im.src = src; await im.decode(); const W = 480, H = Math.round(W * im.height / im.width), c = Object.assign(document.createElement("canvas"), { width: W, height: H }), x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; let cool = 0, hot = 0; const g = 6, cols = W / g, rows = Math.floor(H / g), ink = [];
  for (let i = 0; i < d.length; i += 4) { const [r, gr, b] = [d[i], d[i + 1], d[i + 2]]; if (Math.max(gr, b) - r > 28) cool++; if (r > 220 && gr < 120 && b < 110) hot++; }
  for (let ry = 0; ry < rows; ry++) for (let cx = 0; cx < cols; cx++) { let lo = 255, hi = 0; for (let y = ry * g; y < ry * g + g; y++) for (let q = cx * g; q < cx * g + g; q++) { const v = d[(y * W + q) * 4 + 1]; if (v < lo) lo = v; if (v > hi) hi = v; } ink.push(hi - lo > 18); }
  // largest empty rectangle inside the margins, histogram method
  const l = Math.round(cols * .055), r = cols - l, t = Math.round(rows * .07), b = rows - Math.round(rows * .09), h = Array(cols).fill(0); let best = { a: 0 };
  for (let y = t; y < b; y++) { const st = []; for (let q = l; q <= r; q++) { const v = q < r ? (h[q] = ink[y * cols + q] ? 0 : h[q] + 1) : 0; let s = q; while (st.length && st.at(-1)[1] >= v) { const [p, k] = st.pop(), a = k * (q - p); if (a > best.a && k > 7 && q - p > 9) best = { a, x: p / cols, y: (y - k + 1) / rows, w: (q - p) / cols, h: k / rows }; s = p; } st.push([s, v]); } }
  return { empty: best.a / ((r - l) * (b - t)), at: best, cool: cool / (W * H), hot: hot / (W * H) };
}
