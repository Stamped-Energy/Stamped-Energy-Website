import { createRequire } from 'node:module'; const require = createRequire('/tmp/pw/'); const { chromium } = require('playwright');
const base = process.argv[4] || 'http://localhost:4188'; const out = '/workspace/design/stamped/twin-zoom-motion/shots/r2'; const name = process.argv[2] || 'tmp'; const gid = process.argv[3] || 'p2.sb1';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(base + '/twin/co/p2/p2-anneal?t=s0'); await p.waitForFunction(() => window.__init); await p.waitForTimeout(1200);
await p.evaluate((gid) => { const T = window.__twin; T.select([gid], false); const m = T.M[gid]; T.flyTo({ x: m.at[0], y: m.at[1] + 10, k: T.camNow().k * 3.4 }); }, gid); await p.waitForTimeout(1800);
await p.screenshot({ path: `${out}/${name}-close.png`, clip: { x: 0, y: 40, width: 1100, height: 760 } });
console.log('errors', errs, await p.evaluate(() => document.querySelector('#stage').dataset.k)); await b.close();
