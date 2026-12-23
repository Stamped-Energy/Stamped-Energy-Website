import { createRequire } from 'node:module'; const require = createRequire('/tmp/pw/'); const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:4188'; const out = '/workspace/design/stamped/twin-zoom-motion/shots/r2'; const pre = process.argv[3] || 'after';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const go = async (u, ms = 1300) => { await p.goto(base + u); await p.waitForFunction(() => window.__init); await p.waitForTimeout(ms); };
await go('/twin/co?t=s0'); await p.screenshot({ path: `${out}/${pre}-01-company-markers.png` });
await go('/twin/co/p2/p2-anneal?t=s0'); await p.screenshot({ path: `${out}/${pre}-06-dept-markers.png` });
await p.evaluate(() => { const T = window.__twin; T.select(['p2.sb1'], false); }); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${pre}-07-machine-selected.png` });
// hover state
await go('/twin/co/p1/forge?t=s0', 900); const pt = await p.evaluate(() => { const T = window.__twin; const c = T.camNow(); const m = T.M['p1.tp1'] ?? Object.values(T.M).find((m) => m.deptNode === 'p1/forge'); const k = c.k; const r = document.querySelector('#stage').getBoundingClientRect(); return [r.left + r.width / 2 + (m.at[0] - c.x) * k, r.top + r.height / 2 + (m.at[1] + 14 - c.y) * k]; });
await p.mouse.move(pt[0], pt[1]); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${pre}-08-hover.png`, clip: { x: 0, y: 40, width: 1100, height: 700 } });
// close-up
await go('/twin/co/p2/p2-anneal?t=s0', 1000);
await p.evaluate(() => { const T = window.__twin; T.select(['p2.sb1'], false); const m = T.M['p2.sb1']; T.flyTo({ x: m.at[0], y: m.at[1] + 10, k: T.camNow().k * 3.4 }); }); await p.waitForTimeout(1800);
await p.screenshot({ path: `${out}/${pre}-09-close-zoom-machine.png`, clip: { x: 0, y: 40, width: 1100, height: 700 } });
// plant 3: queue at the question-free most-often machine
await go('/twin/co/p3?t=s0', 1000); await p.screenshot({ path: `${out}/${pre}-10-plant3-queue.png` });
// drill filmstrip: company -> p1 -> p1/ht
await go('/twin/co?t=s0', 800);
const fr = []; const snap = async (n) => { const f = `${out}/_f${n}.png`; await p.screenshot({ path: f, clip: { x: 0, y: 40, width: 1100, height: 560 } }); fr.push(f); };
await p.evaluate(() => window.__twin.zoomTo('p1', true)); for (const t of [120, 200, 260, 500]) { await p.waitForTimeout(t); await snap(fr.length); }
await p.evaluate(() => window.__twin.zoomTo('p1/ht', true)); for (const t of [120, 200, 260, 500]) { await p.waitForTimeout(t); await snap(fr.length); }
console.log(fr.join(' ')); console.log('errors', errs); await b.close();
