import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),OUT=path.join(HERE,'..');
const INK='#0B0E11',OR='#F75440',ORT='#C2361F',STEEL='#334155',MUT='#64748B',HAIR='#E5E7EB',HOB='#262B31',MOB='#8A94A3',GRN='#25774F',PANEL='#F6F6F7',W='#FFFFFF';
const n=v=>+(+v).toFixed(2);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const SANS='Inter Tight',BODY='DM Sans',MONO='IBM Plex Mono';
const MARKD=fs.readFileSync(path.join(OUT,'04-agency-visual-devices.svg'),'utf8').match(/id="Stamp-Mark-Only" d="([^"]+)"/)[1];
const checks=[];
const PX=72,PW=1120,PL=PX+32,PR=PX+PW-32;
function T(x,y,s,o={}){const {fam=SANS,w=400,size=13,fill=INK,anchor,ls,id,op}=o;
 const l=ls??(fam===SANS?(size>=40?-0.03:-0.02)*size:fam===MONO?0.1*size:0);
 const cw=fam===SANS?0.52:fam===BODY?0.5:0.6;const tw=s.length*(cw*size+l);
 if(x>=PX&&x<=PX+PW&&!o.nochk){const x0=anchor==='end'?x-tw:x,x1=anchor==='end'?x:x+tw;checks.push({s,x0,x1,y});}
 const pre=/  /.test(s)?' xml:space="preserve"':'';
 return `<text${id?` id="${id}"`:''} x="${n(x)}" y="${n(y)}" font-family="${fam}" font-weight="${w}" font-size="${n(size)}"${l?` letter-spacing="${n(l)}"`:''} fill="${fill}"${op?` opacity="${op}"`:''}${anchor?` text-anchor="${anchor}"`:''}${pre}>${esc(s)}</text>`;}
const M=(x,y,s,o={})=>T(x,y,s,{fam:MONO,w:400,size:10,fill:MUT,...o});
const B=(x,y,s,o={})=>T(x,y,s,{fam:BODY,w:400,size:14,fill:STEEL,...o});
const L=(x1,y1,x2,y2,sw=1,st=INK,ex='')=>`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${st}" stroke-width="${n(sw)}"${ex}/>`;
const R=(x,y,w,h,o={})=>{const {fill='none',st=INK,sw=1,ex='',id,rx}=o;return `<rect${id?` id="${id}"`:''} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx?` rx="${rx}"`:''} fill="${fill}" stroke="${st}" stroke-width="${n(sw)}"${ex}/>`;};
const RF=(x,y,w,h,fill,id,rx)=>`<rect${id?` id="${id}"`:''} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx?` rx="${rx}"`:''} fill="${fill}"/>`;
const C=(cx,cy,r,o={})=>{const {fill='none',st=INK,sw=1}=o;return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" stroke="${st}" stroke-width="${n(sw)}"/>`;};
const G=(id,body,tr='')=>`<g id="${id}"${tr?` transform="${tr}"`:''}>${body}</g>`;
const stamp=(id,x,y,s,fill)=>`<path id="${id}" d="${MARKD}" fill="${fill}" transform="translate(${n(x)} ${n(y)}) scale(${n(s)})"/>`;
const plus=(x,y,r,st,sw=1)=>L(x-r,y,x+r,y,sw,st)+L(x,y-r,x,y+r,sw,st);
const kicker=(x,y,s,fill=MUT)=>M(x,y,s,{fill,size:11,ls:1.1});

// ---- drawing (adapted from gen/ref-engineering-record-genb.mjs) ----
function cloud(x,y,w,h,chord,sw){const nx=Math.round(w/chord),ny=Math.round(h/chord),sx=w/nx,sy=h/ny,r=n(chord*0.62);
 let d=`M${n(x)} ${n(y)}`;
 for(let i=1;i<=nx;i++)d+=`A${r} ${r} 0 0 1 ${n(x+i*sx)} ${n(y)}`;
 for(let i=1;i<=ny;i++)d+=`A${r} ${r} 0 0 1 ${n(x+w)} ${n(y+i*sy)}`;
 for(let i=1;i<=nx;i++)d+=`A${r} ${r} 0 0 1 ${n(x+w-i*sx)} ${n(y+h)}`;
 for(let i=1;i<=ny;i++)d+=`A${r} ${r} 0 0 1 ${n(x)} ${n(y+h-i*sy)}`;
 return `<path id="Revision-Cloud" d="${d}Z" fill="none" stroke="${OR}" stroke-width="${n(sw)}" stroke-linejoin="round"/>`;}
function triangleTag(id,cx,cy,sz,st,sw){const h=sz*0.866;
 return G(id,`<polygon points="${n(cx)},${n(cy-h*0.62)} ${n(cx+sz/2)},${n(cy+h*0.38)} ${n(cx-sz/2)},${n(cy+h*0.38)}" fill="#FFFFFF" stroke="${st}" stroke-width="${n(sw)}"/>`+T(cx,cy+h*0.30,'B',{fam:MONO,w:500,size:sz*0.5,fill:INK,anchor:'middle',ls:0,nochk:1}));}
function elev(s){const sw=1.25/s,tw=0.75/s,f=px=>px/s;
 const rect=(x,y,w,h,ex='')=>R(x,y,w,h,{fill:'#FFFFFF',sw,ex});
 const ln=(x1,y1,x2,y2,w=sw,ex='')=>L(x1,y1,x2,y2,w,INK,ex);
 const ci=(cx,cy,r)=>C(cx,cy,r,{fill:'#FFFFFF',sw});
 const mt=(x,y,t,o)=>T(x,y,t,{fam:MONO,w:400,size:9,fill:MUT,ls:0,nochk:1,...o});
 let b=G('Ground',ln(-10,220,650,220));
 const rollers=xs=>xs.map(x=>ci(x,171,6.5)).join('');
 b+=G('Conveyor-In',[0,1,2].map(i=>rect(11+i*61-3,186,6,34)).join('')+rect(0,178,150,8)+rollers([12,37,62,87,112,137])+rect(26,152,36,12)+rect(78,152,36,12));
 let g='';
 g+=rect(142,200,246,10)+rect(150,210,10,10)+rect(368,210,10,10);
 g+=rect(150,60,230,140)+rect(158,68,214,124);
 g+=rect(298,32,28,28)+rect(293,26,38,6);
 g+=ln(150,171,380,171,tw,` stroke-dasharray="${n(f(5))} ${n(f(3))}"`);
 g+=rect(205,96,64,104)+rect(211,102,52,92)+ci(237,126,8)+rect(257,140,4,26)+rect(201,108,4,12)+rect(201,176,4,12);
 g+=rect(318,88,48,60)+ci(342,108,11)+ln(342,108,349,100,tw)+ci(330,134,3)+ci(354,134,3);
 b+=G('Furnace-F1',g);
 b+=G('Transfer-Conveyor',rect(380,178,60,8)+rect(401,186,6,34)+rollers([395,420]));
 g='';
 g+=rect(448,212,10,8)+rect(592,212,10,8);
 g+=rect(440,130,170,82)+rect(434,126,182,6);
 let wv=`M446 152`;for(let x=446;x<604;x+=16)wv+=`q4 -4 8 0q4 4 8 0`;
 g+=`<path d="${wv}" fill="none" stroke="${INK}" stroke-width="${n(tw)}"/>`;
 g+=rect(470,92,80,8)+ln(498,100,498,142)+ln(522,100,522,142)+rect(480,142,60,36);
 b+=G('Quench-Tank',g);
 const a=f(7),hw=f(2.2);
 const dimH=(x1,x2,y,label)=>{const tw_=label.length*0.6*f(9),gap=f(5),mid=(x1+x2)/2;let g='';
  g+=ln(x1,222,x1,y+f(4),tw)+ln(x2,222,x2,y+f(4),tw);
  g+=ln(x1,y,mid-tw_/2-gap,y,tw)+ln(mid+tw_/2+gap,y,x2,y,tw);
  g+=`<polygon points="${n(x1)},${n(y)} ${n(x1+a)},${n(y-hw)} ${n(x1+a)},${n(y+hw)}" fill="${INK}"/><polygon points="${n(x2)},${n(y)} ${n(x2-a)},${n(y-hw)} ${n(x2-a)},${n(y+hw)}" fill="${INK}"/>`;
  g+=mt(mid,y+f(3.2),label,{fill:INK,size:f(9),anchor:'middle'});return g;};
 let d=dimH(0,150,238,'2 800')+dimH(150,380,238,'4 200')+dimH(440,610,238,'3 100')+dimH(0,610,254,'11 200');
 {const x=632;d+=ln(618,126,x+f(4),126,tw)+ln(618,212,x+f(4),212,tw)+ln(x,126,x,212,tw)+
  `<polygon points="${x},126 ${n(x-hw)},${n(126+a)} ${n(x+hw)},${n(126+a)}" fill="${INK}"/><polygon points="${x},212 ${n(x-hw)},${n(212-a)} ${n(x+hw)},${n(212-a)}" fill="${INK}"/>`+
  mt(x+f(10),169,'1 100',{fill:INK,size:f(9),anchor:'middle'}).replace('<text ',`<text transform="rotate(-90 ${n(x+f(10))} 169)" `).replace(/ x="[\d.]+" y="[\d.]+"/,` x="${n(x+f(10))}" y="169"`);}
 b+=G('Dimensions',d);
 let bl=ln(270,f(10)+36,270,60,tw)+ci(270,36,f(11))+mt(270,36+f(3.2),'F1',{fill:INK,w:500,size:f(9),anchor:'middle'});
 bl+=ln(525,52+f(11),525,92,tw)+ci(525,52,f(12))+mt(525,52+f(3.2),'QT1',{fill:INK,w:500,size:f(9),anchor:'middle'});
 b+=G('Balloons',bl);
 let r=cloud(192,84,92,120,13.5,2/s);
 r+=mt(150,-3,'PROPOSED: SOAK 100 MIN (WAS 120)',{w:500,size:f(11),fill:ORT,id:'Redline-Annotation'});
 r+=`<line x1="212" y1="${n(f(3))}" x2="212" y2="78" stroke="${OR}" stroke-width="${n(1/s)}"/><polygon points="212,82 ${n(212-f(3))},${n(82-f(7))} ${n(212+f(3))},${n(82-f(7))}" fill="${OR}"/>`;
 r+=triangleTag('Revision-Delta-B',284+f(1),84-f(1),f(18),OR,1.5/s);
 b+=G('Redline',r);
 return b;}

// ---- page ----
const parts=[];const rail=[];
const H=5080;
const secs=[
 ['S01','Hero','OBSIDIAN',620,['One photo, one headline, one action.','From Forgis: dark photo opening,','light explanation after.']],
 ['S02','Thesis','WHITE',520,['Main line beside one calm approval card.','Shows the product moment, not a list.','From Forgis: one statement, one drawing.']],
 ['S03','Where plants lose time','WHITE  /  COOL PANEL',600,['Four hairline rows, each ends in an answer.','From Machyniq: problem, then a one-line','answer. Editorial rows, not boxed cards.']],
 ['S04','How it works','WHITE',700,['Engineering elevation with three hotspots','that explain Find, Test, Approve.','From Forgis: the line-art diagram band.']],
 ['S05','The model','OBSIDIAN',620,['One hairline diagram: records in, three','products out. White lines, one orange dot.','From Machyniq: sources, layer, uses.']],
 ['S06','Three products','WHITE',560,['Three numbered pillars as hairline columns.','From Forgis: P01 to P03, made editorial,','with drawn glyphs, not stock icons.']],
 ['S07','Trust','WHITE',420,['Trust stated at scale, then three principles.','From Machyniq: the safe-by-design band,','in the page\u2019s own voice.']],
 ['S08','Conviction band','ORANGE',300,['One band, white on orange only.','One action, repeated once.','From Forgis: photo CTA cards, simplified.']],
 ['S09','Footer','OBSIDIAN',520,['Giant wordmark with mono readouts above.','From Forgis: oversized mark in the footer,','with telemetry beside it.']],
];
let y=120;const top={};secs.forEach(s=>{top[s[0]]=y;y+=s[3];});const PEND=y;

// header
parts.push(G('Board-Header-10  /  WEBSITE',
 T(72,64,'10  /  WEBSITE',{fam:MONO,size:12,fill:OR,ls:1.2,id:'Board-Index',nochk:1})+
 T(222,65,'stamped.work homepage: the full page, section by section',{w:600,size:22,ls:-0.4,id:'Board-Title',nochk:1})+
 T(1528,64,'ASSET KIT',{fam:MONO,size:11,fill:MUT,ls:1.1,anchor:'end',id:'Board-Meta',nochk:1})+
 L(72,86,1528,86,1,HAIR).replace('<line','<line id="Header-Rule"')));

// S01
{const t=top.S01;let b='';
 b+=RF(PX,t,PW,620,'#1A1F24','Photo-Slot-hero-plant-hall');
 b+=M(PL,t+598,'PHOTO / hero-plant-hall.png',{fill:MOB,size:9});
 b+=G('Ticker',RF(PX,t,PW,28,'#0B0E11','Ticker-Bar')+L(PX,t+28,PX+PW,t+28,1,HOB)+M(PL,t+18,'AI FOR PLANT OPERATIONS   /   STAMPED.WORK   /   21 DEC 2026',{fill:MOB,size:9,ls:0.9}));
 b+=G('Nav',stamp('Stamp-Mark',PL+14,t+68,0.1,OR)+T(PL+36,t+74,'Stamped',{w:600,size:20,fill:W,ls:-0.4,id:'Wordmark'})+
  T(PR,t+73,'Company',{fam:BODY,size:13,fill:W,anchor:'end'})+T(PR-82,t+73,'How it works',{fam:BODY,size:13,fill:W,anchor:'end'})+T(PR-82-114,t+73,'Product',{fam:BODY,size:13,fill:W,anchor:'end'}));
 b+=G('Headline',T(PL,t+404,'Turn plant data',{w:600,size:68,fill:W,ls:-2.04,id:'H1-Line-1'})+T(PL,t+488,'into action.',{w:600,size:68,fill:W,ls:-2.04,id:'H1-Line-2'}));
 b+=G('CTA',RF(PL,t+520,196,46,OR,'CTA-Button',2)+T(PL+98,t+548,'Request walkthrough',{fam:BODY,w:600,size:14,fill:W,anchor:'middle'}));
 b+=M(PR,t+596,'SCROLL',{fill:MOB,size:10,ls:1.5,anchor:'end'});
 parts.push(G('S01-Hero',b));}

// S02
{const t=top.S02;let b=RF(PX,t,PW,520,W,'S02-Surface');
 b+=kicker(PL,t+92,'01  /  WHAT STAMPED DOES');
 const lines=['Stamped finds what could run','better in your plant, recommends','improvements and tests them','before the line changes.'];
 b+=G('Statement',lines.map((s,i)=>T(PL,t+160+i*44,s,{w:500,size:30,ls:-0.6})).join(''));
 const cx=656,cy=t+120,cw=504,pad=24;
 let c=R(cx,cy,cw,284,{fill:W,st:HAIR,rx:3,id:'Card-Surface'});
 c+=M(cx+pad,cy+34,'CHG-114  /  FURNACE F1',{size:10,fill:MUT});
 c+=T(cx+pad,cy+70,'Trial a 100 min soak cadence',{w:600,size:20,ls:-0.4})+T(cx+pad,cy+96,'for one shift.',{w:600,size:20,ls:-0.4});
 const bx=cx+pad,bw=cw-2*pad,by=cy+132;
 c+=G('Window-Bar',RF(bx,by,bw,8,PANEL,'Window-Track')+R(bx,by,bw,8,{st:HAIR})+RF(bx+bw/2-6,by-4,12,16,W)+C(bx+bw/2,by+4,6,{fill:OR,st:W,sw:2})+
   M(bx,by+30,'90',{size:9})+M(bx+bw/2,by+30,'100 MIN  PROPOSED',{size:9,anchor:'middle',fill:ORT})+M(bx+bw,by+30,'110',{size:9,anchor:'end'}));
 c+=C(bx+4,cy+212,4,{fill:GRN,st:GRN})+M(bx+16,cy+215.5,'PHYSICS CHECK PASSED',{size:10,fill:GRN});
 c+=G('Buttons',RF(bx,cy+232,116,36,OR,'Approve-Button',2)+T(bx+58,cy+255,'Approve',{fam:BODY,w:600,size:13,fill:W,anchor:'middle'})+R(bx+128,cy+232,104,36,{fill:W,st:'#CBD5E1',rx:2})+T(bx+180,cy+255,'Decline',{fam:BODY,w:500,size:13,fill:INK,anchor:'middle'}));
 b+=G('Approval-Card',c);
 b+=plus(cx-24,cy-24,5,MUT,0.75)+plus(cx+cw+0,cy-24,5,MUT,0.75)+plus(cx-24,cy+310,5,MUT,0.75);
 b+=M(cx+cw,t+484,'01 / 09',{size:9,anchor:'end'});
 parts.push(G('S02-Thesis',b));}

// S03
{const t=top.S03;let b=RF(PX,t,PW,600,PANEL,'S03-Surface');
 b+=kicker(PL,t+92,'02  /  THE PROBLEM');
 b+=T(PL,t+146,'Plants already have the data.',{w:600,size:34,ls:-0.68})+T(PL,t+190,'Changes still go straight to the line.',{w:600,size:34,ls:-0.68});
 const rows=[['01','Data sits in separate systems','Historian, PLC tags, lab and logs rarely meet.','one world model built from the plant\u2019s own records and physics.'],
 ['02','Changes are tried on the live line','A bad trial costs a shift of scrap.','every change is tested before the line moves.'],
 ['03','Opportunities are found too late','Drift shows up after the scrap.','agents watch the model in real time.'],
 ['04','Nobody can see why','An answer without reasons is hard to approve.','every proposal shows its physics check and window.']];
 let r='';const r0=t+232,rh=84;
 rows.forEach((q,i)=>{const ry=r0+i*rh;
  r+=G('Row-'+q[0],L(PL,ry,PR,ry,1,'#D5D9DE')+T(PL,ry+52,q[0],{w:500,size:28,fill:'#9AA4B2',ls:-0.56})+T(PL+72,ry+36,q[1],{w:600,size:18,ls:-0.36})+B(PL+72,ry+60,q[2],{size:13,fill:MUT})+
   M(PL+440,ry+36,'WITH STAMPED:',{fill:ORT,size:10,ls:1})+B(PL+440,ry+60,q[3],{size:14,fill:INK}));});
 r+=L(PL,r0+4*rh,PR,r0+4*rh,1,'#D5D9DE');
 b+=G('Problem-Rows',r);
 parts.push(G('S03-Problem',b));}

// S04
{const t=top.S04;let b=RF(PX,t,PW,700,W,'S04-Surface');
 b+=kicker(PL,t+76,'03  /  HOW IT WORKS');
 b+=T(PL,t+118,'Find it. Test it. Approve it.',{w:600,size:34,ls:-0.68});
 const s=1.5,X0=152,Y0=t+170;
 b+=G('Heat-Treatment-Line-Elevation',elev(s),`translate(${X0} ${Y0}) scale(${s})`);
 const P=(lx,ly)=>[X0+s*lx,Y0+s*ly];
 const rule=t+606,cols=[[104,'Find','Agents spot an opportunity on the world model.',P(44,158)],[480,'Test','The change is run against the plant\u2019s own physics.',P(135/0.5*0+ (480-X0)/s,160)],[856,'Approve','Your team approves each change.',P((856-X0)/s,166)]];
 let lead='',mk='',cl='';
 cols.forEach((c,i)=>{const [mx,my]=c[3];
  const yh=rule-22;
  lead+=(mx===c[0]?L(mx,my+9,mx,rule,1,OR):L(mx,my+9,mx,yh,1,OR)+L(mx,yh,c[0],yh,1,OR)+L(c[0],yh,c[0],rule,1,OR))+C(c[0],rule,2.5,{fill:OR,st:OR,sw:0.5});
  mk+=G('Hotspot-'+(i+1),C(mx,my,9,{fill:W,st:OR,sw:1.5})+plus(mx,my,4,OR,1.5)+M(mx-13,my-13,String(i+1),{fill:ORT,size:10,w:500,anchor:'end'}));
  cl+=G('Step-'+c[1],L(c[0],rule,c[0]+312,rule,1,INK)+M(c[0],rule+22,'0'+(i+1),{fill:ORT,size:10})+T(c[0]+34,rule+26,c[1],{w:600,size:22,ls:-0.44})+B(c[0]+34,rule+52,c[2],{size:13,fill:MUT}));});
 b+=G('Leaders',lead)+G('Hotspots',mk)+G('Steps',cl);
 parts.push(G('S04-How-It-Works',b));}

// S05
{const t=top.S05;let b=RF(PX,t,PW,620,INK,'S05-Surface');
 b+=kicker(PL,t+92,'04  /  ONE MODEL OF YOUR PLANT',MOB);
 b+=T(PL,t+146,'That world model is the brain.',{w:600,size:34,fill:W,ls:-0.68});
 const cy=t+390,nx=520,nw=208,nh=88;
 const ins=['HISTORIAN','PLC AND SCADA TAGS','LAB RESULTS','MAINTENANCE LOGS','SHIFT LOGS','PROCESS PHYSICS'];
 const outs=['Live actions','Ask','The plant twin'];
 let g='';
 b+=M(PL,t+232,'RECORDS IN',{fill:MOB,size:9,ls:1});
 b+=M(nx,t+232,'ONE MODEL',{fill:MOB,size:9,ls:1})+M(920,t+232,'THREE WAYS TO USE IT',{fill:MOB,size:9,ls:1});
 ins.forEach((s,i)=>{const iy=t+268+i*44;
  g+=L(PL,iy+18,PL+222,iy+18,1,HOB)+M(PL,iy+10,s,{fill:W,size:10,ls:1})+L(PL+222,iy+18,nx,cy,0.75,W).replace('/>',' opacity="0.45"/>')+C(PL+222,iy+18,2.5,{fill:W,st:W,sw:0.5});});
 b+=G('Inputs',g);
 const ox=920,ow=240,oh=52;let o='';
 outs.forEach((s,i)=>{const oy=cy-oh/2+(i-1)*84;
  o+=L(nx+nw,cy,ox,oy+oh/2,0.75,W).replace('/>',' opacity="0.45"/>')+R(ox,oy,ow,oh,{fill:INK,st:W,sw:1})+T(ox+22,oy+oh/2+6,s,{w:600,size:18,fill:W,ls:-0.36})+M(ox+ow-18,oy+oh/2+4,'0'+(i+1),{fill:MOB,size:9,anchor:'end'});});
 b+=G('Outputs',o);
 // active path dot on Live actions
 const ax=(nx+nw+ox)/2,ay=cy+((cy-84+0)-cy)*0.5;
 b+=C(nx+nw+(ox-nx-nw)*0.5,cy+(-84)*0.5,4.5,{fill:OR,st:OR,sw:0.5}).replace('<circle','<circle id="Active-Path-Dot"');
 b+=G('World-Model-Node',R(nx,cy-nh/2,nw,nh,{fill:INK,st:W,sw:1.5})+T(nx+nw/2,cy+7,'World model',{w:600,size:22,fill:W,anchor:'middle',ls:-0.44})+plus(nx+14,cy-nh/2+14,4,W,0.75)+plus(nx+nw-14,cy+nh/2-14,4,W,0.75));
 parts.push(G('S05-The-Model',b));}

// S06
{const t=top.S06;let b=RF(PX,t,PW,560,W,'S06-Surface');
 b+=kicker(PL,t+92,'05  /  THREE WAYS TO USE IT');
 const prods=[['P01','Live actions',['Real-time actions, quality and','maintenance flags from physics models.']],
  ['P02','Ask',['Answers from the plant\u2019s own data','and drafts for your reports.']],
  ['P03','The plant twin',['Try process changes, orders and capex','on a living twin of the plant first.']]];
 const cw=352;
 prods.forEach((p,i)=>{const x=PL+i*cw+(i?32:0)-(i?0:0);const tx=i===0?PL:PL+i*cw+32;
  let g='';
  if(i>0)g+=L(PL+i*cw,t+140,PL+i*cw,t+500,1,HAIR);
  g+=M(tx,t+174,p[0],{fill:OR,size:11,ls:1.1});
  const gx=tx,gy=t+204;let gl='';
  if(i===0){gl=C(gx+40,gy+44,36,{sw:1.25})+`<path d="M${gx+10} ${gy+62} A36 36 0 0 1 ${gx+70} ${gy+62}" fill="none" stroke="${INK}" stroke-width="1.25"/>`;
   for(let k=0;k<=6;k++){const a=Math.PI*(1.1+k*0.8/6),r1=28,r2=33;gl+=L(gx+40+r1*Math.cos(a),gy+44+r1*Math.sin(a),gx+40+r2*Math.cos(a),gy+44+r2*Math.sin(a),1.25,INK);}
   gl+=L(gx+40,gy+44,gx+58,gy+26,1.5,OR)+C(gx+40,gy+44,3.5,{fill:INK,sw:1});}
  if(i===1){gl=`<path d="M${gx+14} ${gy+4} H${gx+52} L${gx+68} ${gy+20} V${gy+78} H${gx+14} Z" fill="none" stroke="${INK}" stroke-width="1.25" stroke-linejoin="miter"/><path d="M${gx+52} ${gy+4} V${gy+20} H${gx+68}" fill="none" stroke="${INK}" stroke-width="1.25"/>`;
   [34,44,54,64].forEach((o,k)=>gl+=L(gx+24,gy+o,gx+(k===3?44:58),gy+o,1,INK));gl+=L(gx+24,gy+24,gx+40,gy+24,1,OR);}
  if(i===2){const bx=[[gx+4,gy+10],[gx+54,gy+10],[gx+29,gy+50]];
   gl=L(gx+22,gy+26,gx+54,gy+26,1,INK,' stroke-dasharray="4 3"')+L(gx+16,gy+34,gx+36,gy+50,1,INK,' stroke-dasharray="4 3"')+L(gx+62,gy+34,gx+48,gy+50,1,INK,' stroke-dasharray="4 3"');
   bx.forEach(([x0,y0])=>gl+=R(x0,y0,24,24,{fill:W,sw:1.25})+R(x0+6,y0+6,12,12,{sw:1})+L(x0+4,y0+24,x0+4,y0+30,1.25)+L(x0+20,y0+24,x0+20,y0+30,1.25));
   gl+=C(gx+66,gy+26,3,{fill:OR,st:OR,sw:0.5});}
  g+=G('Glyph-'+p[1].replace(/ /g,'-'),gl);
  g+=T(tx,t+330,p[1],{w:600,size:26,ls:-0.52})+B(tx,t+368,p[2][0],{size:14})+B(tx,t+390,p[2][1],{size:14});
  g+=M(tx,t+452,'READ MORE  ->',{fill:INK,size:10,ls:1,w:500})+L(tx,t+460,tx+98,t+460,1,OR);
  b+=G('Pillar-'+p[0],g);});
 parts.push(G('S06-Three-Products',b));}

// S07
{const t=top.S07;let b=RF(PX,t,PW,420,W,'S07-Surface')+L(PX,t,PX+PW,t,1,HAIR);
 b+=T(PL,t+112,'The AI proposes.',{w:600,size:44,ls:-1.32})+T(PL,t+168,'Your plant\u2019s own physics decides.',{w:600,size:44,ls:-1.32});
 b+=B(PL,t+216,'Your team approves each change.',{size:18,fill:STEEL});
 const pr=[['TESTED FIRST','every change is tested before the line moves'],['YOUR APPROVAL','nothing changes without your team'],['YOUR NUMBERS','results measured in the plant\u2019s own numbers']];
 pr.forEach((p,i)=>{const x=PL+i*352;b+=G('Principle-'+(i+1),L(x,t+276,x+320,t+276,1,INK)+M(x,t+304,p[0],{fill:INK,size:11,ls:1.1,w:500})+B(x,t+330,p[1],{size:13,fill:MUT}));});
 parts.push(G('S07-Trust',b));}

// S08
{const t=top.S08;let b=RF(PX,t,PW,300,OR,'S08-Surface');
 b+=T(PL,t+132,'See your own line in the model.',{w:600,size:40,fill:W,ls:-1.2});
 b+=G('CTA',RF(PL,t+174,220,54,W,'CTA-Button',2)+T(PL+110,t+207,'Request walkthrough',{fam:BODY,w:600,size:14,fill:INK,anchor:'middle'}));
 b+=plus(PR-6,t+38,6,W,1)+plus(PR-6,t+262,6,W,1)+M(PR,t+150,'AI FOR PLANT OPERATIONS',{fill:W,size:10,anchor:'end',ls:1});
 parts.push(G('S08-Conviction-Band',b));}

// S09
{const t=top.S09;let b=RF(PX,t,PW,520,INK,'S09-Surface');
 const cols=[['PRODUCT',['Live actions','Ask','The plant twin']],['COMPANY',['About','Careers','Contact']],['RESOURCES',['How it works','Writing']]];
 cols.forEach((c,i)=>{const x=PL+i*220;let g=M(x,t+88,c[0],{fill:W,size:10,ls:1,w:500});c[1].forEach((s,k)=>g+=T(x,t+124+k*28,s,{fam:BODY,size:13,fill:MOB}));b+=G('Links-'+c[0],g);});
 b+=L(PL,t+254,PR,t+254,1,HOB);
 b+=M(PL,t+280,'STATUS  /  LIVE',{fill:MOB,size:10})+M(PL+528,t+280,'TAGLINE  /  AI FOR PLANT OPERATIONS',{fill:MOB,size:10,anchor:'middle'})+M(PR,t+280,'STAMPED.WORK',{fill:MOB,size:10,anchor:'end'});
 b+=T(PL-6,t+478,'Stamped',{w:600,size:174,fill:W,ls:-5.6,id:'Wordmark-Giant'});
 b+=stamp('Stamp-Mark',PR-62,t+416,0.40,OR);
 parts.push(G('S09-Footer',b));}

// frame
parts.push(R(PX,120,PW,PEND-120,{fill:'none',st:HAIR,sw:1}).replace('<rect','<rect id="Page-Frame"'));

// rail
let rl='';
secs.forEach(s=>{const t=top[s[0]];
 rl+=G('Note-'+s[0],L(1232,t,1528,t,1,HAIR)+M(1232,t+24,s[0],{fill:OR,size:11,ls:1.1})+T(1232,t+50,s[1],{w:600,size:16,ls:-0.32,nochk:1})+M(1232,t+70,'SURFACE  /  '+s[2],{size:9,ls:0.9,nochk:1})+s[4].map((l,i)=>T(1232,t+94+i*18,l,{fam:BODY,size:12,fill:STEEL,nochk:1})).join(''));});
parts.push(G('Annotation-Rail',rl));

// footer
parts.push(G('Board-Footer',L(72,H-54,1528,H-54,1,HAIR)+M(72,H-36,'STAMPED BRAND SYSTEM  /  EDITABLE FIGMA ELEMENT BOARD',{size:10,ls:1})+M(1528,H-36,'BOARD 10  /  ASSET KIT',{size:10,ls:1,anchor:'end'})));

const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${H}" viewBox="0 0 1600 ${H}" id="Board-10-Homepage-Section-System">\n<rect id="Background" x="0" y="0" width="1600" height="${H}" fill="#FFFFFF"/>\n${parts.join('\n')}\n</svg>\n`;
fs.writeFileSync(path.join(OUT,'10-homepage-section-system.svg'),svg);
checks.filter(c=>c.x0<PL-0.5||c.x1>PR+0.5).forEach(c=>{if(!/WORDMARK|^Stamped$/.test(c.s))console.log('PAD',c.s,n(c.x0),n(c.x1));});
console.log('ok',PEND);
