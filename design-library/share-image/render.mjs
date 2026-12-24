// Draws the picture shown when a Stamped link is shared (1200 by 630).
//   npm run dev, then: node design-library/share-image/render.mjs [out.png] [site address]
// It borrows the running site for its lettering and machine pictures. After a change, bump DEFAULT_OG_IMAGE_VERSION in
// lib/seo/constants.ts so chat apps and social sites fetch it again.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
const out = process.argv[2] ?? 'public/og-default.png', site = process.argv[3] ?? 'http://localhost:3000';
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

/** Runs in the page: replaces it with the picture. */
async function draw() {
  // Same camera as lib/plant/anatomy.ts. `ox, oy` is each machine's floor origin in its picture, in sprite pixels.
  const S = { 'induction-heater': [1166, 712, 401, 380], 'forging-press': [1135, 1109, 501, 854] };
  const AT = [['induction-heater', 800, 40], ['forging-press', 1500, 0]];
  const U = 1.6 * Math.sqrt(1.6), GX = Math.SQRT1_2 * U, GY = GX / 2, GZ = Math.cos(Math.PI / 6) * U;
  const K = 0.3, LIFT = 560, [cx, cy] = [838, 500];
  const p = (x, y, z) => [cx + (x - 1150 - y) * GX * K, cy + ((x - 1150 + y) * GY - z * GZ) * K];
  const mark = await (await fetch('/brand/v2/stamped-mark.svg')).text();
  document.documentElement.style.cssText = 'overflow:hidden;background:#fff';
  document.body.innerHTML = `<div style="position:fixed;inset:0;z-index:99999;background:linear-gradient(100deg,#fff 42%,#EEF0F3);color:#0B0E11;width:1200px;height:630px;overflow:hidden">
    <canvas width="2400" height="1260" style="position:absolute;inset:0;width:1200px;height:630px"></canvas>
    <div style="position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:14px;font:500 36px var(--font-hanken-grotesk);letter-spacing:-0.03em"><span id="m" style="width:46px;height:46px;display:block">${mark}</span>Stamped</div>
    <div style="position:absolute;left:62px;bottom:122px;font:500 71px/0.99 var(--font-hanken-grotesk);letter-spacing:-0.042em">Find and test<br>better ways to<br>run your plant.</div>
    <div style="position:absolute;left:65px;bottom:62px;font:400 27px/1.3 var(--font-dm-sans);color:#475569">AI for plant operations.</div></div>`;
  const svg = document.querySelector('#m svg'); svg.style.cssText = 'width:100%;height:100%';
  const c = document.querySelector('canvas').getContext('2d'); c.scale(2, 2); c.imageSmoothingQuality = 'high';
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const pic = {};
  for (const [id] of AT) for (const f of ['dark', 'ink', 'hot']) pic[id + f] = await load(`/brand/v2/plant/home/${id}-${f}.webp`);
  // Dots on the real floor, darkest under the plant and gone before the words.
  for (let x = -600; x < 3000; x += 60) for (let y = -900; y < 1900; y += 60) {
    const [a, b] = p(x, y, 0), far = Math.hypot((a - 880) / 420, (b - 470) / 250);
    if (far < 1) { c.fillStyle = `rgba(71,85,105,${(0.5 * (1 - far)).toFixed(3)})`; c.fillRect(a - 0.8, b - 0.6, 1.6, 1.2); }
  }
  const layer = (z, f) => {
    for (const [id, x, y] of AT) {
      const [w, h, ox, oy] = S[id], [a, b] = p(x, y, z), box = [a - ox * K, b - oy * K, w * K, h * K];
      c.drawImage(pic[id + f], ...box);
      if (f === 'ink' && id === 'induction-heater') { c.globalAlpha = 0.95; c.drawImage(pic[id + 'hot'], ...box); c.globalAlpha = 1; }
    }
  };
  // Each machine leaves a soft shadow, so the white copy stands clear of the white page.
  const shadow = (z, f, alpha) => {
    c.save(); c.globalAlpha = alpha; c.filter = 'brightness(0) blur(22px)';
    for (const [id, x, y] of AT) { const [w, h, ox, oy] = S[id], [a, b] = p(x, y, z); c.drawImage(pic[id + f], a - ox * K + 8, b - oy * K + 16, w * K, h * K); }
    c.restore();
  };
  shadow(0, 'dark', 0.22);
  layer(0, 'dark');
  // Each machine is tied to its own copy.
  c.strokeStyle = 'rgba(247,84,64,.85)'; c.lineWidth = 1.6; c.setLineDash([4, 6]);
  for (const [, x, y] of AT) { c.beginPath(); c.moveTo(...p(x, y, 0)); c.lineTo(...p(x, y, LIFT)); c.stroke(); }
  c.setLineDash([]);
  shadow(LIFT, 'ink', 0.2);
  layer(LIFT, 'ink');
  await document.fonts.ready;
}

const port = 9400 + (process.pid % 500), wait = (t) => new Promise((r) => setTimeout(r, t));
const kid = spawn(chrome, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'og-'))}`, 'about:blank'], { stdio: 'ignore' });
let tab;
for (let i = 0; i < 60 && !tab; i += 1) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} await wait(250); }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0; const asked = new Map();
ws.onmessage = (e) => { const d = JSON.parse(e.data); asked.get(d.id)?.(d.result); };
const send = (method, params = {}) => new Promise((r) => { asked.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: `${site}/contact` });
await wait(5000);
const done = await send('Runtime.evaluate', { expression: `(${draw})()`, awaitPromise: true });
if (done.exceptionDetails) { console.error(done.exceptionDetails.exception?.description); kid.kill(); process.exit(1); }
await wait(500);
const shot = Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
const file = await sharp(shot).resize(1200, 630).png({ palette: true, quality: 95, effort: 10 }).toFile(out);
console.log(out, file.width, 'x', file.height, file.size, 'bytes');
kid.kill(); process.exit();
