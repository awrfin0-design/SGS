#!/usr/bin/env python3
"""Version C: the Scrolly Telling homepage with the real-time 3D prairie intro.

  export SGS_VARIANT=B   # B has its own cast and team pages, so every step needs it
  python3 build_site.py && python3 make_deliverables.py && python3 bundle_all.py   # make_deliverables.py wipes deliverables/
  node scrolly/grove3d/build.mjs <folder with node_modules> /tmp/grove.js
  python3 bundle_3d.py "deliverables/Scrolly Telling B.html" /tmp/grove.js "deliverables/Scrolly Telling C - 3D.html"

If WebGL is missing the 2D meadow keeps working. Review tools are hidden unless the address ends in ?review.
"""
import base64, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / "scrolly/grove3d"))
import beats3d

src, grove, out = map(Path, sys.argv[1:4])
font = base64.b64encode((Path(__file__).parent / "scrolly/grove3d/assets/wordmark.ttf").read_bytes()).decode()
html, js = src.read_text(), grove.read_text().replace("</script", "<\\/script")
assert "__grove3d" in html, "rebuild version B first: its scripts predate the 3D hooks"
start, end = html.index('<div class="pfull b"'), html.index('<aside class="scrub"')
end = html.rindex("</div>\n  </div>\n</section>", start, end) + len("</div>")
html = html[:start] + beats3d.overlay() + html[end:]
serif = base64.b64encode((Path(__file__).parent / "scrolly/grove3d/assets/serif.woff2").read_bytes()).decode()
css = f"""<script>try{{if(document.createElement("canvas").getContext("webgl2"))document.documentElement.classList.add("g3")}}catch(e){{}}</script>
<style>
@font-face{{font-family:"Cormorant SC";font-weight:500;src:url(data:font/ttf;base64,{font}) format("truetype")}}
#world #s3d{{opacity:0;transition:opacity .9s ease}}
body.grove3d #world #s3d{{opacity:1}}
/* html.g3 is set before first paint when WebGL2 exists, so the 2D willow never flashes before the 3D one */
html.g3 #wcv,html.g3 #s2d{{opacity:0!important}}
html.g3 #world .w-stage{{background:radial-gradient(ellipse at 50% 48%,#93a765 0%,#4d7636 45%,#1c4a1c 100%)}}
html.g3 body:not(.ready){{background:#356128}}
body .hdr .logo{{transition:none!important}}
body.logo-wait .hdr::before,body.intro .hdr::before{{opacity:0}}
.hdr::before{{transition:opacity .6s ease}}
@media (max-width:600px){{.cookie .row h2,.cookie .row .ico{{display:none!important}}.cookie .btns{{flex-wrap:nowrap}}body:not(.intro):has(.cookie:not([hidden])) .snd-g{{bottom:92px}}}}
#wFrame .fw-title small{{opacity:1!important;font-weight:600!important;color:#fff!important;text-shadow:0 0 14px #0b1c08,0 0 5px #0b1c08!important}}
body:not(.review) :is(#layBtn,.bed,#introMode,.p2){{display:none!important}}
"""
css += beats3d.CSS.replace("__SERIF__", serif) + "</style>\n"
head, tail = html.rsplit("</body>", 1)
html = head + "<script>" + beats3d.JS + "</script>" + '<script>if(/[?&]review/.test(location.search))document.body.classList.add("review")</script>\n<script>' + js + "</script>\n</body>" + tail
out.write_text(html.replace("</head>", css + "</head>", 1))
print(out, out.stat().st_size // 1024, "KB")
