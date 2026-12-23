// Renders stills with headless Chromium.
// Usage: node render.mjs [scale]                         -> Line A reference stills in stills/
//        node render.mjs --spec lines/x/spec.json        -> every view of that spec, at 2x and 1x,
//                                                           into lines/x/stills/<view>@2x.png and -1x.png
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(p)] ?? 'application/octet-stream' });
    res.end(data);
  });
}).listen(0);
const port = server.address().port;
const args = process.argv.slice(2);
const specArg = args.includes('--spec') ? args[args.indexOf('--spec') + 1] : null;
const scale = specArg ? 2 : Number(args[0] ?? 2);
const exe = process.env.CHROME ?? `${process.env.HOME}/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome`;
const browser = await chromium.launch({ executablePath: exe });
const pageFor = (k) => browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: k });
if (specArg) {
  const spec = JSON.parse(fs.readFileSync(path.join(root, specArg), 'utf8'));
  const outDir = path.join(root, path.dirname(specArg), 'stills');
  fs.mkdirSync(outDir, { recursive: true });
  for (const k of [2, 1]) {
    const page = await pageFor(k);
    page.on('pageerror', (e) => console.error('page error:', e.message));
    for (const view of Object.keys(spec.views)) {
      await page.goto(`http://localhost:${port}/index.html?spec=${encodeURIComponent(specArg)}&view=${view}`);
      await page.waitForFunction(() => window.__ready === true);
      const file = path.join(outDir, `${view}${k === 1 ? '-1x' : '@2x'}.png`);
      await page.screenshot({ path: file });
      console.log(file);
    }
    await page.close();
  }
} else {
  const page = await pageFor(scale);
  page.on('pageerror', (e) => console.error('page error:', e.message));
  const shots = [['normal', 'a-line-normal'], ['bottleneck', 'b-furnace-bottleneck'], ['selected', 'c-cnc-selected']];
  fs.mkdirSync(path.join(root, 'stills'), { recursive: true });
  for (const [view, name] of shots) {
    await page.goto(`http://localhost:${port}/index.html?view=${view}`);
    await page.waitForFunction(() => window.__ready === true);
    const file = path.join(root, 'stills', `${name}${scale === 1 ? '-1x' : '@2x'}.png`);
    await page.screenshot({ path: file });
    console.log(file);
  }
}
await browser.close();
server.close();
