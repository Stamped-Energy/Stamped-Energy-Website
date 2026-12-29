// Render composer SVGs to PNG with the Stamped fonts (for checks and the parts sheet).
//   node tools/render-png.mjs in.svg out.png [width height]
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const K = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [inp, outp, w = 1400, h = 900] = process.argv.slice(2);
const fonts = process.env.STAMPED_FONTS ?? path.join(K, '..', 'fonts');
const css = `<style>@font-face{font-family:'Space Grotesk';src:url('file://${fonts}/SpaceGrotesk-VariableFont_wght.ttf')}@font-face{font-family:'Geist';src:url('file://${fonts}/Geist-VariableFont_wght.ttf')}@font-face{font-family:'Geist Mono';src:url('file://${fonts}/GeistMono-VariableFont_wght.ttf')}body{margin:0;background:#FAFAF9}</style>`;
const tmp = path.resolve(outp + '.html'); fs.writeFileSync(tmp, `<html><head>${css}</head><body>${fs.readFileSync(inp, 'utf8')}</body></html>`);
const pw = process.env.PLAYWRIGHT_MODULE ?? 'playwright';
const { chromium } = await import(pw);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
await p.screenshot({ path: outp }); await b.close(); fs.unlinkSync(tmp); console.log('wrote', outp);
