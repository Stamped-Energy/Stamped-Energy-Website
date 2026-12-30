// Recolours a machine from design-library/machines/anatomy when a page asks for stamped:machine/<name>/<light|dark>.
// light: neutral greys with one orange part, the one the model reads. plain: the same with no orange, for the machines beside the one that matters. dark: white and grey only, because orange never sits on obsidian.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../machines/anatomy");
const grey = n => "#" + Math.round(n).toString(16).padStart(2, "0").repeat(3);
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return .3 * r + .59 * g + .11 * b; };
export function machine(name, ground) {
  const plain = ground === "plain"; if (plain) ground = "light";
  const src = path.join(DIR, name, `assembled-${ground}.svg`);
  if (!fs.existsSync(src)) throw new Error(`No machine "${name}/${ground}". Machines: ${fs.readdirSync(DIR).filter(d => fs.existsSync(path.join(DIR, d, "assembled-light.svg"))).join(", ")}`);
  const dark = ground === "dark";
  return fs.readFileSync(src, "utf8").replace(/<\?xml[^>]*\?>\s*/, "")
    .replace(/<path[^>]*filter="url\([^)]*\)"[^>]*\/>/g, "").replace(/<filter[\s\S]*?<\/filter>/g, "")   // no soft halo
    .replace(/<(path|line|circle|ellipse|rect|polyline|polygon|g)\b[^>]*>/g, tag => {
      const hot = !plain && /stroke="#f75440"/i.test(tag); if (plain) tag = tag.replace(/#f75440/gi, "#8A8A8A");
      tag = tag.replace(/(stroke|fill)="(#[0-9a-fA-F]{6})"/g, (_, k, h) => {
        if (/^#f75440$/i.test(h)) return `${k}="${dark ? "#FFFFFF" : "#F75440"}"`;
        const v = lum(h); return `${k}="${grey(!dark ? (k === "stroke" ? v * .62 : v) : k === "stroke" ? Math.max(150, v) : v > 128 ? v : Math.max(16, v * .8))}"`;
      });
      return hot ? tag.replace('fill="none"', `fill="${dark ? "#FFFFFF" : "#F75440"}" fill-opacity="${dark ? ".35" : ".5"}"`).replace(/stroke-width="[\d.]+"/, 'stroke-width="1.6"') : dark ? tag.replace('stroke-width="0.6"', 'stroke-width="0.9"') : tag.replace('stroke-width="0.6"', 'stroke-width="0.75"');
    });
}

const LIB = path.resolve(DIR, "../..");
const list = (d, re) => [...new Set(fs.readdirSync(path.join(LIB, d)).map(f => f.match(re)?.[1]).filter(Boolean))];
const pick = (kind, name, names) => { if (!names.includes(name)) throw new Error(`No ${kind} "${name}". Choose from: ${names.join(", ")}`); };

// 49 small machines, for use as icons only: 64px or smaller, beside words. The build refuses them any larger. State: normal, focus (orange), quiet, dark (for a black ground).
const ICONS = "twin-kit/prototype-kit/parts/machines";
export function icon(name, state = "normal") {
  pick("icon", name, list(ICONS, /^(.+)--normal\.svg$/)); pick("icon state", state, ["normal", "focus", "quiet", "dark"]);
  let s = fs.readFileSync(path.join(LIB, ICONS, `${name}--${{ focus: "bottleneck", quiet: "dimmed" }[state] || "normal"}.svg`), "utf8");
  // The source draws the hidden half of the far rim on lying cylinders; turn it round to the half you can see. Then even out line weight.
  s = s.replace(/<polyline points="([^"]+)"/g, (m, p) => { const q = p.trim().split(/\s+/).map(v => v.split(",").map(Number)); if (q.length < 12) return m; const [a, b] = [q[0][0] + q.at(-1)[0], q[0][1] + q.at(-1)[1]]; return `<polyline points="${q.map(([x, y]) => (a - x).toFixed(2) + "," + (b - y).toFixed(2)).join(" ")}"`; });
  const box = s.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/), weight = (Math.max(+box[1], +box[2]) / 170).toFixed(2); s = s.replace(/stroke-width="1"/g, `stroke-width="${weight}"`);
  return s.replace(/#[0-9a-fA-F]{6}/g, h => { const v = lum(h);
    if (state === "focus") return v > 215 ? "#FFF2F0" : v > 190 ? "#FBB4AB" : v > 100 && v < 190 ? "#FBB4AB" : "#F75440";
    if (state === "dark") return v < 150 ? "#D6D8DC" : grey(20 + (255 - v) * .5);
    return grey(state === "normal" && v < 150 ? 63 : v); }).replace(/<svg /, '<svg preserveAspectRatio="xMidYMax meet" ');
}
// The four agent drawings are left out: the charts drift, wear, response and gantt draw the same thing from your own numbers.
const DRAWINGS = ["furnace-run-grid", "investment-stacks", "order-schedule", "starter-recorder", "steel-structure"];
// Poses that still say something when they do not move.
const POSES = ["idle", "listening", "thinking", "wink", "wide", "doze"];
// The website's plant drawings, placed inline so their labels use the brand fonts.
export function drawing(name) {
  pick("drawing", name, DRAWINGS);
  return fs.readFileSync(path.join(LIB, "kit/vectors", name + ".svg"), "utf8").replace(/#475569/gi, "#5C6168").replace(/71,85,105/g, "92,97,104").replace(/font-family="Hanken Grotesk[^"]*"/g, 'font-family="DM Sans"').replace(/<svg ([^>]*?) width="\d+" height="\d+"/, `<svg $1 data-drawing="${name}" width="100%" height="100%"`);
}
// The official mascot, still, in any of its poses.
export async function mascot(state) {
  const m = await import("../../mascot/engine.mjs"); pick("mascot pose", state, POSES);
  const f = m.render(m.sample(state, .85, .85, undefined, true, undefined, undefined, true), { eyeBoost: 1 });
  const cut = `<path d="${f.body}" fill="#fff"/><g opacity="${f.spoke}">${f.spokes.map(d => `<path d="${d}" fill="#000"/>`).join("")}</g>${f.hub > .5 ? `<circle r="${f.hub}" fill="#fff"/>` : ""}<g opacity="${f.eyeAlpha}">${f.eyes.map(e => `<path d="${e.d}" transform="${e.transform || ""}" fill="#000"/>`).join("")}</g>${f.notif ? `<circle cx="${f.notif.x}" cy="${f.notif.y}" r="${f.notif.notch}" fill="#000"/>` : ""}`;
  const extra = [...f.dots.map(d => d.d ? `<path d="${d.d}" transform="${d.transform || ""}" opacity="${d.o}" fill="#F75440"/>` : `<circle cx="${d.x}" cy="${d.y}" r="${d.r}" opacity="${d.o}" fill="#F75440"/>`), ...f.particles.map(p => `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" opacity="${p.o}" fill="#F75440"/>`)].join("");
  const badge = f.notif ? `<circle cx="${f.notif.x}" cy="${f.notif.y}" r="${f.notif.r}" fill="#0B0E11"/>` : f.badge > .01 ? `<g transform="translate(98 -98) scale(${f.badge.toFixed(3)})"><circle r="34" fill="#0B0E11"/><rect x="-5" y="-20" width="10" height="24" rx="5" fill="#fff"/><circle cy="15" r="5.5" fill="#fff"/></g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320"><mask id="m" maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320">${cut}</mask>${f.arcs.map(a => `<path d="${a.back}" fill="none" stroke="#FBB4AB" stroke-width="${a.width}" stroke-linecap="round" opacity="${a.o}"/>`).join("")}<g transform="${f.transform}"><circle r="103" fill="#fff" opacity="0"/><rect x="-160" y="-160" width="320" height="320" fill="#F75440" mask="url(#m)"/></g>${f.arcs.map(a => `<path d="${a.front}" fill="none" stroke="#F75440" stroke-width="${a.width}" stroke-linecap="round" opacity="${a.o}"/>`).join("")}${extra}${badge}</svg>`;
}
export const names = () => ({ machine: fs.readdirSync(DIR).filter(d => fs.existsSync(path.join(DIR, d, "assembled-light.svg"))), icon: list(ICONS, /^(.+)--normal\.svg$/), drawing: DRAWINGS, mascot: POSES });

// What the orange part of each large machine is, and the crop that removes the empty margin: style="object-view-box:inset(<crop>)".
export const MACHINES = {
  "air-compressor": ["pressure transmitter on the outlet", "13% 10% 9% 10%"], "billet-in": ["load cell at the corner of the scale", "14% 10% 10% 10%"], "bogie-furnace": ["thermocouple for zone 2", "5% 9% 6% 11%"],
  cmm: ["touch probe", "6% 10% 11% 10%"], "cnc-lathe": ["vibration sensor on the headstock", "10% 9% 8% 9%"], "control-cabinet": ["edge gateway beside the PLC", "11% 7% 11% 5%"], conveyor: ["photo-eye that counts totes", "20% 12% 15% 12%"],
  "cooling-tower": ["accelerometer on the gearbox", "9% 21% 9% 23%"], dispatch: ["barcode scanner head", "3% 9% 8% 9%"], "forging-press": ["pressure transducer on the main cylinder", "9% 11% 3% 11%"], "heat-exchanger": ["outlet temperature transmitter", "12% 11% 10% 11%"],
  "induction-heater": ["pyrometer over the coil exit", "9% 5% 7% 5%"], "injection-moulding": ["thermocouple on the front barrel heater. A plastics machine, not die casting", "10% 7% 18% 7%"], "pump-skid": ["accelerometer on the drive-end bearing", "17% 14% 16% 14%"],
  "quench-tank": ["quench temperature probe", "6% 12% 10% 12%"], "rotary-kiln": ["pyrometer reading the shell", "12% 12% 9% 12%"], "steam-boiler": ["oxygen probe in the flue", "8% 8% 6% 8%"], vmc: ["vibration sensor on the spindle housing", "7% 18% 10% 18%"],
};
