import fs from 'fs';
const INK='#0B0E11',OR='#F75440',ACT='#D9381E',STEEL='#334155',MUT='#64748B',HAIR='#E5E7EB',GRN='#25774F',BLU='#1D4ED8',FLT='#D0312D';
const n=v=>+(+v).toFixed(2);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const SANS='IBM Plex Sans',MONO='IBM Plex Mono';
function T(x,y,s,o={}){const {fam=SANS,w=400,size=13,fill=INK,anchor,ls=0,rot,id}=o;
 const pre=/  /.test(s)?' xml:space="preserve"':'';
 return `<text${id?` id="${id}"`:''} x="${n(x)}" y="${n(y)}" font-family="${fam}" font-weight="${w}" font-size="${n(size)}"${ls?` letter-spacing="${n(ls)}"`:''} fill="${fill}"${anchor?` text-anchor="${anchor}"`:''}${rot!==undefined?` transform="rotate(${rot} ${n(x)} ${n(y)})"`:''}${pre}>${esc(s)}</text>`;}
const M=(x,y,s,o={})=>T(x,y,s,{fam:MONO,w:400,size:9,fill:MUT,...o});
const L=(x1,y1,x2,y2,sw=1,st=INK,ex='')=>`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${st}" stroke-width="${n(sw)}"${ex}/>`;
const R=(x,y,w,h,o={})=>{const {fill='none',st=INK,sw=1,ex='',id,rx}=o;return `<rect${id?` id="${id}"`:''} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx?` rx="${rx}"`:''} fill="${fill}" stroke="${st}" stroke-width="${n(sw)}"${ex}/>`;};
const C=(cx,cy,r,o={})=>{const {fill='none',st=INK,sw=1}=o;return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" stroke="${st}" stroke-width="${n(sw)}"/>`;};
const G=(id,body,tr='')=>`<g id="${id}"${tr?` transform="${tr}"`:''}>${body}</g>`;

// delta mark: x,y = top-left of bounding box
function mark(id,x,y,Lw,stroke,col,sCol){const h=Lw*0.866;
 return G(id,`<polygon points="${n(x+Lw/2)},${n(y)} ${n(x+Lw)},${n(y+h)} ${n(x)},${n(y+h)}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linejoin="miter"/>`+T(x+Lw/2,y+h*0.84,"S",{w:700,size:Lw*0.5,fill:sCol,anchor:'middle'}));}
function triangleTag(id,cx,cy,sz,st,sw,fill='#FFFFFF',letter='B',lcol=INK){const h=sz*0.866;
 return G(id,`<polygon points="${n(cx)},${n(cy-h*0.62)} ${n(cx+sz/2)},${n(cy+h*0.38)} ${n(cx-sz/2)},${n(cy+h*0.38)}" fill="${fill}" stroke="${st}" stroke-width="${n(sw)}"/>`+T(cx,cy+h*0.30,letter,{fam:MONO,w:500,size:sz*0.5,fill:lcol,anchor:'middle'}));}

function sheet(id,w,h,m,nx,ny,fs=8){let b=R(0,0,w,h,{fill:'#FFFFFF'})+R(m,m,w-2*m,h-2*m);
 const iw=w-2*m,ih=h-2*m;
 for(let i=1;i<nx;i++){const x=m+iw*i/nx;b+=L(x,0,x,m,0.75)+L(x,h-m,x,h,0.75);}
 for(let j=1;j<ny;j++){const y=m+ih*j/ny;b+=L(0,y,m,y,0.75)+L(w-m,y,w,y,0.75);}
 for(let i=0;i<nx;i++){const x=m+iw*(i+0.5)/nx;b+=M(x,m/2+fs*0.36,String(i+1),{size:fs,anchor:'middle'})+M(x,h-m/2+fs*0.36,String(i+1),{size:fs,anchor:'middle'});}
 for(let j=0;j<ny;j++){const y=m+ih*(j+0.5)/ny+fs*0.36,c='ABCDEFGH'[j];b+=M(m/2,y,c,{size:fs,anchor:'middle'})+M(w-m/2,y,c,{size:fs,anchor:'middle'});}
 return G(id,b);}

function titleBlock(id,x,y,w,rh,ls=7,vs=10){const cw=w/3;let b=R(x,y,w,rh*2,{fill:'#FFFFFF'})+L(x,y+rh,x+w,y+rh)+L(x+cw,y,x+cw,y+2*rh)+L(x+2*cw,y,x+2*cw,y+2*rh);
 const cells=[['DWG NO','STP-0114'],['REV','B'],['SCALE','NTS'],['CHECKED','PHYSICS'],['APPROVED','PLANT HEAD'],['DATE','21 DEC 2026']];
 cells.forEach((c,i)=>{const cx=x+(i%3)*cw+7,cy=y+Math.floor(i/3)*rh;b+=M(cx,cy+ls+4,c[0],{size:ls,ls:0.6})+T(cx,cy+rh-6,c[1],{fam:MONO,w:500,size:vs});});
 return G(id,b);}

function cloud(x,y,w,h,chord,sw){const nx=Math.round(w/chord),ny=Math.round(h/chord),sx=w/nx,sy=h/ny,r=n(chord*0.62);
 let d=`M${n(x)} ${n(y)}`;
 for(let i=1;i<=nx;i++)d+=`A${r} ${r} 0 0 1 ${n(x+i*sx)} ${n(y)}`;
 for(let i=1;i<=ny;i++)d+=`A${r} ${r} 0 0 1 ${n(x+w)} ${n(y+i*sy)}`;
 for(let i=1;i<=nx;i++)d+=`A${r} ${r} 0 0 1 ${n(x+w-i*sx)} ${n(y+h)}`;
 for(let i=1;i<=ny;i++)d+=`A${r} ${r} 0 0 1 ${n(x)} ${n(y+h-i*sy)}`;
 return `<path id="Revision-Cloud" d="${d}Z" fill="none" stroke="${OR}" stroke-width="${n(sw)}" stroke-linejoin="round"/>`;}

// elevation drawing in local units; s = display scale
function elev(o){const s=o.s,sw=1.25/s,tw=0.75/s,f=px=>px/s;
 const rect=(x,y,w,h,ex='')=>R(x,y,w,h,{fill:'#FFFFFF',sw,ex});
 const ln=(x1,y1,x2,y2,w=sw,ex='')=>L(x1,y1,x2,y2,w,INK,ex);
 const ci=(cx,cy,r)=>C(cx,cy,r,{fill:'#FFFFFF',sw});
 const gx1=o.gx1??-10,gx2=o.gx2??650;
 let b=G('Ground',ln(gx1,220,gx2,220));
 const rollers=(xs)=>xs.map(x=>ci(x,171,6.5)).join('');
 if(o.conv){b+=G('Conveyor-In',[0,1,2].map(i=>rect(11+i*61-3,186,6,34)).join('')+rect(0,178,150,8)+rollers([12,37,62,87,112,137])+rect(26,152,36,12)+rect(78,152,36,12));}
 if(o.furn){let g='';
  g+=rect(142,200,246,10)+rect(150,210,10,10)+rect(368,210,10,10);
  g+=rect(150,60,230,140)+rect(158,68,214,124);
  g+=rect(298,32,28,28)+rect(293,26,38,6);
  g+=ln(150,171,380,171,tw,` stroke-dasharray="${n(f(5))} ${n(f(3))}"`);
  g+=rect(205,96,64,104)+rect(211,102,52,92)+ci(237,126,8)+rect(257,140,4,26)+rect(201,108,4,12)+rect(201,176,4,12);
  g+=rect(318,88,48,60)+ci(342,108,11)+ln(342,108,349,100,tw)+ci(330,134,3)+ci(354,134,3);
  b+=G('Furnace-F1',g);}
 if(o.mid){b+=G('Transfer-Conveyor',rect(380,178,60,8)+rect(401,186,6,34)+rollers([395,420]));}
 if(o.tank){let g='';
  g+=rect(448,212,10,8)+rect(592,212,10,8);
  g+=rect(440,130,170,82)+rect(434,126,182,6);
  let wv=`M446 152`;for(let x=446;x<604;x+=16)wv+=`q4 -4 8 0q4 4 8 0`;
  g+=`<path d="${wv}" fill="none" stroke="${INK}" stroke-width="${n(tw)}"/>`;
  g+=rect(470,92,80,8)+ln(498,100,498,142)+ln(522,100,522,142)+rect(480,142,60,36);
  b+=G('Quench-Tank',g);}
 // dimensions
 const a=f(7),hw=f(2.2);
 const dimH=(x1,x2,y,label,ext=true)=>{const tw_=label.length*0.6*f(9),gap=f(5),mid=(x1+x2)/2;let g='';
  if(ext){g+=ln(x1,222,x1,y+f(4),tw)+ln(x2,222,x2,y+f(4),tw);}
  g+=ln(x1,y,mid-tw_/2-gap,y,tw)+ln(mid+tw_/2+gap,y,x2,y,tw);
  g+=`<polygon points="${n(x1)},${n(y)} ${n(x1+a)},${n(y-hw)} ${n(x1+a)},${n(y+hw)}" fill="${INK}"/><polygon points="${n(x2)},${n(y)} ${n(x2-a)},${n(y-hw)} ${n(x2-a)},${n(y+hw)}" fill="${INK}"/>`;
  g+=M(mid,y+f(3.2),label,{fill:INK,size:f(9),anchor:'middle'});return g;};
 let d='';
 if(o.conv)d+=dimH(0,150,238,'2 800');
 if(o.furn)d+=dimH(150,380,238,'4 200');
 if(o.tank)d+=dimH(440,610,238,'3 100');
 if(o.total)d+=dimH(0,610,254,'11 200');
 if(o.tank){const x=632;d+=ln(618,126,x+f(4),126,tw)+ln(618,212,x+f(4),212,tw)+ln(x,126,x,212,tw)+
  `<polygon points="${x},126 ${n(x-hw)},${n(126+a)} ${n(x+hw)},${n(126+a)}" fill="${INK}"/><polygon points="${x},212 ${n(x-hw)},${n(212-a)} ${n(x+hw)},${n(212-a)}" fill="${INK}"/>`+
  M(x+f(10),169,'1 100',{fill:INK,size:f(9),anchor:'middle',rot:-90});}
 b+=G('Dimensions',d);
 // balloons
 let bl='';
 if(o.furn&&o.balloons){bl+=ln(270,f(10)+36,270,60,tw)+ci(270,36,f(11))+M(270,36+f(3.2),'F1',{fill:INK,w:500,size:f(9),anchor:'middle'});}
 if(o.tank&&o.balloons){bl+=ln(525,52+f(11),525,92,tw)+ci(525,52,f(12))+M(525,52+f(3.2),'QT1',{fill:INK,w:500,size:f(9),anchor:'middle'});}
 b+=G('Balloons',bl);
 if(o.cloud){let r='';
  r+=cloud(192,84,92,120,13.5,2/s);
  if(o.annot){r+=T(150,-3,'PROPOSED: SOAK 100 MIN (WAS 120)',{fam:MONO,w:500,size:f(o.annotSize||11),fill:ACT,id:'Redline-Annotation'});
   r+=ln(212,f(3),212,78,1/s,'')
   .replace(INK,OR)+`<polygon points="212,80 ${n(212-f(2.5))},${n(80-f(7))} ${n(212+f(2.5))},${n(80-f(7))}" fill="${OR}" transform="rotate(180 212 ${n(80-f(3.5))}) translate(0 0)"/>`;}
  r+=triangleTag('Revision-Delta-B',284+f(1),84-f(1),f(18),OR,1.5/s,'#FFFFFF','B',INK).replace(/font-size="[\d.]+"/,m=>m);
  b+=G('Redline',r);}
 return b;}

function plan(s){const sw=1.25/s,tw=0.75/s,f=px=>px/s;
 const rect=(x,y,w,h,ex='')=>R(x,y,w,h,{fill:'#FFFFFF',sw,ex});
 let b='';
 b+=rect(150,10,230,100)+rect(158,18,214,84)+C(312,60,14,{fill:'#FFFFFF',sw})+rect(205,110,64,6);
 b+=rect(380,40,60,40);[392,408,424].forEach(x=>b+=L(x,40,x,80,tw));
 b+=rect(440,15,170,90)+rect(448,23,154,74)+rect(480,45,60,30,` stroke-dasharray="${n(f(5))} ${n(f(3))}"`);
 b+=L(130,60,630,60,tw,INK,` stroke-dasharray="${n(f(14))} ${n(f(3))} ${n(f(2))} ${n(f(3))}"`);
 b+=L(150,60,150,60,0);
 return G('Plan-View',b);}

// ---------- panels ----------
const parts=[];
const cap=(x,y,t)=>M(x,y-16,t,{size:11,ls:1.1});
// Header
parts.push(G('Header',
 M(72,64,'DIRECTION B / ENGINEERING RECORD',{size:11,ls:1.1})+
 T(72,104,'Stamped speaks the language of engineering drawings.',{w:600,size:28,ls:-0.56})+
 M(2328,64,'STAMPED BRAND V3 / 21 DEC 2026',{size:11,ls:1.1,anchor:'end'})+L(72,120,2328,120)));

// P1 hero
{let b=cap(0,0,'P1 / WEBSITE HERO / 1200 X 700');
 b+=sheet('Sheet-Border',1200,700,24,6,4);
 // nav
 let nav=mark('Mark-Nav',64,50,32,2.5,OR,OR)+T(106,71,'Stamped',{w:600,size:20,ls:-0.4});
 let x=1136;[['Company'],['How it works'],['Product']].forEach(([l],i)=>{const w=l.length*8.2;nav+=T(x,70,l,{size:15,anchor:'end'});x-=w+36;});
 b+=G('Nav',nav+L(24,104,1176,104,1,HAIR));
 b+=G('Headline',T(64,208,'Turn plant data',{w:600,size:64,ls:-1.28})+T(64,282,'into action.',{w:600,size:64,ls:-1.28}));
 b+=G('CTA-Primary',R(64,322,224,52,{fill:ACT,st:ACT,rx:2})+T(176,354,'Request walkthrough',{w:600,size:16,fill:'#FFFFFF',anchor:'middle'}));
 b+=G('Drawing-Heat-Treatment-Line',elev({s:1.1,conv:1,furn:1,mid:1,tank:1,total:1,balloons:1,cloud:1,annot:1}),'translate(360 322) scale(1.1)');
 b+=G('Legend',M(64,560,'LEGEND',{size:8,ls:1})+L(64,578,96,578,1.25,INK)+M(108,581,'INK: EXISTING',{size:10,fill:INK})+L(64,598,96,598,2,OR)+M(108,601,'REDLINE: PROPOSED CHANGE',{size:10,fill:INK}));
 b+=M(64,654,'NOTES: 1. DIMENSIONS IN MM.  2. REDLINE IS A PROPOSAL UNTIL APPROVED.',{size:8,ls:0.5});
 b+=titleBlock('Title-Block',846,620,330,28,7,10);
 parts.push(G('P1-Website-Hero',b,'translate(72 168)'));}

// P2 identity
{let b=cap(0,0,'P2 / IDENTITY / 1008 X 330');
 const tiles=[['White','#FFFFFF',OR,OR,INK,'ON WHITE'],['Obsidian',INK,OR,OR,'#FFFFFF','ON OBSIDIAN'],['Orange',OR,'#FFFFFF','#FFFFFF','#FFFFFF','ON ORANGE']];
 tiles.forEach((t,i)=>{const x=i*344;let g=R(x,0,320,230,{fill:t[1],st:i===0?HAIR:t[1]});
  g+=mark('Mark-Large',x+46,88,64,4,t[2],t[3])+T(x+124,129,'Stamped',{w:600,size:40,ls:-0.8,fill:t[4]});
  g+=M(x+20,214,t[5],{size:9,ls:1,fill:i===0?MUT:(i===1?'#64748B':'#FFFFFF')});
  b+=G(`Lockup-${t[0]}`,g);});
 let nv=R(0,254,1008,76,{st:HAIR});
 nv+=mark('Mark-Nav-28',28,278,32,2.5,OR,OR)+T(72,299,'Stamped',{w:600,size:20,ls:-0.4})+M(190,293,'NAV VERSION / 28 PX',{size:9,ls:1});
 nv+=M(520,284,'MARK: REVISION DELTA. TRIANGLE OUTLINE, 4 PX AT LARGE SIZE.',{size:9,ls:0.6,fill:STEEL})+M(520,304,'S: IBM PLEX SANS 700.  WORDMARK: IBM PLEX SANS 600.',{size:9,ls:0.6,fill:STEEL});
 b+=G('Nav-Strip',nv);
 parts.push(G('P2-Identity',b,'translate(1320 168)'));}

// P3 type + colour
{let b=cap(0,0,'P3 / TYPE AND COLOUR / 1008 X 330')+R(0,0,1008,330,{st:HAIR});
 let sp=M(24,30,'DISPLAY / IBM PLEX SANS 600',{size:9,ls:1})+T(24,68,'Turn plant data into action.',{w:600,size:30,ls:-0.6})+L(24,86,520,86,1,HAIR);
 sp+=M(24,114,'BODY / IBM PLEX SANS 400',{size:9,ls:1})+T(24,142,"The AI proposes. Your plant's own physics decides.",{size:16})+L(24,160,520,160,1,HAIR);
 sp+=M(24,188,'MONO / IBM PLEX MONO 500',{size:9,ls:1})+T(24,216,'STP-0114  /  REV B  /  90 TO 110 MIN',{fam:MONO,w:500,size:18})+L(24,234,520,234,1,HAIR);
 sp+=M(24,262,'LABEL / IBM PLEX MONO 400 / 7 TO 9 PX CAPS',{size:9,ls:1})+M(24,284,'DWG NO    REV    SCALE    CHECKED    APPROVED',{size:8,ls:0.8,fill:INK});
 b+=G('Type-Specimen',sp);
 const chips=[['Ink','#0B0E11','Obsidian'],['Paper','#FFFFFF','White'],['Redline','#F75440','Signal Orange'],['Action','#D9381E','Ink Orange'],['Steel','#334155','Secondary ink'],['Verified','#25774F','UI state'],['Constraint','#1D4ED8','UI state'],['Fault','#D0312D','UI state']];
 let cg=M(560,30,'COLOUR',{size:9,ls:1});
 chips.forEach((c,i)=>{const x=560+(i%4)*112,y=(i<4?44:176);cg+=G(`Chip-${c[0]}`,R(x,y,64,64,{fill:c[1],st:c[0]==='Paper'?HAIR:c[1]})+T(x,y+82,c[0],{w:600,size:11})+M(x,y+95,c[1],{size:9,fill:INK})+M(x,y+107,c[2],{size:8}));});
 cg+=M(560,312,'ORANGE MEANS PROPOSED. INK MEANS EXISTING.',{size:10,w:500,fill:INK,ls:0.4});
 b+=G('Colour-Chips',cg);
 parts.push(G('P3-Type-Colour',b,'translate(1320 538)'));}

// P4 approve card
{let b=cap(0,0,'P4 / APPROVE CARD / 720 X 560');
 b+=R(0,0,720,560,{fill:'#FFFFFF'});
 b+=G('Header-Strip',M(32,27,'ECN CHG-114  /  HEAT TREAT / FURNACE F1  /  REV B',{size:11,w:500,fill:INK,ls:0.4})+triangleTag('Revision-Delta',690,22,22,OR,1.5)+L(0,44,720,44));
 b+=M(32,76,'PROPOSED CHANGE',{size:9,ls:1})+T(32,106,'Trial a 100 min soak cadence for one shift.',{w:600,size:24,ls:-0.48});
 let wi=R(32,134,656,92)+L(360,134,360,226);
 wi+=M(48,158,'WAS',{size:9,ls:1})+T(48,206,'120 MIN',{fam:MONO,w:500,size:28,fill:STEEL})+M(376,158,'IS',{size:9,ls:1})+T(376,206,'100 MIN',{fam:MONO,w:500,size:28,fill:OR})+M(672,206,'-20 MIN',{size:11,w:500,fill:ACT,anchor:'end'});
 b+=G('Was-Is-Table',wi);
 let cw=M(32,262,'CONSTRAINT WINDOW',{size:9,ls:1})+M(688,262,'90 TO 110 MIN',{size:11,w:500,fill:INK,anchor:'end'});
 const px=v=>56+(v-80)*15.2;
 cw+=L(56,314,664,314)+R(px(90),311,304,6,{fill:BLU,st:BLU,sw:0});
 [80,90,100,110,120].forEach(v=>{cw+=L(px(v),309,px(v),319)+M(px(v),336,String(v),{size:9,anchor:'middle'});});
 cw+=`<polygon points="${px(100)},304 ${px(100)-7},290 ${px(100)+7},290" fill="${OR}"/>`+T(px(100),282,'100',{fam:MONO,w:500,size:12,fill:ACT,anchor:'middle'})+M(px(100)+14,300,'PROPOSED',{size:8,fill:ACT,ls:0.8});
 b+=G('Constraint-Window',cw);
 b+=L(32,366,688,366,1,HAIR)+G('Status',C(38,392,3,{fill:GRN,st:GRN,sw:0})+T(52,396,'PHYSICS CHECK PASSED',{fam:MONO,w:500,size:11,ls:0.4}))+T(32,426,'Auto-restore at shift end',{size:13,fill:STEEL});
 let tb=R(32,456,656,72,{fill:'#FFFFFF'})+L(192,456,192,528)+L(352,456,352,528);
 tb+=M(44,472,'CHECKED',{size:8,ls:0.6})+T(44,508,'PHYSICS',{fam:MONO,w:500,size:13})+M(204,472,'DATE',{size:8,ls:0.6})+T(204,508,'21 DEC 2026',{fam:MONO,w:500,size:13})+M(364,472,'APPROVED / PLANT HEAD',{size:8,ls:0.6});
 tb+=G('Button-Approve',R(364,480,140,38,{fill:ACT,st:ACT,rx:2})+T(434,504,'Approve',{w:600,size:14,fill:'#FFFFFF',anchor:'middle'}));
 tb+=G('Button-Decline',R(516,480,156,38,{fill:'#FFFFFF',rx:2})+T(594,504,'Decline',{w:600,size:14,anchor:'middle'}));
 b+=G('Title-Block-Approval',tb);
 parts.push(G('P4-Approve-Card',b,'translate(72 916)'));}

// P5 deck cover
{let b=cap(0,0,'P5 / DECK COVER / 720 X 405');
 b+=sheet('Sheet-Border',720,405,18,6,4,7);
 b+=mark('Mark-Small',56,40,26,2.2,OR,OR)+T(90,59,'Stamped',{w:600,size:17,ls:-0.34});
 b+=G('Title',T(56,142,'Plant Operations',{w:600,size:40,ls:-0.8})+T(56,188,'Architecture',{w:600,size:40,ls:-0.8}));
 b+=T(56,228,'How Stamped tests a change',{size:14,fill:STEEL})+T(56,248,'before the line moves.',{size:14,fill:STEEL});
 b+=G('Drawing-Detail',elev({s:0.58,conv:1,furn:1,gx2:395}),'translate(466 58) scale(0.58)');
 b+=titleBlock('Title-Block',432,333,270,26,6,9);
 parts.push(G('P5-Deck-Cover',b,'translate(832 916)'));
 parts.push(G('P5-Description',T(832,1358,'Deck cover: a drawing sheet with zone references, a small crop of the line drawing',{size:13,fill:STEEL})+T(832,1378,'as the only image, and the title block in the corner. No photograph.',{size:13,fill:STEEL})));}

// P6 poster
{let b=cap(0,0,'P6 / POSTER / 420 X 560');
 b+=sheet('Sheet-Border',420,560,18,3,6,7);
 const s=0.68;
 b+=M(394,44,'ELEVATION',{size:8,ls:1,anchor:'end'});
 b+=G('Drawing-Elevation',elev({s,furn:1,mid:1,tank:1,gx1:140,balloons:1,cloud:1,annot:1,annotSize:11.5}),`translate(${n(34-140*s)} ${n(52+3*s)}) scale(${s})`);
 b+=M(394,266,'PLAN',{size:8,ls:1,anchor:'end'});
 b+=G('Drawing-Plan',plan(s),`translate(${n(34-130*s)} 276) scale(${s})`);
 b+=G('Headline',T(36,404,'The AI proposes.',{w:600,size:28,ls:-0.56})+T(36,438,"Your plant's own",{w:600,size:28,ls:-0.56})+T(36,472,'physics decides.',{w:600,size:28,ls:-0.56}));
 b+=titleBlock('Title-Block',36,490,348,26,6,9);
 parts.push(G('P6-Poster',b,'translate(1592 916)'));}

// P7 notes
{let b=cap(0,0,'P7 / NOTES / 276 X 560')+R(0,0,276,560,{st:HAIR});
 const why=[['1','Engineers already read','drawings: instant credibility','with plant heads.'],['2','Orange gets one meaning,','the proposed change, so','the colour does work.'],['3','The title block makes','approval visible on every','surface.']];
 const fail=[['1','Can look like a CAD tool,','not a company, if the','drawings get dense.'],['2','Light hero is less','dramatic than a dark','photo opening.']];
 let y=40;b+=M(20,y,'WHY IT WORKS',{size:11,w:500,fill:INK,ls:1.1});y+=30;
 why.forEach(p=>{b+=T(20,y,p[0],{fam:MONO,w:500,size:13,fill:ACT});[1,2,3].forEach(k=>{b+=T(40,y,p[k],{size:13,fill:STEEL});y+=20;});y+=10;});
 y+=20;b+=L(20,y-24,256,y-24,1,HAIR)+M(20,y,'WHERE IT COULD FAIL',{size:11,w:500,fill:INK,ls:1.1});y+=30;
 fail.forEach(p=>{b+=T(20,y,p[0],{fam:MONO,w:500,size:13,fill:ACT});[1,2,3].forEach(k=>{b+=T(40,y,p[k],{size:13,fill:STEEL});y+=20;});y+=10;});
 parts.push(G('P7-Notes',b,'translate(2052 916)'));}

// footer
parts.push(G('Footer',L(72,1520,2328,1520)+M(72,1546,'STAMPED BRAND V3 / EDITABLE FIGMA BOARD',{size:11,ls:1.1})+M(2328,1546,'BOARD B OF 3',{size:11,ls:1.1,anchor:'end'})));

const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 2400 1600" id="Board-B-Engineering-Record">\n<rect id="Background" x="0" y="0" width="2400" height="1600" fill="#FFFFFF"/>\n${parts.join('\n')}\n</svg>\n`;
fs.writeFileSync('D:/Startups/Stamped/Core/stamped-external/design/brand-directions-v3/board-b-engineering-record.svg',svg);
console.log(svg.length, /\u2014/.test(svg));
