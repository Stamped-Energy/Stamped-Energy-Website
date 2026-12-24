/**
 * The opening of the home page, as a script that runs before the page is drawn.
 *
 * The eight blades of the mark close in on a white sheet, press once like a die, and punch through it. The film shows
 * inside the shape, then the view passes through one blade into the page.
 *
 * It plays when the home page is opened or reloaded, never when a reader moves between pages. Reduced motion, a link to
 * a section, the back button and a hidden tab all skip it. A click, key press, touch or scroll goes straight to the page.
 *
 * `data-splash` on <html> says how far it is: "on" while the mark closes, "open" once the film shows, then it is removed.
 * The hero's entrance waits for it in styles/v2-editorial.css.
 */
export const SPLASH_SCRIPT = `(function(){
var root=document.documentElement,el=document.getElementById("splash"),cv=el&&el.firstElementChild,g=cv&&cv.getContext&&cv.getContext("2d");
var entry=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
if(!g||!window.Path2D||location.pathname!=="/"||location.hash||document.hidden||(entry&&entry.type==="back_forward")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;

// One blade. The other seven are the same blade turned by 45 degrees.
var blade=new Path2D("M-45.33-146.16L-44.22-128.04L-18.12-105.21L-.05-48.9L46.61-129.29L46.57-145.02Z");
// The widest place inside the blade: the view passes through here.
var PX=7,PY=-117.5,ROOM=27.9;
var CLOSE=.95,STAGGER=.05,LIFT=.2,PRESS=.12,DIVE=1.15,LONGEST=3.2;
var ORANGE="#F75440",began=0,struck=0,ended=0,w,h,unit,dpr,poster;

function clamp(v){return v<0?0:v>1?1:v}
function out(v){v=clamp(v);return v===1?1:1-Math.pow(2,-10*v)}
function both(v){v=clamp(v);return v*v*v*(v*(v*6-15)+10)}
function size(){
  dpr=Math.min(window.devicePixelRatio||1,2);w=el.clientWidth;h=el.clientHeight;
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  unit=Math.max(132,Math.min(200,Math.min(w,h)*.24))/292;
}
function finish(){
  if(ended)return;ended=1;
  removeEventListener("resize",size);SKIP.forEach(function(n){removeEventListener(n,skip)});
  root.removeAttribute("data-splash");
}
function open(now){struck=now;root.setAttribute("data-splash","open")}
function skip(){if(!ended&&!struck)open(performance.now()/1000)}
var SKIP=["pointerdown","keydown","wheel","touchmove"];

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

function apart(i,t,left){
  var p=(t-i*STAGGER)/CLOSE;
  return{alpha:Math.max(clamp(p*5),1-left),away:(1-out(p))*250*left};
}

function draw(){
  if(ended)return;
  var now=performance.now()/1000;
  began=began||now;
  var t=now-began,closed=CLOSE+STAGGER*7-.22,cx=w/2,cy=h/2;
  poster=poster||document.querySelector(".v2-settle img");
  // The film's first picture has to be there before the sheet is opened onto it.
  var ready=(poster&&poster.complete&&poster.naturalWidth)||t>LONGEST;
  if(!struck&&t>=closed&&!draw.lift&&ready)draw.lift=now;
  if(!struck&&draw.lift&&now-draw.lift>=LIFT+PRESS)open(now);

  g.setTransform(1,0,0,1,0,0);
  g.globalCompositeOperation="source-over";
  g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle=ORANGE;

  // It settles upright from a quarter turn, then lifts a little and comes down.
  var settle=out(t/(closed+.15)),turn=(1-settle)*-Math.PI/2,scale=1;
  if(draw.lift){
    var l=now-draw.lift;
    scale=l<LIFT?1+.1*both(l/LIFT):1.1-.18*Math.pow(clamp((l-LIFT)/PRESS),2);
  }
  if(!struck){
    blades(turn,scale,cx,cy,function(i){return apart(i,t,1)});
  }else{
    var d=now-struck,p=clamp((d-.1)/DIVE),far=Math.hypot(w,h)/2*1.04/(ROOM*unit);
    // It grows at an even rate to the eye, gently at first.
    var k=.92*Math.exp(Math.log(far/.92)*p*p*(3-2*p));
    var r=turn+both(p*1.15)*Math.PI/8,px=(PX*Math.cos(r)-PY*Math.sin(r))*unit,py=(PX*Math.sin(r)+PY*Math.cos(r))*unit;
    var stay=1-both(p*1.7),x=cx+px*(stay-k),y=cy+py*(stay-k);
    // A reader who skips ahead still sees the last blades slide home.
    var left=1-both(d/.3),late=left>0&&t-d<closed?function(i){return apart(i,t,left)}:null;
    g.globalCompositeOperation="destination-out";
    blades(r,k,x,y,late);
    var heat=1-clamp(d/.42);
    if(heat>0){g.globalCompositeOperation="source-over";g.fillStyle="rgba(247,84,64,"+(heat*heat).toFixed(3)+")";blades(r,k,x,y,late)}
    if(p>.52&&root.getAttribute("data-splash")==="open")root.setAttribute("data-splash","through");
    if(p>=1){finish();return}
  }
  requestAnimationFrame(draw);
}

root.setAttribute("data-splash","on");
size();
addEventListener("resize",size);
SKIP.forEach(function(n){addEventListener(n,skip,{passive:true})});
// Whatever happens, the page is never held back for long.
setTimeout(finish,LONGEST*1000+2600);
draw();
})();`;
