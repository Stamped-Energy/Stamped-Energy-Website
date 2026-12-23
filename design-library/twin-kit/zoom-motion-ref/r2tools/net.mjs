import { createRequire } from 'node:module'; const require = createRequire('/tmp/pw/'); const { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()));
await p.goto('http://localhost:4188/twin/co/p1/ht?t=s0'); await p.waitForTimeout(1500); await b.close();
