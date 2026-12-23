// True isometric (30 degree) projection and the drawing primitives every archetype uses.
export const C30 = Math.cos(Math.PI / 6);
export const S30 = 0.5;
export const f = (n) => Math.round(n * 100) / 100;
const pts = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');

export function projector(u, ox, oy) {
  return (x, y, z = 0) => [ox + (x - y) * C30 * u, oy + (x + y) * S30 * u - z * u];
}

// Local context for one machine: projector offset to its footprint origin.
export function local(ctx, gx, gy) {
  return { ...ctx, P: (x, y, z = 0) => ctx.Pg(gx + x, gy + y, z) };
}

export function poly(points, fill, stroke, sw = 1, extra = '') {
  return `<polygon points="${pts(points)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`;
}
export function line(a, b, stroke, sw = 1, extra = '') {
  return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${extra}/>`;
}

// Axis-aligned box. Visible faces: top, +y (left on screen), +x (right on screen).
export function box(c, x, y, z, w, d, h, o = {}) {
  const { P, pal } = c;
  const t = z + h;
  const sw = o.sw ?? c.sw;
  const top = [P(x, y, t), P(x + w, y, t), P(x + w, y + d, t), P(x, y + d, t)];
  const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, t), P(x + w, y, t)];
  const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, t), P(x, y + d, t)];
  return (
    poly(left, o.left ?? pal.left, pal.stroke, sw) +
    poly(right, o.right ?? pal.right, pal.stroke, sw) +
    poly(top, o.top ?? pal.top, pal.stroke, sw)
  );
}

// Flat quads lying on a face, for doors, windows, slots and liquid.
export function quadX(c, x, y0, y1, z0, z1, fill, o = {}) {
  const { P, pal } = c;
  return poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], fill, o.stroke ?? pal.stroke, o.sw ?? c.sw);
}
export function quadY(c, y, x0, x1, z0, z1, fill, o = {}) {
  const { P, pal } = c;
  return poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], fill, o.stroke ?? pal.stroke, o.sw ?? c.sw);
}
export function quadZ(c, z, x0, x1, y0, y1, fill, o = {}) {
  const { P, pal } = c;
  return poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], fill, o.stroke ?? pal.stroke, o.sw ?? c.sw);
}

// Vertical cylinder with two flat bands for shading (no gradients).
export function cyl(c, cx, cy, z, r, h, o = {}) {
  const { P, pal, u } = c;
  const sw = o.sw ?? c.sw;
  const rx = 1.2247 * r * u, ry = 0.7071 * r * u;
  const [bx, by] = P(cx, cy, z);
  const [, ty] = P(cx, cy, z + h);
  const L = `<path d="M${f(bx - rx)},${f(ty)} L${f(bx - rx)},${f(by)} A${f(rx)},${f(ry)} 0 0 0 ${f(bx)},${f(by + ry)} L${f(bx)},${f(ty)} Z" fill="${o.left ?? pal.left}"/>`;
  const R = `<path d="M${f(bx)},${f(ty)} L${f(bx)},${f(by + ry)} A${f(rx)},${f(ry)} 0 0 0 ${f(bx + rx)},${f(by)} L${f(bx + rx)},${f(ty)} Z" fill="${o.right ?? pal.right}"/>`;
  const outline = `<path d="M${f(bx - rx)},${f(ty)} L${f(bx - rx)},${f(by)} A${f(rx)},${f(ry)} 0 0 0 ${f(bx + rx)},${f(by)} L${f(bx + rx)},${f(ty)}" fill="none" stroke="${pal.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const top = `<ellipse cx="${f(bx)}" cy="${f(ty)}" rx="${f(rx)}" ry="${f(ry)}" fill="${o.top ?? pal.top}" stroke="${pal.stroke}" stroke-width="${sw}"/>`;
  return L + R + outline + top;
}

// Horizontal cylinder with its axis along +x, from x0 to x0 + len, axis at (y = cy, z = cz).
// Visible surface is split into two flat bands (upper and front) plus the +x end cap.
export function cylX(c, x0, cy, cz, r, len, o = {}) {
  const { P, pal } = c;
  const sw = o.sw ?? c.sw;
  const N = 48;
  const at = (x, th) => P(x, cy + r * Math.cos(th), cz + r * Math.sin(th));
  const arc = (x, a, b) => {
    const out = [];
    for (let i = 0; i <= N; i++) out.push(at(x, a + ((b - a) * i) / N));
    return out;
  };
  const D = Math.PI / 180;
  const x1 = x0 + len;
  const band = (a, b, fill) => poly([...arc(x0, a, b), ...arc(x1, b, a)], fill, 'none', 0);
  let s = '';
  s += band(45 * D, 135 * D, o.top ?? pal.top);
  s += band(-45 * D, 45 * D, o.left ?? pal.left);
  const back = arc(x0, 135 * D, 315 * D);
  s += `<polyline points="${back.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="none" stroke="${pal.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  s += line(at(x0, 135 * D), at(x1, 135 * D), pal.stroke, sw);
  s += line(at(x0, -45 * D), at(x1, -45 * D), pal.stroke, sw);
  s += poly(arc(x1, 0, 2 * Math.PI), o.right ?? pal.right, pal.stroke, sw);
  return s;
}
