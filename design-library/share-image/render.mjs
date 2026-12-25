// Draws the picture shown when a Stamped link is shared (1200 by 630).
//   npm run dev, then: node design-library/share-image/render.mjs [out.png] [site address]
// It borrows the running site for its lettering. The press is press.webp beside this file, made with
//   PICK=crosshead SCALE=2.6 node design-library/machines/anatomy/web-sprites/render.mjs <outdir> ink forging-press
// After a change, bump DEFAULT_OG_IMAGE_VERSION in
// lib/seo/constants.ts so chat apps and social sites fetch it again.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
const out = process.argv[2] ?? 'public/og-default.png', site = process.argv[3] ?? 'http://localhost:3000';
const press = `data:image/webp;base64,${readFileSync(new URL('./press.webp', import.meta.url)).toString('base64')}`;
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

/** Runs in the page: replaces it with the picture. */
async function draw(press) {
  // One machine, white, with the block that does the work in the brand's orange.
  // It keeps the same clear margin as the words: nothing comes nearer than 56 to an edge.
  const [x, y, w, h] = [592, 58, 526, 514];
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
  const pic = await load(press);
  // Dots on the floor, darkest under the machine and gone before the words.
  for (let i = -30; i < 60; i += 1) for (let j = -30; j < 60; j += 1) {
    const a = 868 + (i - j) * 26, b = 436 + (i + j) * 13, far = Math.hypot((a - 868) / 330, (b - 446) / 172);
    if (far < 1) { c.fillStyle = `rgba(71,85,105,${(0.6 * (1 - far)).toFixed(3)})`; c.fillRect(a - 0.9, b - 0.7, 1.8, 1.4); }
  }
  // The shadow lies on the floor, where the base plate meets it, and falls to the right, away from the light that
  // brightens the left faces. The plate, camera and origin are the ones in lib/plant/ground.ts and anatomy.ts.
  const k = w / 1135, [ox, oy] = [x + 501 * k, y + 854 * k];
  const floor = ([u, v]) => [ox + (u - v) * 1.431 * k, oy + ((u + v) * 0.7155 + 10.5) * k];
  const plate = (more, grow = 0) => {
    c.beginPath();
    for (const [u0, v0, u1, v1] of [[-178, -144, 296, 12], [-178, 12, 166, 170]])
      [[u0 - grow, v0 - grow], [u1 + more + grow, v0 - grow], [u1 + more + grow, v1 + grow], [u0 - grow, v1 + grow]].map(floor).forEach(([a, b], n) => (n ? c.lineTo(a, b) : c.moveTo(a, b)));
    c.fill();
  };
  for (const [more, grow, blur, strength] of [[46, 0, 13, 0.2], [14, 0, 5, 0.22], [2, 1, 1.5, 0.28]]) {
    c.save(); c.filter = `blur(${blur * 2}px)`; c.fillStyle = `rgba(30,41,59,${strength})`; plate(more, grow); c.restore();
  }
  c.drawImage(pic, x, y, w, h);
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
const done = await send('Runtime.evaluate', { expression: `(${draw})(${JSON.stringify(press)})`, awaitPromise: true });
if (done.exceptionDetails) { console.error(done.exceptionDetails.exception?.description); kid.kill(); process.exit(1); }
await wait(500);
const shot = Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
const file = await sharp(shot).resize(1200, 630).removeAlpha().png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(out);
console.log(out, file.width, 'x', file.height, file.size, 'bytes');
kid.kill(); process.exit();
