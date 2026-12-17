(()=>{/* Willow curtain intro: verlet-rope branches with leaves and blossoms, falling petals,
a bee and a small bird, synthesized birdsong. Scroll parts the curtain; scroll speed swings it. */
const sec=document.getElementById("willow");if(!sec)return;
const world=document.getElementById("world"),stage=world.querySelector(".w-stage"),cv=document.getElementById("wcv"),c=cv.getContext("2d"),ui=stage.querySelector(".w-ui");
const sndBtn=document.createElement("button");sndBtn.type="button";sndBtn.id="sndGlobal";sndBtn.className="snd-g";sndBtn.setAttribute("aria-pressed","false");sndBtn.setAttribute("aria-label","Sound");sndBtn.innerHTML="<i></i><span>Sound off</span>";document.body.appendChild(sndBtn);
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t;
let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
let W=0,H=0,dpr=1;

/* ---------- sprites ---------- */
function sprite(w,h,draw){const o=document.createElement("canvas");o.width=w;o.height=h;draw(o.getContext("2d"),w,h);return o}
function leaf(col,hi){return sprite(46,9,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,hi);gr.addColorStop(.55,col);gr.addColorStop(1,col);
  g.fillStyle=gr;g.beginPath();g.moveTo(0,h/2);g.quadraticCurveTo(w*.45,-1,w,h/2);g.quadraticCurveTo(w*.45,h+1,0,h/2);g.fill();
  g.strokeStyle="rgba(220,240,190,.18)";g.lineWidth=.6;g.beginPath();g.moveTo(1,h/2);g.lineTo(w-3,h/2);g.stroke()})}
function flower(petal,center){return sprite(26,26,(g,w,h)=>{g.translate(w/2,h/2);for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);const gr=g.createRadialGradient(0,-6,1,0,-6,7);gr.addColorStop(0,"#fff");gr.addColorStop(1,petal);
  g.fillStyle=gr;g.beginPath();g.ellipse(0,-6,4.2,6.4,0,0,7);g.fill()}g.fillStyle=center;g.beginPath();g.arc(0,0,2.6,0,7);g.fill();
  g.fillStyle="#fff6b0";for(let i=0;i<6;i++){const a=i*1.05;g.beginPath();g.arc(Math.cos(a)*3.6,Math.sin(a)*3.6,.9,0,7);g.fill()}})}
function petal(col){return sprite(14,10,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#fff");gr.addColorStop(1,col);g.fillStyle=gr;
  g.beginPath();g.moveTo(1,h/2);g.bezierCurveTo(w*.3,-2,w,1,w-1,h/2);g.bezierCurveTo(w,h-1,w*.3,h+2,1,h/2);g.fill()})}
const LEAF=[leaf("#2c4a3a","#4d7356"),leaf("#3f6a34","#8fb26a"),leaf("#4f7c3a","#b4d47e"),leaf("#3a6b52","#6a9c7e"),leaf("#14241a","#2b4430")];
const FLOW=[flower("rgba(240,196,210,.85)","#a85a78"),flower("rgba(250,244,240,.9)","#c99aa8"),flower("rgba(226,170,190,.85)","#8e4664")];
const PET=[petal("#e8b6c6"),petal("#f4e8e6"),petal("#d99ab0")];

/* ---------- strands (verlet ropes) ---------- */
const LAYERS=[{n:292,len:[.6,.95],nodes:12,thin:1,skip:2,scale:.5,stem:"rgba(48,84,62,.55)",li:3,depth:.35,bloom:.006,alpha:.55},
              {n:270,len:[.68,1],nodes:14,thin:1,scale:.72,stem:"rgba(34,58,44,.85)",li:0,depth:.6,bloom:.008,alpha:.85},
              {n:213,len:[.76,1.05],nodes:17,scale:.95,stem:"rgba(36,62,34,.95)",li:1,depth:.85,bloom:.012,alpha:1},
              {n:63,len:[.88,1.15],nodes:20,scale:1.7,stem:"#16261a",li:4,depth:1.15,bloom:.006,alpha:1}];
let strands=[];
function build(){strands=LAYERS.map(L=>Array.from({length:L.n},()=>{const x0=R()*1.08-.04,len=L.len[0]+R()*(L.len[1]-L.len[0]);
  const nd=Array.from({length:L.nodes},(_,i)=>({x:x0*W,y:-10+i*(len*H/(L.nodes-1)),px:x0*W,py:-10+i*(len*H/(L.nodes-1))}));
  const blooms=[];for(let i=3;i<L.nodes;i++)if(R()<L.bloom)blooms.push({i,k:Math.floor(R()*3),s:.6+R()*.5,side:R()<.5?-1:1});
  return{x0,len,nd,seg:len*H/(L.nodes-1),L,ph:R()*6.28,blooms,lr:Array.from({length:L.nodes*2},()=>({a:(R()-.5)*.5,s:.75+R()*.5}))}}))}
function size(){dpr=Math.min(TIER()?1.2:1.6,devicePixelRatio||1);lastTier=TIER();const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;W=w;H=h;cv.width=W*dpr;cv.height=H*dpr;seed=11;build();for(let i=0;i<120;i++)sim(0,1,0)}

/* ---------- petals, bee, bird, fireflies of light ---------- */
const petals=Array.from({length:16},()=>({x:R(),y:R(),vx:0,vy:.2+R()*.5,r:R()*6.28,vr:(R()-.5)*.06,k:Math.floor(R()*3),s:.6+R()*.7,ph:R()*6}));
const bee={tr:[]},bird={st:0,t:0,next:2500};
let gustT=-1e9,gf=0,mvx=0,mvy=0,mx=-1e4,my=0,p=0,pv=0,lastY=scrollY,vel=0,last=0;

/* ---------- audio: synthesized birdsong, breeze ---------- */
let A=null,master,fxBus,windG,waltz,soundOn=false,chirpT=0;
function audioInit(){if(A)return;A=new (window.AudioContext||window.webkitAudioContext)();master=A.createGain();master.gain.value=0;master.connect(A.destination);fxBus=A.createGain();fxBus.gain.value=0;fxBus.connect(master);
  const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ns=A.createBufferSource();ns.buffer=nb;ns.loop=true;const lp=A.createBiquadFilter();lp.type="lowpass";lp.frequency.value=320;windG=A.createGain();windG.gain.value=.018;ns.connect(lp).connect(windG).connect(fxBus);ns.start();
  waltz=SGSWaltz(A,master,{level:1.4,bpm:70})}
function chirp(when,f0,f1,dur,vol){const o=A.createOscillator(),g=A.createGain();o.type="sine";o.frequency.setValueAtTime(f0,when);o.frequency.exponentialRampToValueAtTime(f1,when+dur);
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(vol*.45,when+.02);g.gain.exponentialRampToValueAtTime(.0001,when+dur);o.connect(g).connect(fxBus);o.start(when);o.stop(when+dur+.02)}
function song(){const t=A.currentTime+.05,kind=Math.floor(Math.random()*3);
  if(kind===0)for(let i=0;i<4+Math.random()*4;i++)chirp(t+i*.11,3200+Math.random()*900,2200,.08,.12);
  else if(kind===1){chirp(t,2400,4200,.18,.1);chirp(t+.25,4200,2600,.22,.1)}
  else for(let i=0;i<3;i++)chirp(t+i*.16,5000,3600+Math.random()*500,.05,.08)}
function setSound(on){audioInit();soundOn=on;A.resume();if(on)waltz.start();else waltz.stop();master.gain.setTargetAtTime(on?.85:0,A.currentTime,.4);sndBtn.setAttribute("aria-pressed",on);sndBtn.lastChild.textContent=on?"Sound on":"Sound off";document.dispatchEvent(new CustomEvent("sgs:sound",{detail:{on}}))}
window.SGSSound={get on(){return soundOn},set(v){setSound(!!v)}};
sndBtn.onclick=()=>setSound(!soundOn);

/* ---------- input ---------- */
addEventListener("resize",size);size();
addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect(),nx=e.clientX-r.left,ny=e.clientY-r.top;if(mx>-1e3){mvx=cl((nx-mx)*.2,-4,4);mvy=cl((ny-my)*.2,-4,4)}mx=nx;my=ny});document.addEventListener("pointerleave",()=>{mx=-1e4});
const kick=document.getElementById("wKick");let kShown=false,glide=0;
const txt="Something is stirring . . .";kick.setAttribute("aria-label",txt);
const sub2="Under the sycamores, the lights are coming on.";kick.innerHTML=[...txt].map((ch,i)=>`<span class="ch" aria-hidden="true" style="--i:${i};--r:${(Math.sin(i*7.3)*70).toFixed(0)}deg;--y:${(Math.sin(i*2.1)*110).toFixed(0)}px">${ch===" "?"&nbsp;":ch}</span>`).join("")+`<small class="k2">${sub2}</small>`;
function blow(now){gustT=now;kick.classList.remove("blow");void kick.offsetWidth;kick.classList.add("blow");if(A&&soundOn){windG.gain.setTargetAtTime(.25,A.currentTime,.2);windG.gain.setTargetAtTime(.04,A.currentTime+1.6,.6)}}
function span(){return Math.max(1,sec.offsetHeight)}
let chain=0;const root=document.documentElement;
function glideY(y1,d,done){const y0=scrollY;if(RM){scrollTo({top:y1,behavior:"instant"});done&&done();return}const t0=performance.now();cancelAnimationFrame(glide);root.style.scrollBehavior="auto";
  const stop=()=>{cancelAnimationFrame(glide);clearTimeout(chain);root.style.scrollBehavior=""};
  addEventListener("wheel",stop,{once:true,passive:true});addEventListener("touchstart",stop,{once:true,passive:true});addEventListener("keydown",stop,{once:true});
  const step=n=>{const k=Math.min(1,(n-t0)/d);scrollTo({top:y0+(y1-y0)*ease(k),behavior:"instant"});if(k<1)glide=requestAnimationFrame(step);else{root.style.scrollBehavior="";done&&done()}};glide=requestAnimationFrame(step)}
function glideTo(frac,d,done){glideY(sec.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0)+span()*frac,d||2800,done)}
/* Enter is automatic only as far as the first screen: the curtain parts and the line blows in. Everything after is scroll-driven. */
document.body.classList.add("intro");let introOn=true;const introOut=()=>{if(!introOn)return;introOn=false;document.body.classList.remove("intro")};
addEventListener("scroll",()=>{if(scrollY>40)introOut()},{passive:true});addEventListener("hashchange",introOut);
document.getElementById("wEnter").onclick=()=>{introOut();if(!soundOn)setSound(true);glideTo(.62,2600)};
function prog(){return cl(((parseFloat(getComputedStyle(stage).top)||0)-sec.getBoundingClientRect().top)/span())}
document.addEventListener("sgs:gust",()=>{gustT=performance.now()});let fr=0;

/* ---------- simulation ---------- */
function TIER(){return window.__tier||0}
var frozen,lastTier;
function sim(t,dt,e){const gb=Math.sin(t*.00013)*Math.sin(t*.00007+1.3),gust=gb>.55?(gb-.55)*2.2:0;const sv=cl(vel*.0008,-1,1);const gu=(t-gustT)/2800;gf=gu>0&&gu<1?Math.pow(Math.sin(gu*Math.PI),1.4)*1.5:0;
  strands.forEach(layer=>layer.forEach((s,si)=>{if(TIER()>=1&&s.L.depth<.9&&(si&1)||TIER()>=2&&s.L.depth<.4)return;const L=s.L,side=s.x0<.5?-1:1,edge=s.x0<.5?.015+s.x0*.1:.985-(1-s.x0)*.1;
    const pinX=lerp(s.x0,edge,e)*W,tieY=H*.5,tieX=(s.x0<.5?.06+s.x0*.05:.94-(1-s.x0)*.05)*W,nd=s.nd,n=nd.length;
    nd[0].x=pinX;nd[0].y=-10;nd[0].px=pinX;nd[0].py=-10;
    for(let i=1;i<n;i++){const q=nd[i],k=i/(n-1);let vx=(q.x-q.px)*.93,vy=(q.y-q.py)*.9;q.px=q.x;q.py=q.y;
      const wind=(Math.sin(t*.0007+q.y*.003+s.ph)*.5+Math.sin(t*.0013+q.x*.004)*.2)*(.03+gust*.5)*L.depth*.28;
      let fx=wind*k+sv*side*k*.9+gf*(.3+k)*L.depth*(.8+.4*Math.sin(q.y*.01+t*.004+s.ph)),fy=.42-gf*.05;
      const dx=q.x-mx,dy=q.y-my,d2=dx*dx+dy*dy;const RR=52*L.depth+16;if(d2<RR*RR){const d=Math.sqrt(d2)||1,f=1-d/RR;fx+=(dx/d*f*.8+mvx*f*.3)*L.depth;fy+=(dy/d*f*.25+mvy*f*.12)*L.depth}
      if(e>0&&q.y>tieY*.6){fx+=(tieX-q.x)*.012*e*k}
      q.x+=vx+fx*dt;q.y+=vy+fy*dt}
    const seg=s.seg*(1-e*.18);
    for(let it=0;it<(TIER()>=2?2:TIER()>=1?3:5);it++)for(let i=1;i<n;i++){const a=nd[i-1],b=nd[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,df=(d-seg)/d;
      if(i===1){b.x-=dx*df;b.y-=dy*df}else{a.x+=dx*df*.5;a.y+=dy*df*.5;b.x-=dx*df*.5;b.y-=dy*df*.5}}
  }))}

/* ---------- drawing ---------- */
let BD=null;
function backdrop(){const o=document.createElement("canvas");o.width=W*dpr;o.height=H*dpr;const g=o.getContext("2d");g.scale(dpr,dpr);let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#0a1c12");sky.addColorStop(.35,"#143a24");sky.addColorStop(.62,"#2a5a34");sky.addColorStop(.8,"#5d7a35");sky.addColorStop(1,"#0a160c");g.fillStyle=sky;g.fillRect(0,0,W,H);
  // three depths of trunks with mist between them
  [[.55,"#2f5a40",.012,8],[.75,"#1d3f2b",.02,5],[1,"#0b1a10",.03,3]].forEach(([d,col,wd,n],li)=>{
    for(let i=0;i<n;i++){const x=r()*W,w=W*wd*(.6+r()*.8),lean=(r()-.5)*w*.6;const tg=g.createLinearGradient(x-w,0,x+w,0);tg.addColorStop(0,col);tg.addColorStop(.35,li===0?"#46784f":li===1?"#2c5a3a":"#1a3322");tg.addColorStop(1,col);
      g.fillStyle=tg;g.beginPath();g.moveTo(x-w/2,H);g.bezierCurveTo(x-w/2,H*.6,x-w*.4+lean,H*.3,x-w*.35+lean*1.4,-10);g.lineTo(x+w*.35+lean*1.4,-10);g.bezierCurveTo(x+w*.4+lean,H*.3,x+w/2,H*.6,x+w/2,H);g.fill();
      g.strokeStyle="rgba(0,0,0,.25)";g.lineWidth=1;for(let k=0;k<w/3;k++){const bx=x-w/2+r()*w;g.beginPath();g.moveTo(bx,H*r());g.lineTo(bx+lean*.2,H*r());g.stroke()}}
    const m=g.createLinearGradient(0,H*.35,0,H);m.addColorStop(0,"rgba(120,130,118,0)");m.addColorStop(.7,`rgba(${li?"150,200,140":"180,225,150"},${.16-li*.04})`);m.addColorStop(1,"rgba(40,44,36,0)");g.fillStyle=m;g.fillRect(0,0,W,H)});
  // forest floor: ferns and moss
  const fl=g.createLinearGradient(0,H*.78,0,H);fl.addColorStop(0,"#1d3320");fl.addColorStop(1,"#060d07");g.fillStyle=fl;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=12)g.lineTo(x,H*.84-Math.sin(x*.01)*8-r()*10);g.lineTo(W,H);g.fill();
  g.strokeStyle="rgba(90,140,70,.55)";for(let i=0;i<W/3;i++){const x=r()*W,y=H*.86+r()*H*.14,l=8+r()*22,a=-1.57+(r()-.5)*1.4;g.lineWidth=.6+r();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+4,y+Math.sin(a)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  // painterly grain
  const id=g.getImageData(0,0,o.width,o.height),d=id.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*18;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0);
  const v=g.createRadialGradient(W/2,H*.5,H*.2,W/2,H*.5,Math.max(W,H)*.75);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(1,10,4,.65)");g.fillStyle=v;g.fillRect(0,0,W,H);return o}
const motes=Array.from({length:28},()=>({x:Math.random(),y:Math.random(),s:.5+Math.random()*1.6,ph:Math.random()*6}));
function bg(e,t){if(window.__s2d){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(dpr,0,0,dpr,0,0);return}if(!BD||BD.width!==Math.round(W*dpr))BD=backdrop();c.setTransform(1,0,0,1,0,0);c.drawImage(BD,0,0);c.setTransform(dpr,0,0,dpr,0,0);
  // the clearing glows warmer as the curtain parts
  const gx=W/2,gy=H*.6,glow=c.createRadialGradient(gx,gy,10,gx,gy,Math.max(W,H)*.6);glow.addColorStop(0,`rgba(255,214,120,${.38+.4*e})`);glow.addColorStop(.35,`rgba(160,210,110,${.12+.14*e})`);glow.addColorStop(1,"rgba(0,0,0,0)");
  c.globalCompositeOperation="screen";c.fillStyle=glow;c.fillRect(0,0,W,H);
  // god rays through the canopy
  for(let i=0;i<5;i++){const x=W*(.25+i*.13)+Math.sin(t*.0002+i)*20,a=.05+.03*Math.sin(t*.0007+i*2);const rg=c.createLinearGradient(x,0,x+W*.12,H);rg.addColorStop(0,`rgba(255,230,160,${a*1.4})`);rg.addColorStop(1,"rgba(255,236,190,0)");
    c.fillStyle=rg;c.beginPath();c.moveTo(x,0);c.lineTo(x+W*.04,0);c.lineTo(x+W*.2,H);c.lineTo(x+W*.1,H);c.fill()}
  c.globalCompositeOperation="screen";
  c.globalAlpha=1;
  // drifting mist and pollen motes
  for(let i=0;i<4;i++){const y=H*(.62+i*.08),x=((t*.00002*(i+1)+i*.3)%1.4-.2)*W,m=c.createRadialGradient(x,y,5,x,y,W*.35);m.addColorStop(0,"rgba(170,215,150,.08)");m.addColorStop(1,"rgba(170,215,150,0)");c.fillStyle=m;c.fillRect(0,0,W,H)}
  motes.forEach(q=>{q.ph+=.01;const x=(q.x+Math.sin(q.ph)*.01)*W,y=((q.y-t*.000012*q.s)%1+1)%1*H,a=.35+.35*Math.sin(t*.002+q.ph*3);c.fillStyle=`rgba(255,226,160,${a})`;c.beginPath();c.arc(x,y,q.s,0,7);c.fill()});
  c.globalCompositeOperation="source-over"}
function drawStrands(layer,t){const L=layer[0].L,img=LEAF[L.li],lw=img.width*.5*L.scale*(L.depth>.8?1.25:1.1),lh=img.height*.5*L.scale*(L.depth>.8?1.25:1.1);
  c.globalAlpha=L.alpha;layer.forEach((s,si)=>{if(TIER()>=1&&L.depth<.9&&(si&1)||TIER()>=2&&L.depth<.4)return;const nd=s.nd,n=nd.length;c.setTransform(dpr,0,0,dpr,0,0);c.strokeStyle=L.stem;c.lineWidth=(L.depth>.8?2.5:1.6)*L.scale;c.beginPath();c.moveTo(nd[0].x,nd[0].y);
    for(let i=1;i<n-1;i++){const mxp=(nd[i].x+nd[i+1].x)/2,myp=(nd[i].y+nd[i+1].y)/2;c.quadraticCurveTo(nd[i].x,nd[i].y,mxp,myp)}c.stroke();
    for(let i=1;i<n;i++){if(L.skip&&i%L.skip)continue;const a=nd[i-1],b=nd[i],ang=Math.atan2(b.y-a.y,b.x-a.x);
      for(let j=(L.li&&!L.thin)?0:1;j<2;j++){const lr=s.lr[i*2+j],side=j?1:-1,tt=j?.35:.8,x=lerp(a.x,b.x,tt),y=lerp(a.y,b.y,tt),an=ang+side*(.42+lr.a)+Math.sin(t*.002+i+s.ph)*.08;
        const co=Math.cos(an)*dpr,si=Math.sin(an)*dpr,sc=lr.s*(1-i/n*.25);c.setTransform(co*sc,si*sc,-si*sc,co*sc,x*dpr,y*dpr);c.drawImage(img,0,-lh/2,lw,lh)}}
    
    s.blooms.forEach(bl=>{const q=nd[bl.i];if(!q)return;const f=FLOW[bl.k],z=13*bl.s*L.scale;c.setTransform(dpr,0,0,dpr,q.x*dpr+bl.side*4*dpr,q.y*dpr);c.drawImage(f,-z/2,-z/2,z,z)})});
  c.globalAlpha=1;c.setTransform(dpr,0,0,dpr,0,0)}
const fleaves=Array.from({length:14},()=>({x:Math.random(),y:Math.random(),r:Math.random()*6,ph:Math.random()*6,s:.7+Math.random()*.6,k:Math.floor(Math.random()*3)}));
function drawLeaves(t,dt){const br=Math.sin(t*.00013)*Math.sin(t*.00007+1.3);fleaves.forEach(q=>{q.ph+=.015*dt;q.x+=(.0004+Math.max(0,br)*.002+Math.sin(q.ph)*.0007+gf*.0018)*dt;q.y+=(.0006+Math.cos(q.ph*.7)*.0004)*dt;q.r+=.02*dt*Math.sin(q.ph);
  if(q.y>1.05||q.x>1.05){q.x=-.05+Math.random()*.5;q.y=-.05}const img=LEAF[q.k+1],z=q.s*dpr,co=Math.cos(q.r)*z,si=Math.sin(q.r)*z*Math.abs(Math.sin(q.ph))+.15*z;
  c.setTransform(co,si,-si,co,q.x*W*dpr,q.y*H*dpr);c.drawImage(img,-img.width/2,-img.height/2)});c.setTransform(dpr,0,0,dpr,0,0)}
const midge={x:.3,y:.4};
function drawMidge(t){const x=W*(.3+.25*Math.sin(t*.00021)+.03*Math.sin(t*.013)),y=H*(.42+.12*Math.sin(t*.00033+2)+.025*Math.sin(t*.017));
  c.save();c.translate(x,y);c.strokeStyle="rgba(30,24,20,.85)";c.lineWidth=.6;c.beginPath();c.moveTo(-3,0);c.lineTo(3,0);for(const k of[-2,0,2]){c.moveTo(k,0);c.lineTo(k-1.5,3.5)}c.stroke();
  const f=Math.sin(t*.12);c.fillStyle="rgba(220,230,255,.45)";c.beginPath();c.ellipse(-.5,-2,1.3,3.2,-.6+f*.4,0,7);c.ellipse(.8,-2,1.3,3.2,.6-f*.4,0,7);c.fill();c.restore()}
function drawPetals(t,dt,e){const wind=Math.sin(t*.0004)*.6+cl(vel*.003,-2,2)+gf*.8;
  petals.forEach(q=>{q.ph+=.03*dt;q.x+=(wind*.0012+Math.sin(q.ph)*.0009)*dt;q.y+=q.vy*.0016*dt*(1+e);q.r+=q.vr*dt;
    if(q.y>1.05||q.x<-.05||q.x>1.05){q.y=-.05;q.x=R()}const s=q.s*dpr,co=Math.cos(q.r)*s,si=Math.sin(q.r)*s*Math.abs(Math.sin(q.ph*.7))+.2*s;
    c.setTransform(co,si,-si,co,q.x*W*dpr,q.y*H*dpr);c.drawImage(PET[q.k],-7,-5)});c.setTransform(dpr,0,0,dpr,0,0)}
function drawGust(t){if(gf<.02)return;const u=(t-gustT)/2800;c.save();c.lineCap="round";
  for(let i=0;i<20;i++){const y=H*(.08+(i*.047)%.86)+Math.sin(u*6+i)*14,len=W*(.18+(i%5)*.05),x=(u*1.5-.2+(i%7)*.045)*(W+len)-len*.5;
    const g=c.createLinearGradient(x-len,y,x,y);g.addColorStop(0,"rgba(255,244,214,0)");g.addColorStop(1,`rgba(255,244,214,${Math.min(.5,gf*.16)})`);c.strokeStyle=g;c.lineWidth=1+(i%3)*.6;
    c.beginPath();c.moveTo(x-len,y+Math.sin(u*5+i)*6);c.bezierCurveTo(x-len*.6,y-10,x-len*.3,y+10,x,y);c.stroke()}c.restore()}
function note(x,y,a,sz){c.save();c.globalAlpha=a;c.translate(x,y);c.fillStyle="#fff7d8";c.strokeStyle="#fff7d8";c.lineWidth=1.4;c.beginPath();c.ellipse(0,0,sz*.55,sz*.4,-.4,0,7);c.fill();
  c.beginPath();c.moveTo(sz*.5,-sz*.15);c.lineTo(sz*.5,-sz*1.5);c.quadraticCurveTo(sz*1.3,-sz*1.1,sz*1.1,-sz*.5);c.stroke();c.restore()}
function drawBee(t){const bt=t*.00011,x=W*(.5+.4*Math.sin(bt*1.3)+.06*Math.sin(bt*7)),y=H*(.46+.2*Math.sin(bt*2.1+1)+.035*Math.sin(bt*11));
  const dx=Math.cos(bt*1.3)*1.3,face=dx>=0?1:-1,tr=bee.tr;bee.x=x;bee.y=y;tr.push({x,y});if(tr.length>70)tr.shift();
  /* a soft dotted flight trail, like a storybook bee */
  c.save();c.lineCap="round";for(let i=2;i<tr.length;i+=2){const a=i/tr.length;c.strokeStyle=`rgba(255,236,170,${a*.32})`;c.lineWidth=.8+a*1.2;c.beginPath();c.moveTo(tr[i-2].x,tr[i-2].y);c.lineTo(tr[i].x,tr[i].y);c.stroke()}c.restore();
  const bob=Math.sin(t*.011)*1.6;c.save();c.translate(x,y+bob);c.scale(face*1.35,1.35);c.rotate(Math.sin(t*.008)*.1-face*.05);
  const gl=c.createRadialGradient(0,0,2,0,0,22);gl.addColorStop(0,"rgba(255,225,140,.28)");gl.addColorStop(1,"rgba(255,225,140,0)");c.fillStyle=gl;c.beginPath();c.arc(0,0,22,0,7);c.fill();
  /* legs and antennae */
  c.strokeStyle="#241b12";c.lineWidth=.8;c.beginPath();[-2,1.5,5].forEach((lx,i)=>{c.moveTo(lx,4);c.lineTo(lx-1.5,8+Math.sin(t*.02+i)*.8)});c.moveTo(10,-3);c.quadraticCurveTo(14,-8,17,-7);c.moveTo(10,-2);c.quadraticCurveTo(15,-5,18,-3);c.stroke();
  /* wings: two layers, blurred by the beat */
  const fl=Math.sin(t*.11);[[-3,-5,-.7,.5],[2,-6,-.1,.75]].forEach(([wx,wy,a0,al])=>{c.save();c.translate(wx,wy);c.rotate(a0-.2+fl*.55);c.fillStyle=`rgba(240,250,255,${.55*al})`;c.strokeStyle=`rgba(150,170,190,${.7*al})`;c.lineWidth=.6;
    c.beginPath();c.ellipse(0,-6.5,3.4,8,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(0,-13);c.moveTo(0,-4);c.lineTo(-2,-9);c.stroke();c.restore()});
  /* abdomen with stripes, fuzzy thorax, head */
  const g=c.createLinearGradient(0,-6,0,6);g.addColorStop(0,"#f2c04a");g.addColorStop(1,"#b9822a");c.fillStyle=g;c.beginPath();c.ellipse(-3,0,9,5.6,0,0,7);c.fill();
  c.save();c.beginPath();c.ellipse(-3,0,9,5.6,0,0,7);c.clip();c.fillStyle="#2a2018";[-7,-2.5].forEach(sx=>{c.beginPath();c.ellipse(sx,0,1.7,7,0,0,7);c.fill()});c.restore();
  const th=c.createRadialGradient(6,-1,1,6,-1,5.5);th.addColorStop(0,"#f6d377");th.addColorStop(1,"#c18a2c");c.fillStyle=th;c.beginPath();c.arc(6,-.5,4.8,0,7);c.fill();
  c.fillStyle="#2a2018";c.beginPath();c.arc(10.8,0,3.1,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(11.8,-.8,.8,0,7);c.fill();
  c.beginPath();c.moveTo(-11.5,0);c.lineTo(-14.5,.6);c.lineTo(-11.5,1.4);c.fill();c.restore()}
/* the bird: swoops in, perches on a willow twig and sings (notes drift up), then flies on */
const NT=[];
function drawSongbird(pose,fl,sing,tilt){/* faces +x; origin = body centre */
  c.save();c.rotate(tilt);
  if(pose==="fly"){c.fillStyle="#2c2018";c.save();c.rotate(-.1+fl*.9);c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(-4,-22-fl*4,-15,-19-fl*5);c.quadraticCurveTo(-8,-9,4,-1);c.fill();c.restore()}
  /* tail */c.fillStyle="#3f2f23";c.beginPath();c.moveTo(-9,-1);c.lineTo(-24,pose==="perch"?7:2);c.lineTo(-22,pose==="perch"?10:5);c.lineTo(-8,3);c.fill();
  /* body, breast, head */c.fillStyle="#6b4f37";c.beginPath();c.ellipse(0,0,13,8,.05,0,7);c.fill();
  const br=c.createRadialGradient(6,3,1,6,3,10);br.addColorStop(0,"#f08b4a");br.addColorStop(1,"#c9622e");c.fillStyle=br;c.beginPath();c.ellipse(5,2.5,8.5,6,.2,0,7);c.fill();
  c.fillStyle="#6b4f37";c.beginPath();c.arc(11.5,-5,5.2,0,7);c.fill();c.fillStyle="#d77a3d";c.beginPath();c.ellipse(13.4,-3.2,3.2,2.4,.3,0,7);c.fill();
  /* beak (opens while singing) */const o=sing?Math.abs(Math.sin(performance.now()*.02))*2.6:0;c.fillStyle="#d8b457";c.beginPath();c.moveTo(16,-6.4);c.lineTo(21,-5.2-o*.3);c.lineTo(16,-5);c.fill();c.beginPath();c.moveTo(16,-4.6);c.lineTo(20,-3.4+o);c.lineTo(15.5,-3.6);c.fill();
  c.fillStyle="#120d09";c.beginPath();c.arc(12.8,-6.2,1.25,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(13.2,-6.6,.4,0,7);c.fill();
  if(pose==="perch"){c.fillStyle="#2c2018";c.beginPath();c.ellipse(-2,1.5,8,4.2,.2,0,7);c.fill();c.strokeStyle="#4a3a2a";c.lineWidth=1.1;c.beginPath();c.moveTo(0,7);c.lineTo(0,12);c.moveTo(3,7);c.lineTo(3,12);c.stroke()}
  c.restore()}
function drawBird(t,dt){
  if(bird.st===0){bird.next-=dt*16;if(bird.next<=0){bird.st=1;bird.t=0;bird.dir=R()<.5?1:-1;bird.px=W*(bird.dir>0?.58+R()*.16:.26+R()*.16);bird.py=H*(.3+R()*.12);bird.sx=bird.dir>0?-70:W+70;bird.sy=H*(.06+R()*.1)}if(!NT.length)return}
  let x=0,y=0,pose="fly",tilt=0,sing=false,vis=bird.st>0;
  if(bird.st===1){bird.t+=dt*16/2800;const k=Math.min(1,bird.t),e=ease(k);x=lerp(bird.sx,bird.px,e);y=lerp(bird.sy,bird.py,e)+Math.sin(k*8)*6*(1-k);tilt=(.3*(1-k)-.15*k)*bird.dir;if(k>=1){bird.st=2;bird.t=0;if(soundOn)song()}}
  else if(bird.st===2){bird.t+=dt*16/4600;const k=bird.t;x=bird.px;y=bird.py;pose="perch";sing=k>.08&&k<.8;tilt=-.12+Math.sin(t*.004)*.03;
    if(sing&&(bird.nt=(bird.nt||0)-dt*16)<=0){bird.nt=420;NT.push({x:x+bird.dir*24,y:y-10,a:1,vx:bird.dir*(.25+R()*.2),s:5+R()*2});if(soundOn&&R()<.5)song()}
    if(k>=1){bird.st=3;bird.t=0}}
  else if(bird.st===3){bird.t+=dt*16/2200;const k=Math.min(1,bird.t),e=k*k;x=bird.px+bird.dir*e*(W*.7);y=bird.py-e*H*.3-Math.sin(k*6)*5*k;tilt=-.35*bird.dir*k;if(k>=1){bird.st=0;bird.next=6000+R()*8000}}
  for(let i=NT.length-1;i>=0;i--){const n=NT[i];n.x+=n.vx*dt;n.y-=.45*dt;n.vx+=Math.sin(t*.003+i)*.004;n.a-=.0065*dt;if(n.a<=0){NT.splice(i,1);continue}note(n.x,n.y,n.a,n.s)}
  if(!vis)return;
  /* the twig it perches on, fading in as the bird nears */
  const tw=bird.st===1?ease(cl((bird.t-.5)/.5)):bird.st===2?1:1-cl(bird.t*2);if(tw>.01){c.save();c.globalAlpha=tw;c.translate(bird.px,bird.py+13);c.scale(bird.dir,1);c.strokeStyle="#2a1f16";c.lineWidth=3.2;c.lineCap="round";c.beginPath();c.moveTo(-90,-5);c.quadraticCurveTo(-30,4,40,0);c.stroke();c.lineWidth=1.6;c.beginPath();c.moveTo(-20,2);c.quadraticCurveTo(0,14,20,22);c.stroke();
    [[-55,-4,-.5],[-10,2,.5],[28,0,-.3],[18,20,.9]].forEach(([lx,ly,la])=>{c.save();c.translate(lx,ly);c.rotate(la);c.drawImage(LEAF[1],0,-LEAF[1].height*.2,LEAF[1].width*.4,LEAF[1].height*.4);c.restore()});c.restore()}
  c.save();c.translate(x,y);c.scale(bird.dir*1.25,1.25);drawSongbird(pose,Math.sin(t*.035),sing,tilt*(bird.dir>0?1:1));c.restore()}

/* ---------- loop ---------- */
function frame(t){requestAnimationFrame(frame);if(!sec.offsetParent||!W){if(cv.clientWidth)size();if(soundOn&&A)fxBus.gain.setTargetAtTime(0,A.currentTime,.3);return}
  if(cv.clientWidth!==W||cv.clientHeight!==H||lastTier!==TIER())size();
  const r=world.getBoundingClientRect();const dt=Math.min(3,(t-(last||t))/16.7)||1;last=t;
  vel=vel*.9+(scrollY-lastY)*.6;mvx*=.85;mvy*=.85;lastY=scrollY;
  if(soundOn&&A){const vis=r.bottom>0&&r.top<innerHeight;master.gain.setTargetAtTime(.85,A.currentTime,.5);fxBus.gain.setTargetAtTime(vis?1:0,A.currentTime,.6);
    windG.gain.setTargetAtTime(.015+Math.min(.03,Math.abs(vel)*.0006),A.currentTime,.4);
    if(vis){chirpT-=dt;if(chirpT<=0){song();chirpT=420+Math.random()*700}}}
  if(r.bottom<0||r.top>innerHeight)return;
  if(((window.__cur||0)>1.6||TIER()>=2)&&(fr++&1))return;
  p=prog();pv=RM?p:pv+(p-pv)*.13;window.__pv=pv;
  if((window.__cur||0)>2.2&&pv>.97){if(frozen)return;frozen=true}else frozen=false;const e=ease(cl(pv/.55)),tt=RM?0:t;
  cv.style.transform=`scale(${1+.5*ease(cl(pv/.85))}) translateX(${(window.__camx||0)*-.06}px)`;cv.style.transformOrigin="50% 64%";
  if(pv>.62&&!kShown){kShown=true;if(RM)kick.classList.add("blow","still");else blow(t)}if(pv<.46&&kShown){kShown=false;kick.classList.remove("blow","still");gustT=-1e9}

  {const k=ease(cl(((window.__cur||0)-.1)/.42));kick.style.opacity=1-k;kick.style.transform=`translate(-50%,-50%) translateX(${k*46}vw)`;kick.style.filter=k>.02?`blur(${k*9}px)`:"none"}
  if(!RM)sim(tt,dt,e);else sim(0,1,e);
  c.setTransform(dpr,0,0,dpr,0,0);bg(e,tt);
  drawStrands(strands[0],tt);drawStrands(strands[1],tt);
  drawStrands(strands[2],tt);
  if(!RM)drawLeaves(tt,dt);
  drawGust(tt);
  drawStrands(strands[3],tt);
  if(!RM)drawPetals(tt,dt,e);
  ui.style.opacity=1-cl(pv*7);ui.style.transform=`translate(-50%,-50%) translateY(${pv*-60}px)`;
}
requestAnimationFrame(frame);})();
