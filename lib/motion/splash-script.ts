/**
 * The opening of the home page, as a script that runs before the page is drawn.
 *
 * The eight blades of the mark close in on a white sheet, press once like a die, and punch through it. The film shows
 * inside the shape, then the view passes through one blade into the page.
 *
 * It plays when the home page is opened or reloaded, never when a reader moves between pages. Reduced motion, a link to
 * a section, the back button and a hidden tab all skip it. A click, key press, touch or scroll goes straight to the page.
 *
 * The drawing runs in a worker where the browser allows it, so the page starting up behind it cannot make it stutter.
 *
 * `data-splash` on <html> says how far it is: "on" while the mark closes, "open" once the film shows, "through" when the
 * words may start, then it is removed. The hero's entrance waits for it in styles/v2-editorial.css.
 */

/** Draws the opening. `tell` reports "drawn", "open", "through" and "done". Takes everything it needs as arguments. */
const PAINT = `function paint(cv,box,tell){
var g=cv.getContext("2d");
if(!g){tell("done");return{}}
// One blade. The other seven are the same blade turned by 45 degrees.
var blade=new Path2D("M-45.33-146.16L-44.22-128.04L-18.12-105.21L-.05-48.9L46.61-129.29L46.57-145.02Z");
// The widest place inside the blade: the view passes through here.
var PX=7,PY=-117.5,ROOM=27.9;
var CLOSE=.95,STAGGER=.05,LIFT=.2,PRESS=.12,DIVE=1.15,CLOSED=CLOSE+STAGGER*7-.22;
var t=0,last=0,lift=-1,struck=-1,idle=0,ready=false,skip=false,through=false,drawn=false,next=box,w,h,unit,dpr;
var frame=self.requestAnimationFrame?function(f){self.requestAnimationFrame(f)}:function(f){setTimeout(f,16)};

function clamp(v){return v<0?0:v>1?1:v}
function out(v){v=clamp(v);return v===1?1:1-Math.pow(2,-10*v)}
function both(v){v=clamp(v);return v*v*v*(v*(v*6-15)+10)}
function blades(turn,scale,x,y,place){
  for(var i=0;i<8;i++){
    var a=place?place(i):null,s=unit*scale*dpr;
    g.setTransform(s,0,0,s,x*dpr,y*dpr);
    g.rotate(turn+i*Math.PI/4);
    if(a){g.globalAlpha=a.alpha;g.translate(0,-a.away)}
    g.fill(blade);
  }
  g.globalAlpha=1;
}
function apart(i,left){
  var p=(t-i*STAGGER)/CLOSE;
  return{alpha:Math.max(clamp(p*5),1-left),away:(1-out(p))*250*left};
}
function draw(){
  if(next){
    w=next.w;h=next.h;dpr=next.dpr;next=null;
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    unit=Math.max(132,Math.min(200,Math.min(w,h)*.24))/292;
  }
  // A long pause is dropped instead of jumped over.
  var now=performance.now()/1000,dt=last?Math.min(now-last,.05):0;
  last=now;t+=dt;
  if(struck<0){
    if(skip)struck=t;
    else if(lift<0&&t>=CLOSED){if(ready)lift=t;else if(t>CLOSED+.3)idle+=dt*.5*clamp((t-CLOSED-.3)/.6)}
    else if(lift>=0&&t-lift>=LIFT+PRESS)struck=t;
    if(struck>=0)tell("open");
  }
  g.setTransform(1,0,0,1,0,0);
  g.globalCompositeOperation="source-over";
  g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle="#F75440";

  // It settles upright from a quarter turn, then lifts a little and comes down.
  var cx=w/2,cy=h/2,turn=idle-(1-out(t/(CLOSED+.15)))*Math.PI/2,scale=1;
  if(struck<0){
    if(lift>=0){var l=t-lift;scale=l<LIFT?1+.1*both(l/LIFT):1.1-.18*Math.pow(clamp((l-LIFT)/PRESS),2)}
    blades(turn,scale,cx,cy,function(i){return apart(i,1)});
  }else{
    var d=t-struck,p=clamp((d-.1)/DIVE),far=Math.hypot(w,h)/2*1.04/(ROOM*unit);
    // It grows at an even rate to the eye, gently at first.
    var k=.92*Math.exp(Math.log(far/.92)*p*p*(3-2*p));
    // Whichever blade is nearest the top is the one to pass through.
    var r=turn-Math.round(turn/(Math.PI/4))*Math.PI/4+both(p*1.15)*Math.PI/8;
    var px=(PX*Math.cos(r)-PY*Math.sin(r))*unit,py=(PX*Math.sin(r)+PY*Math.cos(r))*unit;
    var stay=1-both(p*1.7),x=cx+px*(stay-k),y=cy+py*(stay-k);
    // A reader who skips ahead still sees the last blades slide home.
    var left=1-both(d/.3),late=left>0&&struck<CLOSED?function(i){return apart(i,left)}:null;
    if(late)r=turn+both(p*1.15)*Math.PI/8;
    g.globalCompositeOperation="destination-out";
    blades(r,k,x,y,late);
    var heat=1-clamp(d/.42);
    if(heat>0){g.globalCompositeOperation="source-over";g.fillStyle="rgba(247,84,64,"+(heat*heat).toFixed(3)+")";blades(r,k,x,y,late)}
    if(p>.52&&!through){through=true;tell("through")}
    if(p>=1){tell("done");return}
  }
  if(!drawn){drawn=true;tell("drawn")}
  frame(draw);
}
draw();
return{size:function(b){next=b},ready:function(){ready=true},skip:function(){skip=true}};
}`;

export const SPLASH_SCRIPT = `(function(){
var root=document.documentElement,el=document.getElementById("splash"),cv=el&&el.firstElementChild;
var entry=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
if(!cv||!cv.getContext||!window.Path2D||location.pathname!=="/"||location.hash||document.hidden||(entry&&entry.type==="back_forward")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
${PAINT}
var LONGEST=5000,SKIP=["pointerdown","keydown","wheel","touchmove"],ended=false,worker=null,address="",look,local;

function box(){return{w:el.clientWidth,h:el.clientHeight,dpr:Math.min(window.devicePixelRatio||1,2)}}
function send(name,value){if(worker)worker.postMessage([name,value]);else if(local&&local[name])local[name](value)}
function size(){send("size",box())}
function skip(){send("skip")}
function finish(){
  if(ended)return;ended=true;
  clearInterval(look);removeEventListener("resize",size);SKIP.forEach(function(n){removeEventListener(n,skip)});
  root.removeAttribute("data-splash");
  if(worker){worker.terminate();URL.revokeObjectURL(address)}
}
function hear(what){
  if(ended)return;
  if(what==="done")finish();
  else if(what==="drawn")cv.style.background="none";
  else root.setAttribute("data-splash",what);
}

root.setAttribute("data-splash","on");
if(cv.transferControlToOffscreen&&window.Worker){
  try{
    address=URL.createObjectURL(new Blob([paint.toString()+';var p;onmessage=function(e){var n=e.data[0],v=e.data[1];if(n==="start")p=paint(v.canvas,v.box,function(s){postMessage(s)});else if(p[n])p[n](v)}'],{type:"text/javascript"}));
    worker=new Worker(address);
  }catch(e){worker=null}
}
if(worker){
  worker.onmessage=function(e){hear(e.data)};
  worker.onerror=finish;
  var sheet=cv.transferControlToOffscreen();
  worker.postMessage(["start",{canvas:sheet,box:box()}],[sheet]);
}else local=paint(cv,box(),hear);

// The film's first picture has to be there before the sheet is opened onto it.
var began=Date.now();
look=setInterval(function(){
  var poster=document.querySelector(".v2-settle img");
  if((poster&&poster.complete&&poster.naturalWidth)||Date.now()-began>LONGEST){clearInterval(look);send("ready")}
},50);
addEventListener("resize",size);
SKIP.forEach(function(n){addEventListener(n,skip,{passive:true})});
// Whatever happens, the page is never held back for long.
setTimeout(finish,LONGEST+4000);
})();`;
