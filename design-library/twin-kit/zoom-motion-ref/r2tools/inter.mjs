import { createRequire } from 'node:module'; const require = createRequire('/tmp/pw/'); const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:4188';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(base + '/twin/co?t=s0'); await p.waitForFunction(() => window.__init); await p.waitForTimeout(800);
const st = () => p.evaluate(() => ({ url: location.pathname, sel: window.__twin.S.sel.join(','), focus: window.__twin.S.focus, scope: document.querySelector('#stage').dataset.scope, k: +document.querySelector('#stage').dataset.k }));
const scr = (id) => p.evaluate((id) => { const T = window.__twin, c = T.camNow(), r = document.querySelector('#stage').getBoundingClientRect(), m = T.M[id] ?? T.N[id]; const a = m.at ?? [(m.bbox[0] + m.bbox[2]) / 2, (m.bbox[1] + m.bbox[3]) / 2]; return [r.left + r.width / 2 + (a[0] - c.x) * c.k, r.top + r.height / 2 + (a[1] + (m.at ? 14 : 0) - c.y) * c.k]; }, id);
// dblclick plant 1 centre
let xy = await scr('p1'); await p.mouse.dblclick(xy[0], xy[1]); await p.waitForTimeout(1300); console.log('after dblclick p1', JSON.stringify(await st()));
// wheel out hard: should stay in plant 1
for (let i = 0; i < 8; i++) { await p.mouse.move(600, 400); await p.mouse.wheel(0, 500); await p.waitForTimeout(80); } await p.waitForTimeout(900); console.log('after wheel out', JSON.stringify(await st()));
// dblclick a department (forge)
xy = await scr('p1/forge'); await p.mouse.dblclick(xy[0], xy[1]); await p.waitForTimeout(1300); console.log('after dblclick forge', JSON.stringify(await st()));
// click machine
const mid = await p.evaluate(() => Object.values(window.__twin.M).find((m) => m.deptNode === 'p1/forge' && m.stepKind === 'step').id); xy = await scr(mid); await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(500); console.log('click machine', mid, JSON.stringify(await st()), 'callouts', await p.evaluate(() => document.querySelectorAll('.lbl.selc:not(.off)').length));
// click a hidden machine position of another dept: should not select
await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(1200); console.log('after esc esc', JSON.stringify(await st()));
await p.keyboard.press('Escape'); await p.waitForTimeout(1300); console.log('after esc 3', JSON.stringify(await st()));
await p.goBack(); await p.waitForTimeout(1200); console.log('back', JSON.stringify(await st()));
console.log('errors', errs); await b.close();
