import { createRequire } from 'node:module';
const require = createRequire('/tmp/pw/');
const { chromium } = require('playwright');
const base = process.argv[2] ?? 'http://localhost:4177';
const out = '/workspace/design/stamped/twin-zoom-motion/shots';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
// before: the old static screen, same viewport. Nothing responds to wheel or double-click.
const bp = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await bp.goto('file:///workspace/stamped-twin-main/ui/twin-prototype/company/r4/a01-company-two-bottlenecks.html'); await bp.waitForTimeout(500);
await bp.screenshot({ path: out + '/before-01-static-company.png' });
await bp.mouse.move(700, 450); await bp.mouse.wheel(0, -600); await bp.mouse.dblclick(700, 450); await bp.waitForTimeout(700);
await bp.screenshot({ path: out + '/before-02-after-wheel-and-dblclick.png' });
// after: camera easing frames, company to Plant 2 and then to the annealing bay
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto(base + '/twin/co'); await p.waitForFunction(() => window.__init); await p.waitForTimeout(400);
for (const [name, id] of [['plant2', 'p2'], ['anneal', 'p2/anneal']]) {
  await p.evaluate((id) => window.__twin.zoomTo(id, true), id);
  for (const t of [60, 180, 180, 180, 180, 300]) { await p.waitForTimeout(t); const k = await p.evaluate(() => window.__twin.camNow().k.toFixed(3)); await p.screenshot({ path: `${out}/ease-${name}-${String(Date.now() % 100000)}-k${k}.png` }); }
}
await b.close();
