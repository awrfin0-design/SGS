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


AMP = (SITE / "assets/amp3d.js").read_text()
def inline(html, extra_css="", extra_js=""):
    html = html.replace('<script src="assets/amp3d.js"></script>', f"<script>{AMP}</script>")
    html = html.replace('<link rel="stylesheet" href="assets/site.css">', f"<style>\n{CSS}\n{extra_css}</style>")
    return html.replace('<script src="assets/site.js"></script>', f"<script>\n{JS}\n</script>" + (f"\n<script>\n{extra_js}\n</script>" if extra_js else ""))


# ------------------------------------------------------------------ scrolly homepage
def scrolly_home(home_html):
    import sys; sys.path.insert(0, str(ROOT / "scrolly"))
    from home_beats import parts, WILLOW
    ov, editor, css, js = parts()
    body = f'''{WILLOW}
<section id="story" aria-label="Homepage story">
  <div class="stage"><canvas id="cv" aria-hidden="true"></canvas>
    {ov}
  </div>
</section>
</div>
<aside class="scrub" id="scrub" aria-label="Story beats"></aside>
{editor}'''
    html = re.sub(r'<main id="main">.*</main>', lambda m: f'<main id="main">\n{body}\n</main>', home_html, flags=re.S)
    return inline(html, css, js)


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    scrolly = OUT / "Scrolly Telling"
    scrolly.mkdir(parents=True)
    for p in PAGES:
        html = p.read_text()
        name = p.stem
        (scrolly / p.name).write_text(scrolly_home(html) if name == "index" else inline(html))
    shutil.make_archive(str(scrolly), "zip", OUT, scrolly.name)
    print("pages:", len(PAGES), [p.name for p in PAGES])


if __name__ == "__main__":
    main()
