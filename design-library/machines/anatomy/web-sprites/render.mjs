// Renders machine figures as website sprites: one camera, one scale, three finishes.
//   node design-library/machines/anatomy/web-sprites/render.mjs <outdir> <finishes> <names...>
//   node design-library/machines/anatomy/web-sprites/render.mjs out ink,dark,hot forging-press cmm
// Writes <name>-<finish>.webp and meta.json (size, origin and sensor offset, as used in lib/plant/anatomy.ts).
// STAGES=1 writes each machine in the steps it is put together, for assembly scenes: <name>-<n>.webp is the parts of step n
// alone, <name>-to<n>.webp is everything up to step n, drawn together so parts hide each other correctly. stages.json
// holds the size of each picture and its offset from the machine's floor origin. The steps are in ORDER below.
// FRAMES=1 writes a working machine: <name>-run-<finish>.webp stacks the moving region at each of the machine's POSES, and
// live.json gives that region inside the finished sprite, measured on a sprite `of` pixels wide. See POSES below.
// PICK=crosshead prints that one section in solid Stamped orange, and leaves the rest in the chosen finish.
// The figures' own files are never changed: everything is built from a copy in a temporary folder.
import {execFileSync} from 'node:child_process';import {cpSync} from 'node:fs';import {dirname} from 'node:path';import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,writeFileSync,readFileSync,mkdirSync,existsSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createRequire} from 'node:module';
const sharp=createRequire(import.meta.url)('sharp');
const [,,out,vars,...names]=process.argv;const sc=+(process.env.SCALE??1.3); // sprites are drawn at 1.3x for sharp screens; meta.json is in 1x units. SCALE=2.6 gives stills for covers
if(!names.length){console.error('usage: render.mjs <outdir> <ink,dark,hot> <names...>');process.exit(1)}
const HERE=join(dirname(fileURLToPath(import.meta.url)),'..'),work=mkdtempSync(join(tmpdir(),'sprites-'));
cpSync(join(HERE,'kit'),join(work,'kit'),{recursive:true});cpSync(join(HERE,'scripts'),join(work,'scripts'),{recursive:true});cpSync(join(HERE,'stamped.mjs'),join(work,'stamped.mjs'));
for(const n of new Set([...names,'billet-in'])){mkdirSync(join(work,'figures',n),{recursive:true});for(const f of ['build.mjs','shared.mjs'])if(existsSync(join(HERE,n,f)))cpSync(join(HERE,n,f),join(work,'figures',n,f))}
{const f=join(work,'kit','iso-kit.mjs'),k=readFileSync(f,'utf8'),a=k.indexOf('export function fitProjection'),b=k.indexOf('const escape =',a);
if(a<0||b<0)throw new Error('kit changed: fitProjection not found');
writeFileSync(f,k.slice(0,a)+'export function fitProjection() { return { origin: [900, 900], scale: 1.6, azimuth: 45, elevation: 30 }; }\n'+k.slice(b))}
// How each machine moves: edits to its copied build script, where POSE is the position, and the positions to render.
const TURN=Math.PI*2;
const POSES={
 // The slide comes down on the billet. The upper die goes with it, and the columns stay whole.
 'forging-press':{at:[0,2,5,9,13,17,20,23,25],edit:[
  ['cr0: 320, cr1: 360 };','cr0: 320, cr1: 360 };let MOVE=0;const POSE=+(process.env.POSE??0);Z.ch0-=POSE;Z.ch1-=POSE;'],
  ['function add(svg, b, name = "") {','function add(svg, b, name = "") {if(MOVE){const dy=at([0,0,0])[1]-at([0,0,1])[1];svg=`<g transform="translate(0,${dy*MOVE})">${svg}</g>`;b=[b[0],b[1],b[2]-MOVE,b[3],b[4],b[5]-MOVE]}'],
  ['  // upper die + holder','  MOVE=POSE;Z.ch0+=POSE;'],
  ['SEC = "structure";\n// columns','MOVE=0;Z.ch0-=POSE;SEC = "structure";\n// columns'],
  ['top = Z.ch1 - 6;','top = 232;']]},
 // One blade's turn, so the last frame runs into the first.
 'cooling-tower':{at:[0,1,2,3,4].map(i=>i/5*TURN/6),edit:[['* Math.PI * 2 + 0.35;','* Math.PI * 2 + 0.35 + +(process.env.POSE??0);']]},
 // The bolts on the tyres and the gear move on by one place.
 'rotary-kiln':{at:[0,1,2,3,4,5].map(i=>i/6),edit:[
  ['14, P, { all: true, phase: 0.2 }',`14, P, { all: true, phase: 0.2 - +(process.env.POSE??0)*${TURN/14} }`],
  ['18, P, { all: true, phase: 0.15 }',`18, P, { all: true, phase: 0.15 - +(process.env.POSE??0)*${TURN/18} }`],
  ['8, P, { all: true, phase: 0.3 }',`8, P, { all: true, phase: 0.3 + +(process.env.POSE??0)*${TURN/8} }`],
  ['SG + 6, RG, 150, P, { least: 0.1 }',`SG + 6, RG, 150, P, { least: 0.1, phase: -+(process.env.POSE??0)*${TURN/150*7} }`]]},
};
if(process.env.FRAMES)for(const n of names){const f=join(work,'figures',n,'build.mjs');let t=readFileSync(f,'utf8').replace(/\r\n/g,'\n');for(const [a,b] of POSES[n].edit){if(t.split(a).length!==2)throw new Error(`${n}: expected one "${a}", found ${t.split(a).length-1}`);t=t.replace(a,()=>b)}writeFileSync(f,t)}
const draw=(n,pose=0)=>execFileSync(process.execPath,[join('figures',n,'build.mjs')],{cwd:work,stdio:['ignore','ignore','inherit'],env:{...process.env,POSE:String(pose)}});
if(!process.env.FRAMES)for(const n of names)draw(n);
mkdirSync(out,{recursive:true});
const port=20000+process.pid%20000,dir=mkdtempSync(join(tmpdir(),'cdp-')),sleep=ms=>new Promise(r=>setTimeout(r,ms));
spawn(process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','about:blank'],{stdio:'ignore'});
let t;for(let i=0;i<80&&!t;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}await sleep(250)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const p=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){p.get(d.id)?.(d.result??d);p.delete(d.id)}};
const S=(method,params={})=>new Promise(r=>{p.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)console.log(r.exceptionDetails.exception?.description);return r.result?.value};
await S('Page.enable');await S('Emulation.setDeviceMetricsOverride',{width:2400,height:1800,deviceScaleFactor:1,mobile:false});await S('Emulation.setDefaultBackgroundColorOverride',{color:{r:0,g:0,b:0,a:0}});
// cool greys, deeper shading than the documentation figures
const COOL=`--anatomy-weight:.95px;--anatomy-paper:#fff;--anatomy-face:#FCFCFD;--anatomy-top:#fff;--anatomy-shade-0:#B9C0C8;--anatomy-shade-1:#D0D5DB;--anatomy-shade-2:#E2E6EA;--anatomy-shade-3:#F1F3F5;--anatomy-hi:#14181D;--anatomy-mid:#626B76;--anatomy-lo:#98A1AB;--anatomy-faint:#CBD0D6;--anatomy-dot:#14181D;--anatomy-lit-top:#fff;--anatomy-lit-shade:#FFE3DE;--anatomy-lit:#F75440;--anatomy-halo-opacity:0;`;
const HOT=`--anatomy-weight:.9px;--anatomy-paper:#fff;--anatomy-face:#FFF6F4;--anatomy-top:#FFFAF9;--anatomy-lit-top:#FFFAF9;--anatomy-lit-shade:#FFD0C8;--anatomy-shade-0:#F9A396;--anatomy-shade-1:#FCBFB5;--anatomy-shade-2:#FDD6CF;--anatomy-shade-3:#FFEAE6;--anatomy-hi:#B9301E;--anatomy-mid:#E2452F;--anatomy-lo:#F47D6D;--anatomy-faint:#FAC0B7;--anatomy-dot:#B9301E;--anatomy-lit:#F75440;--anatomy-halo-opacity:0;`;
// Quiet outlines: near-white ones break into bright specks when the sprite is shrunk on a black page.
const DARK=`--anatomy-weight:.9px;--anatomy-paper:#1A2129;--anatomy-face:#2A343F;--anatomy-top:#35414E;--anatomy-shade-0:#12181E;--anatomy-shade-1:#19212A;--anatomy-shade-2:#202A34;--anatomy-shade-3:#27323D;--anatomy-hi:#7F8D9B;--anatomy-mid:#66737F;--anatomy-lo:#505D6A;--anatomy-faint:#3D4954;--anatomy-dot:#66737F;--anatomy-lit-top:#7A2F24;--anatomy-lit-shade:#4E211A;--anatomy-lit:#F75440;--anatomy-halo-opacity:0;`;
const SOLID=`--anatomy-paper:#F75440;--anatomy-face:#F75440;--anatomy-top:#FF7F6C;--anatomy-lit-top:#FF7F6C;--anatomy-lit-shade:#F75440;--anatomy-shade-0:#CF3E2B;--anatomy-shade-1:#DD4632;--anatomy-shade-2:#EA4D39;--anatomy-shade-3:#F75440;--anatomy-hi:#7E1D10;--anatomy-mid:#A93020;--anatomy-lo:#C23E2C;--anatomy-faint:#E04C38;--anatomy-dot:#A93020;`;
const V={ink:COOL,hot:HOT,dark:DARK};const meta=existsSync(join(out,'meta.json'))?JSON.parse(readFileSync(join(out,'meta.json'))):{};
if(process.env.STAGES){
 // Foundation, frame, working parts, drive and pipework, then what the crew fits last.
 const ORDER={
  'billet-in':[['base'],['scale'],['structure','load'],['controls','utilities','sensor']],
  'induction-heater':[['base'],['structure','feeder'],['process'],['drive','utilities'],['load','controls','sensor']],
  'forging-press':[['base'],['structure'],['crosshead','process'],['drive','utilities'],['load','controls','sensor']],
  'bogie-furnace':[['base','bogie'],['structure'],['door','burners'],['utilities'],['load','controls','instruments','sensor']],
  'quench-tank':[['base'],['structure'],['elevator','process'],['drive','utilities'],['load','controls','sensor']],
  'cmm':[['base'],['table'],['bridge'],['load','utilities'],['controls','sensor']],
  'dispatch':[['base'],['scale','structure'],['load'],['handling'],['controls','utilities','sensor']],
  'steam-boiler':[['base'],['structure','process'],['burner','economizer'],['fuel','utilities','controls','sensor']],
  'rotary-kiln':[['base'],['structure'],['process','load'],['drive','utilities','controls','sensor']],
  'pump-skid':[['base'],['process','drive','coupling'],['suction','discharge'],['controls','sensor']],
  'heat-exchanger':[['base'],['structure','process'],['shell-side','tube-side'],['manifold','controls','sensor']],
  'cooling-tower':[['base'],['structure','process'],['drive','access'],['utilities','controls','sensor']],
  'injection-moulding':[['base'],['clamp','mould','load'],['injection','drive'],['structure','utilities','controls','sensor']],
  'cnc-lathe':[['base'],['spindle','drive','turret','load'],['structure'],['chip-conveyor','utilities','controls','sensor']],
  'conveyor':[['base','structure'],['process','drive'],['load'],['controls','utilities','sensor']],
  'air-compressor':[['base'],['structure','process','drive'],['receiver','dryer'],['utilities','controls','sensor']],
 },stages={};
 for(const n of names){
  const svg=readFileSync(join(work,'figures',n,`${n}-light.svg`),'utf8').replace(/viewBox="[^"]*"/,'viewBox="0 0 2400 1800" width="2400" height="1800"').replace('class="iso-svg iso stamped','style="'+V[vars]+'max-width:none;overflow:visible;animation:none" class="iso-svg iso stamped');
  await ev(`document.documentElement.innerHTML='<body style="margin:0;background:transparent"></body>';document.body.innerHTML=${JSON.stringify(svg)};document.querySelector('svg').setAttribute('data-theme','light');document.querySelectorAll('.iso-halo,[class*=halo]').forEach(e=>e.remove());1`);
  const names2=await ev(`[...new Set([...document.querySelectorAll('[data-section]')].map(e=>e.dataset.section))]`);stages[n]={parts:[],joined:[]};
  const steps=ORDER[n]??[['base'],names2.filter(q=>q!=='base')];const missed=names2.filter(q=>!steps.flat().includes(q));
  if(missed.length)throw new Error(`${n}: no step for ${missed}`);
  const shoot=async(show,file)=>{
   const b=await ev(`(()=>{const on=${JSON.stringify(show)};let a=[1e9,1e9,-1e9,-1e9];for(const e of document.querySelectorAll('[data-section]')){const y=on.includes(e.dataset.section);e.style.display=y?'':'none'}for(const e of document.querySelectorAll('[data-section]')){if(e.style.display)continue;for(const q of e.querySelectorAll('path,circle,ellipse,line,rect')){const r=q.getBoundingClientRect();if(!r.width&&!r.height)continue;a=[Math.min(a[0],r.left),Math.min(a[1],r.top),Math.max(a[2],r.right),Math.max(a[3],r.bottom)]}}return a})()`);
   const x=Math.floor(b[0])-3,y=Math.floor(b[1])-3,w=Math.ceil(b[2]-x)+4,h=Math.ceil(b[3]-y)+4;
   const r=await S('Page.captureScreenshot',{format:'png',clip:{x,y,width:w,height:h,scale:sc},captureBeyondViewport:true,optimizeForSpeed:true});
   await sharp(Buffer.from(r.data,'base64')).webp({quality:76,alphaQuality:84,effort:6}).toFile(join(out,file));
   return {ox:900-x,oy:900-y,w,h};
  };
  for(let i=0;i<steps.length;i++)stages[n].parts.push(await shoot(steps[i],`${n}-${i}.webp`));
  // The first step is its own joined picture, and the last is the finished machine's usual sprite.
  for(let i=1;i<steps.length-1;i++)stages[n].joined.push(await shoot(steps.slice(0,i+1).flat(),`${n}-to${i}.webp`));
  console.log(n,names2.join(' '));
 }
 writeFileSync(join(out,'stages.json'),JSON.stringify(stages,null,1));
}else if(process.env.FRAMES){
 const live={},px=1.35;
 for(const n of names){
  const shots=[];
  for(const pose of POSES[n].at){draw(n,pose);const raw=readFileSync(join(work,'figures',n,`${n}-light.svg`),'utf8');
   const row={};for(const v of vars.split(',')){
    const svg=raw.replace(/viewBox="[^"]*"/,'viewBox="0 0 2400 1800" width="2400" height="1800"').replace('class="iso-svg iso stamped','style="'+V[v]+'max-width:none;overflow:visible;animation:none" class="iso-svg iso stamped');
    await ev(`document.documentElement.innerHTML='<body style="margin:0;background:transparent"></body>';document.body.innerHTML=${JSON.stringify(svg)};document.querySelectorAll('.iso-halo,[class*=halo]').forEach(e=>e.remove());document.querySelector('svg').setAttribute('data-theme','light');1`);
    const box=live[n]?.box??await ev(`(()=>{let a=[1e9,1e9,-1e9,-1e9];for(const e of document.querySelectorAll('svg path,svg circle,svg ellipse,svg line,svg rect')){const r=e.getBoundingClientRect();if(!r.width&&!r.height)continue;a=[Math.min(a[0],r.left),Math.min(a[1],r.top),Math.max(a[2],r.right),Math.max(a[3],r.bottom)]}return a})()`);
    live[n]??={box};const x=Math.floor(box[0])-3,y=Math.floor(box[1])-3,w=Math.ceil(box[2]-x)+4,h=Math.ceil(box[3]-y)+4;
    const r=await S('Page.captureScreenshot',{format:'png',clip:{x,y,width:w,height:h,scale:px},captureBeyondViewport:true,optimizeForSpeed:true});
    row[v]=Buffer.from(r.data,'base64');live[n].size=[w,h];
   }shots.push(row)}
  // The region is everything that differs between any two poses.
  const f0=vars.split(',')[0],raws=await Promise.all(shots.map(q=>sharp(q[f0]).ensureAlpha().raw().toBuffer({resolveWithObject:true})));
  const {width:iw,height:ih}=raws[0].info;let a=[1e9,1e9,-1,-1];
  for(const q of raws.slice(1))for(let i=0;i<q.data.length;i+=4)if(Math.abs(q.data[i]-raws[0].data[i])>12||Math.abs(q.data[i+3]-raws[0].data[i+3])>12){const x=(i/4)%iw,y=Math.floor(i/4/iw);if(x<a[0])a[0]=x;if(y<a[1])a[1]=y;if(x>a[2])a[2]=x;if(y>a[3])a[3]=y}
  const R={left:Math.max(0,a[0]-3),top:Math.max(0,a[1]-3)};R.width=Math.min(iw,a[2]+4)-R.left;R.height=Math.min(ih,a[3]+4)-R.top;
  for(const v of vars.split(','))await sharp({create:{width:R.width,height:R.height*shots.length,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(await Promise.all(shots.map(async(q,i)=>({input:await sharp(q[v]).extract(R).png().toBuffer(),left:0,top:i*R.height})))).webp({quality:70,alphaQuality:80,effort:6}).toFile(join(out,`${n}-run-${v}.webp`));
  live[n]={x:R.left,y:R.top,w:R.width,h:R.height,of:iw,frames:shots.length};console.log(n,JSON.stringify(live[n]),iw,ih);
 }
 writeFileSync(join(out,'live.json'),JSON.stringify(live));
}else
for(const n of names)for(const v of vars.split(',')){
 let svg=readFileSync(join(work,'figures',n,`${n}-light.svg`),'utf8').replace(/viewBox="[^"]*"/,'viewBox="0 0 2400 1800" width="2400" height="1800"').replace('class="iso-svg iso stamped','style="'+V[v]+'max-width:none;overflow:visible;animation:none" class="iso-svg iso stamped');
 await ev(`document.documentElement.innerHTML='<body style="margin:0;background:transparent"></body>';document.body.innerHTML=${JSON.stringify(svg)};document.querySelectorAll('.iso-halo,[class*=halo]').forEach(e=>e.remove());for(const e of document.querySelectorAll('[data-section="${process.env.PICK??''}"]'))e.style.cssText+=${JSON.stringify(SOLID)};1`);
 const b=await ev(`(()=>{const s=document.querySelector('svg');s.setAttribute('data-theme','light');let a=[1e9,1e9,-1e9,-1e9];for(const e of s.querySelectorAll('path,circle,ellipse,line,rect')){const r=e.getBoundingClientRect();if(!r.width&&!r.height)continue;a=[Math.min(a[0],r.left),Math.min(a[1],r.top),Math.max(a[2],r.right),Math.max(a[3],r.bottom)]}return a})()`);
 const x=Math.floor(b[0])-3,y=Math.floor(b[1])-3,w=Math.ceil(b[2]-x)+4,h=Math.ceil(b[3]-y)+4;
 const sensorBox=await ev(`(()=>{let a=[1e9,1e9,-1e9,-1e9];for(const e of document.querySelectorAll('[data-section="sensor"] path,[data-section="sensor"] circle')){const r=e.getBoundingClientRect();if(!r.width)continue;a=[Math.min(a[0],r.left),Math.min(a[1],r.top),Math.max(a[2],r.right),Math.max(a[3],r.bottom)]}return [Math.round((a[0]+a[2])/2),Math.round(a[1]+6)]})()`);
 const r=await S('Page.captureScreenshot',{format:'png',clip:{x,y,width:w,height:h,scale:+sc},captureBeyondViewport:true,optimizeForSpeed:true});
 const f=join(out,`${n}-${v}.webp`);await sharp(Buffer.from(r.data,'base64')).webp({quality:84,alphaQuality:90,effort:4}).toFile(f);
 meta[n]={ox:900-x,oy:900-y,w,h,sx:sensorBox[0]-900,sy:sensorBox[1]-900};
 console.log(n,v,w,h,JSON.stringify(b.map(Math.round)));
}
writeFileSync(join(out,'meta.json'),JSON.stringify(meta,null,1));await S('Browser.close');await sleep(200);for(const d of [dir,work])try{rmSync(d,{recursive:true,force:true})}catch{}
process.exit(0)
