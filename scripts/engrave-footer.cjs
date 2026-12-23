/**
 * Re-cuts the footer plant drawing as a line engraving: tone becomes line thickness, so it stays
 * sharp on wide screens. Usage: node scripts/engrave-footer.cjs
 */
const sharp = require("sharp");

const SOURCE = "public/brand/v2/footer-engraving-plant.png";
const WIDTHS = [
  { width: 3200, period: 8 },
  { width: 1600, period: 5 },
];

async function cut({ width, period }) {
  const ss = 2;
  const w = width * ss;
  const h = Math.round(width * 0.3) * ss;
  const p = period * ss;
  const tone = await sharp(SOURCE)
    .flatten({ background: "#fff" })
    .greyscale()
    .median(3)
    .blur(0.9)
    .resize(w, h, { kernel: "lanczos3" })
    .normalise()
    .raw()
    .toBuffer();
  const out = Buffer.alloc(w * h * 3, 255);
  const ink = [0xe2, 0x45, 0x30];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const d = Math.max(0, Math.min(1, (1 - tone[y * w + x] / 255 - 0.07) / 0.78));
      const wave = Math.sin((x / w) * 14) * 5 + Math.sin((x / w) * 5 + 1) * 8;
      const line = Math.abs((((y + wave) % p) + p) % p - p / 2) / (p / 2);
      if (d > 0.02 && line < 0.08 + d ** 1.1 * 0.76) out.set(ink, (y * w + x) * 3);
    }
  }
  const file = `public/brand/v2/footer-plant-lines-${width}.webp`;
  await sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .resize(width, h / ss, { kernel: "lanczos3" })
    .webp({ quality: 62, effort: 5 })
    .toFile(file);
}

Promise.all(WIDTHS.map(cut));
