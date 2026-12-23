import { createRequire } from 'node:module';
const require = createRequire('/tmp/pw/');
const { chromium } = require('playwright');
const base = process.argv[2] ?? 'http://localhost:4177';
const out = '/workspace/design/stamped/twin-zoom-motion/shots';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });

async function run(width, height, tag) {
  const ctx = await b.newContext({ viewport: { width, height } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const shot = async (n) => { await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${tag}-${n}.png` }); };
  const overlaps = async (n) => {
    const r = await p.evaluate(() => {
      const bs = [...document.querySelectorAll('.lbl:not(.off)')].map((g) => ({ t: g.textContent, r: g.getBoundingClientRect() })).filter((x) => x.r.width);
      const st = document.querySelector('#stage').getBoundingClientRect();
      const hits = [], clip = [];
      for (let i = 0; i < bs.length; i++) {
        const a = bs[i].r;
        if (a.right > st.left && a.left < st.right && a.bottom > st.top && a.top < st.bottom) {
          if (a.left < st.left - 2 || a.right > st.right + 2 || a.top < st.top - 2 || a.bottom > st.bottom + 2) clip.push(bs[i].t.slice(0, 24));
        }
        for (let j = i + 1; j < bs.length; j++) {
          const c = bs[j].r;
          if (a.left < c.right - 2 && a.right > c.left + 2 && a.top < c.bottom - 2 && a.bottom > c.top + 2) hits.push([bs[i].t.slice(0, 18), bs[j].t.slice(0, 18)]);
        }
      }
      return { n: bs.length, hits, clip };
    });
    console.log(tag, n, JSON.stringify(r));
    return r;
  };

  await p.goto(base + '/twin/co?t=s0'); await p.waitForFunction(() => window.__init); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await shot('01-idle'); await overlaps('idle');
  console.log(tag, 'url', await p.evaluate(() => location.pathname + location.search));
  console.log(tag, 'tagline', await p.evaluate(() => document.getElementById('tagline').textContent));
  console.log(tag, 'asof', await p.evaluate(() => document.getElementById('asof').textContent));
  console.log(tag, 'cal', await p.evaluate(() => document.body.innerText.includes('Calibration pin not yet available')));
  console.log(tag, 'trust', await p.evaluate(() => document.getElementById('trust').innerText.replace(/\s+/g, ' ').slice(0, 200)));

  // zoom plant 2 via API, then line p2-anneal
  await p.evaluate(() => window.__twin.zoomTo('p2', true)); await p.waitForTimeout(900);
  await shot('02-plant2'); await overlaps('plant2');
  console.log(tag, 'same-step?', await p.evaluate(() => document.body.innerText.includes('This question and most often')));
  await p.evaluate(() => window.__twin.zoomTo('p2-anneal', true)); await p.waitForTimeout(900);
  await shot('03-line-p2-anneal'); await overlaps('line');
  console.log(tag, 'line url', await p.evaluate(() => location.pathname + location.search));

  // deep link
  await p.goto(base + '/twin/co/p3/p3-cell-1?sel=p3.br1&t=s0'); await p.waitForFunction(() => window.__init); await p.waitForTimeout(500);
  await shot('04-deeplink-line'); await overlaps('deeplink');
  console.log(tag, 'deeplink', await p.evaluate(() => [location.pathname, window.__twin.S.focus, window.__twin.S.sel]));

  // back
  await p.goto(base + '/twin/co?t=s0'); await p.waitForFunction(() => window.__init); await p.waitForTimeout(300);
  await p.evaluate(() => window.__twin.zoomTo('p2', true)); await p.waitForTimeout(200);
  await p.evaluate(() => window.__twin.zoomTo('p2-anneal', true)); await p.waitForTimeout(200);
  const mid = await p.evaluate(() => location.pathname);
  await p.goBack(); await p.waitForTimeout(400);
  const back = await p.evaluate(() => location.pathname + '|' + window.__twin.S.focus);
  console.log(tag, 'back', mid, '->', back);
  await shot('05-back');

  // ask states
  for (const st of ['idle', 'running', 'answer', 'refusal']) {
    await p.goto(base + `/twin/co?t=s0&ask=${st}`); await p.waitForFunction(() => window.__init); await p.waitForTimeout(st === 'running' ? 200 : 500);
    if (st === 'running') await p.waitForTimeout(200);
    await shot(`ask-${st}`);
    console.log(tag, 'ask', st, await p.evaluate(() => ({ ask: window.__twin.S.ask, hasAnswer: document.body.innerText.includes('Two orders'), hasRef: document.body.innerText.includes('No answer') || document.body.innerText.includes('not modelled'), trust: document.getElementById('trust').innerText.includes('Pin not yet available') || document.getElementById('trust').innerText.length > 20, bar: !!document.querySelector('.askbar') })));
  }

  // line-a
  await p.goto(base + '/twin/co/line-a?t=s0'); await p.waitForFunction(() => window.__init); await p.waitForTimeout(600);
  await shot('06-line-a'); await overlaps('line-a');
  console.log(tag, 'linea', await p.evaluate(() => ({ focus: window.__twin.S.focus, path: location.pathname })));

  if (errs.length) console.log(tag, 'ERRS', errs);
  else console.log(tag, 'no page errors');
  await ctx.close();
  return errs;
}

const e1 = await run(1440, 900, 'v1440');
const e2 = await run(1280, 800, 'v1280');
console.log('done', e1, e2);
await b.close();
