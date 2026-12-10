#!/usr/bin/env python3
"""Package the site into two hand-off folders, one self-contained HTML file per page:

  deliverables/Classic Wireframes/   black-and-white site, CSS reveal homepage
  deliverables/Scrolly Telling/      same pages; canvas cutout choreography on the homepage only

Run after build_site.py:  python3 build_site.py && python3 make_deliverables.py
"""
import re, shutil
from pathlib import Path

ROOT = Path(__file__).parent
SITE = ROOT / "website"
OUT = ROOT / "deliverables"
CSS = (SITE / "assets/site.css").read_text()
JS = (SITE / "assets/site.js").read_text()
STORY = (ROOT / "scrolly/SGS-scrollytelling-wireframe.html").read_text()
PAGES = sorted(p for p in SITE.glob("*.html") if p.name != "SGS-website.html")

GROUP = {"schedule": "Plan", "getting-there": "Plan", "tickets": "Plan", "dining": "Plan", "faqs": "Plan",
         "performances": "Explore", "get-involved": "Explore", "partners": "Explore", "gallery": "Explore",
         "about": "East Goshen", "vision-mission": "East Goshen", "team": "East Goshen", "contact": "East Goshen", "press": "East Goshen"}
SHAPE = {"schedule": "disc", "getting-there": "pin", "tickets": "ticket", "dining": "disc", "faqs": "doc",
         "performances": "arch", "get-involved": "arch", "partners": "rect", "gallery": "rect", "about": "arch",
         "vision-mission": "disc", "team": "disc", "contact": "rect", "press": "doc", "privacy": "doc",
         "terms": "doc", "cookies": "disc", "modules": "rect", "404": "pin"}


def inline(html, extra_css="", extra_js=""):
    html = html.replace('<link rel="stylesheet" href="assets/site.css">', f"<style>\n{CSS}\n{extra_css}</style>")
    return html.replace('<script src="assets/site.js"></script>', f"<script>\n{JS}\n</script>" + (f"\n<script>\n{extra_js}\n</script>" if extra_js else ""))


# ------------------------------------------------------------------ scrolly homepage
def scrolly_home(home_html):
    engine = STORY[STORY.index("const N=11"):STORY.index("/* ---------- live page")]
    engine = engine.replace('["Explore","Dusk. The envelope opens into four arched windows; Phase 2 windows dimmed with a lock."]',
                            '["Explore","Dusk. The envelope opens into four arched windows: Performances and Dining dimmed and locked until February; Get Involved and About Us live."]')
    engine = engine.replace('P({x:260,y:450,w:200,h:300,arch:1,a:1,g:.9}),P({x:500,y:450,w:200,h:300,arch:1,a:1,g:.9}),P({x:740,y:450,w:200,h:300,arch:1,a:1,g:.42}),P({x:980,y:450,w:200,h:300,arch:1,a:1,g:.42})',
                            'P({x:260,y:450,w:200,h:300,arch:1,a:1,g:.42}),P({x:500,y:450,w:200,h:300,arch:1,a:1,g:.42}),P({x:740,y:450,w:200,h:300,arch:1,a:1,g:.9}),P({x:980,y:450,w:200,h:300,arch:1,a:1,g:.9})')
    ov = STORY[STORY.index('<div class="ov" id="ov">'):STORY.index("</div>\n  </div>\n</section>")] + "</div>"
    ov = re.sub(r'<div class="b c" data-b="0".*?</div></div>\n', '', ov, flags=re.S)
    ov = ov.replace('class="btn fill"', 'class="btn"').replace('href="#after"', 'href="tickets.html"')
    ov = ov.replace('<a class="btn" href="tickets.html">Explore</a>', '<a class="btn ghost" href="#explore-links">Explore</a>')
    ov = ov.replace('<a class="btn" href="tickets.html">Vision &amp; Mission</a>', '<a class="btn ghost" href="vision-mission.html">Vision &amp; Mission</a>')
    ov = ov.replace('<button class="btn" aria-label="Previous">', '<button class="btn ghost" aria-label="Previous">').replace('<button class="btn" aria-label="Next">', '<button class="btn ghost" aria-label="Next">')
    ov = re.sub(r'<div class="lbl" style="width:200px">Get Involved</div><div class="lbl" style="width:200px">Our Team</div><div class="lbl dimt" style="width:200px">Performances<span class="lock"></span></div><div class="lbl dimt" style="width:200px">Dining<span class="lock"></span></div>',
                '<span class="lbl dimt" style="width:200px" title="Coming February">Performances<span class="lock"></span></span><span class="lbl dimt" style="width:200px" title="Coming February">Dining<span class="lock"></span></span><a class="lbl" style="width:200px" href="get-involved.html">Get Involved</a><a class="lbl" style="width:200px" href="about.html">About Us</a>', ov)
    ov = ov.replace('id="ov"', 'id="ov" ').replace('<div class="b c" data-b="3"', '<div class="b c" data-b="3" id="explore-links-cta"')
    ov = ov.replace('<div class="b" data-b="9" style="left:160px;top:650px', '<div class="b" data-b="9" id="explore-links" style="left:160px;top:650px')
    ov = ov.replace('style="height:72px;padding:0 54px;font-size:17px;border:0;background:transparent;color:#0a0a0a"', 'style="height:72px;padding:0 54px;font-size:17px;--bg:transparent;--fg:#0a0a0a;border-color:transparent"')
    css = """
#story{position:relative;background:#141414}
#story .stage{position:sticky;top:var(--hdr);height:calc(100vh - var(--hdr));overflow:hidden}
#story canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#story .ov{position:absolute;left:0;top:0;width:1240px;height:860px;transform-origin:0 0;pointer-events:none;color:var(--k)}
#story .ov.dark{color:var(--w)}
#story .ov.dark .btn{--bg:var(--w);--fg:var(--k);--hv:var(--k);--hf:var(--w)}
#story .ov.dark .btn.ghost{--bg:transparent;--fg:var(--w);border-color:var(--w)}
#story .b{position:absolute;opacity:0;will-change:opacity,transform}
#story .b.on{pointer-events:auto}
#story .c{transform:translate(-50%,-50%)}
#story .h{font-weight:800;font-size:38px;letter-spacing:-.01em;line-height:1.1}
#story .lbl{font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;color:inherit}
#story a.lbl:hover{text-decoration:underline}
#story .dimt{opacity:.4;cursor:not-allowed}
#story .lock{display:inline-block;width:10px;height:8px;border:1.5px solid currentColor;border-radius:2px;margin-left:6px;position:relative;top:-1px}
#story .lock::before{content:"";position:absolute;left:1px;top:-6px;width:5px;height:6px;border:1.5px solid currentColor;border-bottom:0;border-radius:4px 4px 0 0}
#story .bar{height:12px;border-radius:6px;background:currentColor;opacity:.22;margin:10px 0}
#story .bar.t{height:26px;opacity:.85;border-radius:8px}
#story .row{display:flex;gap:14px;align-items:center}
#story .arrows .btn{width:52px;padding:0;justify-content:center}
#story .inp{height:52px;border-radius:999px;border:1.5px solid currentColor;background:transparent;padding:0 20px;width:280px;color:inherit}
#story .cue{display:flex;flex-direction:column;align-items:center;gap:10px;color:#fff}
#story .cue i{width:1.5px;height:54px;background:linear-gradient(#fff,transparent);animation:cue 1.8s var(--ease) infinite;transform-origin:top}
@keyframes cue{0%{transform:scaleY(0)}60%{transform:scaleY(1);opacity:1}100%{opacity:0}}
.scrub{position:fixed;right:18px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:12px;z-index:40;transition:opacity .3s}
.scrub button{width:12px;height:12px;border-radius:50%;border:1.5px solid #888;background:transparent;cursor:pointer;padding:0;transition:transform .25s var(--ease),background .25s}
.scrub button.cur{background:#888;transform:scale(1.4)}
body.away .scrub{opacity:0;pointer-events:none}
@media (prefers-reduced-motion:reduce){#story .cue i{animation:none}}
"""
    live = r"""
const cv=document.getElementById("cv"),cx=cv.getContext("2d"),story=document.getElementById("story"),ov=document.getElementById("ov"),slotEl=document.querySelector(".hdr .logo");
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
story.style.height=(N*110+100)+"vh";
const blocks=[...ov.querySelectorAll(".b")];
let W=0,H=0,dpr=1,cur=0;
function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
addEventListener("resize",size);size();
const top0=()=>cv.getBoundingClientRect().top-story.getBoundingClientRect().top+story.getBoundingClientRect().top;
function span(){return story.offsetHeight-cv.clientHeight}
function prog(){const r=story.getBoundingClientRect(),hdrH=cv.parentNode.getBoundingClientRect().top-(r.top>0?r.top:0);return cl((-(r.top)+ (innerHeight-cv.clientHeight))/span())*N}
const scrub=document.getElementById("scrub");
BEATS.forEach((b,i)=>{const d=document.createElement("button");d.title=`${i+1}. ${b[0]}`;d.setAttribute("aria-label",d.title);d.onclick=()=>go(i);scrub.appendChild(d)});
function go(i){scrollTo({top:story.offsetTop-(innerHeight-cv.clientHeight)+(i+.2)/N*span(),behavior:RM?"auto":"smooth"})}
function ctxWrap(){return new Proxy(cx,{get(t,k){if(k==="setTransform")return(a,b,c2,d,e,f)=>t.setTransform(a*dpr,b*dpr,c2*dpr,d*dpr,e*dpr,f*dpr);const v=t[k];return typeof v==="function"?v.bind(t):v},set(t,k,v){t[k]=v;return true}})}
const CW=ctxWrap();let last=-1;
function frame(time){
  if(cv.clientWidth!==W||cv.clientHeight!==H)size();
  const target=prog();cur=RM?target:lerp(cur,target,.12);if(Math.abs(cur-target)<1e-4)cur=target;
  const cr=cv.getBoundingClientRect(),sr=slotEl.getBoundingClientRect(),s0=Math.min(W/DW,H/DH),ox0=(W-DW*s0)/2,oy0=(H-DH*s0)/2;
  const slot={x:(sr.left-cr.left+sr.width/2-ox0)/s0,y:(sr.top-cr.top+sr.height/2-oy0)/s0,r:sr.width*.36/s0,ink:.07};
  const o=render(CW,W,H,cur,slot,time);
  ov.style.transform=`translate(${o.ox}px,${o.oy}px) scale(${o.s})`;
  ov.classList.toggle("dark",o.st.l<.5);
  const sb=story.getBoundingClientRect();document.body.classList.toggle("away",sb.bottom<innerHeight*.6||sb.top>10);
  slotEl.classList.toggle("docked",o.st.dock>.98);
  blocks.forEach(el=>{const i=+el.dataset.b;let v=cl((.42-Math.abs(cur-(i+.22)))/.16);if(i===N-1&&cur>i)v=1;if(i===0&&cur<.2)v=1;
    el.style.opacity=v;el.style.transform=(el.classList.contains("c")?"translate(-50%,-50%) ":"")+`translateY(${(1-v)*24}px)`;el.classList.toggle("on",v>.5)});
  const bi=Math.min(N-1,Math.floor(cur+.3));if(bi!==last){last=bi;[...scrub.children].forEach((d,i)=>d.classList.toggle("cur",i===bi))}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
"""
    body = f'''<section id="story" aria-label="Homepage story">
  <div class="stage"><canvas id="cv" aria-hidden="true"></canvas>
    {ov}
  </div>
</section>
<aside class="scrub" id="scrub" aria-label="Story beats"></aside>
<section class="band" id="video" hidden data-slot="Video — after launch"></section>
<section class="band" id="gallery" hidden data-slot="Gallery — after launch"></section>'''
    html = re.sub(r'<main id="main">.*</main>', lambda m: f'<main id="main">\n{body}\n</main>', home_html, flags=re.S)
    return inline(html, css + ".hdr .logo.docked{background:radial-gradient(circle,currentColor 0 11%,transparent 12% 42%,currentColor 43% 60%,transparent 61%);transition:background .3s}\n", "(()=>{\n" + engine + live + "\n})();")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    classic, scrolly = OUT / "Classic Wireframes", OUT / "Scrolly Telling"
    classic.mkdir(parents=True); scrolly.mkdir(parents=True)
    for p in PAGES:
        html = p.read_text()
        (classic / p.name).write_text(inline(html))
        name = p.stem
        (scrolly / p.name).write_text(scrolly_home(html) if name == "index" else inline(html))
    shutil.copy(ROOT / "scrolly/SGS-scrollytelling-wireframe.html", scrolly / "storyboard.html")
    for d in (classic, scrolly):
        shutil.make_archive(str(d), "zip", OUT, d.name)
    print("pages:", len(PAGES), [p.name for p in PAGES])


if __name__ == "__main__":
    main()
