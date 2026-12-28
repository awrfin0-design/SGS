/* SGS meadow: the fixed-perspective scene behind the willow curtain, in 2D canvas. One locked camera.
   Scroll drives time of day (day, golden hour, sunset, dusk, night); the amphitheatre stage resolves out of the haze and its lights
   come up on their own. Then the stage dissolves and the Sycamore Grove mark grows branch by branch and docks in the header.
   Ground and cloud textures are cut from the client's meadow photograph. Driven by window.__pv. */
(function(){
const cv=document.getElementById("s2d"),world=document.getElementById("world");if(!cv||!world){document.body.classList.add("ready");return}
let c=cv.getContext("2d");const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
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
 {t:0,  st:[88,146,214],sb:[186,212,236],gl:[255,246,222],ga:.16,sy:140,tint:[255,255,255],br:1,  fog:[214,228,240],fa:.10,star:0,moon:0},
 {t:.24,st:[104,140,200],sb:[236,196,150],gl:[255,200,128],ga:.4,sy:300,tint:[255,230,196],br:.92,fog:[250,216,172],fa:.12,star:0,moon:0},
 {t:.5, st:[70,78,150], sb:[246,120,84], gl:[255,112,66], ga:.5, sy:462,tint:[255,176,140],br:.7,fog:[255,152,122],fa:.16,star:0,moon:0},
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
    const nd=far?12:Math.round(R*R/3.4);if(!far){g.strokeStyle=trunkCol[0];g.lineWidth=1;g.beginPath();for(let q=0;q<7;q++){const qa=rnd()*6.283,ql=R*(.5+rnd()*.7);g.moveTo(ccx,ccy);g.quadraticCurveTo(ccx+Math.cos(qa)*ql*.5,ccy+Math.sin(qa)*ql*.4,ccx+Math.cos(qa)*ql,ccy+Math.sin(qa)*ql*.8)}g.stroke()}
    for(let d=0;d<nd;d++){const da=rnd()*6.283,dr=(d%5===0?1.12+rnd()*.28:Math.sqrt(rnd()))*R*1.15,dx=Math.cos(da)*dr,dy=Math.sin(da)*dr*.8,lit=cl(.5-(dx+dy)/(R*2.3)),lr=(far?3:1.5)+rnd()*(far?5:2.6);let col;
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
  const far=[];for(let i=0;i<26;i++){const x=i*62+rnd()*26-8;if(x>500&&x<1210)continue;const w=54+rnd()*50,h=w*(.9+rnd()*.3);far.push({x,y:HZ+6+rnd()*10,t:makeTree(w|0,h|0,40+i,[[200,110,255],[70,90,255]],true)})}
  // rolling hills on the horizon, in a day and a night version
  const hill=n=>{const o=mk(VW,150),g=o.getContext("2d");g.fillStyle=n?"#080b18":"#7d927a";g.beginPath();g.moveTo(0,150);for(let x=0;x<=VW;x+=20)g.lineTo(x,70-Math.sin(x*.0035+1)*26-Math.sin(x*.011)*10);g.lineTo(VW,150);g.fill();if(!n){g.fillStyle="rgba(200,215,205,.35)";g.fillRect(0,110,VW,40)}return o};
  HILLS=[hill(0),hill(1)];
  TREES=[
   {x:195,y:650,s:makeTree(300,430,11,[[255,85,170],[70,90,255]])},{x:62,y:712,s:makeTree(220,320,12,[[255,130,70],[170,70,255]])},
   {x:1500,y:652,s:makeTree(360,520,13,[[255,100,70],[90,80,255]])},{x:1600,y:704,s:makeTree(260,380,14,[[255,80,190],[70,110,255]])}];
  const mids=[];
  BASE={far,mids};built=true}

/* ---------- logo ---------- */
const lc=document.getElementById("wLogo"),mark=document.getElementById("wMark");let LA=null,ARR=null,LW=512,LH=448,lastLg=-1;
if(lc){const im=new Image();im.onload=()=>{LW=im.naturalWidth;LH=im.naturalHeight;lc.style.width=LW+"px";lc.style.height=LH+"px";const t=mk(LW,LH),g=t.getContext("2d");g.drawImage(im,0,0);const d=g.getImageData(0,0,LW,LH).data;LA=new Uint8Array(LW*LH);ARR=new Float32Array(LW*LH);
  const nz=(x,y)=>{const f=Math.sin(x*.045+Math.sin(y*.03)*2)*.5+Math.sin(y*.052+Math.sin(x*.027)*2.4)*.5+Math.sin((x+y)*.12)*.18;return f*.5+.5};let mx=0;
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const i=y*LW+x;LA[i]=d[i*4+3];const dx=(x-LW/2)/(LW/2),dy=(y-LH/2)/(LH/2),r=Math.hypot(dx,dy);ARR[i]=r*.66+nz(x,y)*.34;if(ARR[i]>mx)mx=ARR[i]}
  for(let i=0;i<ARR.length;i++)ARR[i]/=mx;lc.width=LW;lc.height=LH;lastLg=-1;frameLayout()};im.src="data:image/png;base64,__LOGO__";}
window.__logoURL="data:image/png;base64,__LOGOBIG__"
function drawLogo(lg){if(!LA||Math.abs(lg-lastLg)<.002)return;lastLg=lg;const g=lc.getContext("2d"),id=g.createImageData(LW,LH),o=id.data,f=lg*1.3;
  for(let i=0;i<LA.length;i++){const a=LA[i];if(!a)continue;const d=f-ARR[i];if(d<=0)continue;const v=cl(d/.13),fr=cl(1-d/.2);o[i*4]=245+fr*10;o[i*4+1]=242-fr*18;o[i*4+2]=232-fr*70;o[i*4+3]=a*v}
  g.putImageData(id,0,0)}


/* ---------- the logo as a frame: the curtain is seen through its opening; Enter pushes in until the opening is the screen ---------- */
if(!location.hash||location.hash==="#index"||location.hash==="#")document.body.classList.add("logo-wait");
{const ft=document.querySelector(".ftr");if(ft&&"IntersectionObserver"in window)new IntersectionObserver(e=>document.body.classList.toggle("at-end",e[0].isIntersecting),{threshold:.12}).observe(ft)}
if(history.scrollRestoration)history.scrollRestoration="manual";
const fb=document.getElementById("wFrameBg"),fw=document.getElementById("wFrame"),fim=document.getElementById("wFrameImg");
if(fim&&window.__logoURL){fim.src=window.__logoURL;const go=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add("ready")));(fim.decode?fim.decode():Promise.resolve()).then(go,go);setTimeout(go,3500)}else document.body.classList.add("ready");
const HF={x0:122/495,x1:389/495,y0:126/423,y1:301/423};let FL=null,fmKey="";
const uiEl=document.querySelector("#world .w-ui");
function frameLayout(){if(!fw||!cv.clientWidth)return;const vw=cv.clientWidth,vh=cv.clientHeight,asp=(LW/LH)||1.17,hf=HF.y1-HF.y0,wf=HF.x1-HF.x0;
  /* the whole logo stays inside the screen: sticks, frame and title all visible before Enter */
  const BW=vw*.97,FH=Math.max(240,vh*.95),y=vh*.025,x=(vw-BW)/2,cx=x+(HF.x0+HF.x1)/2*BW,cy=y+(HF.y0+HF.y1)/2*FH;
  FL={vw,vh,FH,BW,x,y,cx,cy,hw:wf/2*BW,hh:hf/2*FH};
  FL.F=Math.max(Math.max(cx,vw-cx)/FL.hw,Math.max(cy,vh-cy)/FL.hh)*1.06;fmKey="";
  const fs=Math.max(18,Math.min(FL.hw*.11,FL.hh*.3)),top=cy-fs*1.15;
  const st=fw.style;st.left=x+"px";st.top=y+"px";st.width=BW+"px";st.height=FH+"px";st.transformOrigin=`${cx-x}px ${cy-y}px`;st.setProperty("--tt",(top-y)+"px");st.setProperty("--tf",fs+"px");
  if(uiEl){uiEl.style.setProperty("--ux",cx+"px");uiEl.style.setProperty("--uy",(cy+fs*1.25)+"px")}}
function frameStep(pv){if(!fw)return;
  /* no logo frame any more: the willow curtain fills the screen and only the title sits over it */
  if(pv>.092){if(fw.style.display!=="none"){fw.style.display="none";if(fb)fb.style.display="none";cv.style.transform="";window.__zm=1;window.__zo=""}return}
  fw.style.display="";const o=(1-ss(0,.05,pv)).toFixed(3);if(fw.style.opacity!==o)fw.style.opacity=o;window.__zm=1;window.__zo=""}

/* ambient life: pollen and dust by day, seed fluff, drifting leaves, then dust in the beams and moths round the lights at night */
const MOTE=Array.from({length:120},()=>({x:rnd()*VW,y:100+rnd()*600,z:.3+rnd()*.7,ph:rnd()*6.28,sp:.15+rnd()*.4}));
const SEED=Array.from({length:12},()=>({x:rnd()*VW,y:HZ-40+rnd()*300,ph:rnd()*6.28,v:.2+rnd()*.3,r:3.5+rnd()*3}));
const LEAF=Array.from({length:9},()=>({x:rnd()*VW,y:rnd()*500,ph:rnd()*6.28,v:.25+rnd()*.3,s:3+rnd()*3}));
const DUST=Array.from({length:90},()=>({u:rnd(),v:rnd(),z:rnd(),ph:rnd()*6.28}));
const MOTH=Array.from({length:16},(_,i)=>({c:[[250,335],[450,350],[640,372],[1070,350],[1290,326],[720,420],[900,410],[1150,372]][i%8],ph:rnd()*6.28,r:12+rnd()*30,sp:.8+rnd()*1.4}));
function ambient(t,nm,br,lights,sx){const q=window.__tier?.5:1,day=(1-nm)*(.3+.7*br);
  c.save();c.globalCompositeOperation="lighter";
  if(day>.03)for(let i=0;i<MOTE.length*q;i++){const m=MOTE[i];m.ph+=.01*m.sp;m.x+=m.sp*.5*(.6+.4*Math.sin(m.ph*.7));m.y+=Math.sin(m.ph)*.16-.03;if(m.x>VW+10)m.x=-10;if(m.y<60)m.y=700;if(m.y>720)m.y=80;
    c.globalAlpha=day*(.16+.34*(.5+.5*Math.sin(m.ph*2.3)))*m.z;c.fillStyle="#fff3d6";c.beginPath();c.arc(m.x,m.y,.8+m.z*1.5,0,6.283);c.fill()}
  if(day>.05){c.strokeStyle="rgba(255,255,250,.6)";c.lineWidth=.6;SEED.forEach(s=>{s.ph+=.008;s.x+=s.v*.6;s.y+=Math.sin(s.ph)*.25-.05;if(s.x>VW+20){s.x=-20;s.y=HZ-40+rnd()*300}c.globalAlpha=day*.55;c.beginPath();for(let a=0;a<8;a++){const an=a/8*6.283+s.ph*.3;c.moveTo(s.x,s.y);c.lineTo(s.x+Math.cos(an)*s.r,s.y+Math.sin(an)*s.r)}c.stroke();c.fillStyle="#fff";c.beginPath();c.arc(s.x,s.y,1,0,6.283);c.fill()})}
  c.globalCompositeOperation="source-over";
  if(day>.08)LEAF.forEach(l=>{l.ph+=.014;l.x+=l.v*.5+Math.sin(l.ph*.6)*.3;l.y+=l.v*.35+Math.cos(l.ph)*.15;if(l.y>HZ+240||l.x>VW+20){l.x=rnd()*VW*.8-60;l.y=-10}c.globalAlpha=day*.65;c.fillStyle="rgb(104,132,60)";c.save();c.translate(l.x,l.y);c.rotate(l.ph*1.3);c.beginPath();c.ellipse(0,0,l.s,l.s*.38,0,0,6.283);c.fill();c.restore()});
  c.globalCompositeOperation="lighter";
  const night=ss(.35,.7,nm)*(1-sx*.7);
  if(night>.03&&lights>.02)for(let i=0;i<DUST.length*q;i++){const d=DUST[i];d.ph+=.006;d.u=(d.u+.0004*Math.sin(d.ph))%1;d.v=(d.v+.0003*Math.cos(d.ph*.8)+1)%1;const x=420+d.u*660,y=290+d.v*360;
    c.globalAlpha=lights*(.12+.3*(.5+.5*Math.sin(d.ph*3)))*d.z;c.fillStyle=rgb(PAL[i%4]);c.beginPath();c.arc(x,y,.7+d.z*1.5,0,6.283);c.fill()}
  if(night>.05)MOTH.forEach((m,i)=>{m.ph+=.03*m.sp;const x=m.c[0]+Math.cos(m.ph)*m.r+Math.sin(m.ph*2.7)*5,y=m.c[1]+Math.sin(m.ph*1.3)*m.r*.55+Math.cos(m.ph*3.1)*3,fl=.4+.6*Math.abs(Math.sin(t*.05+i));
    c.globalAlpha=night*.7;c.fillStyle="#ffe9c4";c.beginPath();c.ellipse(x-1.8,y,2.4,fl*1.3,-.5,0,6.283);c.ellipse(x+1.8,y,2.4,fl*1.3,.5,0,6.283);c.fill()});
  c.restore()}

/* ---------- frame ---------- */
const flies=Array.from({length:68},()=>({x:rnd()*VW,y:HZ+30+rnd()*330,ph:rnd()*6.28,s:.4+rnd()*.7,k:rnd()<.5?"green":"amber"}));
let W=0,H=0,dpr=1,tl=[],lastDraw=0,tkey="",lastPv=-1,idleT=0,blN=0;
function size(){dpr=Math.min(1,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);tl=[];frameLayout()}
addEventListener("resize",size);size();
const L1=mk(VW,VH),L2=mk(VW,VH),BL=mk(240,135),BLc=BL.getContext("2d");
function treeLayer(L,list,nm,up,warm,pl){const g=L.getContext("2d");g.clearRect(0,0,VW,VH);
  list.forEach(o=>{const s=o.s||o.t,x=o.x-s.w/2,y=o.y-s.h;g.globalAlpha=1;g.drawImage(s.day,x,y);if(nm>.01){g.globalAlpha=nm;g.drawImage(s.night,x,y)}
    if(up>.01){g.globalAlpha=up*.22;g.drawImage(s.lit,x,y)}});g.globalAlpha=1;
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
/* the stage is a real box in a pinhole camera: eye height 1, focal 520, yawed so the right wall shows */
const SG={W:4.4,D:3.4,H:1.85,phi:-.44,frx:.38,frz:3.3,f:520,eye:1};
const SGc=Math.cos(SG.phi),SGs=Math.sin(SG.phi),SOX=SG.frx-SG.W*SGc,SOZ=SG.frz-SG.W*SGs;
let SHX=0;
function pr(u,w,h){const X=SOX+u*SGc-w*SGs,Z=SOZ+u*SGs+w*SGc,k=SG.f/Z;return[800+X*k+SHX,HZ+(SG.eye-h)*k,k]}
{const p0=pr(SG.W/2,SG.D/2,0);SHX=(1600-p0[0])/2*.75} /* stage centre moves half the distance to the right edge */
function qd(a,b,d,e){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.closePath()}
function stripF(img,al,ua,ub,ha,hb,tile,w){if(!img||al<.01)return;const n=Math.max(2,Math.ceil((ub-ua)*11));c.globalAlpha=al;
  for(let i=0;i<n;i++){const u0=ua+(ub-ua)*i/n,u1=ua+(ub-ua)*(i+1)/n,A=pr(u0,w,hb),B=pr(u1,w,hb),C=pr(u0,w,ha),D=pr(u1,w,ha),y0=(A[1]+B[1])/2,y1=(C[1]+D[1])/2,sx=(((u0/tile)%1)+1)%1*512,sw=Math.max(1,Math.min(512-sx,(u1-u0)/tile*512));
    c.drawImage(img,sx,0,sw,Math.min(512,(hb-ha)/tile*512),A[0],y0,B[0]-A[0]+.7,y1-y0)}}
function stripS(img,al,wa,wb,ha,hb,tile,u){if(!img||al<.01)return;const n=Math.max(2,Math.ceil((wb-wa)*11));c.globalAlpha=al;
  for(let i=0;i<n;i++){const w0=wa+(wb-wa)*i/n,w1=wa+(wb-wa)*(i+1)/n,A=pr(u,w0,hb),B=pr(u,w1,hb),C=pr(u,w0,ha),D=pr(u,w1,ha),y0=(A[1]+B[1])/2,y1=(C[1]+D[1])/2,sx=(((w0/tile)%1)+1)%1*512,sw=Math.max(1,Math.min(512-sx,(w1-w0)/tile*512));
    c.drawImage(img,sx,0,sw,Math.min(512,(hb-ha)/tile*512),A[0],y0,B[0]-A[0]+.7,y1-y0)}}

/* audience seating: rows of chairs on the lawn in front of the stage, in the same perspective */
let CH=null;
function buildSeats(){CH=[];const rows=7,w0=-.52,dw=.22,Wd=SG.W,q=.07;
  for(let r=0;r<rows;r++){const w=w0-r*dw,row={seat:[],back:[],shade:[],aisle:[]};
    for(let u=-.6;u<=Wd+.6;u+=.2){const du=u-Wd/2;if(Math.abs(du)<.17||Math.abs(Math.abs(du)-Wd*.34)<.11)continue;const ww=w+.12*Math.pow(du/(Wd/2+.62),2);
      row.seat.push([pr(u-q,ww-q,.15),pr(u+q,ww-q,.15),pr(u+q,ww+q,.15),pr(u-q,ww+q,.15)]);row.back.push([pr(u-q,ww-q,.37),pr(u+q,ww-q,.37),pr(u+q,ww-q,.15),pr(u-q,ww-q,.15)]);
      row.shade.push([pr(u-q-.01,ww-q,0),pr(u+q+.03,ww-q,0),pr(u+q+.05,ww+q+.05,0),pr(u-q,ww+q+.05,0)])}
    row.aisle=[pr(Wd/2-.17,w,.02),pr(Wd/2+.17,w,.02),pr(Wd/2-Wd*.34-.16,w,.02),pr(Wd/2+Wd*.34+.16,w,.02)];CH.push(row)}}
function seating(a,det,lights,nm,br){if(a<.02)return;if(!CH)buildSeats();
  const mix=(d,n)=>d.map((v,i)=>Math.round((v+(n[i]-v)*nm)*(.32+.62*br))),sc=mix([172,148,114],[60,68,106]),bc=mix([120,97,72],[38,44,76]);
  c.save();c.globalAlpha=a*(.6+.4*det);
  CH.forEach(row=>{c.fillStyle="rgba(0,0,0,.32)";c.beginPath();row.shade.forEach(q=>{c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1]);c.lineTo(q[2][0],q[2][1]);c.lineTo(q[3][0],q[3][1]);c.closePath()});c.fill();
    c.fillStyle=`rgb(${sc[0]},${sc[1]},${sc[2]})`;c.beginPath();row.seat.forEach(q=>{c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1]);c.lineTo(q[2][0],q[2][1]);c.lineTo(q[3][0],q[3][1]);c.closePath()});c.fill();
    c.fillStyle=`rgb(${bc[0]},${bc[1]},${bc[2]})`;c.beginPath();row.back.forEach(q=>{c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1]);c.lineTo(q[2][0],q[2][1]);c.lineTo(q[3][0],q[3][1]);c.closePath()});c.fill();
    c.strokeStyle="rgba(0,0,0,.35)";c.lineWidth=1;c.beginPath();row.seat.forEach(q=>{c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1])});c.stroke()});
  {const dr=(1-nm)*br;if(dr>.05){c.strokeStyle=`rgba(255,238,206,${.5*dr})`;c.lineWidth=1.2;c.beginPath();CH.forEach(row=>row.back.forEach(q=>{c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1])}));c.stroke()}}
  if(lights>.02){c.globalCompositeOperation="lighter";c.strokeStyle=`rgba(255,120,190,${.4*lights})`;c.lineWidth=1.3;c.beginPath();CH.forEach(row=>row.back.forEach(q=>{c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1])}));c.stroke();c.strokeStyle=`rgba(110,140,255,${.22*lights})`;c.beginPath();CH.forEach(row=>row.back.forEach(q=>{c.moveTo(q[1][0],q[1][1]);c.lineTo(q[1][0],q[2][1])}));c.stroke()}
  const al=ss(.4,.7,nm);if(al>.02){c.globalCompositeOperation="lighter";c.globalAlpha=a*al*.85;CH.forEach(row=>row.aisle.forEach(p=>{const z=Math.max(6,p[2]*.07);c.drawImage(GL.amber,p[0]-z,p[1]-z,z*2,z*2)}))}
  c.restore()}
/* stage opacity: the invisibility milestones (93, 80, 60, 40, 20, 0 %) are only markers on a continuous curve.
   A monotone cubic runs through them, so the opacity changes every frame and never holds a flat step. */
const SK=[[.07,0],[.085,.07],[.29,.2],[.34,.4],[.45,.6],[.52,.8],[.6,1]];
const SKm=(()=>{const n=SK.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((SK[i+1][1]-SK[i][1])/(SK[i+1][0]-SK[i][0]));
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);return m})();
function stageAlpha(pv){if(pv<=SK[0][0])return 0;if(pv>=SK[SK.length-1][0])return 1;
  for(let i=1;i<SK.length;i++)if(pv<=SK[i][0]){const x0=SK[i-1][0],x1=SK[i][0],h=x1-x0,t=(pv-x0)/h,t2=t*t,t3=t2*t;
    return Math.max(0,Math.min(1,(2*t3-3*t2+1)*SK[i-1][1]+(t3-2*t2+t)*h*SKm[i-1]+(-2*t3+3*t2)*SK[i][1]+(t3-t2)*h*SKm[i]))}return 1}
let LY=null,lyc=null;
function stage(t,r,det,lights,sx,T){const a=r*(1-sx);if(a<.01)return;
  if(a>.995){stageDraw(t,1,det,lights,0,T);return}
  /* partial opacity: draw the whole stage into its own layer, then composite it at one alpha so every part fades together */
  const m=c,tr=m.getTransform();if(!LY||LY.width!==cv.width||LY.height!==cv.height){LY=document.createElement("canvas");LY.width=cv.width;LY.height=cv.height;lyc=LY.getContext("2d")}
  lyc.setTransform(1,0,0,1,0,0);lyc.clearRect(0,0,LY.width,LY.height);lyc.setTransform(tr);c=lyc;stageDraw(t,1,det,lights,0,T);c=m;
  m.save();m.setTransform(1,0,0,1,0,0);m.globalAlpha=a;m.drawImage(LY,0,0);m.restore()}
function stageDraw(t,r,det,lights,sx,T){const a=r*(1-sx);if(a<.01)return;
  const{W,D,H}=SG,FB=BAKED.facade,MT=BAKED.metal,PL=BAKED.planks,nm=window.__nm||0,br=window.__br||1,sc=window.__sunC||[255,170,110];
  const texF=(B,ua,ub,ha,hb,tile,al,w)=>{if(!B)return;stripF(B.sun,al*(1-nm)*(.3+.7*br),ua,ub,ha,hb,tile,w);stripF(B.moon,al*(.25+.75*nm),ua,ub,ha,hb,tile,w);c.globalAlpha=a};
  const texS=(B,wa,wb,ha,hb,tile,al,u)=>{if(!B)return;stripS(B.sun,al*(1-nm)*(.3+.7*br),wa,wb,ha,hb,tile,u);stripS(B.moon,al*(.25+.75*nm),wa,wb,ha,hb,tile,u);c.globalAlpha=a};
  const ln=(p,q,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()};
  if(r<.999&&FOG&&FOG[0]){const p=pr(W/2,D/2,0);c.save();c.globalAlpha=Math.sin(r*Math.PI)*.8;c.drawImage(FOG[0],p[0]-560,p[1]-190,1120,330);c.restore()}
  c.save();c.globalAlpha=a;
  // contact shadow on the lawn
  c.fillStyle="rgba(0,0,0,.3)";qd(pr(-.5,-.7,0),pr(W+.4,-.7,0),pr(W+.6,D+.3,0),pr(-.5,D+.3,0));c.fill();
  c.fillStyle="rgba(0,0,0,.35)";qd(pr(-.22,-.28,0),pr(W+.16,-.28,0),pr(W+.26,D+.12,0),pr(-.22,D+.12,0));c.fill();
  // facade and right wall, base tone
  const fy0=Math.min(pr(0,0,H)[1],pr(W,0,H)[1]),fy1=pr(W,0,0)[1];const fc=c.createLinearGradient(0,fy0,0,fy1);fc.addColorStop(0,"#171a23");fc.addColorStop(1,"#07080c");c.fillStyle=fc;qd(pr(0,0,H),pr(W,0,H),pr(W,0,0),pr(0,0,0));c.fill();
  c.fillStyle="#06070b";qd(pr(W,0,H),pr(W,D,H),pr(W,D,0),pr(W,0,0));c.fill();
  if(det>.02){
    texF(FB,0,W,0,H,1.6,det,0);texS(FB,0,D,0,H,1.6,det*.8,W);
    c.globalAlpha=a*.45;c.fillStyle="#020307";qd(pr(W,0,H),pr(W,D,H),pr(W,D,0),pr(W,0,0));c.fill();
    const ao=c.createLinearGradient(0,fy0,0,fy1);ao.addColorStop(0,"rgba(0,0,0,.5)");ao.addColorStop(.2,"rgba(0,0,0,0)");ao.addColorStop(.84,"rgba(0,0,0,0)");ao.addColorStop(1,"rgba(0,0,0,.6)");c.globalAlpha=a*det;c.fillStyle=ao;qd(pr(0,0,H),pr(W,0,H),pr(W,0,0),pr(0,0,0));c.fill();c.globalAlpha=a;
    // corrugation seams, front and side
    for(let i=1;i<10;i++){const u=i*W/10;ln(pr(u,0,H),pr(u,0,0),`rgba(0,0,0,${.4*det})`,1.3);ln(pr(u+.02,0,H),pr(u+.02,0,0),`rgba(255,255,255,${.045*det})`,1)}
    for(let i=1;i<8;i++){const w=i*D/8;ln(pr(W,w,H),pr(W,w,0),`rgba(0,0,0,${.4*det})`,1.1)}
    // sun rim on the left edge, moon edge-light on the right
    ln(pr(0,0,H),pr(0,0,0),rgba(sc,.28*(1-lights)*(1-nm)*det),2);ln(pr(W,0,H),pr(W,0,0),`rgba(255,255,255,${.13*det})`,1.8);
    // proscenium opening, with a real interior: back LED wall, floor, left jamb
    const ua=.55,ub=W-.55,ha=.18,hb=H-.34,wb=.85;
    c.save();qd(pr(ua,0,hb),pr(ub,0,hb),pr(ub,0,ha),pr(ua,0,ha));c.clip();c.globalAlpha=a*det;
    c.fillStyle="#030408";qd(pr(ua,wb,hb),pr(ub,wb,hb),pr(ub,wb,ha),pr(ua,wb,ha));c.fill();
    const by0=pr(ua,wb,hb)[1],by1=pr(ua,wb,ha)[1];
    if(lights>.01){const ig=c.createLinearGradient(0,by0,0,by1);ig.addColorStop(0,rgba([110,40,190],.6*lights));ig.addColorStop(.55,rgba([255,70,170],.66*lights));ig.addColorStop(1,rgba([255,150,90],.7*lights));c.fillStyle=ig;qd(pr(ua,wb,hb),pr(ub,wb,hb),pr(ub,wb,ha),pr(ua,wb,ha));c.fill();
      const NC=26;for(let i=0;i<NC;i++){const u0=ua+(ub-ua)*i/NC,u1=ua+(ub-ua)*(i+.55)/NC;c.fillStyle=rgba(PAL[i%4],(.16+.22*Math.sin(t*.002+i*.8))*lights);qd(pr(u0,wb,hb),pr(u1,wb,hb),pr(u1,wb,ha+.12),pr(u0,wb,ha+.12));c.fill()}
      c.strokeStyle="rgba(0,0,0,.5)";c.lineWidth=.8;for(let i=0;i<=NC;i++){const u=ua+(ub-ua)*i/NC;ln(pr(u,wb,hb),pr(u,wb,ha),"rgba(0,0,0,.45)",.8)}for(let i=0;i<=16;i++){const h=ha+(hb-ha)*i/16;ln(pr(ua,wb,h),pr(ub,wb,h),"rgba(0,0,0,.4)",.8)}}
    // floor and left jamb
    c.fillStyle="#0b0c11";qd(pr(ua,0,ha),pr(ub,0,ha),pr(ub,wb,ha),pr(ua,wb,ha));c.fill();
    if(lights>.01){const fg=c.createLinearGradient(0,pr(ua,0,ha)[1],0,pr(ua,wb,ha)[1]);fg.addColorStop(0,rgba([255,90,170],.12*lights));fg.addColorStop(1,rgba([255,110,160],.5*lights));c.fillStyle=fg;qd(pr(ua,0,ha),pr(ub,0,ha),pr(ub,wb,ha),pr(ua,wb,ha));c.fill()}
    for(let i=1;i<18;i++){const u=ua+(ub-ua)*i/18;ln(pr(u,0,ha),pr(u,wb,ha),"rgba(255,255,255,.06)",.8)}
    c.fillStyle="#07080c";qd(pr(ua,0,hb),pr(ua,wb,hb),pr(ua,wb,ha),pr(ua,0,ha));c.fill();
    if(lights>.01){c.fillStyle=rgba([180,60,200],.22*lights);qd(pr(ua,0,hb),pr(ua,wb,hb),pr(ua,wb,ha),pr(ua,0,ha));c.fill()}
    const sh=c.createLinearGradient(0,pr(ua,0,hb)[1],0,pr(ua,0,hb)[1]+34);sh.addColorStop(0,"rgba(0,0,0,.6)");sh.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=sh;qd(pr(ua,0,hb),pr(ub,0,hb),pr(ub,0,hb-.3),pr(ua,0,hb-.3));c.fill();
    c.restore();c.globalAlpha=a;
    c.strokeStyle=`rgba(255,255,255,${.16*det})`;c.lineWidth=1.2;qd(pr(ua,0,hb),pr(ub,0,hb),pr(ub,0,ha),pr(ua,0,ha));c.stroke();
    // side-wall LED panels
    if(lights>.01)for(let i=0;i<5;i++){const w0=(i+.3)/5*D,w1=(i+.72)/5*D,pp=.5+.5*Math.sin(t*.0014+i);c.fillStyle=rgba(PAL[(i+1)%4],(.2+.3*pp)*lights);qd(pr(W,w0,H-.3),pr(W,w1,H-.3),pr(W,w1,.35),pr(W,w0,.35));c.fill()}
    // deck lip, planked, with a lit top edge
    c.fillStyle="#12141b";qd(pr(-.12,-.12,.13),pr(W+.12,-.12,.13),pr(W+.12,-.12,0),pr(-.12,-.12,0));c.fill();texF(PL,-.12,W+.12,0,.13,.8,det,-.12);
    c.fillStyle="#1a1c25";qd(pr(-.12,-.12,.13),pr(W+.12,-.12,.13),pr(W+.12,0,.13),pr(-.12,0,.13));c.fill();ln(pr(-.12,-.12,.13),pr(W+.12,-.12,.13),`rgba(255,255,255,${.1+.28*lights})`,1.5);
    // steps
    [[.9,1.6],[2.6,3.3]].forEach(([s0,s1])=>{for(let j=0;j<3;j++){const wf=-(.13*(3-j)+.12),wt=-(.13*(2-j)+.12),h=.045*(j+1);
      c.fillStyle="#0c0e14";qd(pr(s0,wf,h),pr(s1,wf,h),pr(s1,wf,0),pr(s0,wf,0));c.fill();c.fillStyle="#171a22";qd(pr(s0,wf,h),pr(s1,wf,h),pr(s1,wt,h),pr(s0,wt,h));c.fill();ln(pr(s0,wf,h),pr(s1,wf,h),`rgba(255,255,255,${.12+.3*lights})`,1.3)}});
    // truss across the top, and returning along the side
    const tz=H+.02,tt2=H+.25;c.fillStyle="#0b0d12";qd(pr(-.16,-.05,tt2),pr(W+.16,-.05,tt2),pr(W+.16,-.05,tz),pr(-.16,-.05,tz));c.fill();texF(MT,-.16,W+.16,tz,tt2,.7,det*.9,-.05);
    qd(pr(W+.06,-.05,tt2),pr(W+.06,D,tt2),pr(W+.06,D,tz),pr(W+.06,-.05,tz));c.fillStyle="#0b0d12";c.fill();texS(MT,-.05,D,tz,tt2,.7,det*.7,W+.06);
    ln(pr(-.16,-.05,tt2),pr(W+.16,-.05,tt2),"rgba(170,180,205,.55)",1.6);ln(pr(-.16,-.05,tz),pr(W+.16,-.05,tz),"rgba(170,180,205,.45)",1.4);
    ln(pr(W+.06,-.05,tt2),pr(W+.06,D,tt2),"rgba(170,180,205,.4)",1.4);ln(pr(W+.06,-.05,tz),pr(W+.06,D,tz),"rgba(170,180,205,.3)",1.2);
    c.strokeStyle="rgba(150,160,185,.5)";c.lineWidth=1;c.beginPath();const NT=30;for(let i=0;i<NT;i++){const u0=-.16+(W+.32)*i/NT,u1=-.16+(W+.32)*(i+1)/NT,A=pr(u0,-.05,tz),B=pr(u0/2+u1/2,-.05,tt2),C=pr(u1,-.05,tz);c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C[0],C[1])}
    for(let i=0;i<12;i++){const w0=-.05+(D+.05)*i/12,w1=-.05+(D+.05)*(i+1)/12,A=pr(W+.06,w0,tz),B=pr(W+.06,(w0+w1)/2,tt2),C=pr(W+.06,w1,tz);c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C[0],C[1])}c.stroke();
    // towers at the corners
    [[-.2,-.04],[W+.04,W+.2]].forEach(([a0,a1])=>{c.fillStyle="#0c0e13";qd(pr(a0,-.05,tt2),pr(a1,-.05,tt2),pr(a1,-.05,0),pr(a0,-.05,0));c.fill();texF(MT,a0,a1,0,tt2,.7,det*.9,-.05)});
    c.fillStyle="#080a0e";qd(pr(W+.2,-.05,tt2),pr(W+.2,.15,tt2),pr(W+.2,.15,0),pr(W+.2,-.05,0));c.fill();
    c.fillStyle="#0c0e13";qd(pr(W+.04,D,tt2),pr(W+.2,D,tt2),pr(W+.2,D,0),pr(W+.04,D,0));c.fill();
    // speaker stacks with grilles, stage left
    for(let k=0;k<3;k++){const h0=k*.3+.02,h1=h0+.28,u0=-.78,u1=-.34;c.fillStyle="#08090d";qd(pr(u0,0,h1),pr(u1,0,h1),pr(u1,0,h0),pr(u0,0,h0));c.fill();texF(MT,u0,u1,h0,h1,.6,det*.6,0);
      c.fillStyle="#040508";qd(pr(u0+.03,0,h1-.03),pr(u1-.03,0,h1-.03),pr(u1-.03,0,h0+.03),pr(u0+.03,0,h0+.03));c.fill();
      for(let g=0;g<7;g++){const h=h0+.04+(h1-h0-.08)*g/6;ln(pr(u0+.04,0,h),pr(u1-.04,0,h),"rgba(130,140,165,.28)",.9)}
      c.strokeStyle="rgba(255,255,255,.13)";c.lineWidth=1;qd(pr(u0,0,h1),pr(u1,0,h1),pr(u1,0,h0),pr(u0,0,h0));c.stroke()}}
  c.restore();
  seating(a,det,lights,nm,br);
  if(det>.02){c.save();
    const N=11,NS=4,heads=[];
    for(let i=0;i<N;i++)heads.push(pr(-.05+(W+.1)*(i+.5)/N,-.12,H+.12));
    for(let i=0;i<NS;i++)heads.push(pr(W+.16,.3+(D-.6)*i/(NS-1),H+.12));
    const on=i=>cl(lights*1.5-i/(N+NS)*.5)*a;
    // colour washes thrown onto the facade, textured by the baked normal-map lighting
    if(lights>.02&&MT&&FB){const wc=WASH.getContext("2d"),wt=WT.getContext("2d");wc.clearRect(0,0,560,230);
      for(let i=0;i<N;i++){const o=on(i);if(o<.02)continue;const nmv=["pink","blue","amber","vio"][i%4],fxr=(i+.5)/N*560;
        wt.clearRect(0,0,80,230);wt.globalCompositeOperation="source-over";tiles(wt,FB[nmv],0,0,80,230,.5,1);wt.globalCompositeOperation="destination-in";const hg=wt.createLinearGradient(0,0,80,0);hg.addColorStop(0,"rgba(0,0,0,0)");hg.addColorStop(.5,"rgba(0,0,0,.8)");hg.addColorStop(1,"rgba(0,0,0,0)");wt.fillStyle=hg;wt.fillRect(0,0,80,230);
        wc.globalCompositeOperation="lighter";wc.globalAlpha=o*.7;wc.drawImage(WT,fxr-62,0,124,230);wc.globalAlpha=1}
      wc.globalCompositeOperation="destination-in";const vg=wc.createLinearGradient(0,0,0,230);vg.addColorStop(0,"rgba(0,0,0,.85)");vg.addColorStop(.55,"rgba(0,0,0,.28)");vg.addColorStop(1,"rgba(0,0,0,0)");wc.fillStyle=vg;wc.fillRect(0,0,560,230);wc.globalCompositeOperation="source-over";
      c.globalCompositeOperation="lighter";c.globalAlpha=a*det*.9;const n=48;
      for(let i=0;i<n;i++){const u0=W*i/n,u1=W*(i+1)/n,A=pr(u0,0,H),B=pr(u1,0,H),C=pr(u0,0,0),D2=pr(u1,0,0);c.drawImage(WASH,u0/W*560,0,Math.max(1,(u1-u0)/W*560),230,A[0],(A[1]+B[1])/2,B[0]-A[0]+.7,(C[1]+D2[1])/2-(A[1]+B[1])/2)}
      // spill on the lawn in front of the stage
      const g0=pr(0,-.15,0),g1=pr(W,-.15,0),g2=pr(W+.3,-1.9,0),g3=pr(-.3,-1.9,0),lg2=c.createLinearGradient(0,g0[1],0,g3[1]);lg2.addColorStop(0,rgba(PAL[0],.26*lights));lg2.addColorStop(1,rgba(PAL[1],0));c.globalAlpha=a*det;c.fillStyle=lg2;qd(g0,g1,g2,g3);c.fill();
      c.globalAlpha=1;c.globalCompositeOperation="source-over"}
    // moving heads
    heads.forEach((p,i)=>{c.globalAlpha=a*det;head(p[0],p[1],p[2]/137*.95,PAL[i%4],on(i),Math.sin(t*.0009+i*1.3)*.35,t)});
    c.globalAlpha=1;c.globalCompositeOperation="lighter";
    heads.forEach((p,i)=>{const o=on(i);if(o<.02)return;const z=p[2]/137,fx=p[0],fy2=p[1]+22*z,col=PAL[i%4],sw2=Math.sin(t*.0007+i*.9)*.2,bl=(i&1?1:-1)*.12+(i>=N?.12:0);
      const g=c.createLinearGradient(fx,fy2,fx+bl*220,fy2+230*z);g.addColorStop(0,rgba(col,.5*o));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.moveTo(fx-3,fy2);c.lineTo(fx+3,fy2);c.lineTo(fx+bl*220+60*z+sw2*140,fy2+230*z);c.lineTo(fx+bl*220-60*z+sw2*140,fy2+230*z);c.fill();
      const g2=c.createLinearGradient(fx,fy2,fx+bl*220,fy2+200*z);g2.addColorStop(0,rgba([255,255,255],.22*o));g2.addColorStop(1,rgba(col,0));c.fillStyle=g2;c.beginPath();c.moveTo(fx-1.5,fy2);c.lineTo(fx+1.5,fy2);c.lineTo(fx+bl*220+16*z+sw2*140,fy2+200*z);c.lineTo(fx+bl*220-16*z+sw2*140,fy2+200*z);c.fill();
      c.globalAlpha=.6*o;c.drawImage(GL[["pink","blue","amber","violet"][i%4]],fx-30*z,fy2-30*z,60*z,60*z);if(i%3===0){c.globalAlpha=.3*o;c.drawImage(GL.w,fx-120*z,fy2-3,240*z,6)}c.globalAlpha=1});
    // light pooled on the lawn
    const kk=pr(W/2,-.6,0)[2];[[pr(W*.5,-.8,0),2.6*kk,.4,PAL[0]],[pr(0,-.3,0),1.2*kk,.3,PAL[1]],[pr(W,.2,0),1.2*kk,.3,PAL[3]],[pr(W*.5,-1.8,0),3.2*kk,.14,[255,120,160]]].forEach(([p,rx,al,col])=>{c.save();c.translate(p[0],p[1]);c.scale(1,.2);c.globalAlpha=al*lights*a;c.drawImage(GL.w,-rx,-rx,rx*2,rx*2);c.restore()});
    c.restore()}}
function stringLights(t,on){if(on<.02)return;c.save();c.strokeStyle="rgba(12,12,18,.9)";c.lineWidth=1.4;
  [[100,260,1520,250,130],[290,340,1340,330,64]].forEach(([x0,y0,x1,y1,sag],li)=>{c.beginPath();const pts=[];for(let i=0;i<=40;i++){const u=i/40,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+sag*Math.sin(u*Math.PI);pts.push([x,y]);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    c.globalCompositeOperation="lighter";pts.forEach(([x,y],i)=>{if(i%2)return;const fl=.8+.2*Math.sin(t*.003+i*1.7+li);c.globalAlpha=on*.85*fl;c.drawImage(GL.amber,x-14,y-14,28,28);c.globalAlpha=on;c.fillStyle="#ffe2a8";c.beginPath();c.arc(x,y+2,1.9,0,6.283);c.fill()});c.globalCompositeOperation="source-over";c.globalAlpha=1});c.restore()}
function logoStep(lg,dk){const pv=window.__pv||0;
  // logo
  if(lc){drawLogo(lg);
    const vw=innerWidth,vh=innerHeight,Lw=Math.min(vw*.4,430),Lh=Lw*LH/LW,cxs=vw/2,cys=vh*.42,hd=document.querySelector(".hdr .logo"),hr=hd?hd.getBoundingClientRect():{left:24,top:10,width:56,height:49};
    const x0=cxs-Lw/2,y0=cys-Lh/2,e=dk,x=lerp(x0,hr.left+hr.width/2-(hr.width*1.02)/2,e),y=lerp(y0,hr.top+hr.height/2-(hr.width*1.02*LH/LW)/2,e),w=lerp(Lw,hr.width*1.02,e);
    lc.style.transform=`translate(${x}px,${y}px) scale(${w/LW})`;lc.style.opacity=lg>.002&&dk<.995?1:0;
    if(mark){const mo=window.__grove3d?ss(.87,.915,pv)*(1-ss(.925,.955,pv)):ss(.84,.92,pv)*(1-ss(.92,.96,pv));mark.style.opacity=mo;mark.style.top=(cys+Lh/2+14)+"px"}
    document.body.classList.toggle("logo-wait",dk<.995)}
}
function frame(t){requestAnimationFrame(frame);if(!built||!W)return;const r0=world.getBoundingClientRect();if(r0.bottom<0||r0.top>innerHeight)return;
  const cu=window.__cur||0;if(cu>1.6&&(lastDraw++&1))return;
  const pv=window.__pv||0,tt=RM?0:t;frameStep(pv);if(document.body.classList.contains("intro")&&pv<.02){lastPv=-1;return}if(Math.abs(pv-lastPv)<.0004){idleT++;if(idleT>20&&(lastDraw++&1))return}else idleT=0;lastPv=pv;
  // timeline
  cv.style.filter=pv<.09?`blur(${(4*(1-ss(0,.085,pv))).toFixed(1)}px) saturate(1.1)`:"none";
  const T=ss(.07,.5,pv),stageR=stageAlpha(pv),det=1,lights=ss(.52,.66,pv)*(1-ss(.62,.7,pv)),sx=ss(.66,.75,pv),up=ss(.5,.64,T*.0+pv),lg=ss(.72,.85,pv),dk=ss(.88,.96,pv);
  if(window.__grove3d){logoStep(ss(.79,.885,pv),ss(.925,.985,pv));return} // the 3D prairie replaces this scene; the logo still draws here
  const k=kf(T),nm=ss(.32,.88,T);window.__sunC=k.gl;window.__nm=nm;window.__br=k.br;window.__fog=k.fog;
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
  const mist=.35+k.fa*2+lights*.5;FOG.forEach((f,i)=>{c.save();c.globalAlpha=Math.min(.75,mist*(i?lights*.9+.05:1)*.8)*(1-.62*ss(.27,.42,pv)*(1-sx));const dx=((tt*.006*(1+i*.4)+i*420)%(VW+600))-300;c.drawImage(f,dx,HZ+50+i*28,720,190);c.drawImage(f,dx-VW-300,HZ+60+i*18,720,190);c.restore()});
  // fireflies
  if(nm>.25){c.save();c.globalCompositeOperation="lighter";flies.forEach(f=>{f.ph+=.012;f.x+=Math.cos(f.ph*.7)*.35;f.y+=Math.sin(f.ph*.9)*.22;if(f.x<0)f.x=VW;if(f.x>VW)f.x=0;c.globalAlpha=(.15+.85*Math.max(0,Math.sin(f.ph*1.3)))*ss(.25,.6,nm);const z=26*f.s;c.drawImage(GL[f.k],f.x-z/2,f.y-z/2,z,z)});c.restore()}
  ambient(tt,nm,k.br,lights,sx);
  // the day closes: after the stage leaves, the meadow settles into deep night so the mark can read
  if(sx>.001){c.fillStyle=`rgba(4,6,18,${sx*.4})`;c.fillRect(-300,-300,VW+600,VH+600)}
  // bloom: a cheap soft glow from the brightest parts of the frame
  if(!window.__tier&&(lights>.05||k.ga>.3)){if(!(blN++%5)){BLc.filter="brightness(.7) contrast(1.9) blur(1.5px)";BLc.drawImage(cv,0,0,cv.width,cv.height,0,0,BL.width,BL.height);BLc.filter="none"}c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="lighter";c.globalAlpha=.5;c.imageSmoothingQuality="high";c.drawImage(BL,0,0,cv.width,cv.height);c.restore()}
  logoStep(lg,dk);
}
if(RM)setTimeout(()=>{},0);
requestAnimationFrame(frame);
/* the willow canvas hides the plain backdrop once this scene is ready */
const iv=setInterval(()=>{if(built){window.__s2d=true;cv.style.opacity=1;clearInterval(iv)}},100);
})();
