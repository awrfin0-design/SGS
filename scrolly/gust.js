(()=>{/* Wind gust: after the willow, a visible breeze crosses the scene and the teaser letters blow in on it. */
const story=document.getElementById("story");if(!story)return;const kick=story.querySelector('[data-b="teaser"] .kick');if(!kick)return;
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const txt=kick.textContent;kick.setAttribute("aria-label",txt);
kick.innerHTML=[...txt].map((ch,i)=>`<span class="ch" aria-hidden="true" style="--i:${i};--r:${(Math.sin(i*7.3)*60).toFixed(0)}deg;--y:${(Math.sin(i*2.1)*90).toFixed(0)}px">${ch===" "?"&nbsp;":ch}</span>`).join("");
const g=document.createElement("div");g.className="gust";g.setAttribute("aria-hidden","true");
g.innerHTML=Array.from({length:14},(_,i)=>`<i style="--t:${(8+i*6.1)%92}%;--d:${(i*.07).toFixed(2)}s;--w:${30+(i*37)%50}vw"></i>`).join("")+Array.from({length:10},(_,i)=>`<b style="--t:${(14+i*9)%88}%;--d:${(.1+i*.09).toFixed(2)}s;--s:${.6+(i%3)*.3}"></b>`).join("");
story.appendChild(g);
let played=false;
function blow(){if(RM)return;g.classList.remove("go");kick.classList.remove("blow");void g.offsetWidth;g.classList.add("go");kick.classList.add("blow")}
document.addEventListener("sgs:gust",()=>{played=true;blow()});
const tb=kick.closest(".b");
new MutationObserver(()=>{const on=tb.classList.contains("on");if(on&&!played){played=true;blow()}if(!on)played=false}).observe(tb,{attributes:true,attributeFilter:["class"]});
})();