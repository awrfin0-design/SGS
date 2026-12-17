/* SGS: the stage behind the willow curtain, in 2D canvas. Layered, textured and lit, no 3D engine.
   Photographic textures (Poly Haven, CC0: weathered planks, velour velvet, sycamore bark, dark planks) are loaded at runtime and
   composited with painted lighting. A "camera" is faked with per-layer parallax scale. Driven by window.__pv (willow parting) and window.__cur (beat). */
(function(){
const cv=document.getElementById("s2d"),world=document.getElementById("world");if(!cv||!world)return;
const c=cv.getContext("2d"),RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k);
const VW=1600,VH=980,HX=800,PH="https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/";
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const T={};let dirty=false,pending=3;const settle=()=>{if(--pending<=0)dirty=true};setTimeout(()=>{if(pending>0){pending=0;dirty=true}},2500);
["weathered_planks","bark_platanus","dark_planks"].forEach(id=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{T[id]=im;settle()};im.onerror=settle;im.src=PH+id+"/"+id+"_diff_1k.jpg"});
const mk=(w,h)=>{const o=document.createElement("canvas");o.width=w;o.height=h;return o};
const grain=(()=>{const o=mk(256,256),g=o.getContext("2d"),id=g.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=rnd()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}g.putImageData(id,0,0);return o})();
const glow=(()=>{const o=mk(128,128),g=o.getContext("2d"),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.35,"rgba(255,255,255,.4)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,128,128);return o})();
const glowA=(()=>{const o=mk(128,128),g=o.getContext("2d");g.drawImage(glow,0,0);g.globalCompositeOperation="source-in";g.fillStyle="#ffb450";g.fillRect(0,0,128,128);return o})();
const tint=(img,col,w,h,mode)=>{const o=mk(w,h),g=o.getContext("2d");if(img){const p=g.createPattern(img,"repeat");g.save();g.scale(w/img.width*1.6,w/img.width*1.6);g.fillStyle=p;g.fillRect(0,0,w/(w/img.width*1.6)+2,h/(w/img.width*1.6)+2);g.restore()}else{g.fillStyle=col;g.fillRect(0,0,w,h)}
  g.globalCompositeOperation=mode||"multiply";g.fillStyle=col;g.fillRect(0,0,w,h);g.globalCompositeOperation="source-over";return o};

/* ---------- pre-rendered layers (rebuilt when a texture arrives) ---------- */
let BACK,FRAME,DL,DR,VAL,SEATS;
function buildBack(){const o=mk(VW,VH),g=o.getContext("2d");
  const sky=g.createLinearGradient(0,0,0,540);sky.addColorStop(0,"#07142c");sky.addColorStop(.4,"#12335a");sky.addColorStop(.75,"#1f5a5c");sky.addColorStop(1,"#3d7a52");g.fillStyle=sky;g.fillRect(0,0,VW,VH);
  for(let i=0;i<150;i++){g.fillStyle=`rgba(235,242,255,${.2+rnd()*.6})`;const sz=rnd()<.1?2:1;g.fillRect(rnd()*VW,rnd()*300,sz,sz)}
  // a soft moon and a warm amber afterglow where the sun just left
  let r=g.createRadialGradient(1180,150,2,1180,150,200);r.addColorStop(0,"rgba(235,242,255,.95)");r.addColorStop(.14,"rgba(190,215,250,.35)");r.addColorStop(1,"rgba(120,160,220,0)");g.fillStyle=r;g.fillRect(900,0,600,420);
  r=g.createRadialGradient(800,470,10,800,470,640);r.addColorStop(0,"rgba(255,176,90,.5)");r.addColorStop(.35,"rgba(240,150,80,.2)");r.addColorStop(1,"rgba(200,120,70,0)");g.fillStyle=r;g.fillRect(0,150,VW,500);
  // forest in four depths: pale and hazy far away, dark and bold near
  for(let L=0;L<4;L++){const n=16-L*3,fog=[.6,.42,.28,.14][L],col=[[46,98,84],[32,84,66],[22,66,48],[14,46,34]][L];
    for(let i=0;i<n*3;i++){const x=rnd()*VW,y=20+rnd()*210+L*26,sz=70+rnd()*110+L*18;const rg=g.createRadialGradient(x,y,2,x,y,sz);rg.addColorStop(0,`rgba(${col[0]+14},${col[1]+24},${col[2]+10},.95)`);rg.addColorStop(.6,`rgba(${col[0]},${col[1]},${col[2]},.55)`);rg.addColorStop(1,`rgba(${col[0]},${col[1]},${col[2]},0)`);g.fillStyle=rg;g.fillRect(x-sz,y-sz,sz*2,sz*2)}
    for(let i=0;i<n;i++){const x=(i+rnd()*.7)/n*VW*1.1-60,w=18+L*17+rnd()*14,top=60+L*10,bot=540;
      const tr=tint(T.bark_platanus,"#b8b49c",Math.ceil(w),bot-top,"multiply");g.drawImage(tr,x,top);
      const sh=g.createLinearGradient(x,0,x+w,0);sh.addColorStop(0,"rgba(255,196,120,.3)");sh.addColorStop(.35,"rgba(0,0,0,.05)");sh.addColorStop(1,"rgba(0,0,0,.72)");g.fillStyle=sh;g.fillRect(x,top,w,bot-top);
      const fg=g.createLinearGradient(0,top,0,bot);fg.addColorStop(0,`rgba(30,70,70,${fog*.5})`);fg.addColorStop(1,`rgba(110,150,110,${fog})`);g.fillStyle=fg;g.fillRect(x,top,w,bot-top)}}
  // fern and shrub mass along the ground line
  for(let i=0;i<90;i++){const x=rnd()*VW,y=500+rnd()*60,sz=30+rnd()*50;const rg=g.createRadialGradient(x,y,1,x,y,sz);rg.addColorStop(0,"rgba(34,84,40,.95)");rg.addColorStop(1,"rgba(20,60,30,0)");g.fillStyle=rg;g.fillRect(x-sz,y-sz,sz*2,sz*2)}
  // sun shafts
  g.globalCompositeOperation="lighter";for(let i=0;i<7;i++){const x=700+i*95,gr=g.createLinearGradient(x,0,x-260,560);gr.addColorStop(0,"rgba(255,214,150,.14)");gr.addColorStop(1,"rgba(255,238,170,0)");g.fillStyle=gr;g.beginPath();g.moveTo(x,0);g.lineTo(x+34,0);g.lineTo(x-210,560);g.lineTo(x-290,560);g.fill()}g.globalCompositeOperation="source-over";
  const mist=g.createLinearGradient(0,380,0,580);mist.addColorStop(0,"rgba(190,226,150,0)");mist.addColorStop(1,"rgba(120,170,150,.32)");g.fillStyle=mist;g.fillRect(0,380,VW,200);
  BACK=o}
function buildFrame(){const o=mk(VW,VH),g=o.getContext("2d");
  const post=(x,w)=>{const tr=tint(T.bark_platanus,"#a49a80",w,VH,"multiply");g.drawImage(tr,x,0);
    const sh=g.createLinearGradient(x,0,x+w,0);sh.addColorStop(0,"rgba(255,220,150,.22)");sh.addColorStop(.3,"rgba(0,0,0,0)");sh.addColorStop(1,"rgba(0,0,0,.78)");g.fillStyle=sh;g.fillRect(x,0,w,VH);
    // rope lashing and a lantern hook
    g.strokeStyle="#c9b080";g.lineWidth=3;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x-2,180+k*7);g.lineTo(x+w+2,186+k*7);g.stroke()}};
  post(250,78);post(1272,78);
  const bm=tint(T.dark_planks,"#8a7a62",1100,34);g.drawImage(bm,250,112);g.fillStyle="rgba(0,0,0,.35)";g.fillRect(250,142,1100,6);
  FRAME=o}
function drape(w,h,side){const o=mk(w,h),g=o.getContext("2d");
  g.drawImage(tint(T.velour_velvet,"#a8142c",w,h),0,0);
  const ph=rnd()*6,f2=rnd()*6;
  for(let x=0;x<w;x++){const u=x/w,f=Math.sin(x*.105+ph+Math.sin(x*.021)*2)*.6+Math.sin(x*.043+f2)*.4;
    g.fillStyle=f<0?`rgba(0,0,0,${-f*.62})`:`rgba(255,120,110,${f*.18})`;g.fillRect(x,0,1,h)}
  const vg=g.createLinearGradient(0,0,0,h);vg.addColorStop(0,"rgba(0,0,0,.78)");vg.addColorStop(.3,"rgba(0,0,0,.12)");vg.addColorStop(.85,"rgba(255,170,110,.14)");vg.addColorStop(1,"rgba(0,0,0,.5)");g.fillStyle=vg;g.fillRect(0,0,w,h);
  const hg=g.createLinearGradient(0,0,w,0);hg.addColorStop(side>0?0:1,"rgba(0,0,0,.65)");hg.addColorStop(side>0?.6:.4,"rgba(0,0,0,0)");hg.addColorStop(side>0?1:0,"rgba(255,190,120,.16)");g.fillStyle=hg;g.fillRect(0,0,w,h);
  return o}
function buildDrapes(){DL=drape(480,720,1);DR=drape(480,720,-1)}
function buildValance(){const w=960,h=150,o=mk(w,h+40),g=o.getContext("2d");g.save();g.beginPath();g.moveTo(0,0);g.lineTo(w,0);const n=7,sw=w/n;
  for(let i=n-1;i>=0;i--){const x0=(i+1)*sw,x1=i*sw;g.lineTo(x0,h*.55);g.quadraticCurveTo((x0+x1)/2,h+34,x1,h*.55)}g.closePath();g.clip();
  g.drawImage(tint(T.velour_velvet,"#9e1228",w,h+40),0,0);
  for(let x=0;x<w;x++){const f=Math.sin(x*.16+Math.sin(x*.03)*2);g.fillStyle=f<0?`rgba(0,0,0,${-f*.55})`:`rgba(255,130,120,${f*.14})`;g.fillRect(x,0,1,h+40)}
  const vg=g.createLinearGradient(0,0,0,h+40);vg.addColorStop(0,"rgba(0,0,0,.7)");vg.addColorStop(.6,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.4)");g.fillStyle=vg;g.fillRect(0,0,w,h+40);g.restore();
  g.strokeStyle="#d9b25c";g.lineWidth=3;g.beginPath();for(let i=n-1;i>=0;i--){const x0=(i+1)*sw,x1=i*sw;g.moveTo(x0,h*.55);g.quadraticCurveTo((x0+x1)/2,h+34,x1,h*.55)}g.stroke();
  VAL=o}
function buildSeats(){const o=mk(VW,360),g=o.getContext("2d");
  for(let row=0;row<2;row++){const y0=row?150:60,sc=row?1.35:1,n=row?9:12;
    for(let i=0;i<n;i++){const x=(i+.5)/n*VW+(row?0:20),w=140*sc,h=210*sc;
      const body=g.createLinearGradient(x-w/2,0,x+w/2,0);body.addColorStop(0,"#1a0508");body.addColorStop(.5,"#3a0d14");body.addColorStop(1,"#12040a");
      g.fillStyle=body;g.beginPath();g.roundRect(x-w/2+6,y0,w-12,h,[26,26,8,8]);g.fill();
      const rim=g.createLinearGradient(0,y0,0,y0+60);rim.addColorStop(0,"rgba(255,170,110,.35)");rim.addColorStop(1,"rgba(255,170,110,0)");g.fillStyle=rim;g.beginPath();g.roundRect(x-w/2+6,y0,w-12,60,[26,26,0,0]);g.fill();
      g.fillStyle="rgba(0,0,0,.55)";g.fillRect(x-w/2-4,y0+h*.78,w+8,h*.3)}}
  const fade=g.createLinearGradient(0,0,0,360);fade.addColorStop(0,"rgba(5,8,8,.2)");fade.addColorStop(1,"rgba(2,3,3,.95)");g.fillStyle=fade;g.fillRect(0,0,VW,360);SEATS=o}
function rebuild(){seed=5;buildBack();buildFrame();buildSeats();FC=null;dirty=false}

/* ---------- lamps, dust ---------- */
const LAMPS=[{x:420,tx:560},{x:560,tx:720},{x:700,tx:800},{x:900,tx:880},{x:1040,tx:1040},{x:1180,tx:1190}];
const FF=Array.from({length:26},()=>({x:300+rnd()*1000,y:200+rnd()*340,ph:rnd()*6,a:rnd()*6}));
const dust=Array.from({length:110},()=>({x:380+rnd()*840,y:160+rnd()*380,s:.6+rnd()*1.8,ph:rnd()*6,v:.1+rnd()*.3}));
let W=0,H=0,dpr=1,q=1,qLast=1,tier=(navigator.hardwareConcurrency||8)<=4?1:0,ema=16,lastT=0,cool=0,mx=0,my=0,smx=0,smy=0,skip=0;
addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return false;if(w===W&&h===H&&q===qLast)return true;W=w;H=h;qLast=q;dpr=Math.min(1.25,devicePixelRatio||1)*q;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);return true}

let FC=null,FK=-1;
function floorBase(d){const o=FC||(FC=mk(VW,VH+60)),g=o.getContext("2d");g.clearRect(0,0,VW,VH+60);
  // open mossy lawn under the sycamores: no deck, no boards
  const y0=Math.floor(412-40*d);const lg=g.createLinearGradient(0,y0,0,VH+60);lg.addColorStop(0,"#1c4a3c");lg.addColorStop(.35,"#235a40");lg.addColorStop(1,"#173b28");g.fillStyle=lg;g.fillRect(0,y0,VW,VH+60-y0);
  let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<2600;i++){const tt=Math.pow(r(),.7),y=y0+tt*(VH+60-y0),x=r()*VW,len=3+tt*16,sw=(r()-.5)*5*(.4+tt);
    g.strokeStyle=`rgba(${60+r()*60|0},${120+r()*70|0},${60+r()*30|0},${.22+r()*.3})`;g.lineWidth=.7+tt*1.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+sw*.4,y-len*.6,x+sw,y-len);g.stroke()}
  for(let i=0;i<110;i++){const tt=Math.pow(r(),.8),y=y0+20+tt*(VH-y0),x=r()*VW;g.fillStyle=r()<.5?"rgba(255,246,220,.55)":"rgba(255,190,200,.45)";g.beginPath();g.arc(x,y,.8+tt*1.8,0,6.3);g.fill()}
  const bf=g.createLinearGradient(0,y0-6,0,y0+150);bf.addColorStop(0,"rgba(30,80,80,.85)");bf.addColorStop(1,"rgba(30,80,80,0)");g.fillStyle=bf;g.fillRect(0,y0-6,VW,160)}
function floor(d,up,t){const k=Math.round(d*70);if(!FC||k!==FK){FK=k;floorBase(k/70)}c.drawImage(FC,0,0);
  c.globalCompositeOperation="lighter";
  LAMPS.forEach((L,i)=>{const px=L.tx,py=560+(i%3)*50+d*30,rx=170+(i%2)*40,ry=46+(i%2)*10,a=.34*up*(.92+.08*Math.sin(t*1.7+i));
    c.save();c.translate(px,py);c.scale(1,ry/rx);const rg=c.createRadialGradient(0,0,0,0,0,rx);rg.addColorStop(0,`rgba(255,214,150,${a})`);rg.addColorStop(.5,`rgba(255,180,110,${a*.4})`);rg.addColorStop(1,"rgba(255,160,90,0)");c.fillStyle=rg;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()});
  c.globalCompositeOperation="source-over"}

function draw(t){
  const pv=window.__pv||0,cur=window.__cur||0,camx=window.__camx||0,tt=RM?0:t*.001;
  const d=cl(ease(cl(pv/.6))*.34+ease(cl(cur/1.2))*.66),open=ease(cl((pv-.28)/.55)),up=.12+.88*ease(cl((pv-.2)/.6));
  smx+=(mx-smx)*.05;smy+=(my-smy)*.05;
  const s=Math.max(W/VW,H/VH),ox=(W-VW*s)/2,oy=(H-VH*s)/2;
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle="#020405";c.fillRect(0,0,W,H);
  c.setTransform(s*dpr,0,0,s*dpr,ox*dpr,oy*dpr);
  const cam=(f,par)=>{const k=1+f*d;c.setTransform(s*dpr*k,0,0,s*dpr*k,(ox+HX*s*(1-k)+(smx*-30*par-cl(camx*.05,-40,40)*par)*s)*dpr,(oy+440*s*(1-k)+(smy*-14*par)*s)*dpr)};
  // 1 · the world beyond the stage
  cam(.1,.35);c.drawImage(BACK,0,0);
  // 2 · light cones and the lamp bar
  cam(.4,.7);
  c.globalCompositeOperation="lighter";

  c.globalCompositeOperation="source-over";
  // 3 · the stage floor
  cam(.2,.5);floor(d,up,tt);
  // 3b · candle lanterns along the back of the stage
  cam(.3,.55);{c.globalCompositeOperation="source-over";for(let i=0;i<9;i++){if(i>1&&i<7)continue;const x=370+i*107,y=590+(i%2)*6,fl=.8+.2*Math.sin(tt*9+i*2.3)*Math.sin(tt*3.1+i);
    c.fillStyle="rgba(20,14,8,.9)";c.fillRect(x-10,y-26,20,26);c.fillStyle="rgba(255,196,110,.85)";c.fillRect(x-7,y-22,14,19);c.fillStyle="#2a1d10";c.fillRect(x-12,y-29,24,4);c.fillRect(x-12,y-2,24,3);
    c.fillStyle="#fff2c8";c.beginPath();c.ellipse(x,y-12,2.2,5*fl,0,0,7);c.fill();
    c.globalCompositeOperation="lighter";c.globalAlpha=.55*fl*(.5+.5*up);c.drawImage(glowA,x-52,y-70,104,104);c.globalAlpha=.3*fl*up;c.drawImage(glowA,x-120,y-30,240,60);c.globalAlpha=1;c.globalCompositeOperation="source-over"}}
  // 4b · fireflies
  c.globalCompositeOperation="lighter";if(tier<2)FF.forEach(f=>{f.ph+=.012;f.x+=Math.cos(f.ph*.7+f.a)*.5;f.y+=Math.sin(f.ph*.9)*.35;if(f.x<300)f.x=1300;if(f.x>1300)f.x=300;const a=Math.max(0,Math.sin(f.ph*1.7))**3*.9;c.globalAlpha=a;c.drawImage(glowA,f.x-18,f.y-18,36,36);c.globalAlpha=Math.min(1,a*1.2);c.drawImage(glow,f.x-5,f.y-5,10,10)});c.globalAlpha=1;c.globalCompositeOperation="source-over";
  // 5 · dust in the beams
  c.globalCompositeOperation="lighter";if(tier<2)dust.forEach(p=>{p.ph+=.01;p.y-=p.v*.12;if(p.y<150)p.y=560;const a=(.25+.35*Math.sin(p.ph*2+p.x))*up;c.fillStyle=`rgba(255,228,180,${Math.max(0,a)})`;c.beginPath();c.arc(p.x+Math.sin(p.ph)*6,p.y,p.s,0,7);c.fill()});c.globalCompositeOperation="source-over";
  // 6 · proscenium frame (no curtain: the wooden stage is open to the trees)
  cam(.8,1.1);
  
  // string lights: warm festoon bulbs on swagged cables between the posts and out to the trees
  {const strands=[[288,150,1312,150,78],[288,196,1312,196,62],[288,150,-80,60,40],[1312,150,1680,60,40]];c.globalCompositeOperation="source-over";c.strokeStyle="rgba(10,8,6,.85)";c.lineWidth=2;
    const pts=[];strands.forEach(([x0,y0,x1,y1,sag],si)=>{c.beginPath();const n=Math.round(Math.hypot(x1-x0,y1-y0)/46);for(let k=0;k<=n;k++){const u=k/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+sag*4*u*(1-u)+Math.sin(tt*.8+u*6+si)*1.6;if(k)c.lineTo(x,y);else c.moveTo(x,y);if(k&&k<n&&(tier<2||k%2))pts.push([x,y,k+si*3])}c.stroke()});
    pts.forEach(([x,y,k])=>{c.fillStyle="#3a2b18";c.fillRect(x-1.5,y,3,6)});
    c.globalCompositeOperation="lighter";const PN=pts.length;pts.forEach(([x,y,k],pi)=>{const lit=cl((up-.12)/.88*1.9-pi/PN*.9);const fl=(.88+.12*Math.sin(tt*3+k*1.9))*lit;c.globalAlpha=.9*fl;c.drawImage(glow,x-30,y-18,60,60);c.globalAlpha=1;c.fillStyle=`rgba(255,${230+(k%3)*8},${170+(k%4)*10},${.25+.7*lit})`;c.beginPath();c.arc(x,y+11,4.2,0,7);c.fill()});c.globalCompositeOperation="source-over"}
  // 6b · mist and ground fog hang between the willows and the stage until the vines open
  {const ma=1-ease(cl((pv-.08)/.62));if(ma>.01){c.setTransform(s*dpr,0,0,s*dpr,ox*dpr,oy*dpr);c.fillStyle=`rgba(26,62,52,${ma*.78})`;c.fillRect(-100,-100,VW+200,VH+200);
    const fg=c.createLinearGradient(0,380,0,720);fg.addColorStop(0,"rgba(18,48,40,0)");fg.addColorStop(1,`rgba(18,48,40,${ma})`);c.fillStyle=fg;c.fillRect(-100,380,VW+200,VH);
    c.globalCompositeOperation="lighter";for(let i=0;i<6;i++){const x=((tt*12*(i%3+1)+i*300)%2200)-300,y=240+i*70;c.globalAlpha=ma*.2;c.drawImage(glow,x-380,y-140,760,280)}
    c.globalAlpha=ma*.55;c.drawImage(glowA,800-620,420-460,1240,920);c.globalAlpha=1;c.globalCompositeOperation="source-over"}}
  // sun shafts drifting across everything
  if(tier<2){c.setTransform(s*dpr,0,0,s*dpr,ox*dpr,oy*dpr);c.globalCompositeOperation="lighter";for(let i=0;i<5;i++){const x=520+i*190+Math.sin(tt*.2+i)*30,a=.07+.03*Math.sin(tt*.5+i*2);const gr=c.createLinearGradient(x,0,x-300,VH);gr.addColorStop(0,`rgba(255,240,170,${a})`);gr.addColorStop(1,"rgba(255,240,170,0)");c.fillStyle=gr;c.beginPath();c.moveTo(x,-20);c.lineTo(x+70,-20);c.lineTo(x-230,VH);c.lineTo(x-370,VH);c.fill()}c.globalCompositeOperation="source-over"}
}

/* film grain, vignette and haze are CSS overlays (GPU), not per-frame canvas fills */
{const g=grain.getContext("2d"),sm=mk(128,128);sm.getContext("2d").drawImage(grain,0,0,128,128);const url=sm.toDataURL("image/png");
 const fx=document.createElement("div");fx.setAttribute("aria-hidden","true");fx.className="s-fx";fx.style.cssText="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 45%,rgba(4,16,8,.5) 100%)";
 const gr=document.createElement("div");gr.className="s-grain";gr.style.cssText=`position:absolute;inset:-40px;pointer-events:none;opacity:.045;background:url(${url})`;
 cv.parentNode.insertBefore(fx,cv.nextSibling);cv.parentNode.insertBefore(gr,fx);
 if(!document.getElementById("sGrainK")){const st=document.createElement("style");st.id="sGrainK";st.textContent="@keyframes sGrain{0%{transform:translate(0,0)}20%{transform:translate(-14px,9px)}40%{transform:translate(11px,-12px)}60%{transform:translate(-8px,-6px)}80%{transform:translate(13px,10px)}100%{transform:translate(0,0)}}@media (prefers-reduced-motion:reduce){.s-grain{animation:none!important}}";document.head.appendChild(st)}}
let first=true,parity=0;
function frame(t){requestAnimationFrame(frame);
  const r=world.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight){lastT=0;return}
  // The stage belongs to the first beat: behind the closed willows there is only the green glade; it fades in as the vines part.
  const pvv=window.__pv||0,rv=Math.min(1,Math.max(0,(pvv-.2)/.4)),rs=rv*rv*(3-2*rv);cv.style.opacity=rs.toFixed(3);window.__s2d=rs>.004;
  if(rs<=.004&&!first)return;
  // measure real frame time and step quality down if the machine is struggling
  if(lastT){const dt=t-lastT;ema+=(Math.min(dt,120)-ema)*.06;if(t>cool&&ema>26&&tier<2){tier++;cool=t+2500;window.__tier=tier;q=tier>=2?.75:1;ema=18}}lastT=t;
  {const cu=window.__cur||0,m=cu>2.2?3:(cu>1.6||tier>=1)?1:0;if(m&&(parity++&m))return}
  if(!size())return;if(dirty||!BACK)rebuild();
  draw(t);if(first){first=false;document.dispatchEvent(new Event("sgs:stage"))}}
requestAnimationFrame(frame);
})();
