/* SGS meadow: the fixed-perspective scene behind the willow curtain, in 2D canvas. One locked camera.
   Scroll drives time of day (day, golden hour, sunset, dusk, night); the amphitheatre stage resolves out of the haze and its lights
   come up on their own. Then the stage dissolves and the Sycamore Grove mark grows branch by branch and docks in the header.
   Ground and cloud textures are cut from the client's meadow photograph. Driven by window.__pv. */
(function(){
const cv=document.getElementById("s2d"),world=document.getElementById("world");if(!cv||!world)return;
const c=cv.getContext("2d"),RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,sm=k=>k*k*(3-2*k),ss=(a,b,v)=>sm(cl((v-a)/(b-a)));
const VW=1600,VH=900,HZ=478;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mk=(w,h)=>{const o=document.createElement("canvas");o.width=w;o.height=h;return o};
const rgb=(a,k=1)=>`rgb(${a[0]*k|0},${a[1]*k|0},${a[2]*k|0})`,rgba=(a,al,k=1)=>`rgba(${a[0]*k|0},${a[1]*k|0},${a[2]*k|0},${al})`;
const IMG={};let ready=0,built=false;
[["ground","__GROUND__"],["sky","__SKY__"]].forEach(([k,b])=>{const im=new Image();im.onload=()=>{IMG[k]=im;if(++ready===2)buildStatic()};im.onerror=()=>{if(++ready===2)buildStatic()};im.src="data:image/jpeg;base64,"+b});


/* ---------- PBR stage materials: CC0 diffuse + normal maps (Poly Haven), lit per light colour in a one-off bake ---------- */
const TEXB={corrugated_iron_d:"__TEX_corrugated_iron_d__",corrugated_iron_n:"__TEX_corrugated_iron_n__",metal_plate_d:"__TEX_metal_plate_d__",metal_plate_n:"__TEX_metal_plate_n__",dark_planks_d:"__TEX_dark_planks_d__",dark_planks_n:"__TEX_dark_planks_n__"};
const TI={},BAKED={};let texLeft=Object.keys(TEXB).length;
const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]};
const LV={moon:{L:nrm([-.35,.6,.72]),c:[.34,.44,1],g:.95,sp:36},sun:{L:nrm([-.8,.28,.55]),c:[1,.82,.58],g:1.3,sp:28},
  pink:{L:nrm([.12,.5,.85]),c:[1,.16,.6],g:1.9,sp:55},blue:{L:nrm([-.12,.5,.85]),c:[.18,.32,1],g:1.9,sp:55},vio:{L:nrm([.0,.55,.83]),c:[.6,.2,1],g:1.9,sp:55},amber:{L:nrm([.15,.5,.85]),c:[1,.56,.16],g:1.9,sp:55}};
function bake(name,alb){const d=TI[name+"_d"],n=TI[name+"_n"];if(!d||!n)return null;const S=512,cd=mk(S,S),gd=cd.getContext("2d");gd.drawImage(d,0,0,S,S);const D=gd.getImageData(0,0,S,S).data;
  const cn=mk(S,S),gn=cn.getContext("2d");gn.drawImage(n,0,0,S,S);const N=gn.getImageData(0,0,S,S).data,out={};
  for(const k in LV){const v=LV[k],o=mk(S,S),go=o.getContext("2d"),id=go.createImageData(S,S),P=id.data,[lx,ly,lz]=v.L,hl=Math.hypot(lx,ly,lz+1),hx=lx/hl,hy=ly/hl,hz=(lz+1)/hl;
    for(let i=0;i<S*S*4;i+=4){let nx=N[i]/127.5-1,ny=N[i+1]/127.5-1,nz=N[i+2]/127.5-1;const q=Math.hypot(nx,ny,nz)||1;nx/=q;ny/=q;nz/=q;
      const df=Math.max(0,nx*lx+ny*ly+nz*lz),sp=Math.pow(Math.max(0,nx*hx+ny*hy+nz*hz),v.sp)*.6*alb.s;
      const r=D[i]/255,g=D[i+1]/255,b=D[i+2]/255,lum=.3*r+.59*g+.11*b,k1=alb.d,m=alb.m;
      P[i]=Math.min(255,255*(((lum*k1+r*(1-k1))*m)*df*v.g*v.c[0]+sp*v.c[0]));P[i+1]=Math.min(255,255*(((lum*k1+g*(1-k1))*m)*df*v.g*v.c[1]+sp*v.c[1]));P[i+2]=Math.min(255,255*(((lum*k1+b*(1-k1))*m)*df*v.g*v.c[2]+sp*v.c[2]));P[i+3]=255}
    go.putImageData(id,0,0);out[k]=o}
  return out}
function bakeAll(){setTimeout(()=>{BAKED.facade=bake("corrugated_iron",{d:.62,m:.42,s:1.1})},0);setTimeout(()=>{BAKED.metal=bake("metal_plate",{d:.5,m:.7,s:1.7})},60);setTimeout(()=>{BAKED.planks=bake("dark_planks",{d:.3,m:.8,s:.8})},120)}
Object.keys(TEXB).forEach(k=>{const im=new Image();im.onload=()=>{TI[k]=im;if(--texLeft===0)bakeAll()};im.onerror=()=>{if(--texLeft===0)bakeAll()};im.src="data:image/jpeg;base64,"+TEXB[k]});
function tiles(g,cv2,x,y,w,h,sc,al){if(!cv2)return;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha=al;const t=512*sc;for(let yy=y-((y%t)+t)%t;yy<y+h;yy+=t)for(let xx=x-((x%t)+t)%t;xx<x+w;xx+=t)g.drawImage(cv2,xx,yy,t,t);g.restore()}
const WASH=mk(560,230),WT=mk(80,230);

/* ---------- time of day ---------- */
const K=[
 {t:0,  st:[146,164,184],sb:[212,220,228],gl:[255,246,222],ga:.16,sy:140,tint:[255,255,255],br:1,  fog:[214,228,240],fa:.10,star:0,moon:0},
 {t:.24,st:[128,146,184],sb:[246,212,160],gl:[255,208,132],ga:.62,sy:300,tint:[255,234,200],br:.95,fog:[250,216,172],fa:.12,star:0,moon:0},
 {t:.5, st:[70,78,150], sb:[255,128,84], gl:[255,112,66], ga:.9, sy:462,tint:[255,176,140],br:.72,fog:[255,152,122],fa:.16,star:0,moon:0},
 {t:.72,st:[24,30,86],  sb:[138,74,124],gl:[230,92,112], ga:.38,sy:520,tint:[128,128,198],br:.48,fog:[112,86,142],fa:.18,star:.3,moon:.2},
 {t:1,  st:[4,8,28],    sb:[26,30,78],  gl:[0,0,0],      ga:0,  sy:560,tint:[44,58,120], br:.34,fog:[72,60,132], fa:.20,star:1, moon:1}];
function kf(T){let i=0;while(i<K.length-2&&T>K[i+1].t)i++;const a=K[i],b=K[i+1],k=sm(cl((T-a.t)/(b.t-a.t))),o={};
  for(const n in a){o[n]=typeof a[n]==="number"?lerp(a[n],b[n],k):a[n].map((v,j)=>lerp(v,b[n][j],k))}return o}

/* ---------- sprites ---------- */
function glowSprite(col){const o=mk(128,128),g=o.getContext("2d"),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,rgba(col,1));r.addColorStop(.3,rgba(col,.45));r.addColorStop(1,rgba(col,0));g.fillStyle=r;g.fillRect(0,0,128,128);return o}
const GL={w:glowSprite([255,255,255]),amber:glowSprite([255,190,100]),pink:glowSprite([255,70,170]),blue:glowSprite([70,110,255]),violet:glowSprite([170,80,255]),green:glowSprite([190,255,120])};
const PAL=[[255,70,175],[90,110,255],[255,140,60],[190,70,255]];
function fogSprite(col){const o=mk(512,140),g=o.getContext("2d");for(let i=0;i<26;i++){const x=40+rnd()*432,y=30+rnd()*80,r=26+rnd()*54,rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,rgba(col,.2));rg.addColorStop(1,rgba(col,0));g.fillStyle=rg;g.fillRect(0,0,512,140)}return o}
let FOG=[],GROUND,SKYC,STARS=[],TREES=[],BASE,HILLS;
function treePaint(w,h,sd,mode,pal,far){seed=sd;const o=mk(w,h),g=o.getContext("2d"),cx=w/2,gy=h-2,tw=w*.065;
  const trunkCol=mode==="day"?["#2e261c","#7a684e"]:mode==="night"?["#07080f","#171b2e"]:["#160a1c","#7a3470"];
  const lean=(rnd()-.5)*w*.07,topY=h*.4;
  // trunk: lit on the left, shadowed on the right, with bark fissures and a root flare
  const tg=g.createLinearGradient(cx-tw,0,cx+tw,0);tg.addColorStop(0,trunkCol[1]);tg.addColorStop(.45,trunkCol[1]);tg.addColorStop(1,trunkCol[0]);g.fillStyle=tg;
  g.beginPath();g.moveTo(cx-tw*1.35,gy);g.bezierCurveTo(cx-tw*.95,gy-h*.04,cx-tw*.8,h*.62,cx-tw*.42+lean,topY);g.lineTo(cx+tw*.42+lean,topY);g.bezierCurveTo(cx+tw*.8,h*.62,cx+tw*.95,gy-h*.05,cx+tw*1.9,gy);g.fill();
  g.lineCap="round";for(let k=0;k<(far?6:26);k++){const x=cx-tw*.85+rnd()*tw*1.7,a=mode==="day"?.34:.45;g.strokeStyle=rnd()<.7?`rgba(0,0,0,${a})`:`rgba(255,235,200,${mode==="day"?.1:.05})`;g.lineWidth=.6+rnd()*1.5;g.beginPath();g.moveTo(x,gy-4);g.bezierCurveTo(x+(rnd()-.5)*8,h*.72,cx+lean*.6+(x-cx)*.4,h*.55,cx+lean+(x-cx)*.35,topY+rnd()*30);g.stroke()}
  // limbs that carry the canopy
  g.strokeStyle=trunkCol[1];for(let k=0;k<(far?5:9);k++){const a=-Math.PI/2+(rnd()-.5)*2.5,L=w*(.17+rnd()*.2),x0=cx+lean,y0=h*(.38+rnd()*.1);g.lineWidth=tw*(.3+rnd()*.34);g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x0+Math.cos(a)*L*.55,y0+Math.sin(a)*L*.5-12,x0+Math.cos(a)*L,y0+Math.sin(a)*L);g.stroke()}
  // canopy: clusters, each with a shaded body and sunlit leaf dabs on its upper left
  const NC=far?14:30;for(let ci=0;ci<NC;ci++){const a=rnd()*6.283,rr=Math.sqrt(rnd()),ccx=cx+Math.cos(a)*rr*w*.4,ccy=h*.29+Math.sin(a)*rr*h*.2,R=w*(far?.13:.095)*(.8+rnd()*.7),vy=1-(ccy/h);
    const body=mode==="day"?`hsl(${92+rnd()*26},${22+rnd()*9}%,${9+vy*11}%)`:mode==="night"?`hsl(${222+rnd()*18},${26+rnd()*12}%,${3.5+vy*5}%)`:`rgb(${lerp(pal[1][0],pal[0][0],cl(ccy/(h*.5)))*.38|0},${lerp(pal[1][1],pal[0][1],cl(ccy/(h*.5)))*.34|0},${lerp(pal[1][2],pal[0][2],cl(ccy/(h*.5)))*.42|0})`;
    g.fillStyle=body;g.beginPath();g.ellipse(ccx,ccy,R*1.25,R*.95,rnd()*.6-.3,0,6.283);g.fill();
    const nd=far?10:Math.round(R*R/5.5);for(let d=0;d<nd;d++){const da=rnd()*6.283,dr=Math.sqrt(rnd())*R*1.15,dx=Math.cos(da)*dr,dy=Math.sin(da)*dr*.8,lit=cl(.5-(dx+dy)/(R*2.3)),lr=(far?3:2.2)+rnd()*(far?5:3.4);let col;
      if(mode==="day")col=`hsl(${70+rnd()*52},${24+rnd()*16}%,${12+lit*30+rnd()*8}%)`;
      else if(mode==="night")col=`hsl(${214+rnd()*30},${24+rnd()*20}%,${4+lit*7+rnd()*3}%)`;
      else{const t=cl((ccy+dy-h*.05)/(h*.5)),cf=.5+lit*.75+rnd()*.3;col=`rgb(${Math.min(255,lerp(pal[1][0],pal[0][0],t)*cf)|0},${Math.min(255,lerp(pal[1][1],pal[0][1],t)*cf*.9)|0},${Math.min(255,lerp(pal[1][2],pal[0][2],t)*cf)|0})`}
      g.fillStyle=col;g.beginPath();g.ellipse(ccx+dx,ccy+dy,lr*1.25,lr*.62,rnd()*3.14,0,6.283);g.fill()}}
  if(far){const t=mk(w,h),tg2=t.getContext("2d");tg2.filter="blur(1.6px)";tg2.drawImage(o,0,0);return t}
  return o}
function makeTree(w,h,sd,pal,far){return{w,h,day:treePaint(w,h,sd,"day",null,far),night:treePaint(w,h,sd,"night",null,far),lit:treePaint(w,h,sd,"lit",pal,far)}}
function buildStatic(){
  seed=3;
  // sky: cloud texture from the meadow photograph (grey-scaled), plus stars
  SKYC=mk(VW,HZ+60);{const g=SKYC.getContext("2d");if(IMG.sky){g.filter="grayscale(1) contrast(1.55) brightness(1.05) blur(.6px)";g.drawImage(IMG.sky,0,0,IMG.sky.width,IMG.sky.height,0,0,VW,HZ+60);g.filter="none"}}
  for(let i=0;i<190;i++)STARS.push({x:rnd()*VW,y:rnd()*(HZ-60),r:.5+rnd()*1.3,ph:rnd()*6.28,a:.3+rnd()*.7});
  // ground: the photographed grass, mirror-tiled, with painted blades on top for near detail
  GROUND=mk(VW,VH-HZ+30);{const g=GROUND.getContext("2d"),gh=GROUND.height;
    if(IMG.ground){const s=2.1,w=(IMG.ground.width-6)*s;for(let x=0,i=0;x<VW;x+=w-1,i++){g.save();g.translate(i%2?x+w:x,0);g.scale(i%2?-s:s,s);g.drawImage(IMG.ground,3,0,IMG.ground.width-6,IMG.ground.height,0,0,IMG.ground.width-6,IMG.ground.height);g.restore()}}
    else{g.fillStyle="#4f7a34";g.fillRect(0,0,VW,gh)}
    for(let i=0;i<2600;i++){const y=rnd(),yy=y*y*gh+8,x=rnd()*VW,L=4+yy*.09*(.5+rnd()),h=rnd()<.5?`hsla(${78+rnd()*30},${40+rnd()*25}%,${18+rnd()*26}%,.55)`:`hsla(${60+rnd()*20},40%,${34+rnd()*24}%,.4)`;
      g.strokeStyle=h;g.lineWidth=.8+yy*.004;g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+(rnd()-.5)*8,yy-L*.6,x+(rnd()-.5)*10,yy-L);g.stroke()}
    g.save();g.filter="blur(1.6px)";const pg=g.createLinearGradient(0,0,0,gh);pg.addColorStop(0,"rgba(176,170,146,.5)");pg.addColorStop(1,"rgba(150,140,112,.75)");g.fillStyle=pg;g.beginPath();g.moveTo(600,2);g.bezierCurveTo(560,70,360,150,150,gh);g.lineTo(-60,gh);g.bezierCurveTo(250,150,520,70,590,2);g.fill();g.restore();
    const fade=g.createLinearGradient(0,0,0,50);fade.addColorStop(0,"rgba(90,120,70,.55)");fade.addColorStop(1,"rgba(90,120,70,0)");g.fillStyle=fade;g.fillRect(0,0,VW,50)}
  FOG=[[255,255,255],[255,110,190],[110,130,255]].map(fogSprite);
  // forest: a far row along the horizon, then framing trees either side of the stage
  const far=[];for(let i=0;i<22;i++){const w=70+rnd()*70,h=w*(.9+rnd()*.35);far.push({x:i*74+rnd()*30-10,y:HZ+8+rnd()*8,t:makeTree(w|0,h|0,40+i,[[200,110,255],[70,90,255]],true)})}
  // rolling hills on the horizon, in a day and a night version
  const hill=n=>{const o=mk(VW,150),g=o.getContext("2d");g.fillStyle=n?"#080b18":"#7d927a";g.beginPath();g.moveTo(0,150);for(let x=0;x<=VW;x+=20)g.lineTo(x,70-Math.sin(x*.0035+1)*26-Math.sin(x*.011)*10);g.lineTo(VW,150);g.fill();if(!n){g.fillStyle="rgba(200,215,205,.35)";g.fillRect(0,110,VW,40)}return o};
  HILLS=[hill(0),hill(1)];
  TREES=[
   {x:270,y:640,s:makeTree(320,450,11,[[255,85,170],[70,90,255]])},{x:120,y:700,s:makeTree(260,360,12,[[255,130,70],[170,70,255]])},
   {x:1330,y:640,s:makeTree(380,540,13,[[255,100,70],[90,80,255]])},{x:1495,y:690,s:makeTree(300,420,14,[[255,80,190],[70,110,255]])}];
  const mids=[{x:1170,y:560,s:makeTree(210,290,21,[[255,110,200],[90,100,255]])},{x:420,y:552,s:makeTree(180,250,22,[[255,120,90],[110,90,255]])},{x:1260,y:548,s:makeTree(200,270,23,[[255,90,170],[70,110,255]])}];
  BASE={far,mids};built=true}

/* ---------- logo ---------- */
const lc=document.getElementById("wLogo"),mark=document.getElementById("wMark");let LA=null,ARR=null,LW=512,LH=448,lastLg=-1;
if(lc){const im=new Image();im.onload=()=>{LW=im.naturalWidth;LH=im.naturalHeight;lc.style.width=LW+"px";lc.style.height=LH+"px";const t=mk(LW,LH),g=t.getContext("2d");g.drawImage(im,0,0);const d=g.getImageData(0,0,LW,LH).data;LA=new Uint8Array(LW*LH);ARR=new Float32Array(LW*LH);
  const nz=(x,y)=>{const f=Math.sin(x*.045+Math.sin(y*.03)*2)*.5+Math.sin(y*.052+Math.sin(x*.027)*2.4)*.5+Math.sin((x+y)*.12)*.18;return f*.5+.5};let mx=0;
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const i=y*LW+x;LA[i]=d[i*4+3];const dx=(x-LW/2)/(LW/2),dy=(y-LH/2)/(LH/2),r=Math.hypot(dx,dy);ARR[i]=r*.66+nz(x,y)*.34;if(ARR[i]>mx)mx=ARR[i]}
  for(let i=0;i<ARR.length;i++)ARR[i]/=mx;lc.width=LW;lc.height=LH;lastLg=-1};im.src="data:image/png;base64,__LOGO__"}
function drawLogo(lg){if(!LA||Math.abs(lg-lastLg)<.002)return;lastLg=lg;const g=lc.getContext("2d"),id=g.createImageData(LW,LH),o=id.data,f=lg*1.3;
  for(let i=0;i<LA.length;i++){const a=LA[i];if(!a)continue;const d=f-ARR[i];if(d<=0)continue;const v=cl(d/.13),fr=cl(1-d/.2);o[i*4]=245+fr*10;o[i*4+1]=242-fr*18;o[i*4+2]=232-fr*70;o[i*4+3]=a*v}
  g.putImageData(id,0,0)}

/* ---------- frame ---------- */
const flies=Array.from({length:34},()=>({x:rnd()*VW,y:HZ+30+rnd()*330,ph:rnd()*6.28,s:.4+rnd()*.7,k:rnd()<.5?"green":"amber"}));
let W=0,H=0,dpr=1,tl=[],lastDraw=0,tkey="",lastPv=-1,idleT=0,blN=0;
function size(){dpr=Math.min(1,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);tl=[]}
addEventListener("resize",size);size();
const L1=mk(VW,VH),L2=mk(VW,VH),BL=mk(240,135),BLc=BL.getContext("2d");
function treeLayer(L,list,nm,up,warm,pl){const g=L.getContext("2d");g.clearRect(0,0,VW,VH);
  list.forEach(o=>{const s=o.s||o.t,x=o.x-s.w/2,y=o.y-s.h;g.globalAlpha=1;g.drawImage(s.day,x,y);if(nm>.01){g.globalAlpha=nm;g.drawImage(s.night,x,y)}
    if(up>.01){g.globalAlpha=up*.9;g.drawImage(s.lit,x,y)}});g.globalAlpha=1;
  g.globalCompositeOperation="source-atop";g.fillStyle=warm;g.fillRect(0,0,VW,VH);g.globalCompositeOperation="source-over"}
function head(x,y,z,col,on,tilt,t){ // moving-head fixture: yoke, body, lens
  c.save();c.translate(x,y);c.scale(z,z);
  c.fillStyle="#0d0f14";c.fillRect(-9,-3,18,5);
  c.fillStyle="#1b1e27";c.fillRect(-10,0,3,14);c.fillRect(7,0,3,14);
  c.save();c.translate(0,12);c.rotate(tilt);
  const g=c.createLinearGradient(-6,0,6,0);g.addColorStop(0,"#3b414f");g.addColorStop(.35,"#12141a");g.addColorStop(1,"#07080c");c.fillStyle=g;c.beginPath();c.roundRect?c.roundRect(-6,-4,12,18,3):c.rect(-6,-4,12,18);c.fill();
  c.fillStyle="rgba(255,255,255,.18)";c.fillRect(-5,-3,1.5,15);
  const lg=c.createRadialGradient(0,15,0,0,15,6);lg.addColorStop(0,on>.02?rgba([255,255,255],.95*on):"#1a1d25");lg.addColorStop(.5,on>.02?rgba(col,.9*on):"#10121a");lg.addColorStop(1,"#08090d");c.fillStyle=lg;c.beginPath();c.ellipse(0,15,5.5,3,0,0,6.283);c.fill();
  c.restore();c.restore()}
function stage(t,r,det,lights,sx,T){const a=r*(1-sx);if(a<.01)return;
  const cx=740,fw=480,L=cx-fw/2,R=cx+fw/2,top=404,fy=612,sd=138,kp=.24,sy=(y,d)=>HZ+(y-HZ)*(1-kp*d),sxp=d=>R+sd*d,deck=fy-14,FB=BAKED.facade,MT=BAKED.metal,PL=BAKED.planks,nm=window.__nm||0,br=window.__br||1;
  const key=(g,B,x,y,w,h,sc,al)=>{if(B){tiles(g,B.sun,x,y,w,h,sc,al*(1-nm)*(.3+.7*br));tiles(g,B.moon,x,y,w,h,sc,al*(.25+.75*nm))}};
  c.save();c.globalAlpha=a;
  // front facade: corrugated painted steel, keyed by sun and moon
  c.fillStyle="#0a0c11";c.fillRect(L,top,fw,deck-top);key(c,FB,L,top,fw,deck-top,.5,1);
  const ao=c.createLinearGradient(0,top,0,deck);ao.addColorStop(0,"rgba(0,0,0,.45)");ao.addColorStop(.2,"rgba(0,0,0,0)");ao.addColorStop(.85,"rgba(0,0,0,0)");ao.addColorStop(1,"rgba(0,0,0,.5)");c.fillStyle=ao;c.fillRect(L,top,fw,deck-top);
  c.fillStyle=rgba(window.__sunC||[255,170,110],.2*(1-lights)*(1-nm));c.fillRect(L,top,3,deck-top);c.fillRect(L,top,fw,2);
  // side wall, in perspective: textured strips that shrink toward the back
  c.fillStyle="#06070b";c.beginPath();c.moveTo(R,top);c.lineTo(sxp(1),sy(top,1));c.lineTo(sxp(1),sy(deck,1));c.lineTo(R,deck);c.closePath();c.fill();
  {const NS=22,B=FB;for(let k=0;k<NS;k++){const d0=k/NS,d1=(k+1)/NS,x0=sxp(d0),x1=sxp(d1)+.6,y0=sy(top,(d0+d1)/2),h0=sy(deck,(d0+d1)/2)-y0;
    c.save();c.beginPath();c.rect(x0,y0,x1-x0,h0);c.clip();c.globalAlpha=a*(1-d0*.55);
    if(B){c.globalAlpha*=(1-nm)*(.2+.5*br)+.0;c.drawImage(B.sun,(k*17)%420,0,22,512,x0,y0,x1-x0,h0);c.globalAlpha=a*(1-d0*.55)*(.22+.5*nm);c.drawImage(B.moon,(k*17)%420,0,22,512,x0,y0,x1-x0,h0)}
    c.restore()}}
  c.fillStyle="rgba(255,255,255,.12)";c.fillRect(R-1.5,top,2,deck-top);
  // deck lip and stair edge
  c.fillStyle="#12141b";c.fillRect(L-16,deck,fw+32,14);key(c,PL,L-16,deck,fw+32,14,.3,1);c.fillStyle="rgba(255,255,255,.09)";c.fillRect(L-16,deck,fw+32,1.6);
  c.fillStyle="#0e1016";c.beginPath();c.moveTo(R+16,deck);c.lineTo(sxp(1)+10,sy(deck,1));c.lineTo(sxp(1)+10,sy(fy,1));c.lineTo(R+16,fy);c.closePath();c.fill();
  if(det>.02){c.globalAlpha=a*det;
    // corrugation seams and rivets
    c.strokeStyle="rgba(0,0,0,.45)";c.lineWidth=1.4;for(let i=1;i<10;i++){const x=L+i*fw/10;c.beginPath();c.moveTo(x,top);c.lineTo(x,deck);c.stroke();c.strokeStyle="rgba(255,255,255,.05)";c.beginPath();c.moveTo(x+1.4,top);c.lineTo(x+1.4,deck);c.stroke();c.strokeStyle="rgba(0,0,0,.45)"}
    // proscenium opening: back wall, LED wall, planks
    const ox=cx-196,oy=top+46,ow=392,oh=deck-oy;c.fillStyle="#030408";c.fillRect(ox,oy,ow,oh);
    if(lights>.01){const ig=c.createLinearGradient(0,oy,0,oy+oh);ig.addColorStop(0,rgba([110,40,190],.55*lights));ig.addColorStop(.55,rgba([255,70,170],.6*lights));ig.addColorStop(1,rgba([255,150,90],.65*lights));c.fillStyle=ig;c.fillRect(ox,oy,ow,oh);
      for(let k=0;k<ow;k+=6){c.fillStyle=rgba(PAL[(k/6|0)%4],(.14+.2*Math.sin(t*.002+k*.05))*lights);c.fillRect(ox+k,oy,3,oh-28)}
      c.fillStyle="rgba(0,0,0,.5)";for(let y=oy;y<oy+oh-28;y+=5)c.fillRect(ox,y,ow,1.2);for(let x=ox;x<ox+ow;x+=5)c.fillRect(x,oy,1,oh-28)}
    // reflective stage floor
    c.save();c.beginPath();c.rect(ox,oy+oh-28,ow,28);c.clip();c.fillStyle="#07080c";c.fillRect(ox,oy+oh-28,ow,28);if(PL){tiles(c,PL.pink,ox,oy+oh-28,ow,28,.45,.55*lights);tiles(c,PL.blue,ox+ow/2,oy+oh-28,ow/2,28,.45,.4*lights);tiles(c,PL.moon,ox,oy+oh-28,ow,28,.45,.4*nm)}
    const rf=c.createLinearGradient(0,oy+oh-28,0,oy+oh);rf.addColorStop(0,rgba([255,90,170],.35*lights));rf.addColorStop(1,"rgba(0,0,0,.55)");c.fillStyle=rf;c.fillRect(ox,oy+oh-28,ow,28);c.restore();
    c.fillStyle="rgba(0,0,0,.4)";c.fillRect(ox,oy,ow,7);c.strokeStyle="rgba(255,255,255,.14)";c.lineWidth=1;c.strokeRect(ox,oy,ow,oh);
    // side-wall LED panels
    if(lights>.01)for(let i=0;i<5;i++){const d0=(i+.3)/5,d1=(i+.7)/5,pp=.5+.5*Math.sin(t*.0014+i);c.fillStyle=rgba(PAL[(i+1)%4],(.18+.3*pp)*lights);c.beginPath();c.moveTo(sxp(d0),sy(top+40,d0));c.lineTo(sxp(d1),sy(top+40,d1));c.lineTo(sxp(d1),sy(deck-20,d1));c.lineTo(sxp(d0),sy(deck-20,d0));c.fill()}
    // lighting truss: chords, bracing, bolts, real metal normal-map shading
    const tr=(x0,x1,y0,h)=>{c.fillStyle="#0c0e13";c.fillRect(x0,y0,x1-x0,h);key(c,MT,x0,y0,x1-x0,3.5,.25,1);key(c,MT,x0,y0+h-3.5,x1-x0,3.5,.25,1);
      c.strokeStyle="rgba(150,160,185,.5)";c.lineWidth=1.1;c.beginPath();for(let x=x0;x<x1-10;x+=13){c.moveTo(x,y0+h-2);c.lineTo(x+6.5,y0+2);c.lineTo(x+13,y0+h-2)}c.stroke();
      c.fillStyle="rgba(255,255,255,.2)";for(let x=x0+3;x<x1;x+=13)c.fillRect(x,y0+1,1.3,1.3)};
    tr(L-26,R+26,top-30,20);
    c.fillStyle="#0c0e13";c.beginPath();c.moveTo(R+26,top-30);c.lineTo(sxp(1)+12,sy(top-30,1));c.lineTo(sxp(1)+12,sy(top-10,1));c.lineTo(R+26,top-10);c.fill();c.strokeStyle="rgba(150,160,185,.35)";c.stroke();
    // towers
    [[L-26],[R+12]].forEach(([x])=>{c.fillStyle="#0c0e13";c.fillRect(x,top-30,14,fy-top+30);key(c,MT,x,top-30,14,fy-top+30,.25,.9)});
    // speaker stacks with grilles
    for(let k=0;k<3;k++){const by=deck-(k+1)*46;c.fillStyle="#08090d";c.fillRect(L-80,by,50,45);key(c,MT,L-80,by,50,45,.2,.8);c.fillStyle="#040508";c.fillRect(L-76,by+4,42,37);c.fillStyle="rgba(120,130,150,.25)";for(let yy=by+6;yy<by+40;yy+=3)for(let xx=L-74;xx<L-36;xx+=3)c.fillRect(xx,yy,1,1);c.strokeStyle="rgba(255,255,255,.12)";c.strokeRect(L-80,by,50,45)}
    // steps, planked and edge-lit
    [-110,110].forEach(o=>{for(let st=0;st<3;st++){const x=cx+o-58+st*7,y=fy+st*8,w=116-st*14;c.fillStyle="#0d0f15";c.fillRect(x,y,w,8);key(c,PL,x,y,w,8,.2,1);c.fillStyle=`rgba(255,255,255,${.1+lights*.3})`;c.fillRect(x,y,w,1.6)}})}
  c.restore();
  if(det>.02){c.save();
    // colour washes on the facade, textured by the baked normal-map lighting
    const N=13;if(lights>.02&&MT&&FB){const wc=WASH.getContext("2d"),hh=deck-top;wc.clearRect(0,0,WASH.width,WASH.height);const wt=WT.getContext("2d");
      for(let i=0;i<N;i++){const u=i/(N-1),fxr=u*fw+14,on=cl(lights*1.5-i/(N+4)*.5);if(on<.02)continue;const nmv=["pink","blue","amber","vio"][i%4];
        wt.clearRect(0,0,80,230);wt.globalCompositeOperation="source-over";tiles(wt,FB[nmv],0,0,80,hh,.5,1);wt.globalCompositeOperation="destination-in";const hg=wt.createLinearGradient(0,0,80,0);hg.addColorStop(0,"rgba(0,0,0,0)");hg.addColorStop(.5,"rgba(0,0,0,1)");hg.addColorStop(1,"rgba(0,0,0,0)");wt.fillStyle=hg;wt.fillRect(0,0,80,230);
        wc.globalCompositeOperation="lighter";wc.globalAlpha=on*.9;wc.drawImage(WT,fxr-40,0);wc.globalAlpha=1}
      wc.globalCompositeOperation="destination-in";const vg=wc.createLinearGradient(0,0,0,hh);vg.addColorStop(0,"rgba(0,0,0,1)");vg.addColorStop(1,"rgba(0,0,0,.25)");wc.fillStyle=vg;wc.fillRect(0,0,WASH.width,WASH.height);wc.globalCompositeOperation="source-over";
      c.globalCompositeOperation="lighter";c.globalAlpha=a*det*.85;c.drawImage(WASH,0,0,fw+28,hh,L-14,top,fw+28,hh);
      // wet-stage reflection on the lawn
      c.globalAlpha=a*det*.2*lights;c.save();c.translate(0,fy+8);c.scale(1,-.3);c.drawImage(WASH,0,0,fw+28,hh,L-14,-hh,fw+28,hh);c.restore();c.globalAlpha=1;c.globalCompositeOperation="source-over"}
    // moving heads
    for(let i=0;i<N+4;i++){const side=i>=N,u=side?(i-N+1)/5:i/(N-1),fx=side?sxp(u):L-14+u*(fw+28),fy2=side?sy(top-10,u):top-10,on=cl(lights*1.5-i/(N+4)*.5)*a,z=(side?1-kp*u:1)*.95;
      c.globalAlpha=a*det;head(fx,fy2,z,PAL[i%4],on,Math.sin(t*.0009+i*1.3)*.35,t)}
    c.globalAlpha=1;c.globalCompositeOperation="lighter";
    for(let i=0;i<N+4;i++){const side=i>=N,u=side?(i-N+1)/5:i/(N-1),fx=side?sxp(u):L-14+u*(fw+28),fy2=(side?sy(top-10,u):top-10)+14,on=cl(lights*1.5-i/(N+4)*.5)*a;if(on<.02)continue;
      const col=PAL[i%4],sw2=Math.sin(t*.0007+i*.9)*.2,bl=(i&1?1:-1)*.12+(side?.12:0),z=side?1-kp*u:1;
      const g=c.createLinearGradient(fx,fy2,fx+bl*220,fy2+230*z);g.addColorStop(0,rgba(col,.5*on));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.moveTo(fx-3,fy2);c.lineTo(fx+3,fy2);c.lineTo(fx+bl*220+60*z+sw2*140,fy2+230*z);c.lineTo(fx+bl*220-60*z+sw2*140,fy2+230*z);c.fill();
      const g2=c.createLinearGradient(fx,fy2,fx+bl*220,fy2+200*z);g2.addColorStop(0,rgba([255,255,255],.22*on));g2.addColorStop(1,rgba(col,0));c.fillStyle=g2;c.beginPath();c.moveTo(fx-1.5,fy2);c.lineTo(fx+1.5,fy2);c.lineTo(fx+bl*220+16*z+sw2*140,fy2+200*z);c.lineTo(fx+bl*220-16*z+sw2*140,fy2+200*z);c.fill();
      c.globalAlpha=.6*on;c.drawImage(GL[["pink","blue","amber","violet"][i%4]],fx-30*z,fy2-30*z,60*z,60*z);
      if(i%3===0){c.globalAlpha=.3*on;c.drawImage(GL.w,fx-120*z,fy2-3,240*z,6)}c.globalAlpha=1}
    // sweeping spots that throw colour onto the trees
    for(let k=0;k<4;k++){const sx2=k<2?[190,330][k]:[1250,1400][k-2],col=k%2?PAL[1]:PAL[0],on=lights*a,sw3=Math.sin(t*.0005+k*1.7)*.12,dir=k<2?1:-1;
      const g=c.createLinearGradient(sx2,660,sx2+dir*120,170);g.addColorStop(0,rgba(col,.5*on));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.moveTo(sx2-8,660);c.lineTo(sx2+8,660);c.lineTo(sx2+dir*150+sw3*200+70,170);c.lineTo(sx2+dir*150+sw3*200-70,170);c.fill()}
    // light pooled on the lawn
    [[cx+30,640,420,46,PAL[0],.4],[L-10,652,220,30,PAL[1],.3],[R+90,640,220,30,PAL[3],.3],[cx+30,700,520,70,[255,120,160],.14]].forEach(([x,y,rx,ry,col,al])=>{c.save();c.translate(x,y);c.scale(1,ry/rx);c.globalAlpha=al*lights*a;c.drawImage(GL.w,-rx,-rx,rx*2,rx*2);c.restore()});
    c.restore()}}
function stringLights(t,on){if(on<.02)return;c.save();c.strokeStyle="rgba(12,12,18,.9)";c.lineWidth=1.4;
  [[100,260,1520,250,130],[290,340,1340,330,64]].forEach(([x0,y0,x1,y1,sag],li)=>{c.beginPath();const pts=[];for(let i=0;i<=40;i++){const u=i/40,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+sag*Math.sin(u*Math.PI);pts.push([x,y]);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    c.globalCompositeOperation="lighter";pts.forEach(([x,y],i)=>{if(i%2)return;const fl=.8+.2*Math.sin(t*.003+i*1.7+li);c.globalAlpha=on*.85*fl;c.drawImage(GL.amber,x-14,y-14,28,28);c.globalAlpha=on;c.fillStyle="#ffe2a8";c.beginPath();c.arc(x,y+2,1.9,0,6.283);c.fill()});c.globalCompositeOperation="source-over";c.globalAlpha=1});c.restore()}
function frame(t){requestAnimationFrame(frame);if(!built||!W)return;const r0=world.getBoundingClientRect();if(r0.bottom<0||r0.top>innerHeight)return;
  const cu=window.__cur||0;if(cu>1.6&&(lastDraw++&1))return;
  const pv=window.__pv||0,tt=RM?0:t;if(Math.abs(pv-lastPv)<.0004){idleT++;if(idleT>20&&(lastDraw++&1))return}else idleT=0;lastPv=pv;
  // timeline
  cv.style.filter=pv<.09?`blur(${(4*(1-ss(0,.085,pv))).toFixed(1)}px) saturate(1.1)`:"none";
  const T=ss(.07,.62,pv),stageR=ss(.12,.24,pv),det=ss(.2,.55,pv),lights=ss(.52,.66,pv)*(1-ss(.7,.76,pv)),sx=ss(.7,.8,pv),up=ss(.5,.64,T*.0+pv),lg=ss(.78,.9,pv),dk=ss(.92,1,pv);
  const k=kf(T),nm=ss(.32,.88,T);window.__sunC=k.gl;window.__nm=nm;window.__br=k.br;
  c.setTransform(cv.width/VW*(W/W),0,0,cv.height/VH,0,0);
  const sc=Math.max(cv.width/VW,cv.height/VH),ox=(cv.width-VW*sc)/2,oy=(cv.height-VH*sc)/2;c.setTransform(sc,0,0,sc,ox,oy);
  c.fillStyle=rgb(k.st);c.fillRect(-ox/sc-4,-oy/sc-4,cv.width/sc+8,cv.height/sc+8);
  // sky
  const sg=c.createLinearGradient(0,0,0,HZ+20);sg.addColorStop(0,rgb(k.st));sg.addColorStop(1,rgb(k.sb));c.fillStyle=sg;c.fillRect(-300,-300,VW+600,HZ+320);
  c.globalCompositeOperation="soft-light";c.globalAlpha=.85*(1-nm*.6);c.drawImage(SKYC,0,0);c.globalAlpha=1;c.globalCompositeOperation="source-over";
  if(k.star>.01){STARS.forEach(s=>{c.fillStyle=`rgba(235,242,255,${k.star*s.a*(.6+.4*Math.sin(tt*.002+s.ph))})`;c.fillRect(s.x,s.y,s.r,s.r)})}
  if(k.moon>.01){c.save();c.globalAlpha=k.moon;c.drawImage(GL.w,1130,40,200,200);c.fillStyle="#e8eefc";c.beginPath();c.arc(1230,140,30,0,6.283);c.fill();c.fillStyle="rgba(150,165,200,.35)";[[-9,-6,7],[8,5,9],[-3,12,5]].forEach(([x,y,r])=>{c.beginPath();c.arc(1230+x,140+y,r,0,6.283);c.fill()});c.restore()}
  if(k.ga>.01){const sx0=300,sy0=k.sy;c.save();c.globalCompositeOperation="lighter";c.globalAlpha=k.ga;c.drawImage(GL.w,sx0-520,sy0-520,1040,1040);c.globalAlpha=Math.min(1,k.ga*1.3);c.drawImage(GL.w,sx0-130,sy0-130,260,260);
    c.fillStyle=rgba(k.gl,Math.min(1,k.ga*1.4));c.beginPath();c.arc(sx0,sy0,26,0,6.283);c.fill();c.restore()}
  // far haze at the horizon
  const hz=c.createLinearGradient(0,HZ-120,0,HZ+60);hz.addColorStop(0,rgba(k.fog,0));hz.addColorStop(.7,rgba(k.fog,k.fa*2.2));hz.addColorStop(1,rgba(k.fog,k.fa*1.4));c.fillStyle=hz;c.fillRect(-300,HZ-120,VW+600,180);
  // warm grade for the trees, from the sky glow
  const warm=rgba(k.tint,(1-k.br)*.55+.04);
  // far and mid trees
  c.drawImage(HILLS[0],0,HZ-72);if(nm>.01){c.globalAlpha=nm;c.drawImage(HILLS[1],0,HZ-72);c.globalAlpha=1}
  const tk=nm.toFixed(3)+"|"+up.toFixed(3)+"|"+warm+"|"+sx.toFixed(3);if(tk!==tkey){tkey=tk;treeLayer(L1,BASE.far.concat(BASE.mids),nm,up*.9,warm,0);treeLayer(L2,TREES,nm,up*(1-sx*.55),warm,1)}c.drawImage(L1,0,0);
  // ground, graded by the light of the hour
  c.save();c.translate(0,HZ-6);c.drawImage(GROUND,0,0);c.globalCompositeOperation="multiply";c.fillStyle=rgb(k.tint,k.br);c.fillRect(0,0,VW,GROUND.height);
  c.globalCompositeOperation="lighter";const gg=c.createLinearGradient(0,0,0,70);gg.addColorStop(0,rgba(k.fog,k.fa*1.6));gg.addColorStop(1,rgba(k.fog,0));c.fillStyle=gg;c.fillRect(0,0,VW,70);c.restore();
  // stage, then the framing trees in front of it
  stage(tt,stageR,det,lights,sx,T);
  c.drawImage(L2,0,0);
  // coloured glow on the framing trees where the spots hit
  c.save();c.globalCompositeOperation="lighter";[[270,400,PAL[1]],[130,470,PAL[0]],[1330,390,PAL[0]],[1500,440,PAL[3]]].forEach(([x,y,col],i)=>{c.globalAlpha=lights*.32*(.8+.2*Math.sin(tt*.0012+i));c.drawImage(i%2?GL.pink:GL.blue,x-230,y-230,460,460)});c.restore();
  stringLights(tt,ss(.4,.7,T)*(1-sx*.85));
  // haze and ground mist
  const mist=.35+k.fa*2+lights*.5;FOG.forEach((f,i)=>{c.save();c.globalAlpha=Math.min(.75,mist*(i?lights*.9+.05:1)*.8);const dx=((tt*.006*(1+i*.4)+i*420)%(VW+600))-300;c.drawImage(f,dx,HZ+50+i*28,720,190);c.drawImage(f,dx-VW-300,HZ+60+i*18,720,190);c.restore()});
  // fireflies
  if(nm>.25){c.save();c.globalCompositeOperation="lighter";flies.forEach(f=>{f.ph+=.012;f.x+=Math.cos(f.ph*.7)*.35;f.y+=Math.sin(f.ph*.9)*.22;if(f.x<0)f.x=VW;if(f.x>VW)f.x=0;c.globalAlpha=(.15+.85*Math.max(0,Math.sin(f.ph*1.3)))*ss(.25,.6,nm);const z=26*f.s;c.drawImage(GL[f.k],f.x-z/2,f.y-z/2,z,z)});c.restore()}
  // the day closes: after the stage leaves, the meadow settles into deep night so the mark can read
  if(sx>.001){c.fillStyle=`rgba(4,6,18,${sx*.62})`;c.fillRect(-300,-300,VW+600,VH+600)}
  // bloom: a cheap soft glow from the brightest parts of the frame
  if(!window.__tier&&(lights>.05||k.ga>.3)){if(!(blN++%5)){BLc.filter="brightness(.7) contrast(1.9) blur(1.5px)";BLc.drawImage(cv,0,0,cv.width,cv.height,0,0,BL.width,BL.height);BLc.filter="none"}c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="lighter";c.globalAlpha=.5;c.imageSmoothingQuality="high";c.drawImage(BL,0,0,cv.width,cv.height);c.restore()}
  // logo
  if(lc){drawLogo(lg);
    const vw=innerWidth,vh=innerHeight,Lw=Math.min(vw*.4,430),Lh=Lw*LH/LW,cxs=vw/2,cys=vh*.42,hd=document.querySelector(".hdr .logo"),hr=hd?hd.getBoundingClientRect():{left:24,top:10,width:56,height:49};
    const x0=cxs-Lw/2,y0=cys-Lh/2,e=dk,x=lerp(x0,hr.left+hr.width/2-(hr.width*1.02)/2,e),y=lerp(y0,hr.top+hr.height/2-(hr.width*1.02*LH/LW)/2,e),w=lerp(Lw,hr.width*1.02,e);
    lc.style.transform=`translate(${x}px,${y}px) scale(${w/LW})`;lc.style.opacity=lg>.002&&dk<.995?1:0;
    if(mark){const mo=ss(.84,.92,pv)*(1-ss(.92,.96,pv));mark.style.opacity=mo;mark.style.top=(cys+Lh/2+14)+"px"}
    document.body.classList.toggle("logo-wait",dk<.995)}
}
if(RM)setTimeout(()=>{},0);
requestAnimationFrame(frame);
/* the willow canvas hides the plain backdrop once this scene is ready */
const iv=setInterval(()=>{if(built){window.__s2d=true;cv.style.opacity=1;clearInterval(iv)}},100);
})();
