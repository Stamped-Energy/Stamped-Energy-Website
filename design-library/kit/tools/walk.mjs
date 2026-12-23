// Photograph a page from top to bottom, one contact sheet for every few frames. The site must be running.
//   node design-library/kit/tools/walk.mjs <name> <path> <width> <height> <step in screens>
//   node design-library/kit/tools/walk.mjs home / 1440 900 0.6      desktop
//   node design-library/kit/tools/walk.mjs home / 390 844 0.6       phone
// Settings: BASE (site address, http://localhost:3000), OUT (folder for the sheets), CHROME (path to Chrome).
import { mkdirSync } from "node:fs";
import {spawn} from 'node:child_process';import {mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createRequire} from 'node:module';
const sharp=createRequire(import.meta.url)('sharp');
const [,,name,path,W,H,step]=process.argv;const w=+W,h=+H,port=21000+process.pid%9000,sl=t=>new Promise(r=>setTimeout(r,t));
const BASE=process.env.BASE||'http://localhost:3000';const OUT=process.env.OUT||'reports/walk';mkdirSync(OUT,{recursive:true});
const kid=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--hide-scrollbars',`--remote-debugging-port=${port}`,`--user-data-dir=${mkdtempSync(join(tmpdir(),'cdp-'))}`,'about:blank'],{stdio:'ignore'});
let t;for(let i=0;i<60&&!t;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}await sl(250)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const m=new Map();ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id)m.get(d.id)?.(d.result);else if(d.method==='Runtime.exceptionThrown')console.log('ERR',d.params.exceptionDetails.exception?.description?.slice(0,200))};
const s=(method,params={})=>new Promise(r=>{m.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const ev=async e=>(await s('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result?.value;
await s('Runtime.enable');await s('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});await s('Page.navigate',{url:BASE+path});await sl(5000);
const max=await ev('document.documentElement.scrollHeight-innerHeight');const n=Math.max(1,Math.ceil(max/(h*+step)));const im=[];
for(let i=0;i<=n;i++){await ev(`scrollTo({top:${Math.round(max*i/n)},behavior:'instant'})`);await sl(1000);im.push({p:Math.round(max*i/n),b:Buffer.from((await s('Page.captureScreenshot',{format:'jpeg',quality:88})).data,'base64')})}
const c=w>900?2:6,k=w>900?960:320,q=Math.round(k*h/w),per=w>900?6:12;
for(let f=0;f*per<im.length;f++){const b=await Promise.all(im.slice(f*per,f*per+per).map(x=>sharp(x.b).resize(k,q).composite([{input:Buffer.from(`<svg width="90" height="20"><rect width="90" height="20" fill="#a08"/><text x="4" y="15" font-size="13" fill="#fff" font-family="Arial">y ${x.p}</text></svg>`),left:0,top:0}]).toBuffer()));
await sharp({create:{width:c*(k+8),height:Math.ceil(b.length/c)*(q+8),channels:3,background:'#a08'}}).composite(b.map((input,i)=>({input,left:i%c*(k+8),top:Math.floor(i/c)*(q+8)}))).jpeg({quality:86}).toFile(`${OUT}/${name}-${w}-${f+1}.jpg`)}
console.log(name,w,'frames',im.length,'height',max+h);kid.kill();process.exit()
