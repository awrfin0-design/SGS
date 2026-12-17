/* SGS layout editor: every section on every inner page can be reordered, and moved from one page to another.
   Edit layout (bottom-left) opens a map of all pages and their sections. Drag a section chip to a new spot or another page,
   or use the arrows / Move to... menu on the section itself. Saved in this browser; Reset puts the original layout back.
   The homepage beats have their own Beats panel. */
(function(){
  const KEY="sgs.layout.v1",SKIP=new Set(["home"]),SEL="section,nav.subnav,article.play";
  const pages=[...document.querySelectorAll(".pg[data-pg]")].filter(p=>!SKIP.has(p.dataset.pg));
  if(!pages.length)return;
  const pretty=s=>s.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const nodes={};              // key -> element
  const home={};               // key -> original page
  const label={};
  pages.forEach(pg=>{[...pg.children].filter(n=>n.matches(SEL)).forEach((n,i)=>{const k=pg.dataset.pg+":"+i;n.dataset.sk=k;nodes[k]=n;home[k]=pg.dataset.pg;
    const h=n.querySelector("h1,h2,h3");label[k]=(h&&h.textContent.trim().replace(/\s+/g," ").slice(0,38))||(n.classList.contains("subnav")?"Sub-navigation":n.classList.contains("hero")?"Closing banner":n.classList.contains("band")?"Content band "+(i+1):"Section "+(i+1))})});
  const original=()=>{const o={};pages.forEach(pg=>{o[pg.dataset.pg]=[...pg.children].filter(n=>n.matches(SEL)).map(n=>n.dataset.sk)});return o};
  let order=original(),DEF=JSON.parse(JSON.stringify(order));
  try{const sv=JSON.parse(localStorage.getItem(KEY)||"null");if(sv){const have=new Set(Object.keys(nodes));const seen=new Set();const o={};pages.forEach(p=>o[p.dataset.pg]=(sv[p.dataset.pg]||[]).filter(k=>have.has(k)&&!seen.has(k)&&seen.add(k)));
    Object.keys(DEF).forEach(pg=>DEF[pg].forEach(k=>{if(!seen.has(k)){(o[pg]=o[pg]||[]).push(k)}}));order=o}}catch(e){}
  const pgEl=Object.fromEntries(pages.map(p=>[p.dataset.pg,p]));
  function apply(){pages.forEach(pg=>{const keep=[...pg.children].filter(n=>!n.matches(SEL));const first=keep[0];
      (order[pg.dataset.pg]||[]).forEach(k=>{const n=nodes[k];if(first)pg.insertBefore(n,first);else pg.appendChild(n)})});decorate();paint()}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(order))}catch(e){}};
  function pageOf(k){return Object.keys(order).find(p=>order[p].includes(k))}
  function move(k,toPage,idx){const from=pageOf(k);order[from]=order[from].filter(x=>x!==k);const arr=order[toPage]=order[toPage]||[];arr.splice(idx==null?arr.length:Math.min(idx,arr.length),0,k);save();apply()}
  function nudge(k,d){const p=pageOf(k),a=order[p],i=a.indexOf(k),j=i+d;if(j<0||j>=a.length)return;a.splice(i,1);a.splice(j,0,k);save();apply()}
  // ---------- UI
  const css=document.createElement("style");css.textContent=`
  #layBtn{position:fixed;left:16px;bottom:64px;z-index:9998;font:600 13px/1 Inter,system-ui,sans-serif;background:#fff;color:#111;border:1.5px solid #111;border-radius:999px;padding:11px 18px;cursor:pointer}
  body.lay-on #layBtn{background:#111;color:#fff}
  #layPanel{position:fixed;top:84px;right:12px;bottom:12px;width:350px;z-index:9997;background:#fff;color:#111;border:1.5px solid #111;border-radius:16px;display:none;flex-direction:column;font:13px/1.35 Inter,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.3)}
  body.lay-on #layPanel{display:flex}
  #layPanel header{padding:14px 16px;border-bottom:1px solid #ddd;display:flex;justify-content:space-between;align-items:center}
  #layPanel header b{font-size:15px}#layPanel header button{font:inherit;font-weight:700;background:none;border:1px solid #111;border-radius:999px;padding:6px 12px;cursor:pointer}
  #layPanel .lp{padding:8px 12px 14px;overflow:auto;flex:1}
  #layPanel details{margin:6px 0;border:1px solid #ddd;border-radius:10px}
  #layPanel summary{cursor:pointer;padding:9px 12px;font-weight:700;display:flex;justify-content:space-between}
  #layPanel ul{list-style:none;margin:0;padding:4px 8px 8px;min-height:28px}
  #layPanel li{display:flex;align-items:center;gap:6px;padding:7px 8px;margin:3px 0;border:1px solid #ccc;border-radius:8px;background:#fafafa;cursor:grab}
  #layPanel li.moved{border-color:#111;background:#fff4d6}
  #layPanel li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #layPanel li button{border:0;background:none;cursor:pointer;font-size:14px;padding:0 3px}
  #layPanel li.drag{opacity:.4}#layPanel ul.over{outline:2px dashed #111;outline-offset:-2px}
  #layPanel small{display:block;padding:0 16px 10px;color:#666}
  .lay-tb{display:none}
  body.lay-on .pg:not([hidden]) [data-sk]{outline:2px dashed rgba(255,170,0,.9);outline-offset:-3px;position:relative}
  body.lay-on .pg:not([hidden]) [data-sk]>.lay-tb{display:flex;position:absolute;z-index:60;top:8px;left:8px;gap:6px;align-items:center;background:#111;color:#fff;border-radius:999px;padding:5px 8px;font:600 12px/1 Inter,system-ui,sans-serif}
  .lay-tb button,.lay-tb select{font:inherit;background:#fff;color:#111;border:0;border-radius:999px;padding:5px 9px;cursor:pointer}
  `;document.head.appendChild(css);
  const btn=document.createElement("button");btn.id="layBtn";btn.type="button";btn.textContent="Edit layout";btn.setAttribute("aria-pressed","false");document.body.appendChild(btn);
  const panel=document.createElement("aside");panel.id="layPanel";panel.setAttribute("aria-label","Layout editor");panel.innerHTML='<header><b>Layout</b><button type="button" id="layReset">Reset all</button></header><small>Drag a section to reorder it or drop it on another page. Moved sections are highlighted.</small><div class="lp"></div>';document.body.appendChild(panel);
  btn.addEventListener("click",()=>{const on=document.body.classList.toggle("lay-on");btn.setAttribute("aria-pressed",on);btn.textContent=on?"Done editing":"Edit layout";paint()});
  panel.querySelector("#layReset").addEventListener("click",()=>{order=JSON.parse(JSON.stringify(DEF));try{localStorage.removeItem(KEY)}catch(e){}apply()});
  function decorate(){Object.entries(nodes).forEach(([k,n])=>{let tb=n.querySelector(":scope>.lay-tb");if(!tb){tb=document.createElement("div");tb.className="lay-tb";n.insertBefore(tb,n.firstChild)}
      const cur=pageOf(k);tb.innerHTML="";const t=document.createElement("span");t.textContent=label[k];tb.appendChild(t);
      const mk=(s,f,ttl)=>{const b=document.createElement("button");b.type="button";b.textContent=s;b.title=ttl;b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();f()});tb.appendChild(b)};
      mk("↑",()=>nudge(k,-1),"Move up");mk("↓",()=>nudge(k,1),"Move down");
      const sel=document.createElement("select");sel.setAttribute("aria-label","Move to page");sel.innerHTML='<option value="">Move to…</option>'+pages.map(p=>`<option value="${p.dataset.pg}"${p.dataset.pg===cur?" disabled":""}>${pretty(p.dataset.pg)}</option>`).join("");
      sel.addEventListener("change",()=>{if(sel.value){const to=sel.value;move(k,to);location.hash="#"+to}});tb.appendChild(sel)})}
  function paint(){const lp=panel.querySelector(".lp");const open=new Set([...lp.querySelectorAll("details[open]")].map(d=>d.dataset.pg));const cur=(location.hash||"#home").slice(1);lp.innerHTML="";
    pages.forEach(p=>{const pg=p.dataset.pg;const d=document.createElement("details");d.dataset.pg=pg;if(open.has(pg)||pg===cur)d.open=true;
      d.innerHTML=`<summary><span>${pretty(pg)}</span><span>${(order[pg]||[]).length}</span></summary>`;const ul=document.createElement("ul");ul.dataset.pg=pg;
      (order[pg]||[]).forEach(k=>{const li=document.createElement("li");li.draggable=true;li.dataset.k=k;if(home[k]!==pg)li.classList.add("moved");li.innerHTML=`<span title="${label[k]}">⠿ ${label[k]}${home[k]!==pg?" ("+pretty(home[k])+")":""}</span>`;
        const up=document.createElement("button");up.textContent="↑";up.addEventListener("click",()=>nudge(k,-1));const dn=document.createElement("button");dn.textContent="↓";dn.addEventListener("click",()=>nudge(k,1));li.append(up,dn);
        li.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",k);e.dataTransfer.effectAllowed="move";li.classList.add("drag")});li.addEventListener("dragend",()=>li.classList.remove("drag"));ul.appendChild(li)});
      ul.addEventListener("dragover",e=>{e.preventDefault();ul.classList.add("over")});ul.addEventListener("dragleave",()=>ul.classList.remove("over"));
      ul.addEventListener("drop",e=>{e.preventDefault();ul.classList.remove("over");const k=e.dataTransfer.getData("text/plain");if(!k)return;const after=[...ul.children].findIndex(li=>{const r=li.getBoundingClientRect();return e.clientY<r.top+r.height/2});move(k,pg,after<0?null:after)});
      d.appendChild(ul);lp.appendChild(d)})}
  addEventListener("hashchange",()=>{if(document.body.classList.contains("lay-on"))setTimeout(paint,60)});
  apply();
})();
