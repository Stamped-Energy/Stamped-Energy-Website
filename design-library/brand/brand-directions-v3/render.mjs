// Render SVG boards to PNG for review, with Google Fonts loaded.
// Usage: node render.mjs board-a.svg [board-b.svg ...]  -> writes _qa/<name>.png
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONTS = [
  'Archivo:wght@400;500;600;700;800',
  'Archivo+Narrow:wght@500;600;700',
  'IBM+Plex+Sans:wght@400;500;600;700',
  'IBM+Plex+Mono:wght@400;500;600',
  'Barlow:wght@400;500;600',
  'Barlow+Condensed:wght@500;600;700;800',
  'JetBrains+Mono:wght@400;500',
  'Inter:wght@400;500;600',
];
const href = 'https://fonts.googleapis.com/css2?' + FONTS.map(f => 'family=' + f).join('&') + '&display=block';

const here = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
const qa = path.join(here, '_qa');
fs.mkdirSync(qa, { recursive: true });

for (const f of process.argv.slice(2)) {
  const svg = fs.readFileSync(f, 'utf8');
  const m = svg.match(/<svg[^>]*\swidth="(\d+)"[^>]*\sheight="(\d+)"/);
  if (!m) { console.error('no width/height on root svg:', f); continue; }
  const [w, h] = [+m[1], +m[2]];
  const html = `<!doctype html><html><head><link rel="stylesheet" href="${href}">
<style>html,body{margin:0;padding:0;background:#fff}</style></head><body>${svg}</body></html>`;
  const tmp = path.join(os.tmpdir(), 'render-' + path.basename(f) + '.html');
  fs.writeFileSync(tmp, html);
  const out = path.join(qa, path.basename(f).replace(/\.svg$/, '.png'));
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars',
    `--window-size=${w},${h}`, '--virtual-time-budget=8000',
    `--screenshot=${out}`, 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log(out, w, h);
}
