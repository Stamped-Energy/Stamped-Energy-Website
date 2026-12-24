// Makes the small stand-in sheets the website shows until the full machine pictures arrive.
//   node design-library/machines/anatomy/web-sprites/small.mjs      (from the repository root)
// Reads public/brand/v2/plant/<folder>/<machine>-<finish>.webp, writes public/brand/v2/plant/small/<folder>-<finish>.webp
// and lib/plant/small.json. Run it again whenever a machine picture changes.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const root = 'public/brand/v2/plant', SIZE = 0.25, GAP = 4, WIDE = 700;
const sheets = {};
mkdirSync(`${root}/small`, { recursive: true });
for (const [folder, finish] of [['home', 'ink'], ['home', 'dark'], ['platform', 'ink'], ['agents', 'ink'], ['agents', 'dark']]) {
  const at = {}, layers = [];
  let x = 0, y = 0, tall = 0, far = 0;
  for (const file of readdirSync(`${root}/${folder}`).filter((f) => f.endsWith(`-${finish}.webp`) && !f.includes('-run-')).sort()) {
    const src = `${root}/${folder}/${file}`, m = await sharp(src).metadata();
    const w = Math.round(m.width * SIZE), h = Math.round(m.height * SIZE);
    if (x + w > WIDE && x) { x = 0; y += tall + GAP; tall = 0; }
    layers.push({ input: await sharp(src).resize(w, h, { fit: 'fill' }).png().toBuffer(), left: x, top: y });
    at[file.replace(`-${finish}.webp`, '')] = [x, y, w, h];
    x += w + GAP; tall = Math.max(tall, h); far = Math.max(far, x);
  }
  const name = `${folder}-${finish}`;
  const out = await sharp({ create: { width: far, height: y + tall, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).webp({ quality: 60, alphaQuality: 70, effort: 6 }).toFile(`${root}/small/${name}.webp`);
  sheets[name] = at;
  console.log(name, Object.keys(at).length, 'machines', out.size, 'bytes');
}
writeFileSync('lib/plant/small.json', JSON.stringify(sheets) + '\n');
