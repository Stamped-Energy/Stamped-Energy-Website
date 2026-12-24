// Quietens the near-white outlines of the dark machine pictures, which break into bright specks when shrunk on black.
//   node design-library/machines/anatomy/web-sprites/quiet.mjs      (from the repository root, once per fresh render)
// Pictures rendered with the present DARK colours in render.mjs already have quiet outlines and do not need it.
// The lines are also softened a little, so they hold steady while the camera travels.
// Faces and the orange sensor keep their colours: only grey pixels brighter than the lightest face are brought down.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const root = 'public/brand/v2/plant', FACE = 66, KEEP = 0.34, SOFT = 0.6;
const files = ['home', 'agents', 'assembly'].flatMap((d) => readdirSync(`${root}/${d}`).filter((f) => f.endsWith('-dark.webp')).map((f) => `${root}/${d}/${f}`));
await Promise.all(files.map(async (f) => {
  const { data, info } = await sharp(readFileSync(f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]], light = r * 0.3 + g * 0.59 + b * 0.11;
    if (light <= FACE) continue;
    const grey = Math.max(0, 1 - Math.max(0, r - b) / 40), k = 1 + ((FACE + (light - FACE) * KEEP) / light - 1) * grey;
    for (let c = 0; c < 3; c += 1) data[i + c] = Math.round(data[i + c] * k);
  }
  writeFileSync(f, await sharp(data, { raw: info }).blur(SOFT).webp({ quality: 88, alphaQuality: 92, effort: 5 }).toBuffer());
}));
console.log(files.length, 'pictures');
