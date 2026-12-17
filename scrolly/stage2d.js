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
const tint=(img,col,w,h,mode)=>{const o=mk(w,h),g=o.getContext("2d");if(img){const p=g.createPattern(img,"repeat");g.save();g.scale(w/img.width*1.6,w/img.width*1.6);g.fillStyle=p;g.fillRect(0,0,w/(w/img.width*1.6)+2,h/(w/img.width*1.6)+2);g.restore()}else{g.fillStyle=col;g.fillRect(0,0,w,h)}
  g.globalCompositeOperation=mode||"multiply";g.fillStyle=col;g.fillRect(0,0,w,h);g.globalCompositeOperation="source-over";return o};

/* ---------- pre-rendered layers (rebuilt when a texture arrives) ---------- */
let BACK,FRAME,DL,DR,VAL,SEATS;
function buildBack(){const o=mk(VW,VH),g=o.getContext("2d");
  const sky=g.createLinearGradient(0,0,0,560);sky.addColorStop(0,"#03060b");sky.addColorStop(.6,"#0a1a22");sky.addColorStop(1,"#1e4040");g.fillStyle=sky;g.fillRect(0,0,VW,VH);
  for(let i=0;i<130;i++){g.fillStyle=`rgba(255,255,240,${.15+rnd()*.5})`;g.fillRect(rnd()*VW,rnd()*320,1+rnd()*1.2,1+rnd()*1.2)}
  let r=g.createRadialGradient(1010,170,4,1010,170,260);r.addColorStop(0,"rgba(220,235,255,.85)");r.addColorStop(.12,"rgba(180,210,240,.3)");r.addColorStop(1,"rgba(90,140,170,0)");g.fillStyle=r;g.fillRect(0,0,VW,600);
  g.fillStyle="#e8f0fa";g.beginPath();g.arc(1010,170,21,0,7);g.fill();
  // layers of sycamore trunks and canopy, nearer = darker and bigger
  for(let L=0;L<3;L++){const n=11-L*2,fog=.62-L*.2;
    for(let i=0;i<n;i++){const x=(i+rnd()*.7)/n*VW*1.1-60,w=22+L*20+rnd()*16,top=-20,bot=520;
      const tr=tint(T.bark_platanus,"#8b8f86",Math.ceil(w),bot-top,"multiply");g.save();g.globalAlpha=1;g.drawImage(tr,x,top);
      const sh=g.createLinearGradient(x,0,x+w,0);sh.addColorStop(0,"rgba(0,0,0,.65)");sh.addColorStop(.45,"rgba(0,0,0,0)");sh.addColorStop(1,"rgba(0,0,0,.8)");g.fillStyle=sh;g.fillRect(x,top,w,bot-top);
      const fg=g.createLinearGradient(0,top,0,bot);fg.addColorStop(0,`rgba(10,26,28,${fog+.05})`);fg.addColorStop(1,`rgba(26,58,56,${fog+.08})`);g.fillStyle=fg;g.fillRect(x,top,w,bot-top);g.restore()}
    for(let i=0;i<46-L*8;i++){const x=rnd()*VW,y=40+rnd()*170+L*20,s=60+rnd()*90;const rg=g.createRadialGradient(x,y,2,x,y,s);rg.addColorStop(0,`rgba(${14+L*5},${34+L*8},${30+L*5},.95)`);rg.addColorStop(1,"rgba(8,22,20,0)");g.fillStyle=rg;g.fillRect(x-s,y-s,s*2,s*2)}}
  const mist=g.createLinearGradient(0,330,0,560);mist.addColorStop(0,"rgba(120,170,160,0)");mist.addColorStop(1,"rgba(120,170,160,.35)");g.fillStyle=mist;g.fillRect(0,330,VW,230);
  BACK=o}
function buildFrame(){const o=mk(VW,VH),g=o.getContext("2d"),wd=tint(T.dark_planks,"#6a5a4a",VW,VH);
  const part=(x,y,w,h)=>{g.drawImage(wd,x,y,w,h,x,y,w,h)};
  part(0,0,330,VH);part(1270,0,330,VH);part(0,0,VW,150);
  // shading: columns lit from inside, deep shadow outside
  [[0,330,1],[1270,1600,-1]].forEach(([a,b,s])=>{const gr=g.createLinearGradient(a,0,b,0);gr.addColorStop(s>0?0:1,"rgba(0,0,0,.9)");gr.addColorStop(s>0?.7:.3,"rgba(0,0,0,.35)");gr.addColorStop(s>0?1:0,"rgba(255,200,120,.12)");g.fillStyle=gr;g.fillRect(a,0,b-a,VH)});
  const hd=g.createLinearGradient(0,0,0,150);hd.addColorStop(0,"rgba(0,0,0,.85)");hd.addColorStop(1,"rgba(0,0,0,.25)");g.fillStyle=hd;g.fillRect(0,0,VW,150);
  // gold trim with a metallic sweep
  const gold=(x,y,w,h,v)=>{const gr=v?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h);["#5a4217","#e7c978","#fff0b8","#b98a2f","#4a3512"].forEach((cc,i,a)=>gr.addColorStop(i/(a.length-1),cc));g.fillStyle=gr;g.fillRect(x,y,w,h)};
  gold(322,150,9,VH,true);gold(1269,150,9,VH,true);gold(322,142,956,9,false);gold(200,48,1200,5,false);gold(300,128,1000,3,false);
  for(let i=0;i<9;i++){gold(354+i*112,60,3,60,true)}
  const ed=g.createLinearGradient(0,150,0,230);ed.addColorStop(0,"rgba(0,0,0,.65)");ed.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=ed;g.fillRect(331,151,938,80);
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
const dust=Array.from({length:110},()=>({x:380+rnd()*840,y:160+rnd()*380,s:.6+rnd()*1.8,ph:rnd()*6,v:.1+rnd()*.3}));
let W=0,H=0,dpr=1,q=1,qLast=1,tier=0,ema=16,lastT=0,cool=0,mx=0,my=0,smx=0,smy=0,skip=0;
addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return false;if(w===W&&h===H&&q===qLast)return true;W=w;H=h;qLast=q;dpr=Math.min(1.25,devicePixelRatio||1)*q;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);return true}

let FC=null,FK=-1;
function floorBase(d){const o=FC||(FC=mk(VW,VH+60)),g=o.getContext("2d");g.clearRect(0,0,VW,VH+60);
  const hy=300-60*d,rows=[470,VH+30],mat=T.weathered_planks;
  const widen=1+.55*d;const c=g;
  for(let y=Math.floor(rows[0]-40*d);y<rows[1];y+=3){const k=(y-hy);if(k<=0)continue;const tt=cl((y-480)/440);
    const l=HX-(HX-lerp(330,-160,tt))*widen,r=HX+(lerp(1270,1760,tt)-HX)*widen;
    if(mat){const sc=mat.width/ (520),scale=300/k;const v=((9000/k)*.22+d*mat.height*.9)%mat.height,u0=mat.width/2-(HX-l)/k*300*.45,uw=(r-l)/k*300*.45;
      const sx=((u0%mat.width)+mat.width)%mat.width;const sw=Math.min(uw,mat.width);c.drawImage(mat,0,Math.floor(v),mat.width,2,l,y,r-l,3.2)}
    else{c.fillStyle=`rgb(${70+tt*30},${52+tt*20},${36+tt*14})`;c.fillRect(l,y,r-l,3.2)}}
  // seams converge to the vanishing point
  c.strokeStyle="rgba(0,0,0,.28)";c.lineWidth=1.2;c.beginPath();for(let i=-9;i<=9;i++){c.moveTo(HX+i*30,470);c.lineTo(HX+i*150*widen,VH+30)}c.stroke();
  const gr=c.createLinearGradient(0,470,0,VH);gr.addColorStop(0,"rgba(4,8,8,.78)");gr.addColorStop(1,"rgba(4,6,6,.55)");c.fillStyle=gr;c.fillRect(0,470,VW,VH);
  const bf=c.createLinearGradient(0,462,0,590);bf.addColorStop(0,"rgba(10,26,28,.95)");bf.addColorStop(1,"rgba(10,26,28,0)");c.fillStyle=bf;c.fillRect(0,462,VW,130)}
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
  if(tier<2)LAMPS.forEach((L,i)=>{const a=.2*up*(.9+.1*Math.sin(tt*1.3+i*1.7)),x0=L.x,y0=150,x1=L.tx,y1=640,hw=34+i%2*12;
    const gr=c.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,`rgba(255,226,170,${a})`);gr.addColorStop(1,"rgba(255,226,170,0)");c.fillStyle=gr;c.beginPath();c.moveTo(x0-9,y0);c.lineTo(x0+9,y0);c.lineTo(x1+hw*2.4,y1);c.lineTo(x1-hw*2.4,y1);c.closePath();c.fill()});
  c.globalCompositeOperation="source-over";
  // 3 · the stage floor
  cam(.2,.5);floor(d,up,tt);
  // 4 · ghost light
  cam(.5,.8);{const gx=1090,gy=585;c.fillStyle="#0c0c0d";c.fillRect(gx-2,gy-170,4,170);c.beginPath();c.ellipse(gx,gy,26,6,0,0,7);c.fill();
    const fl=.88+.12*Math.sin(tt*7)*Math.sin(tt*2.3);c.globalCompositeOperation="lighter";[[200,.5],[90,.9],[28,1]].forEach(([r,a])=>{c.globalAlpha=a*fl*(.6+.4*up);c.drawImage(glow,gx-r,gy-172-r,r*2,r*2)});c.globalAlpha=1;c.globalCompositeOperation="source-over";
    c.fillStyle="#fff4d6";c.beginPath();c.arc(gx,gy-172,7,0,7);c.fill();c.strokeStyle="rgba(20,20,20,.7)";c.lineWidth=1;c.beginPath();c.arc(gx,gy-172,12,0,7);c.stroke()}
  // 5 · dust in the beams
  c.globalCompositeOperation="lighter";if(tier<2)dust.forEach(p=>{p.ph+=.01;p.y-=p.v*.12;if(p.y<150)p.y=560;const a=(.25+.35*Math.sin(p.ph*2+p.x))*up;c.fillStyle=`rgba(255,228,180,${Math.max(0,a)})`;c.beginPath();c.arc(p.x+Math.sin(p.ph)*6,p.y,p.s,0,7);c.fill()});c.globalCompositeOperation="source-over";
  // 6 · proscenium frame (no curtain: the wooden stage is open to the trees)
  cam(.8,1.1);
  c.drawImage(FRAME,0,0);
  // 7 · audience, nearest, leaves the frame as the camera pushes in
  cam(1.6,1.8);c.drawImage(SEATS,0,VH-250+d*170,VW,360);
}

/* film grain, vignette and haze are CSS overlays (GPU), not per-frame canvas fills */
{const g=grain.getContext("2d"),sm=mk(128,128);sm.getContext("2d").drawImage(grain,0,0,128,128);const url=sm.toDataURL("image/png");
 const fx=document.createElement("div");fx.setAttribute("aria-hidden","true");fx.className="s-fx";fx.style.cssText="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 38%,rgba(0,0,0,.62) 100%)";
 const gr=document.createElement("div");gr.className="s-grain";gr.style.cssText=`position:absolute;inset:-40px;pointer-events:none;opacity:.07;mix-blend-mode:overlay;background:url(${url});animation:sGrain .8s steps(5) infinite`;
 cv.parentNode.insertBefore(fx,cv.nextSibling);cv.parentNode.insertBefore(gr,fx);
 if(!document.getElementById("sGrainK")){const st=document.createElement("style");st.id="sGrainK";st.textContent="@keyframes sGrain{0%{transform:translate(0,0)}20%{transform:translate(-14px,9px)}40%{transform:translate(11px,-12px)}60%{transform:translate(-8px,-6px)}80%{transform:translate(13px,10px)}100%{transform:translate(0,0)}}@media (prefers-reduced-motion:reduce){.s-grain{animation:none!important}}";document.head.appendChild(st)}}
let first=true,parity=0;
function frame(t){requestAnimationFrame(frame);
  const r=world.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight){lastT=0;return}
  // measure real frame time and step quality down if the machine is struggling
  if(lastT){const dt=t-lastT;ema+=(Math.min(dt,120)-ema)*.06;if(t>cool&&ema>26&&tier<2){tier++;cool=t+2500;window.__tier=tier;q=tier>=2?.75:1;ema=18}}lastT=t;
  if(((window.__cur||0)>1.6||tier>=1)&&(parity++&1))return;
  if(!size())return;if(dirty||!BACK)rebuild();
  draw(t);if(first){first=false;window.__s2d=true;document.dispatchEvent(new Event("sgs:stage"))}}
requestAnimationFrame(frame);
})();
