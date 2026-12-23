import { createRequire } from 'node:module'; const require = createRequire('/tmp/pw/'); const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:4188'; const out = '/workspace/design/stamped/twin-zoom-motion/shots/r2';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto(base + '/twin/co/p1?t=s0'); await p.waitForFunction(() => window.__init); await p.waitForTimeout(900);
const info = await p.evaluate(() => { const T = window.__twin; const L = (f) => f.path.reduce((a, q, i, P) => a + (i ? Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0), 0); const f = T.D.flows.filter((f) => f.plant === 'p1' && f.kind !== 'transfer').sort((a, b) => L(b) - L(a))[0]; const e = f.path.at(-1); const s = f.path[0]; T.flyTo({ x: (e[0] + s[0]) / 2, y: (e[1] + s[1]) / 2, k: 1.5 }); return { id: f.id, len: f.path.length }; });
await p.waitForTimeout(1500);
const res = [];
for (let i = 0; i < 6; i++) {
  res.push(await p.evaluate((id) => { const g = document.querySelector(`#layer-flow g[data-flow="${id}"]`); return [...g.querySelectorAll('circle')].map((c) => `${(+c.getAttribute('cx')).toFixed(0)},${(+c.getAttribute('cy')).toFixed(0)}`).join(' '); }, info.id));
  await p.screenshot({ path: `/tmp/fq${i}.png`, clip: { x: 60, y: 90, width: 760, height: 470 } }); await p.waitForTimeout(650);
}
console.log(info.id); res.forEach((r, i) => console.log(i, r)); await b.close();
