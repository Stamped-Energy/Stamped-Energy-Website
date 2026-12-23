import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire('/workspace/tools/pw/package.json');
const { chromium } = require('playwright');
const D='/workspace/design/stamped/brand-book/';
const vols=['volume-01-foundation-colour-type','volume-02-photography-motifs-restraint','volume-03-web-hero-and-product-bridge','volume-04-video-print-decks-social','volume-05-visual-devices-and-ui-components'];
const b=await chromium.launch({headless:true, executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:2400,height:3600}, deviceScaleFactor:1});
const pdfs=[];
for (const v of vols){
  await p.goto('file://'+D+v+'.html',{waitUntil:'networkidle'});
  await p.evaluate(async()=>{await document.fonts.ready;});
  await p.waitForTimeout(500);
  await p.screenshot({path:D+v+'.png', clip:{x:0,y:0,width:2400,height:3600}});
  const over = await p.evaluate(()=>[...document.querySelectorAll('section.band')].map(s=>({h:s.clientHeight, sh:s.scrollHeight, bottom:[...s.children].filter(c=>!c.classList.contains('vol-foot')).reduce((m,c)=>Math.max(m,c.offsetTop+c.offsetHeight),0)})));
  console.log(v, JSON.stringify(over));
  pdfs.push(await p.pdf({width:'2400px', height:'3600px', printBackground:true, pageRanges:'1'}));
}
await b.close();
fs.writeFileSync('/tmp/pdfs.json', JSON.stringify(pdfs.map(x=>x.toString('base64'))));
