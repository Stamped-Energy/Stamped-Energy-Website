// Back-to-front paint order for footprints on the isometric floor (same rule as the kit renderer).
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
