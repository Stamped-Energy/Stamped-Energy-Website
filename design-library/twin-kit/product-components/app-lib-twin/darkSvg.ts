/**
 * Remap a Forge line drawing for dark mode, following Design iter-2 svgfix.dark():
 * floor and clay shift by lightness, state tints keep their hue, and oxblood becomes #d27b86.
 * Applied at fetch time so the source SVGs stay in the light clay palette.
 */

function hexParts(h: string): [number, number, number] {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

/** Port of _dark_hex in product-shape/iter-2/build/svgfix.py. `floor` is set for the outer sheet only. */
export function darkHex(h: string, floor = false): string {
  const [r, g, b] = hexParts(h);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  if (mx - mn < 14) {
    const v = (r + g + b) / 3;
    let n: number;
    if (floor && v >= 240) n = 30 + (v - 240) * 0.6;
    else if (floor && v >= 180) n = 72 - (v - 180) * 0.6;
    else if (v >= 180) n = 40 + (v - 180) * 0.72;
    else if (v >= 110) n = 170 - (v - 110) * 0.55;
    else n = 232 - v * 0.45;
    n = Math.trunc(Math.max(0, Math.min(255, n)));
    return toHex(n, n, n);
  }
  const L = (mx + mn) / 510;
  if (L > 0.78) {
    const t = [r, g, b].map((x) => (x - mn) / (mx - mn + 1e-6));
    const c = t.map((ti) => Math.trunc(46 + 28 * ti));
    return toHex(c[0], c[1], c[2]);
  }
  if (h.toLowerCase() === "#8e2c3a" || h.toLowerCase() === "#7a2532") return "#d27b86";
  return h;
}

function b64Decode(s: string): string {
  const pad = s.length % 4 === 0 ? s : s + "=".repeat(4 - (s.length % 4));
  const bin = atob(pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function b64Encode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

const HEX = /#[0-9a-fA-F]{6}\b/g;
const HEX_OUTER = /(?<![\w-])#[0-9a-fA-F]{6}\b/g;
const EMBED = /data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)/g;

export function darkSvg(svg: string): string {
  svg = svg.replace(EMBED, (_, b64: string) => {
    const raw = b64Decode(b64).replace(HEX, (h) => darkHex(h));
    return `data:image/svg+xml;base64,${b64Encode(raw)}`;
  });
  svg = svg.replace(HEX_OUTER, (h) => darkHex(h, true));
  return svg.replaceAll("rgba(142,44,58,", "rgba(210,123,134,");
}
