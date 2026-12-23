import { createRequire } from 'node:module'; const require = createRequire('/tmp/pw/'); const { chromium } = require('playwright');
import fs from 'node:fs';
const base = process.argv[2] || 'http://localhost:4188'; const out = '/workspace/design/stamped/twin-zoom-motion/shots/r2';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const go = async (u, ms = 1300) => { await p.goto(base + u); await p.waitForFunction(() => window.__init); await p.waitForTimeout(ms); };
const state = () => p.evaluate(() => ({ scope: document.querySelector('#stage').dataset.scope, plantsOut: [...document.querySelectorAll('#layer-plants g.plant')].map((g) => g.dataset.plant + ':' + (g.classList.contains('out') ? 'out' : 'in')).join(' '), baseOut: document.querySelector('#layer-base').classList.contains('out'), machinesVisible: [...document.querySelectorAll('#cam g.m')].filter((g) => !g.classList.contains('out') && g.closest('#layer-plants')).length, machinesTotal: [...document.querySelectorAll('#layer-plants g.m')].length, url: location.pathname + location.search, crumbs: [...document.querySelectorAll('#crumbs button')].map((b) => b.textContent).join(' / ') }));
await go('/twin/co?t=s0'); console.log('company', JSON.stringify(await state())); await p.screenshot({ path: `${out}/after-01-company.png` });
await go('/twin/co/p1?t=s0'); console.log('p1', JSON.stringify(await state())); await p.screenshot({ path: `${out}/after-02-plant1-only.png` });
await go('/twin/co/p1/forge?t=s0'); console.log('p1 forge', JSON.stringify(await state())); await p.screenshot({ path: `${out}/after-03-plant1-section-forge.png` });
await go('/twin/co/p1/ht?t=s0'); console.log('p1 ht', JSON.stringify(await state())); await p.screenshot({ path: `${out}/after-04-plant1-section-ht.png` });
// selection in the section
await p.evaluate(() => { const T = window.__twin; T.select(['p1.cf1'], false); }); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/after-05-section-machine-selected.png` });
// flow frames
await go('/twin/co/p1/ht?t=s0', 900);
const pos = async () => p.evaluate(() => [...document.querySelectorAll('#layer-flow g.fl-g')].filter((g) => g.style.display !== 'none').slice(0, 3).map((g) => [...g.querySelectorAll('circle')].slice(0, 2).map((c) => +c.getAttribute('cx') + ',' + +c.getAttribute('cy')).join(' ')).join(' | '));
const frames = []; for (let i = 0; i < 4; i++) { frames.push(await pos()); await p.screenshot({ path: `/tmp/ff${i}.png`, clip: { x: 0, y: 60, width: 1000, height: 560 } }); await p.waitForTimeout(450); }
console.log('particle positions per frame:'); frames.forEach((f, i) => console.log(i, f));
// reduced motion
const ctx2 = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const q = await ctx2.newPage();
await q.goto(base + '/twin/co/p1/ht?t=s0'); await q.waitForFunction(() => window.__init); await q.waitForTimeout(700);
const rp = async () => q.evaluate(() => [...document.querySelectorAll('#layer-flow g.fl-g')].filter((g) => g.style.display !== 'none').slice(0, 2).map((g) => [...g.querySelectorAll('circle')].slice(0, 2).map((c) => c.getAttribute('cx')).join(',')).join('|'));
const r1 = await rp(); await q.waitForTimeout(800); const r2 = await rp(); console.log('reduced-motion positions equal:', r1 === r2, r1, r2);
console.log('errors', errs); await b.close();
