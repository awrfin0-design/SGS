"""Version C homepage beats: type set over the live 3D grove. No cards, tiles or placeholder boxes."""
import re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))
from home_beats import NIGHTS, EXPLORE

HERE = Path(__file__).parent
FULL = {"Mon": "Monday", "Tue": "Tuesday", "Wed": "Wednesday", "Thu": "Thursday", "Fri": "Friday", "Sat": "Saturday", "Sun": "Sunday"}


def overlay():
    def slide(i, n):
        d, dt, story, aud = n
        play = "Play Two" if aud == "Adult" else "Play One"
        tag = "Adult · mature content" if aud == "Adult" else "Family · general audience"
        return f'''<article class="ps" data-i="{i}" data-aud="{aud}" style="--pk:#fff;--pb:transparent" aria-label="{FULL[d]} {dt}">
  <p class="g-meta">{FULL[d]}, {dt}</p><h3 class="g-h g-xl">{play}</h3><p class="g-p">{tag}. Title to be announced.</p>
  <dl class="g-run"><div><dt>Doors &amp; Foodie Village</dt><dd>5:00 / 5:30</dd></div><div><dt>Opening act, {story}</dt><dd>7:30</dd></div><div><dt>{play}</dt><dd>8:00–10:30</dd></div></dl>
  <a class="btn" href="checkout.html">Buy Tickets</a>
</article>'''

    nights = "".join(f'<li><button type="button" data-night="{i}" class="{a.lower()}" aria-label="{FULL[d]} {dt}, {a}"><i></i><span>{d}</span><b>{dt.split()[1]}</b><small>{a}</small></button></li>' for i, (d, dt, _, a) in enumerate(NIGHTS))
    links = "".join(f'<li><a href="{h}">{n}</a></li>' for n, h, live in EXPLORE if live)
    social = "".join(f'<li><a href="#" data-soon>{s}</a></li>' for s in ["Instagram", "Facebook", "YouTube", "TikTok"])
    html = f'''<div class="pfull b b3 at-l" data-b="plays" id="pfull">
  <div class="pf-track" id="pcar">{"".join(slide(i, n) for i, n in enumerate(NIGHTS))}</div>
  <div class="g-nav"><button class="pf-ar" id="pprev" aria-label="Previous night">‹</button><span class="pdots" id="pdots"></span><button class="pf-ar" id="pnext" aria-label="Next night">›</button>
    <div class="chips" role="group" aria-label="Filter nights"><button class="chip on" data-f="all">All 7</button><button class="chip" data-f="Adult">Adult</button><button class="chip" data-f="Family">Family</button></div></div>
</div>
<div class="ov" id="ov">
  <div class="b" data-b="teaser" hidden></div>
  <section class="b b3 at-l" data-b="coming"><h2 class="g-h g-xl">Performances Coming in July 2027</h2>
    <p class="g-p">Sign up for our newsletter to ensure you don’t miss any announcements regarding schedule &amp; purchasing tickets</p><a class="btn" href="#" data-go="newsletter">Join the newsletter</a></section>
  <section class="b b3 at-low" data-b="dates"><div class="g-top"><h2 class="g-h g-xl">July 12–18, 2027</h2>
    <p class="g-p"><span>Doors 5:00 / 5:30 pm</span> <span>Opening Acts 7:30 pm</span> <span>Headline Show 8–10:30 pm</span><br><span>East Goshen Park Amphitheatre</span> <span>1661 Paoli Pike, West Chester, PA 19380</span></p></div>
    <div class="g-bot"><ol class="g-nights">{nights}</ol><p class="g-row"><a class="g-link" href="schedule.html">Schedule</a><a class="g-link" href="getting-there.html">Getting There</a><span>Rain dates July 19–25</span></p></div></section>
  <section class="b b3 at-r" data-b="tickets"><h2 class="g-h g-xl">Tickets</h2><p class="g-p">50 free tickets every night for East Goshen residents.</p>
    <dl class="g-run g-seats"><div><dt>Bring a blanket or low chair</dt><dd>Lawn</dd></div><div><dt>A private pod for 4–6 guests near the stage</dt><dd>VIP Cabana</dd></div></dl>
    <p class="g-row"><a class="btn" href="checkout.html">Buy Tickets</a><a class="g-link" href="tickets.html#buy">Prices</a></p></section>
  <section class="b b3 at-cap" data-b="video"><p class="g-p">Trailer coming soon</p></section>
  <section class="b b3 at-r" data-b="newsletter"><h2 class="g-h g-xl">Join the Newsletter</h2>
    <form class="nl g-form" id="nl"><input type="email" required placeholder="Email address" aria-label="Email address" autocomplete="email"><button class="btn" type="submit">Subscribe</button></form><p class="ok g-p" hidden role="status">You’re on the list.</p></section>
  <section class="b b3 at-l" data-b="explore" id="xgrid"><h2 class="g-h">Explore</h2><ul class="g-index">{links}</ul></section>
  <section class="b b3 at-top" data-b="social"><h2 class="g-h g-xl">Follow along</h2><ul class="g-social">{social}</ul></section>
</div>'''
    return re.sub(r'href="([\w-]+)\.html(?:#\w+)?"', r'href="#\1"', html)


CSS = '''
@font-face{font-family:"SGS Serif";font-weight:500;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,__SERIF__) format("woff2")}
:root{--pg:#ecf0e9;--ink:#16241b;--ink2:#46544a;--ln:rgba(22,36,27,.2);--plum:#7d1a58;--amb:#8f4a08}
/* the client's logo is an open frame: nothing inside it */
.hdr .logo::before,.ftr .logo::before{display:none!important}
body.paper .hdr .logo{filter:brightness(.13)}
body.paging .hdr::before{opacity:0!important}
@media (max-width:1100px){body.paper .hdr button{color:var(--ink)!important;border-color:var(--ink)!important}body.paper .hdr button :is(i,span):not(:has(*)){background-color:var(--ink)!important}}
#story #ov{width:100%!important;height:100%!important;transform:none!important;color:var(--ink)}
#story .b3{position:absolute!important;inset:0!important;transform:none!important;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:clamp(14px,2.4vh,26px);padding:15vh 6.5vw 13vh;color:var(--ink);pointer-events:none!important;background:none;border-radius:0;box-shadow:none;overflow:visible;text-align:left}
#story .b3[hidden]{display:none}
#story .b3.on :is(a,button,input,form){pointer-events:auto}
#story .at-l{padding-right:57vw}
#story .at-r{padding-left:55vw}
#story [data-b=newsletter]{padding-left:51vw;padding-right:9vw}
#story [data-b=explore]{padding-right:42vw}
#story .at-low{justify-content:flex-end;padding-top:50vh;padding-bottom:max(76px,9vh)}
#story .at-cap{justify-content:flex-end;align-items:center;text-align:center;padding-bottom:7vh}
#story .at-top{justify-content:flex-start;align-items:center;text-align:center;color:#fff;padding-top:max(112px,16vh)}
#story .at-top::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(38,24,30,.62),rgba(38,24,30,.26) 42%,transparent 62%)}
#story .g-h{margin:0;font:500 clamp(32px,3.8vw,56px)/1.02 "SGS Serif",Georgia,serif;letter-spacing:-.012em;text-wrap:balance;text-shadow:none}
#story .g-xl{font-size:clamp(42px,min(5.4vw,11vh),92px);line-height:.98}
#story .g-p,#story .g-meta{margin:0;font-size:clamp(16px,1.2vw,19px);line-height:1.5;max-width:52ch;color:var(--ink2)}
#story .g-meta{font-weight:600;color:var(--plum)}
#story :is(#ov,#pfull) .btn{--bg:var(--ink);--fg:#fff;--hv:var(--plum);--hf:#fff;border-color:transparent;min-height:48px}
#story .g-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 28px;margin:0;font-size:16px;color:var(--ink2)}
#story .g-link{color:var(--ink);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px;padding:12px 0;font-weight:600}
#story .g-link:hover{color:var(--plum)}
/* seven nights as lights on a line */
#story .at-low>*{width:100%}
#story .g-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px 48px}
#story .g-top .g-xl{font-size:clamp(40px,min(4.8vw,9.5vh),80px)}
#story .g-top .g-p{max-width:none}#story .g-top .g-p span{display:inline-block;margin-right:1.1em}
#story .g-bot{display:grid;gap:6px}
#story .g-nights{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(7,1fr);border-top:1px solid var(--ln)}
#story .g-nights button{position:relative;width:100%;border:0;background:none;color:var(--ink);font:inherit;cursor:pointer;display:grid;grid-template-columns:auto 1fr;align-items:baseline;column-gap:10px;padding:16px 4px 4px 0;text-align:left}
#story .g-nights i{position:absolute;left:0;top:-6px;width:11px;height:11px;border-radius:50%;background:#e08a2a;transition:transform .35s var(--ease)}
#story .g-nights .adult i{background:#8d3fd0}
#story .g-nights button:hover i{transform:scale(1.6)}
#story .g-nights b{grid-area:1/1;font:500 clamp(32px,3.6vw,54px)/1 "SGS Serif",Georgia,serif;font-variant-numeric:lining-nums}
#story .g-nights span{grid-area:1/2;font-size:15px;color:var(--ink2)}
#story .g-nights small{grid-column:1/-1;font-size:14px;color:var(--amb)}#story .g-nights .adult small{color:#6a2aa6}
#story .g-run{margin:0;width:100%;max-width:480px}
#story .g-run div{display:flex;justify-content:space-between;align-items:baseline;gap:20px;padding:11px 0;border-bottom:1px solid var(--ln)}
#story .g-run dt{font-size:16px;color:var(--ink2)}#story .g-run dd{margin:0;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}
#story .g-seats div{flex-direction:column-reverse;align-items:flex-start;gap:2px;padding:14px 0}
#story .g-seats dd{font:500 30px/1.1 "SGS Serif",Georgia,serif}
/* plays: the text changes, the grove in the picture relights itself */
#story .pfull .pf-track{position:relative!important;inset:auto!important;display:grid!important;width:100%!important;height:auto!important;transform:none!important}
#story .pfull .ps{grid-area:1/1;display:flex!important;flex-direction:column;align-items:flex-start;gap:clamp(10px,1.9vh,20px);height:auto;overflow:visible;cursor:default;color:var(--ink);opacity:0;visibility:hidden;filter:none!important;transform:translateY(18px)!important;transition:opacity .3s,transform .7s var(--ease),visibility 0s .3s}
#story .pfull .ps.act{opacity:1;visibility:visible;transform:none!important;transition:opacity .6s .18s,transform .8s .18s var(--ease),visibility 0s}
#story .g-nav{display:flex;flex-wrap:wrap;align-items:center;gap:12px 14px}
#story .g-nav .chips{margin:0;flex-basis:100%;justify-content:flex-start}
#story .b3 .chip{min-height:40px;border:1px solid var(--ln);background:none;color:var(--ink)}#story .b3 .chip.on{background:var(--ink);color:#fff;border-color:transparent}
#story .b3 .pf-ar{width:48px;height:48px;border:1px solid var(--ink);color:var(--ink);line-height:1}#story .b3 .pf-ar:hover{background:var(--ink);color:#fff}
#story .b3 .pdots button{border-color:var(--ink)}#story .b3 .pdots button.on{background:var(--ink)}
#story .g-form{margin:0;width:100%;display:flex;gap:16px;align-items:flex-end;justify-content:flex-start}#story .g-form[hidden]{display:none}
#story .g-form input{flex:1;min-width:0;height:52px;border:0;border-bottom:1px solid var(--ink);border-radius:0;background:none;color:var(--ink);font:inherit;font-size:19px;padding:0}
#story .g-form input::placeholder{color:var(--ink2)}#story .g-form input:focus{outline:0;border-bottom:2px solid var(--plum)}
#story .g-index{list-style:none;margin:0;padding:0;width:100%;display:grid;grid-template-columns:repeat(2,1fr);column-gap:clamp(24px,3vw,56px)}
#story .g-index li{border-top:1px solid var(--ln)}
#story .g-index a{display:block;padding:clamp(11px,2.1vh,22px) 0;color:var(--ink);text-decoration:none;font:500 clamp(22px,2vw,31px)/1.1 "SGS Serif",Georgia,serif;transition:color .3s,transform .5s var(--ease)}
#story .g-index a:hover,#story .g-index a:focus-visible{color:var(--plum);transform:translateX(10px)}
#story .g-social{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 36px}
#story .g-social a{display:block;padding:10px 0;color:#fff;font:500 clamp(24px,2.2vw,34px)/1.1 "SGS Serif",Georgia,serif;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:8px;text-shadow:0 1px 16px rgba(40,20,30,.6)}
#story .b3 :is(a,button,input):focus-visible{outline:2px solid var(--plum);outline-offset:5px}
/* lines rise one after another while the picture settles */
@media (prefers-reduced-motion:no-preference){
#story .b3:not(.pfull)>*,#story .pfull>*{translate:0 30px;opacity:0;transition:translate .5s,opacity .3s}
#story .b3.on>*{translate:0!important;opacity:1!important;transition:translate 1.1s var(--ease),opacity .8s!important}
#story .b3.on>:nth-child(2){transition-delay:.12s!important}#story .b3.on>:nth-child(3){transition-delay:.24s!important}#story .b3.on>:nth-child(4){transition-delay:.36s!important}}
@media (max-width:760px){
#story .b3{padding:0 20px 84px!important;gap:12px;justify-content:flex-start}
#story .g-xl,#story .g-top .g-xl{font-size:clamp(36px,10.6vw,52px)}
#story [data-b=coming]{padding-top:56vh!important}#story [data-b=dates]{padding-top:28.5vh!important}#story [data-b=tickets]{padding-top:48vh!important}#story [data-b=video]{padding-top:59vh!important}
#story [data-b=plays]{padding-top:36vh!important}#story [data-b=newsletter]{padding-top:63vh!important}#story [data-b=explore]{padding-top:31vh!important}#story [data-b=social]{padding-top:16vh!important}
#story .g-nights{grid-template-columns:1fr;border-top:0;border-left:1px solid var(--ln);margin:0 0 0 6px}
#story .g-nights button{grid-template-columns:44px 52px 1fr;padding:0 0 0 20px;min-height:max(32px,4.3vh);align-items:center}
#story .g-nights small{grid-area:1/3}#story .g-nights i{left:-6px;top:calc(50% - 6px)}#story .g-nights b{font-size:28px}
#story .g-row{gap:0 22px}#story .g-top .g-p{font-size:15px}#story .g-top .g-p span{margin-right:.7em}#story .g-run div{padding:7px 0}#story .g-seats div{padding:9px 0}#story .g-seats dd{font-size:26px}
#story .pfull .ps{gap:8px}#story .g-nav{gap:8px 12px}
#story .g-index{grid-template-columns:1fr}#story .g-index a{padding:clamp(6px,1.15vh,14px) 0;font-size:23px}
.scrub{display:none!important}}
@media (min-width:761px) and (max-height:760px){#story .g-run div{padding:7px 0}#story .g-seats div{padding:9px 0}#story .b3{gap:12px}#story .g-top .g-p{font-size:15px}}
@media (max-width:760px) and (max-height:740px){#story .b3{padding-bottom:58px!important;gap:7px}#story .g-xl,#story .g-top .g-xl{font-size:34px}#story .g-p{font-size:14px;line-height:1.35}#story .g-top{gap:4px}#story .g-top .g-p{font-size:13px}#story .g-nights button{min-height:26px}#story .g-nights b{font-size:23px}#story .g-row span{display:none}#story .g-link{padding:8px 0}#story .g-run dt,#story .g-run dd{font-size:14px}#story .g-run div{padding:5px 0}#story .g-seats dd{font-size:21px}#story .g-seats div{padding:4px 0}#story :is(#ov,#pfull) .btn{min-height:42px;padding-block:0}#story .g-nav .chips{display:none}#story .g-h{font-size:28px}#story .g-index a{font-size:20px;padding:5px 0}#story [data-b=tickets]{padding-top:46.5vh!important}}
@media (min-width:761px) and (max-height:640px){#story .b3{gap:7px;padding-bottom:62px}#story .g-xl,#story .g-top .g-xl{font-size:38px}#story .g-top{gap:2px 30px}#story .g-top .g-p{font-size:13px;line-height:1.4}#story .g-nights{margin-top:2px}#story .g-nights button{padding-top:10px}#story .g-nights b{font-size:28px}#story .g-link{padding:4px 0}#story .at-low .g-row{padding-left:140px}#story #pfull{justify-content:flex-start;padding-top:142px}#story .g-run div{padding:4px 0}#story .g-nav .chips{flex-basis:auto}}
@media (min-width:761px) and (max-height:600px){#story .g-nav .chips{display:none}}
/* no WebGL: the same page without the picture */
html:not(.g3) #story .b3:not(.at-top){background:var(--pg)}
'''

JS = '''(()=>{if(!document.documentElement.classList.contains("g3"))setInterval(()=>{const c=window.__cur||0,b=window.__beat||[],on=c>.6&&(b[2]>.6?b[1]:b[0])!=="social";document.body.classList.toggle("paper",on);document.body.classList.toggle("paging",on)},150);
const pc=document.getElementById("pcar");if(!pc)return;const cards=[...pc.querySelectorAll(".ps")];
const up=()=>{const a=pc.querySelector(".ps.act");if(a)window.__night=+a.dataset.i};new MutationObserver(up).observe(pc,{subtree:true,attributes:true,attributeFilter:["class"]});up();
document.querySelectorAll("[data-soon]").forEach(a=>a.addEventListener("click",e=>e.preventDefault()));
document.querySelectorAll("[data-night]").forEach(b=>b.onclick=()=>{const y=window.SGSBeatY&&SGSBeatY("plays");if(y==null)return;document.querySelector('#pfull .chip[data-f=all]').click();document.getElementById("pdots").children[+b.dataset.night].click();scrollTo({top:y,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})})})();'''
