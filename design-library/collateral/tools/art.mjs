// Recolours a machine from design-library/machines/anatomy when a page asks for stamped:machine/<name>/<light|dark>.
// light: neutral greys with one orange part, the one the model reads. dark: white and grey only, because orange never sits on obsidian.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../machines/anatomy");
const grey = n => "#" + Math.round(n).toString(16).padStart(2, "0").repeat(3);
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return .3 * r + .59 * g + .11 * b; };
export function machine(name, ground) {
  const src = path.join(DIR, name, `assembled-${ground}.svg`);
  if (!fs.existsSync(src)) throw new Error(`No machine "${name}/${ground}". Machines: ${fs.readdirSync(DIR).filter(d => fs.existsSync(path.join(DIR, d, "assembled-light.svg"))).join(", ")}`);
  const dark = ground === "dark";
  return fs.readFileSync(src, "utf8").replace(/<\?xml[^>]*\?>\s*/, "")
    .replace(/<path[^>]*filter="url\([^)]*\)"[^>]*\/>/g, "").replace(/<filter[\s\S]*?<\/filter>/g, "")   // no soft halo
    .replace(/<(path|line|circle|ellipse|rect|polyline|polygon|g)\b[^>]*>/g, tag => {
      const hot = /stroke="#f75440"/i.test(tag);
      tag = tag.replace(/(stroke|fill)="(#[0-9a-fA-F]{6})"/g, (_, k, h) => {
        if (/^#f75440$/i.test(h)) return `${k}="${dark ? "#FFFFFF" : "#F75440"}"`;
        const v = lum(h); return `${k}="${grey(!dark ? (k === "stroke" ? v * .62 : v) : k === "stroke" ? Math.max(150, v) : v > 128 ? v : Math.max(16, v * .8))}"`;
      });
      return hot ? tag.replace(/stroke-width="[\d.]+"/, 'stroke-width="2"') : dark ? tag.replace('stroke-width="0.6"', 'stroke-width="0.9"') : tag.replace('stroke-width="0.6"', 'stroke-width="0.75"');
    });
}
