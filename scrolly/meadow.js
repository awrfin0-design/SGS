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
function stage(t,r,det,lights,sx,T){const a=r*(1-sx);if(a<.01)return;
  const cx=740,fw=480,L=cx-fw/2,R=cx+fw/2,top=404,fy=612,sd=138,kp=.24,sy=(y,d)=>HZ+(y-HZ)*(1-kp*d),sxp=d=>R+sd*d,deck=fy-14;
  c.save();c.globalAlpha=a;
  // front face
  const body=c.createLinearGradient(0,top,0,fy);body.addColorStop(0,"#10131a");body.addColorStop(1,"#07090d");c.fillStyle=body;c.fillRect(L,top,fw,fy-top);
  c.fillStyle=rgba(window.__sunC||[255,170,110],.16*(1-lights));c.fillRect(L,top,4,fy-top);c.fillRect(L,top,fw,3);
  // right side wall, receding
  const sg=c.createLinearGradient(R,0,sxp(1),0);sg.addColorStop(0,"#0c0e14");sg.addColorStop(1,"#04050a");c.fillStyle=sg;
  c.beginPath();c.moveTo(R,top);c.lineTo(sxp(1),sy(top,1));c.lineTo(sxp(1),sy(deck,1));c.lineTo(R,deck);c.closePath();c.fill();
  c.fillStyle="rgba(255,255,255,.1)";c.fillRect(R-1.5,top,2,deck-top);
  // deck lip, front and side
  c.fillStyle="#1a1d26";c.fillRect(L-16,deck,fw+32,14);c.fillStyle="rgba(255,255,255,.07)";c.fillRect(L-16,deck,fw+32,2);
  c.fillStyle="#14161e";c.beginPath();c.moveTo(R+16,deck);c.lineTo(sxp(1)+10,sy(deck,1));c.lineTo(sxp(1)+10,sy(fy,1));c.lineTo(R+16,fy);c.closePath();c.fill();
  if(det>.02){c.globalAlpha=a*det;
    c.strokeStyle="rgba(255,255,255,.05)";c.lineWidth=1;for(let i=1;i<12;i++){const x=L+i*fw/12;c.beginPath();c.moveTo(x,top);c.lineTo(x,deck);c.stroke()}
    for(let i=1;i<5;i++){const d=i/5;c.beginPath();c.moveTo(sxp(d),sy(top,d));c.lineTo(sxp(d),sy(deck,d));c.stroke()}
    // proscenium opening with the back-lit interior
    const ox=cx-196,oy=top+46,ow=392,oh=deck-oy;c.fillStyle="#04050a";c.fillRect(ox,oy,ow,oh);
    if(lights>.01){const ig=c.createLinearGradient(0,oy,0,oy+oh);ig.addColorStop(0,rgba([120,40,190],.5*lights));ig.addColorStop(.6,rgba([255,70,170],.55*lights));ig.addColorStop(1,rgba([255,150,90],.6*lights));c.fillStyle=ig;c.fillRect(ox,oy,ow,oh);
      for(let i=0;i<20;i++){const lx=ox+8+i*(ow-16)/19,pp=.5+.5*Math.sin(t*.0016+i*.5);c.fillStyle=rgba(PAL[i%4],(.25+.4*pp)*lights);c.fillRect(lx-2.5,oy+8,5,oh-12)}}
    c.fillStyle="rgba(0,0,0,.35)";c.fillRect(ox,oy,ow,6);c.strokeStyle="rgba(255,255,255,.12)";c.strokeRect(ox,oy,ow,oh);
    // side wall LED panels
    if(lights>.01)for(let i=0;i<5;i++){const d0=(i+.3)/5,d1=(i+.7)/5,pp=.5+.5*Math.sin(t*.0014+i);c.fillStyle=rgba(PAL[(i+1)%4],(.18+.3*pp)*lights);c.beginPath();c.moveTo(sxp(d0),sy(top+40,d0));c.lineTo(sxp(d1),sy(top+40,d1));c.lineTo(sxp(d1),sy(deck-20,d1));c.lineTo(sxp(d0),sy(deck-20,d0));c.fill()}
    // truss, front and along the side
    c.fillStyle="#12151c";c.fillRect(L-26,top-26,fw+52,16);c.beginPath();c.moveTo(R+26,top-26);c.lineTo(sxp(1)+12,sy(top-26,1));c.lineTo(sxp(1)+12,sy(top-10,1));c.lineTo(R+26,top-10);c.fill();
    c.strokeStyle="rgba(255,255,255,.18)";c.lineWidth=1;c.beginPath();for(let x=L-26;x<R+26;x+=14){c.moveTo(x,top-26);c.lineTo(x+7,top-10);c.lineTo(x+14,top-26)}c.stroke();
    c.fillStyle="#0c0e13";c.fillRect(L-26,top-26,14,fy-top+26);c.fillRect(R+12,top-26,14,fy-top+26);
    // speaker stacks, left of the stage
    for(let k=0;k<3;k++){const by=deck-(k+1)*46;c.fillStyle="#0b0d12";c.fillRect(L-78,by,48,44);c.strokeStyle="rgba(255,255,255,.1)";c.strokeRect(L-78,by,48,44);c.fillStyle="#05060a";c.beginPath();c.arc(L-54,by+22,14,0,6.283);c.fill()}
    // steps
    [-110,110].forEach(o=>{for(let st=0;st<3;st++){c.fillStyle=`rgba(${20+st*6},${22+st*6},${30+st*8},1)`;c.fillRect(cx+o-58+st*7,fy+st*8,116-st*14,8);c.fillStyle=`rgba(255,255,255,${.1+lights*.25})`;c.fillRect(cx+o-58+st*7,fy+st*8,116-st*14,1.5)}})}
  c.restore();
  if(det>.02){c.save();c.globalCompositeOperation="lighter";const N=13;
    for(let i=0;i<N+4;i++){const side=i>=N,u=side?(i-N+1)/5:i/(N-1),fx=side?sxp(u):L-14+u*(fw+28),fy2=side?sy(top-8,u):top-6,on=cl(lights*1.5-i/(N+4)*.5)*a;if(on<.02)continue;
      const col=PAL[i%4],sw2=Math.sin(t*.0007+i*.9)*.2,bl=(i&1?1:-1)*.12+(side?.12:0),z=side?1-kp*u:1;
      c.fillStyle=rgba(col,.95*on);c.fillRect(fx-4*z,fy2-5*z,8*z,10*z);
      const g=c.createLinearGradient(fx,fy2,fx+bl*220,fy2+230*z);g.addColorStop(0,rgba(col,.5*on));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.moveTo(fx-3,fy2);c.lineTo(fx+3,fy2);c.lineTo(fx+bl*220+60*z+sw2*140,fy2+230*z);c.lineTo(fx+bl*220-60*z+sw2*140,fy2+230*z);c.fill();
      c.globalAlpha=.55*on;c.drawImage(GL[["pink","blue","amber","violet"][i%4]],fx-26*z,fy2-26*z,52*z,52*z);c.globalAlpha=1}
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
  const k=kf(T),nm=ss(.32,.88,T);window.__sunC=k.gl;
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
