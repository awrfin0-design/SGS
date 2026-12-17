(()=>{
/* ================= beats (from the 12/11/26 call notes) ================= */
const BEATS={
  teaser:{n:"Brand teaser",d:"Willow intro · “Something is stirring . . .” (always first)"},
  coming:{n:"Coming July 2027",d:"Text only + newsletter prompt"},
  dates:{n:"Dates / Times / Location",d:"Banner · 7 nights",h:1},
  tickets:{n:"Buy Tickets",d:"Link to Seating / Tickets",h:1},
  video:{n:"Video",d:"Added after launch",h:1},
  plays:{n:"Plays carousel",d:"Flip through all 7 nights",nw:1},
  newsletter:{n:"Newsletter",d:"Signup form"},
  explore:{n:"Explore / Announcements",d:"9 links · hidden ones locked"},
  social:{n:"Social feed",d:"Instagram, Facebook, YouTube, TikTok",h:1}
};
const FEB=["teaser","coming","dates","tickets","video","plays","newsletter","explore","social"];
const PRESETS={
  jan:{order:["teaser","coming","newsletter","explore","plays","dates","tickets","video","social"],hide:["plays","dates","tickets","video","social"]},
  feb:{order:FEB,hide:["dates","tickets","video","social"]},
  all:{order:FEB,hide:[]}
};
const KEY="sgsBeats.v1";
let cfg;try{cfg=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!cfg||!Array.isArray(cfg.order)||cfg.order.length!==FEB.length||!FEB.every(b=>cfg.order.includes(b)))cfg={order:[...PRESETS.all.order],hide:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}};

/* ================= scene states (design space 1240 × 860) ================= */
const DW=1240,DH=860,NP=9;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const P=o=>Object.assign({x:620,y:520,w:40,h:40,r:20,a:0,g:.88,arch:0,notch:0,flap:0,play:0},o);
const W0={l:.6,curt:1,fa:1,lx:620,ly:300,lr:105,dock:1,sunY:250,camx:0};
const fill=(f)=>Array.from({length:NP},(_,i)=>f(i)||P({}));
const EXL=[0,0,1,1,1,1,1,0,0];
const S={
  teaser:{...W0,l:.03,curt:1,fa:0,ly:380,lr:120,dock:0,sunY:1000,camx:0,p:fill(()=>null)},
  coming:{...W0,l:.62,ly:290,dock:0,sunY:240,camx:-40,p:fill(()=>null)},
  dates:{...W0,l:.86,sunY:170,camx:-140,p:fill(i=>i<7&&P({x:620+(i-3)*150,y:520,w:118,h:118,r:59,a:1,g:.94}))},
  tickets:{...W0,l:.8,sunY:190,camx:-220,p:fill(i=>P({x:620,y:500,w:i?120:560,h:i?120:270,r:18,a:i?0:1,g:.95,notch:i?0:1}))},
  video:{...W0,l:.55,sunY:300,camx:-300,p:fill(i=>P({x:620,y:440,w:i?200:860,h:i?200:484,r:14,a:i?0:1,g:.13,play:i?0:1}))},
  plays:{...W0,l:.74,sunY:230,camx:-380,p:fill(i=>i<7&&P({x:620+(i-3)*175,y:460,w:220,h:330,r:16,a:.0,g:.95}))},
  newsletter:{...W0,l:.5,sunY:330,camx:-460,p:fill(i=>P({x:620,y:470,w:i?100:560,h:i?100:340,r:10,a:i?0:1,g:.96,flap:i?0:1}))},
  explore:{...W0,l:.27,sunY:560,camx:-560,p:fill(i=>P({x:620+[-2,-1,0,1,2,-1.5,-.5,.5,1.5][i]*220,y:i<5?300:590,w:190,h:230,r:14,arch:1,a:1,g:EXL[i]?.93:.42}))},
  social:{...W0,l:.09,sunY:250,camx:-640,p:fill(i=>i<6&&P({x:620+(i%3-1)*230,y:i<3?360:590,w:200,h:200,r:12,a:1,g:.32}))}
};
function mix(a,b,e){const o={};for(const k in a){if(k==="p")continue;o[k]=lerp(a[k],b[k],e)}
  o.p=a.p.map((pa,i)=>{const pb=b.p[i],q={};for(const k in pa)q[k]=lerp(pa[k],pb[k],e);return q});return o}

/* ================= DOM ================= */
const story=document.getElementById("story"),stage=story.querySelector(".stage"),cv=document.getElementById("cv"),cx=cv.getContext("2d"),ov=document.getElementById("ov");
const slotEl=document.querySelector(".hdr .logo"),scrub=document.getElementById("scrub"),bed=document.getElementById("bed");
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const blocks=[...story.querySelectorAll(".b")];
let seq=[],N=1,cur=0,W=0,H=0,dpr=1;
function apply(){
  cfg.order=["teaser",...cfg.order.filter(b=>b!=="teaser")];cfg.hide=cfg.hide.filter(b=>b!=="teaser");
  seq=cfg.order.filter(b=>!cfg.hide.includes(b));if(!seq.length){seq=["teaser"]}
  N=seq.length;story.style.height=(N*105+45)+"vh";
  scrub.innerHTML="";seq.forEach((b,i)=>{const d=document.createElement("button");d.title=`${i+1}. ${BEATS[b].n}`;d.setAttribute("aria-label",d.title);d.onclick=()=>go(b);scrub.appendChild(d)});
  blocks.forEach(el=>{el.hidden=!seq.includes(el.dataset.b)});
  save();renderList();
}
const span=()=>Math.max(1,story.offsetHeight-stage.clientHeight);
const HOLD=.5;
function prog(){const r=story.getBoundingClientRect(),top=stage.getBoundingClientRect().top;return cl((top-r.top)/span())*(N-1+HOLD)}
function go(b){const k=seq.indexOf(b);if(k<0)return;const hdr=stage.getBoundingClientRect().top-story.getBoundingClientRect().top>0?0:0;
  scrollTo({top:story.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0)+(k+.1)/(N-1+HOLD)*span()+hdr,behavior:RM?"auto":"smooth"})}
ov.addEventListener("click",e=>{const a=e.target.closest("[data-go]");if(a){e.preventDefault();go(a.dataset.go)}});

/* ================= drawing ================= */
const gry=v=>{v=Math.round(cl(v)*255);return`rgb(${v},${v},${v})`};
const sky=l=>lerp(.05,.93,l);
function rr(c,x,y,w,h,r,rt){rt=Math.min(rt,w/2,h);r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+rt,y);c.lineTo(x+w-rt,y);c.arcTo(x+w,y,x+w,y+rt,rt);c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r);c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r);c.lineTo(x,y+rt);c.arcTo(x,y,x+rt,y,rt);c.closePath()}

/* ===== leaf mark geometry (unit space; mirrors the header SVG) ===== */
const LOBES=[[0,1.3,.30],[-48,1.05,.27],[48,1.05,.27],[-98,.72,.22],[98,.72,.22]];
const LEAF=(()=>{const C=[0,.35],pcs=LOBES.map(([th,L,w])=>{const t=th*Math.PI/180,dx=Math.sin(t),dy=-Math.cos(t),px=Math.cos(t),py=Math.sin(t),p=new Path2D();
  p.moveTo(C[0],C[1]);p.quadraticCurveTo(C[0]+dx*L*.5+px*w*1.7,C[1]+dy*L*.5+py*w*1.7,C[0]+dx*L,C[1]+dy*L);p.quadraticCurveTo(C[0]+dx*L*.5-px*w*1.7,C[1]+dy*L*.5-py*w*1.7,C[0],C[1]);p.closePath();return{path:p}});
  const st=new Path2D();st.moveTo(-.04,.3);st.quadraticCurveTo(-.03,.9,.12,1.3);st.lineTo(.2,1.26);st.quadraticCurveTo(.05,.9,.05,.3);st.closePath();pcs.push({path:st});return pcs})();
function render(t,slot,time){
  const s=Math.min(W/DW,H/DH),ox=(W-DW*s)/2,oy=(H-DH*s)/2,c=cx;
  const i=Math.min(N-1,Math.floor(t)),f=t-i,st=i>=N-1?mix(S[seq[N-1]],S[seq[N-1]],0):mix(S[seq[i]],S[seq[i+1]],ease(cl((f-.4)/.6))),l=st.l;
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=gry(sky(l));c.fillRect(0,0,W,H);
  c.setTransform(s*dpr,0,0,s*dpr,ox*dpr,oy*dpr);
  const X0=-ox/s-20,X1=(W-ox)/s+20,Y1=(H-oy)/s+20;
  // sun / moon
  c.globalAlpha=.9;c.fillStyle=gry(l<.35?.82:sky(l)+.06);c.beginPath();c.arc(980+st.camx*.1,st.sunY,l<.35?40:70,0,7);c.fill();
  if(l<.35){c.fillStyle=gry(sky(l));c.beginPath();c.arc(996+st.camx*.1,st.sunY-12,36,0,7);c.fill()}
  c.globalAlpha=1;
  // hills, three parallax layers
  [[.12,620,70,.004,1.1],[.25,690,55,.006,2.3],[.4,770,40,.009,4.1]].forEach(([k,base,amp,fq,ph],n)=>{
    c.fillStyle=gry(cl(sky(l)-k*(.4+.6*l)));c.beginPath();c.moveTo(X0,Y1);
    for(let x=X0;x<=X1;x+=12){const wx=x-st.camx*(.3+n*.35);c.lineTo(x,base-amp*Math.sin(wx*fq+ph)-amp*.4*Math.sin(wx*fq*2.7+ph*2))}
    c.lineTo(X1,Y1);c.closePath();c.fill()});
  // panels (the cutouts)
  st.p.forEach(p=>{if(p.a<.01)return;c.globalAlpha=p.a;const x=p.x-p.w/2,y=p.y-p.h/2;
    c.fillStyle=gry(p.g);c.strokeStyle=gry(p.g<.5?p.g+.25:p.g-.25);c.lineWidth=1.5;rr(c,x,y,p.w,p.h,p.r,Math.max(p.r,p.arch*p.w/2));c.fill();c.stroke();
    if(p.notch>.01){c.fillStyle=gry(sky(l));[x,x+p.w].forEach(nx=>{c.beginPath();c.arc(nx,p.y,22*p.notch,0,7);c.fill()});
      c.setLineDash([7,7]);c.strokeStyle=gry(p.g-.3);c.globalAlpha=p.a*p.notch;c.beginPath();c.moveTo(x+p.w-150,y+14);c.lineTo(x+p.w-150,y+p.h-14);c.stroke();c.setLineDash([])}
    if(p.flap>.01){c.globalAlpha=p.a*p.flap;c.strokeStyle=gry(p.g-.35);c.lineWidth=2;c.beginPath();c.moveTo(x+6,y+6);c.lineTo(p.x,p.y-p.h*.02);c.lineTo(x+p.w-6,y+6);c.stroke()}
    if(p.play>.01){c.globalAlpha=p.a*p.play;c.fillStyle=gry(.9);c.beginPath();c.arc(p.x,p.y,44,0,7);c.fill();c.fillStyle=gry(p.g);c.beginPath();c.moveTo(p.x-12,p.y-18);c.lineTo(p.x+20,p.y);c.lineTo(p.x-12,p.y+18);c.closePath();c.fill()}
    c.globalAlpha=1});
  // curtains
  if(st.curt<.999){const half=(X1-X0)/2+30,wid=(1-st.curt)*half;c.fillStyle="#0b0b0b";c.fillRect(X0,-20,wid,Y1+40);c.fillRect(X1-wid,-20,wid,Y1+40);
    c.strokeStyle="rgba(255,255,255,.07)";c.lineWidth=2;for(let k=1;k<6;k++){const a=X0+wid*k/6,b=X1-wid*k/6;c.beginPath();c.moveTo(a,-20);c.lineTo(a,Y1);c.moveTo(b,-20);c.lineTo(b,Y1);c.stroke()}}
  // first beat melts out of the forest frame: the grey scene fades in over the willow stage
  const A0=seq[0]==="teaser"?ease(cl((t-.3)/.6)):1;document.body.classList.toggle("fog",A0>=.995);
  if(A0<1){c.save();c.setTransform(dpr,0,0,dpr,0,0);c.globalCompositeOperation="destination-out";c.globalAlpha=1-A0;c.fillStyle="#000";c.fillRect(0,0,W,H);c.restore()}
  const hb=document.querySelector(".hdr").getBoundingClientRect().bottom,PIN=A0<1?cl(1-(stage.getBoundingClientRect().top-hb)/(H*.5)):1;
  // logo: a sycamore leaf. Its lobes and stem drift in like falling leaves, assemble, then the veins draw; it docks into the header
  if(st.dock<.985){const d=ease(cl(st.dock)),lx=lerp(st.lx,slot.x,d),ly=lerp(st.ly,slot.y,d),lr=lerp(st.lr,slot.r,d),fa=st.fa,ink=l<.5?"#eef3df":gry(.08),bgc=gry(sky(l)),u=lr*.8;
    LEAF.forEach((pc,k)=>{const sd=(k*137)%360/57.3,drift=(1-fa)*(330+60*Math.sin(time/900+k)),dx=Math.cos(sd)*drift,dy=Math.sin(sd)*drift*.6+(1-fa)*Math.sin(time/700+k*2)*30,
      rot=(1-fa)*(k%2?1.9:-1.6)+(1-fa)*Math.sin(time/1100+k)*.5+fa*Math.sin(time/1700+k)*.012;
      c.save();c.translate(lx+dx,ly+dy-u*.1);c.rotate(rot);c.scale(u,u);c.globalAlpha=(.5+.5*fa)*PIN;c.fillStyle=ink;c.fill(pc.path);c.restore()});
    const vp=cl((fa-.55)/.45);if(vp>0){c.save();c.translate(lx,ly-u*.1);c.scale(u,u);c.strokeStyle=bgc;c.lineWidth=.028;c.lineCap="round";
      LOBES.forEach(([th,L])=>{const t=th*Math.PI/180,dx=Math.sin(t),dy=-Math.cos(t);c.beginPath();c.moveTo(0,.35);c.lineTo(dx*L*.82*vp,.35+dy*L*.82*vp);
        for(const f of[.35,.58]){if(vp>f){const bx=dx*L*f,by=.35+dy*L*f,q=Math.min(1,(vp-f)*2.4)*L*.2;[1,-1].forEach(sg=>{const a2=t+sg*.75;c.moveTo(bx,by);c.lineTo(bx+Math.sin(a2)*q,by-Math.cos(a2)*q)})}}c.stroke()});c.restore()}}
  return{s,ox,oy,st};
}

/* ================= plays carousel: full-bleed nights ================= */
const pfull=document.getElementById("pfull"),pcar=document.getElementById("pcar"),cards=[...pcar.querySelectorAll(".ps")],pdots=document.getElementById("pdots");
let ci=0,pf="all";
const vis=()=>cards.filter(c=>pf==="all"||c.dataset.aud===pf);
function layout(){const v=vis();ci=cl(ci,0,v.length-1);
  cards.forEach(c=>{c.hidden=!v.includes(c)});
  const w=pfull.clientWidth,sw=v[0]?v[0].offsetWidth:w,gap=18,x=(w-sw)/2-ci*(sw+gap);
  pcar.style.transform=`translateX(${x}px)`;
  v.forEach((c,k)=>{c.classList.toggle("act",k===ci);c.classList.toggle("prev",k<ci);c.classList.toggle("next",k>ci);c.setAttribute("aria-hidden",k!==ci);c.inert=k!==ci});pfull.scrollLeft=0;
  const a=v[ci];if(a){pfull.style.setProperty("--pb",a.style.getPropertyValue("--pb"));pfull.style.setProperty("--pk",a.style.getPropertyValue("--pk"))}
  pdots.innerHTML=v.map((c,k)=>`<button class="${k===ci?"on":""}" aria-label="Night ${k+1}"></button>`).join("");
  [...pdots.children].forEach((d,k)=>d.onclick=()=>{ci=k;layout()})}
cards.forEach(c=>c.addEventListener("click",e=>{if(e.target.closest("a"))return;const k=vis().indexOf(c);if(k!==ci){ci=k;layout()}}));
document.getElementById("pprev").onclick=()=>{ci--;layout()};document.getElementById("pnext").onclick=()=>{ci++;layout()};
pfull.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{pfull.querySelectorAll(".chip").forEach(x=>x.classList.toggle("on",x===b));pf=b.dataset.f;ci=0;layout()});
let tx=null;pcar.addEventListener("pointerdown",e=>{tx=e.clientX});
addEventListener("pointerup",e=>{if(tx===null)return;const dx=e.clientX-tx;if(Math.abs(dx)>50){ci+=dx<0?1:-1;layout()}tx=null});
addEventListener("resize",layout);pfull.addEventListener("scroll",()=>{pfull.scrollLeft=0});
addEventListener("keydown",e=>{if(seq[Math.round(cur)]!=="plays"||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==="ArrowRight"){ci++;layout()}if(e.key==="ArrowLeft"){ci--;layout()}});
layout();
document.getElementById("nl").addEventListener("submit",e=>{e.preventDefault();const f=e.target;if(!f.checkValidity()){f.reportValidity();return}f.hidden=true;f.nextElementSibling.hidden=false});

/* ================= beat editor ================= */
const bedT=document.getElementById("bedT"),bedP=document.getElementById("bedP"),bedL=document.getElementById("bedL");
bedT.onclick=()=>{const o=bedP.hidden;bedP.hidden=!o;bedT.setAttribute("aria-expanded",o)};
function move(b,to){const o=cfg.order;o.splice(o.indexOf(b),1);o.splice(cl(to,0,o.length),0,b);apply()}
let dragB=null;
function renderList(){
  bedL.innerHTML="";let n=0;
  cfg.order.forEach((b,idx)=>{const off=cfg.hide.includes(b),li=document.createElement("li");li.draggable=true;li.dataset.b=b;li.className=off?"off":"";
    li.innerHTML=`<span class="gr" aria-hidden="true">⋮⋮</span><input type="number" min="1" max="${cfg.order.length}" value="${idx+1}" aria-label="Position of ${BEATS[b].n}">
      <span class="nm"><b>${BEATS[b].n}${BEATS[b].nw?' <em>new</em>':""}</b><small>${off?"Hidden":"Beat "+(++n)} · ${BEATS[b].d}</small></span>
      <button class="ud" data-d="-1" aria-label="Move ${BEATS[b].n} up">↑</button><button class="ud" data-d="1" aria-label="Move ${BEATS[b].n} down">↓</button>
      <button class="eye" aria-pressed="${!off}" aria-label="${off?"Show":"Hide"} ${BEATS[b].n}">${off?"Show":"Hide"}</button>`;
    li.querySelector("input").onchange=e=>move(b,(+e.target.value||1)-1);
    li.querySelectorAll(".ud").forEach(u=>u.onclick=()=>move(b,idx+ +u.dataset.d));
    li.querySelector(".eye").onclick=()=>{cfg.hide=off?cfg.hide.filter(x=>x!==b):[...cfg.hide,b];apply()};
    li.ondragstart=e=>{dragB=b;li.classList.add("drag");e.dataTransfer.effectAllowed="move"};
    li.ondragend=()=>{dragB=null;li.classList.remove("drag")};
    li.ondragover=e=>{e.preventDefault()};
    li.ondrop=e=>{e.preventDefault();if(dragB&&dragB!==b)move(dragB,cfg.order.indexOf(b))};
    bedL.appendChild(li)});
}
bed.querySelectorAll("[data-pre]").forEach(b=>b.onclick=()=>{const p=PRESETS[b.dataset.pre];cfg={order:[...p.order],hide:[...p.hide]};apply();scrollTo({top:story.offsetTop-80})});
document.getElementById("bedReset").onclick=()=>{cfg={order:[...PRESETS.all.order],hide:[]};apply()};
const playBtn=document.getElementById("bedPlay");let playing=false,lastTs=0;
function stopPlay(){if(!playing)return;playing=false;playBtn.textContent="▶ Play from top"}
playBtn.onclick=()=>{if(playing){stopPlay();return}scrollTo({top:Math.max(0,story.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0))});playing=true;lastTs=0;playBtn.textContent="■ Stop";
  setTimeout(()=>requestAnimationFrame(step),80)};
function step(ts){if(!playing)return;if(!lastTs)lastTs=ts;const dt=Math.min(64,ts-lastTs);lastTs=ts;
  const px=span()/((N-1+HOLD)*3200)*dt;scrollBy(0,Math.max(1,px));
  if(story.getBoundingClientRect().bottom<=innerHeight+2)stopPlay();else requestAnimationFrame(step)}
["wheel","touchstart","keydown"].forEach(ev=>addEventListener(ev,e=>{if(e.target.closest&&e.target.closest("#bed"))return;stopPlay()},{passive:true}));

/* ================= loop ================= */
function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
addEventListener("resize",size);
let lastBi=-1;
function frame(time){
  requestAnimationFrame(frame);
  const shown=!!story.offsetParent;document.body.classList.toggle("nostory",!shown);
  if(!shown){slotEl&&slotEl.classList.remove("docked");return}
  if(cv.clientWidth!==W||cv.clientHeight!==H)size();
  const target=prog();cur=RM?target:lerp(cur,target,.14);if(Math.abs(cur-target)<1e-4)cur=target;
  const cr=cv.getBoundingClientRect(),sr=slotEl?slotEl.getBoundingClientRect():{left:0,top:-80,width:40,height:40},s0=Math.min(W/DW,H/DH),ox0=(W-DW*s0)/2,oy0=(H-DH*s0)/2;
  const slot={x:(sr.left-cr.left+sr.width/2-ox0)/s0,y:(sr.top-cr.top+sr.height/2-oy0)/s0,r:sr.width*.36/s0};
  const o=render(cur,slot,time);
  ov.style.transform=`translate(${o.ox}px,${o.oy}px) scale(${o.s})`;ov.classList.toggle("dark",o.st.l<.5);
  slotEl&&slotEl.classList.toggle("docked",o.st.dock>.98);
  const sb=story.getBoundingClientRect();document.body.classList.toggle("away",sb.bottom<innerHeight*.6||sb.top>innerHeight*.3);
  blocks.forEach(el=>{const k=seq.indexOf(el.dataset.b);if(k<0)return;let v=cur<k?cl((cur-(k-.22))/.22):cl(1-(cur-(k+.42))/.2);if(k===N-1&&cur>=k)v=1;if(k===0&&cur<=0)v=1;
    el.style.opacity=v;el.style.transform=(el.classList.contains("c")?"translate(-50%,-50%) ":"")+`translateY(${(1-v)*22}px)`;el.classList.toggle("on",v>.6)});
  const bi=Math.min(N-1,Math.round(cur));if(bi!==lastBi){lastBi=bi;[...scrub.children].forEach((d,i)=>d.classList.toggle("cur",i===bi));
    [...bedL.children].forEach(li=>li.classList.toggle("now",li.dataset.b===seq[bi]))}
}
size();apply();requestAnimationFrame(frame);
})();
