import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire('/workspace/tools/pw/package.json');
const { chromium } = require('playwright');
const files = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const f of files) {
  const svg = fs.readFileSync(f, 'utf8');
  const m = svg.match(/width="(\d+)" height="(\d+)"/);
  const w = +m[1], h = +m[2];
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.setContent(`<html><head><style>html,body{margin:0;padding:0}</style></head><body>${svg}</body></html>`);
  await p.evaluate(async () => { await document.fonts.ready; });
  await p.waitForTimeout(300);
  const out = path.join('_qa', path.basename(f).replace('.svg', '.png'));
  await p.screenshot({ path: out });
  const fonts = await p.evaluate(() => [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family));
  console.log(out, w, h);
  await p.close();
}
await b.close();
