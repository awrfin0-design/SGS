(()=>{/* Willow-branch curtain intro: hundreds of strands sway in the wind, then part as you scroll. */
const sec=document.getElementById("willow");if(!sec)return;
const stage=sec.querySelector(".w-stage"),cv=document.getElementById("wcv"),c=cv.getContext("2d"),ui=sec.querySelector(".w-ui");
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let rnd=7;const R=()=>(rnd=(rnd*16807)%2147483647)/2147483647;
const LAYERS=[{n:170,g:72,w:3.2,len:[.7,1],sp:.8},{n:140,g:45,w:4.2,len:[.78,1.05],sp:1},{n:110,g:20,w:5.4,len:[.85,1.12],sp:1.2}];
const strands=LAYERS.map(L=>Array.from({length:L.n},()=>({x:R()*1.06-.03,len:L.len[0]+R()*(L.len[1]-L.len[0]),ph:R()*6.28,sp:.7+R()*.6,dash:5+R()*4,L})));
let W=0,H=0,dpr=1,mx=-1e4,my=0,p=0,pv=0;
function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
addEventListener("resize",size);size();
stage.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});stage.addEventListener("pointerleave",()=>{mx=-1e4});
document.getElementById("wEnter").onclick=()=>{const st=document.getElementById("story");scrollTo({top:st.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0),behavior:RM?"auto":"smooth"})};
function prog(){const r=sec.getBoundingClientRect(),span=Math.max(1,sec.offsetHeight-stage.clientHeight);return cl((stage.getBoundingClientRect().top-r.top)/span)}
function frame(t){requestAnimationFrame(frame);if(!sec.offsetParent)return;if(cv.clientWidth!==W||cv.clientHeight!==H)size();
  const r=sec.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  p=prog();pv=RM?p:pv+(p-pv)*.12;const e=ease(pv),tt=RM?0:t;
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle="#0d0d0d";c.fillRect(0,0,W,H);
  const g=c.createRadialGradient(W/2,H*.62,10,W/2,H*.62,Math.max(W,H)*.6);g.addColorStop(0,`rgba(255,255,255,${.1+.18*e})`);g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
  const gust=.55+.45*Math.sin(tt*.00031)*Math.sin(tt*.00017+1.3),wind=Math.sin(tt*.0004)*18*gust;
  c.lineCap="round";
  strands.forEach(layer=>layer.forEach(s=>{const L=s.L,side=s.x<.5?-1:1,tgt=s.x<.5?.02+s.x*.12:.98-(1-s.x)*.12;
    const len=H*s.len*(1-e*.22),n=16;c.beginPath();
    for(let i=0;i<=n;i++){const k=i/n,y=-8+k*len;let x=(s.x+(tgt-s.x)*e*(.3+.7*k))*W;
      const sway=(Math.sin(tt*.0012*s.sp*L.sp+s.ph+k*2.4)*(6+26*gust)+wind)*Math.pow(k,1.5);x+=sway;
      const dx=x-mx,dy=y-my,d=Math.hypot(dx,dy);if(d<160)x+=Math.sign(dx||1)*(1-d/160)*50*k;
      i?c.lineTo(x,y):c.moveTo(x,y)}
    const v=L.g;c.strokeStyle=`rgb(${v},${v},${v})`;c.lineWidth=1;c.setLineDash([]);c.stroke();
    c.lineWidth=L.w;c.setLineDash([s.dash,s.dash*.55]);c.stroke()}));
  c.setLineDash([]);
  ui.style.opacity=1-cl(pv*3);ui.style.transform=`translate(-50%,-50%) translateY(${pv*-60}px)`;
}
requestAnimationFrame(frame);})();
